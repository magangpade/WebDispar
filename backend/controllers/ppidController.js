const db = require('../config/db');
const cache = require('../utils/cache');

// Daftar Informasi Publik
exports.getKategori = async (req, res) => {
  try {
    const cached = cache.get('ppid:kategori');
    if (cached) return res.json(cached);
    const [rows] = await db.query('SELECT * FROM ppid_kategori ORDER BY urutan ASC');
    cache.set('ppid:kategori', rows, 300000);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createKategori = async (req, res) => {
  const { nama, slug, urutan } = req.body || {};
  if (!nama) return res.status(400).json({ message: 'Nama kategori wajib diisi' });
  const cleanSlug = (slug || nama).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  try {
    await db.query('INSERT INTO ppid_kategori (nama, slug, urutan) VALUES (?, ?, ?)', [nama.trim(), cleanSlug, parseInt(urutan, 10) || 0]);
    cache.delByPrefix('ppid:');
    res.status(201).json({ message: 'Kategori PPID berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateKategori = async (req, res) => {
  const { nama, slug, urutan } = req.body || {};
  try {
    const [rows] = await db.query('SELECT * FROM ppid_kategori WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Kategori tidak ditemukan' });
    const cur = rows[0];
    const nextNama = nama ? nama.trim() : cur.nama;
    const nextSlug = slug ? slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') : cur.slug;
    await db.query('UPDATE ppid_kategori SET nama=?, slug=?, urutan=? WHERE id=?', [nextNama, nextSlug, urutan !== undefined ? (parseInt(urutan, 10) || 0) : cur.urutan, req.params.id]);
    cache.delByPrefix('ppid:');
    res.json({ message: 'Kategori PPID berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteKategori = async (req, res) => {
  try {
    await db.query('DELETE FROM ppid_kategori WHERE id = ?', [req.params.id]);
    cache.delByPrefix('ppid:');
    res.json({ message: 'Kategori PPID berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllItems = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT i.*, k.nama AS kategori_nama
       FROM ppid_item i
       LEFT JOIN ppid_kategori k ON i.kategori_id = k.id
       ORDER BY i.tahun DESC, i.id DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getItemsByKategori = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM ppid_item WHERE kategori_id = ?', [req.params.kategoriId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createItem = async (req, res) => {
  const { kategori_id, subkategori, judul, link, tahun } = req.body;
  const file = req.file ? req.file.filename : null;
  try {
    await db.query(
      'INSERT INTO ppid_item (kategori_id, subkategori, judul, file, link, tahun) VALUES (?, ?, ?, ?, ?, ?)',
      [kategori_id, subkategori || null, judul, file, link, tahun]
    );
    cache.delByPrefix('ppid:');
    res.status(201).json({ message: 'Item berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateItem = async (req, res) => {
  const { kategori_id, subkategori, judul, link, tahun, file_lama } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM ppid_item WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Item tidak ditemukan' });
    const current = rows[0];
    const file = req.file ? req.file.filename : (file_lama ?? current.file);
    await db.query(
      'UPDATE ppid_item SET kategori_id = ?, subkategori = ?, judul = ?, file = ?, link = ?, tahun = ? WHERE id = ?',
      [
        kategori_id ?? current.kategori_id,
        subkategori !== undefined ? (subkategori || null) : current.subkategori,
        judul ?? current.judul,
        file,
        link ?? current.link,
        tahun ?? current.tahun,
        req.params.id
      ]
    );
    cache.delByPrefix('ppid:');
    res.json({ message: 'Item berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteItem = async (req, res) => {
  try {
    await db.query('DELETE FROM ppid_item WHERE id = ?', [req.params.id]);
    cache.delByPrefix('ppid:');
    res.json({ message: 'Item berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Regulasi
exports.getRegulasi = async (req, res) => {
  try {
    const cached = cache.get('ppid:regulasi');
    if (cached) return res.json(cached);
    const [rows] = await db.query('SELECT * FROM ppid_regulasi ORDER BY id ASC');
    cache.set('ppid:regulasi', rows, 300000);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createRegulasi = async (req, res) => {
  const { judul, kategori } = req.body;
  const file = req.file ? req.file.filename : null;
  try {
    await db.query('INSERT INTO ppid_regulasi (judul, file, kategori) VALUES (?, ?, ?)', [judul, file, kategori || 'umum']);
    cache.delByPrefix('ppid:');
    res.status(201).json({ message: 'Regulasi berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateRegulasi = async (req, res) => {
  const { judul, kategori, file_lama } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM ppid_regulasi WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Regulasi tidak ditemukan' });
    const current = rows[0];
    const file = req.file ? req.file.filename : (file_lama ?? current.file);
    await db.query(
      'UPDATE ppid_regulasi SET judul = ?, file = ?, kategori = ? WHERE id = ?',
      [judul ?? current.judul, file, kategori ?? current.kategori, req.params.id]
    );
    cache.delByPrefix('ppid:');
    res.json({ message: 'Regulasi berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteRegulasi = async (req, res) => {
  try {
    await db.query('DELETE FROM ppid_regulasi WHERE id = ?', [req.params.id]);
    cache.delByPrefix('ppid:');
    res.json({ message: 'Regulasi berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// SK
exports.getSK = async (req, res) => {
  try {
    const cached = cache.get('ppid:sk');
    if (cached) return res.json(cached);
    const [rows] = await db.query('SELECT * FROM ppid_sk ORDER BY tahun DESC');
    cache.set('ppid:sk', rows, 300000);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createSK = async (req, res) => {
  const { judul, tahun } = req.body;
  const file = req.file ? req.file.filename : null;
  try {
    await db.query('INSERT INTO ppid_sk (judul, tahun, file) VALUES (?, ?, ?)', [judul, tahun, file]);
    cache.delByPrefix('ppid:');
    res.status(201).json({ message: 'SK berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateSK = async (req, res) => {
  const { judul, tahun, file_lama } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM ppid_sk WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'SK tidak ditemukan' });
    const current = rows[0];
    const file = req.file ? req.file.filename : (file_lama ?? current.file);
    await db.query(
      'UPDATE ppid_sk SET judul = ?, tahun = ?, file = ? WHERE id = ?',
      [judul ?? current.judul, tahun ?? current.tahun, file, req.params.id]
    );
    cache.delByPrefix('ppid:');
    res.json({ message: 'SK berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteSK = async (req, res) => {
  try {
    await db.query('DELETE FROM ppid_sk WHERE id = ?', [req.params.id]);
    cache.delByPrefix('ppid:');
    res.json({ message: 'SK berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Laporan Tahunan
exports.getLaporanTahunan = async (req, res) => {
  try {
    const cached = cache.get('ppid:laporan-tahunan');
    if (cached) return res.json(cached);
    const [rows] = await db.query("SELECT * FROM ppid_item WHERE kategori_id = (SELECT id FROM ppid_kategori WHERE slug='laporan-tahunan') ORDER BY tahun DESC");
    cache.set('ppid:laporan-tahunan', rows, 300000);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Ensure status & catatan_admin columns exist on form tables (idempotent)
const ALLOWED_FORM_TABLES = new Set(['pesan_kontak', 'permohonan_informasi', 'keberatan_informasi']);
const ensuredFormTables = new Set();
async function ensureFormStatusColumns(table) {
  if (!ALLOWED_FORM_TABLES.has(table) || ensuredFormTables.has(table)) return;
  try {
    const [cols] = await db.query(`SHOW COLUMNS FROM \`${table}\``);
    const names = new Set(cols.map((c) => c.Field));
    if (!names.has('status')) {
      await db.query(`ALTER TABLE \`${table}\` ADD COLUMN status VARCHAR(30) DEFAULT 'Baru'`);
    }
    if (!names.has('catatan_admin')) {
      await db.query(`ALTER TABLE \`${table}\` ADD COLUMN catatan_admin TEXT NULL`);
    }
    ensuredFormTables.add(table);
  } catch (err) {
    console.warn(`[WARN] ensureFormStatusColumns(${table}):`, err.message);
  }
}

// Form Permohonan
exports.getPermohonan = async (req, res) => {
  try {
    await ensureFormStatusColumns('permohonan_informasi');
    const [rows] = await db.query('SELECT * FROM permohonan_informasi ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createPermohonan = async (req, res) => {
  const { nama, alamat, email, no_telp, rincian, cara_mendapatkan } = req.body || {};
  try {
    await ensureFormStatusColumns('permohonan_informasi');
    await db.query(
      'INSERT INTO permohonan_informasi (nama, alamat, email, no_telp, rincian, cara_mendapatkan, status, catatan_admin) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [nama, alamat, email, no_telp, rincian, cara_mendapatkan, 'Baru', null]
    );
    res.status(201).json({ message: 'Permohonan berhasil dikirim' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updatePermohonan = async (req, res) => {
  const { nama, alamat, email, no_telp, rincian, cara_mendapatkan, status, catatan_admin } = req.body || {};
  try {
    await ensureFormStatusColumns('permohonan_informasi');
    const [rows] = await db.query('SELECT * FROM permohonan_informasi WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Permohonan tidak ditemukan' });
    const cur = rows[0];
    await db.query(
      'UPDATE permohonan_informasi SET nama=?, alamat=?, email=?, no_telp=?, rincian=?, cara_mendapatkan=?, status=?, catatan_admin=? WHERE id=?',
      [
        nama ?? cur.nama,
        alamat ?? cur.alamat,
        email ?? cur.email,
        no_telp ?? cur.no_telp,
        rincian ?? cur.rincian,
        cara_mendapatkan ?? cur.cara_mendapatkan,
        status ?? cur.status ?? 'Baru',
        catatan_admin !== undefined ? catatan_admin : cur.catatan_admin,
        req.params.id,
      ]
    );
    res.json({ message: 'Permohonan berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deletePermohonan = async (req, res) => {
  try {
    await db.query('DELETE FROM permohonan_informasi WHERE id = ?', [req.params.id]);
    res.json({ message: 'Permohonan berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Form Keberatan
exports.getKeberatan = async (req, res) => {
  try {
    await ensureFormStatusColumns('keberatan_informasi');
    const [rows] = await db.query('SELECT * FROM keberatan_informasi ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createKeberatan = async (req, res) => {
  const { tanggal, nomor_registrasi, nomor_permohonan, tujuan, nama, alamat, no_telp, alasan, kasus_posisi } = req.body || {};
  try {
    await ensureFormStatusColumns('keberatan_informasi');
    await db.query(
      'INSERT INTO keberatan_informasi (tanggal, nomor_registrasi, nomor_permohonan, tujuan, nama, alamat, no_telp, alasan, kasus_posisi, status, catatan_admin) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [tanggal, nomor_registrasi, nomor_permohonan, tujuan, nama, alamat, no_telp, alasan, kasus_posisi, 'Baru', null]
    );
    res.status(201).json({ message: 'Keberatan berhasil dikirim' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateKeberatan = async (req, res) => {
  const { tanggal, nomor_registrasi, nomor_permohonan, tujuan, nama, alamat, no_telp, alasan, kasus_posisi, status, catatan_admin } = req.body || {};
  try {
    await ensureFormStatusColumns('keberatan_informasi');
    const [rows] = await db.query('SELECT * FROM keberatan_informasi WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Keberatan tidak ditemukan' });
    const cur = rows[0];
    await db.query(
      'UPDATE keberatan_informasi SET tanggal=?, nomor_registrasi=?, nomor_permohonan=?, tujuan=?, nama=?, alamat=?, no_telp=?, alasan=?, kasus_posisi=?, status=?, catatan_admin=? WHERE id=?',
      [
        tanggal ?? cur.tanggal,
        nomor_registrasi ?? cur.nomor_registrasi,
        nomor_permohonan ?? cur.nomor_permohonan,
        tujuan ?? cur.tujuan,
        nama ?? cur.nama,
        alamat ?? cur.alamat,
        no_telp ?? cur.no_telp,
        alasan ?? cur.alasan,
        kasus_posisi ?? cur.kasus_posisi,
        status ?? cur.status ?? 'Baru',
        catatan_admin !== undefined ? catatan_admin : cur.catatan_admin,
        req.params.id,
      ]
    );
    res.json({ message: 'Keberatan berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteKeberatan = async (req, res) => {
  try {
    await db.query('DELETE FROM keberatan_informasi WHERE id = ?', [req.params.id]);
    res.json({ message: 'Keberatan berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Survey Kepuasan
async function ensureSurveyReadColumn() {
  if (ensuredFormTables.has('survey_kepuasan_read')) return;
  try {
    const [cols] = await db.query('SHOW COLUMNS FROM `survey_kepuasan`');
    const names = new Set(cols.map((c) => c.Field));
    if (!names.has('is_read')) {
      await db.query('ALTER TABLE `survey_kepuasan` ADD COLUMN is_read TINYINT(1) NOT NULL DEFAULT 0');
    }
    ensuredFormTables.add('survey_kepuasan_read');
  } catch (err) {
    console.warn('[WARN] ensureSurveyReadColumn:', err.message);
  }
}

exports.getSurvey = async (req, res) => {
  try {
    await ensureSurveyReadColumn();
    const [rows] = await db.query('SELECT * FROM survey_kepuasan ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createSurvey = async (req, res) => {
  const { nama, nik, jawaban } = req.body;
  try {
    await ensureSurveyReadColumn();
    await db.query('INSERT INTO survey_kepuasan (nama, nik, jawaban, is_read) VALUES (?, ?, ?, 0)', [nama, nik, JSON.stringify(jawaban)]);
    res.status(201).json({ message: 'Survey berhasil dikirim' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.markSurveyRead = async (req, res) => {
  try {
    await ensureSurveyReadColumn();
    await db.query('UPDATE survey_kepuasan SET is_read = 1 WHERE is_read = 0 OR is_read IS NULL');
    res.json({ message: 'Survey ditandai sudah dibaca' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getFormNotifications = async (req, res) => {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS pesan_kontak (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nama VARCHAR(150) NOT NULL,
        email VARCHAR(150) NOT NULL,
        subjek VARCHAR(255) NOT NULL,
        pesan TEXT NOT NULL,
        status VARCHAR(30) DEFAULT 'Baru',
        catatan_admin TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `).catch(() => {});

    await Promise.all([
      ensureFormStatusColumns('pesan_kontak').catch(() => {}),
      ensureFormStatusColumns('permohonan_informasi').catch(() => {}),
      ensureFormStatusColumns('keberatan_informasi').catch(() => {}),
      ensureSurveyReadColumn().catch(() => {}),
    ]);

    const safeCount = (sql) =>
      db.query(sql)
        .then(([rows]) => Number(rows[0]?.cnt || 0))
        .catch(() => 0);

    const [pesan, permohonan, keberatan, survey] = await Promise.all([
      safeCount("SELECT COUNT(*) AS cnt FROM pesan_kontak WHERE status IS NULL OR status = '' OR status = 'Baru'"),
      safeCount("SELECT COUNT(*) AS cnt FROM permohonan_informasi WHERE status IS NULL OR status = '' OR status = 'Baru'"),
      safeCount("SELECT COUNT(*) AS cnt FROM keberatan_informasi WHERE status IS NULL OR status = '' OR status = 'Baru'"),
      safeCount('SELECT COUNT(*) AS cnt FROM survey_kepuasan WHERE is_read = 0 OR is_read IS NULL'),
    ]);

    const ppidForms = permohonan + keberatan + survey;
    const total = pesan + ppidForms;

    res.json({ pesan, permohonan, keberatan, survey, ppidForms, total });
  } catch (err) {
    console.error('Error getFormNotifications:', err);
    res.json({ pesan: 0, permohonan: 0, keberatan: 0, survey: 0, ppidForms: 0, total: 0 });
  }
};

exports.updateSurvey = async (req, res) => {
  const { nama, nik, jawaban } = req.body || {};
  try {
    const [rows] = await db.query('SELECT * FROM survey_kepuasan WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Survey tidak ditemukan' });
    const cur = rows[0];
    const nextJawaban = jawaban !== undefined ? JSON.stringify(jawaban) : (typeof cur.jawaban === 'string' ? cur.jawaban : JSON.stringify(cur.jawaban));
    await db.query(
      'UPDATE survey_kepuasan SET nama=?, nik=?, jawaban=? WHERE id=?',
      [nama ?? cur.nama, nik ?? cur.nik, nextJawaban, req.params.id]
    );
    res.json({ message: 'Survey berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteSurvey = async (req, res) => {
  try {
    await db.query('DELETE FROM survey_kepuasan WHERE id = ?', [req.params.id]);
    res.json({ message: 'Survey berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Informasi Secara Berkala
exports.getBerkala = async (req, res) => {
  try {
    const { kategori, subkategori, tahun, q } = req.query;
    let query = `
      SELECT i.*, k.nama as kategori_nama, k.slug as kategori_slug
      FROM ppid_item i
      JOIN ppid_kategori k ON i.kategori_id = k.id
      WHERE k.slug IN ('data-kepegawaian', 'dokumen-sakip', 'laporan-keuangan-aset', 'laporan-kegiatan', 'informasi-berkala')
    `;
    const params = [];

    if (kategori) {
      query += ` AND k.slug = ?`;
      params.push(kategori);
    }
    if (subkategori) {
      query += ` AND (i.subkategori = ? OR LOWER(i.judul) LIKE ?)`;
      params.push(subkategori, `%${subkategori.replace(/-/g, ' ')}%`);
    }
    if (tahun) {
      query += ` AND i.tahun = ?`;
      params.push(tahun);
    }
    if (q) {
      query += ` AND (LOWER(i.judul) LIKE ? OR LOWER(k.nama) LIKE ?)`;
      params.push(`%${q.toLowerCase()}%`, `%${q.toLowerCase()}%`);
    }

    query += ` ORDER BY i.tahun DESC, i.id DESC`;

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
