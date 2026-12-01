// Opt in: RUN_DATABASE_TESTS=1 node --test tests/content-integration.test.js
// All writes use one MySQL transaction, rolled back even when an assertion fails.
const { test } = require('node:test');
const assert = require('node:assert/strict');

test('CMS writes are immediately readable through public routes', {
  skip: process.env.RUN_DATABASE_TESTS !== '1',
}, async (t) => {
  const db = require('../config/db');
  const connection = await db.getConnection();
  const originalQuery = db.query;
  let server;
  try {
    await connection.beginTransaction();
    db.query = async (sql, params) => {
      // Never run implicit-commit DDL during a rollback-only test.
      if (/^\s*(CREATE|ALTER|TRUNCATE)\b/i.test(sql)) {
        if (/CREATE TABLE IF NOT EXISTS pengaturan_ikm/.test(sql)) return [[], []];
        throw new Error('DDL is not allowed in integration tests');
      }
      return connection.query(sql, params);
    };
    const app = require('../app');
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ id: 0, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '5m' });
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    const base = `http://127.0.0.1:${server.address().port}/api`;
    const request = async (url, method = 'GET', body, authorized = true) => {
      const response = await fetch(base + url, {
        method,
        headers: { 'Content-Type': 'application/json', ...(authorized ? { Authorization: `Bearer ${token}` } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      return { status: response.status, body: await response.json() };
    };
    await t.test('IKM save, cached public read, zero, comma decimal and validation', async () => {
      const original = await request('/statistik/ikm');
      assert.equal(original.status, 200);
      const payload = { ...original.body, nilai: '81,125', predikat: 'BAIK', unsur: original.body.unsur.map((u) => ({ ...u, nilai: 3210 })) };
      assert.equal((await request('/statistik/ikm', 'PUT', payload, false)).status, 401);
      assert.equal((await request('/statistik/ikm', 'PUT', payload)).status, 200);
      let saved = await request('/statistik/ikm', 'GET', undefined, false);
      assert.equal(saved.body.nilai, 81.125);
      assert.equal(saved.body.predikat, 'BAIK');
      assert.equal(saved.body.unsur[0].nilai, 3210);
      assert.equal((await request('/statistik/ikm', 'PUT', { ...payload, nilai: 0, predikat: 'TIDAK BAIK' })).status, 200);
      assert.equal((await request('/statistik/ikm')).body.nilai, 0);
      for (const invalid of [{ nilai: '' }, { nilai: 101 }, { nilai: -1 }, { predikat: 'INVALID' }, { unsur: [] }]) {
        assert.equal((await request('/statistik/ikm', 'PUT', { ...payload, ...invalid })).status, 400);
      }
      assert.equal((await request('/statistik/ikm')).body.nilai, 0, 'invalid writes must not replace saved values');
    });
    const marker = `integration-${Date.now()}`;
    const cases = [
      ['/profil', '/profil/visi_misi', { kategori: 'visi_misi', judul: marker, konten: 'Konten uji' }],
      ['/ppid/regulasi', '/ppid/regulasi', { judul: marker, kategori: 'umum' }],
      ['/ppid/sk', '/ppid/sk', { judul: marker, tahun: '2030' }],
      ['/info-pariwisata/kalender-event', '/info-pariwisata/kalender-event', { judul: marker, tanggal: '2026-12-01', lokasi: 'Palu', deskripsi: 'Uji' }],
      ['/info-pariwisata/paket-wisata', '/info-pariwisata/paket-wisata', { judul: marker, deskripsi: 'Uji' }],
      ['/info-pariwisata/ekonomi-kreatif', '/info-pariwisata/ekonomi-kreatif', { judul: marker, deskripsi: 'Uji' }],
      ['/info-pariwisata/sumber-daya', '/info-pariwisata/sumber-daya', { judul: marker, deskripsi: 'Uji' }],
      ['/rencana-terbit', '/rencana-terbit', { judul: marker, jadwal_rilis: '2026-12-01', status: 'Belum Rilis' }],
    ];
    for (const [endpoint, publicUrl, payload] of cases) {
      await t.test(`create/update/delete ${endpoint}`, async () => {
        await request(publicUrl); // Populate the read cache before writing.
        const created = await request(endpoint, 'POST', payload);
        assert.equal(created.status, 201, JSON.stringify(created.body));
        const [[{ id }]] = await connection.query('SELECT LAST_INSERT_ID() AS id');
        let rows = (await request(publicUrl, 'GET', undefined, false)).body;
        assert.equal(rows.find((row) => row.id === id)?.judul, marker);
        const updated = await request(`${endpoint}/${id}`, 'PUT', { ...payload, judul: marker + '-updated' });
        assert.equal(updated.status, 200, JSON.stringify(updated.body));
        rows = (await request(publicUrl)).body;
        assert.equal(rows.find((row) => row.id === id)?.judul, marker + '-updated');
        assert.equal((await request(`${endpoint}/${id}`, 'DELETE')).status, 200);
        rows = (await request(publicUrl)).body;
        assert.equal(rows.some((row) => row.id === id), false);
      });
    }
    await t.test('moving profile content changes its public category', async () => {
      await request('/profil', 'POST', { kategori: 'visi_misi', judul: marker, konten: 'Uji pindah' });
      const [[{ id }]] = await connection.query('SELECT LAST_INSERT_ID() AS id');
      await request('/profil/visi_misi');
      await request('/profil/tupoksi');
      const result = await request(`/profil/${id}`, 'PUT', { kategori: 'tupoksi', judul: marker, konten: 'Uji pindah' });
      assert.equal(result.status, 200);
      assert.equal((await request('/profil/visi_misi')).body.some((row) => row.id === id), false);
      assert.equal((await request('/profil/tupoksi')).body.some((row) => row.id === id), true);
    });
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    await connection.rollback();
    db.query = originalQuery;
    connection.release();
    await db.end();
  }
});
