const db = require('../config/db');
const cache = require('../utils/cache');

const isLocalHostOrIp = (val = '') => {
  const s = String(val || '').toLowerCase().trim().replace(/^\[|\]$/g, '').split(':')[0];
  if (!s) return true;
  if (s === 'localhost' || s === '127.0.0.1' || s === '::1' || s === '0.0.0.0' || s === '1') return true;
  if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(s)) return true;
  return false;
};

const isLocalRequest = (req) => {
  if (process.env.ALLOW_LOCAL_VISITOR_TRACKING === 'true') return false;
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp = forwarded ? forwarded.split(',')[0].trim() : (req.socket?.remoteAddress || req.ip || '127.0.0.1');
  const ip = rawIp.replace(/^.*:/, '') || '127.0.0.1';
  const hostHeader = req.headers['x-forwarded-host'] || req.headers.host || '';
  const originHeader = req.headers.origin || req.headers.referer || '';
  let originHost = '';
  try {
    if (originHeader) originHost = new URL(originHeader).hostname;
  } catch {
    originHost = '';
  }
  return isLocalHostOrIp(ip) || isLocalHostOrIp(hostHeader) || (originHost ? isLocalHostOrIp(originHost) : false);
};

exports.getPengunjung = async (req, res) => {
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp = forwarded ? forwarded.split(',')[0].trim() : (req.socket?.remoteAddress || req.ip || '127.0.0.1');
  let ip = rawIp.replace(/^.*:/, '') || '127.0.0.1';
  if (ip === '1') ip = '127.0.0.1';

  try {
    const today = new Date().toISOString().split('T')[0];

    // Otomatis catat/hitung kunjungan publik saja (skip saat peek=true atau masih localhost/belum hosting)
    if (req.query.peek !== 'true' && !isLocalRequest(req)) {
      const [existing] = await db.query('SELECT id FROM pengunjung WHERE ip = ? AND tanggal = ? LIMIT 1', [ip, today]);
      if (existing && existing.length > 0) {
        await db.query('UPDATE pengunjung SET hits = hits + 1 WHERE id = ?', [existing[0].id]);
      } else {
        await db.query('INSERT INTO pengunjung (ip, tanggal, hits) VALUES (?, ?, 1)', [ip, today]);
      }
      cache.del('statistik:pengunjung:' + today);
    }

    const cacheKey = 'statistik:pengunjung:' + today;
    let totals = cache.get(cacheKey);
    if (!totals) {
      const [[agg]] = await db.query(
        `SELECT
          COALESCE(SUM(CASE WHEN tanggal = ? THEN hits ELSE 0 END), 0) AS today,
          COALESCE(SUM(CASE WHEN tanggal = DATE_SUB(?, INTERVAL 1 DAY) THEN hits ELSE 0 END), 0) AS yesterday,
          COALESCE(SUM(CASE WHEN YEARWEEK(tanggal, 1) = YEARWEEK(?, 1) THEN hits ELSE 0 END), 0) AS thisWeek,
          COALESCE(SUM(CASE WHEN YEARWEEK(tanggal, 1) = YEARWEEK(DATE_SUB(?, INTERVAL 1 WEEK), 1) THEN hits ELSE 0 END), 0) AS lastWeek,
          COALESCE(SUM(CASE WHEN MONTH(tanggal) = MONTH(?) AND YEAR(tanggal) = YEAR(?) THEN hits ELSE 0 END), 0) AS thisMonth,
          COALESCE(SUM(CASE WHEN tanggal >= DATE_SUB(DATE_FORMAT(?, '%Y-%m-01'), INTERVAL 1 MONTH) AND tanggal < DATE_FORMAT(?, '%Y-%m-01') THEN hits ELSE 0 END), 0) AS lastMonth,
          COALESCE(SUM(hits), 0) AS allDays
        FROM pengunjung`,
        [today, today, today, today, today, today, today, today]
      );
      totals = {
        today: Number(agg?.today || 0),
        yesterday: Number(agg?.yesterday || 0),
        thisWeek: Number(agg?.thisWeek || 0),
        lastWeek: Number(agg?.lastWeek || 0),
        thisMonth: Number(agg?.thisMonth || 0),
        lastMonth: Number(agg?.lastMonth || 0),
        allDays: Number(agg?.allDays || 0),
      };
      cache.set(cacheKey, totals, 30000);
    }

    res.json({
      ...totals,
      ip: ip,
      serverTime: new Date().toISOString()
    });
  } catch (err) {
    console.error('Error getPengunjung:', err);
    // Fallback gracefully jika database belum terkoneksi / query error
    res.json({
      today: 0,
      yesterday: 0,
      thisWeek: 0,
      lastWeek: 0,
      thisMonth: 0,
      lastMonth: 0,
      allDays: 0,
      ip: ip,
      serverTime: new Date().toISOString(),
      fallback: true
    });
  }
};

exports.trackVisitor = async (req, res) => {
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp = forwarded ? forwarded.split(',')[0].trim() : (req.socket?.remoteAddress || req.ip || '127.0.0.1');
  let ip = rawIp.replace(/^.*:/, '') || '127.0.0.1';
  if (ip === '1') ip = '127.0.0.1';

  // Jangan catat kunjungan selama masih di localhost / belum di-hosting
  if (isLocalRequest(req)) {
    return res.json({ message: 'Visitor tracking skipped on local environment', skipped: true, ip });
  }

  const today = new Date().toISOString().split('T')[0];

  try {
    const [existing] = await db.query('SELECT id FROM pengunjung WHERE ip = ? AND tanggal = ? LIMIT 1', [ip, today]);
    if (existing && existing.length > 0) {
      await db.query('UPDATE pengunjung SET hits = hits + 1 WHERE id = ?', [existing[0].id]);
    } else {
      await db.query('INSERT INTO pengunjung (ip, tanggal, hits) VALUES (?, ?, 1)', [ip, today]);
    }
    cache.delByPrefix('statistik:pengunjung:');
    res.json({ message: 'Visitor tracked', ip });
  } catch (err) {
    res.json({ message: 'Visitor tracked (cached)', ip });
  }
};

exports.resetPengunjung = async (req, res) => {
  try {
    await db.query('TRUNCATE TABLE pengunjung');
    cache.delByPrefix('statistik:pengunjung:');
    res.json({ message: 'Statistik pengunjung web berhasil direset ke 0' });
  } catch (err) {
    console.error('Error resetPengunjung:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.getWisatawan = async (req, res) => {
  try {
    const cacheKey = `statistik:wisatawan:${req.query.tahun || 'latest'}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    // Ambil tahun terbaru dari data resmi yang ada di tabel statistik_kunjungan
    const [yearRows] = await db.query('SELECT MAX(CAST(tahun AS UNSIGNED)) as latestYear FROM statistik_kunjungan');
    const tahun = req.query.tahun || (yearRows[0]?.latestYear ? String(yearRows[0].latestYear) : '2024');

    const [sumRows] = await db.query(
      'SELECT SUM(domestik) as total_domestik, SUM(mancanegara) as total_mancanegara FROM statistik_kunjungan WHERE tahun = ?',
      [tahun]
    );

    const domestic = Number(sumRows[0]?.total_domestik || 0);
    const international = Number(sumRows[0]?.total_mancanegara || 0);
    const total = domestic + international;

    // Perbandingan dengan tahun sebelumnya untuk persentase pertumbuhan resmi
    const tahunLalu = String(Number(tahun) - 1);
    const [prevRows] = await db.query(
      'SELECT SUM(domestik) as total_domestik, SUM(mancanegara) as total_mancanegara FROM statistik_kunjungan WHERE tahun = ?',
      [tahunLalu]
    );
    const prevTotal = Number(prevRows[0]?.total_domestik || 0) + Number(prevRows[0]?.total_mancanegara || 0);
    const growth = prevTotal > 0 ? Number((((total - prevTotal) / prevTotal) * 100).toFixed(2)) : 0;

    const payload = {
      tahun,
      domestic,
      international,
      total,
      growth,
      prevTahun: prevTotal > 0 ? tahunLalu : null
    };
    cache.set(cacheKey, payload, 300000);
    res.json(payload);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const IKM_UNSUR_META = [
  { kode: 'U1', nama: 'Persyaratan' },
  { kode: 'U2', nama: 'Sistem, Mekanisme, dan Prosedur' },
  { kode: 'U3', nama: 'Waktu Penyelesaian' },
  { kode: 'U4', nama: 'Biaya/Tarif' },
  { kode: 'U5', nama: 'Produk Spesifikasi Jenis Pelayanan' },
  { kode: 'U6', nama: 'Kompetensi Pelaksana' },
  { kode: 'U7', nama: 'Perilaku Pelaksana' },
  { kode: 'U8', nama: 'Penanganan Pengaduan, Saran dan Masukan' },
  { kode: 'U9', nama: 'Sarana dan Prasarana' }
];

const SKM_LAYANAN_LIST = [
  {
    slug: 'kepegawaian',
    judul: 'Layanan Kepegawaian dan Persuratan',
    subjudul: 'Penyediaan Akses Informasi Kepegawaian'
  },
  {
    slug: 'hki',
    judul: 'Survey Fasilitasi Pendaftaran Hak Kekayaan Intelektual',
    subjudul: 'Fasilitasi Pendaftaran Hak Kekayaan Intelektual'
  },
  {
    slug: 'pusat-informasi',
    judul: 'Survey Penyelenggaraan Pusat Informasi Pariwisata',
    subjudul: 'Penyelenggaraan Pusat Informasi Pariwisata'
  },
  {
    slug: 'jodjokodi',
    judul: 'survei penyewaan gedung Jodjokodi convention centre',
    subjudul: 'Penyewaan Gedung Kesenian'
  }
];

const getPredikatIKM = (nilai) => {
  if (!nilai || nilai <= 0) return 'BELUM ADA RESPONDEN';
  if (nilai >= 88.31) return 'SANGAT BAIK';
  if (nilai >= 76.61) return 'BAIK';
  if (nilai >= 65.00) return 'KURANG BAIK';
  return 'TIDAK BAIK';
};

let skmSchemaReady = false;
const ensureSkmTable = async () => {
  if (skmSchemaReady) return;
  await db.query(`
    CREATE TABLE IF NOT EXISTS skm_responden (
      id INT AUTO_INCREMENT PRIMARY KEY,
      layanan_slug VARCHAR(80) NOT NULL,
      nama_layanan VARCHAR(255) NOT NULL,
      tanggal_layanan DATE NOT NULL,
      jenis_kelamin VARCHAR(30) DEFAULT '',
      pendidikan VARCHAR(80) NOT NULL,
      usia INT NOT NULL,
      pekerjaan VARCHAR(100) NOT NULL,
      disabilitas TINYINT(1) DEFAULT 0,
      jenis_disabilitas VARCHAR(255) DEFAULT '',
      u1 DECIMAL(4,2) NOT NULL,
      u2 DECIMAL(4,2) NOT NULL,
      u3 DECIMAL(4,2) NOT NULL,
      u4 DECIMAL(4,2) NOT NULL,
      u5 DECIMAL(4,2) NOT NULL,
      u6 DECIMAL(4,2) NOT NULL,
      u7 DECIMAL(4,2) NOT NULL,
      u8 DECIMAL(4,2) NOT NULL,
      u9 DECIMAL(4,2) NOT NULL,
      ipak_1 TINYINT DEFAULT NULL,
      ipak_2 TINYINT DEFAULT NULL,
      ipak_3 TINYINT DEFAULT NULL,
      ipak_4 TINYINT DEFAULT NULL,
      ipak_5 TINYINT DEFAULT NULL,
      nilai_ikm DECIMAL(6,3) NOT NULL,
      nilai_ipak DECIMAL(6,3) DEFAULT NULL,
      kepercayaan_pusat TINYINT DEFAULT NULL,
      kepercayaan_daerah TINYINT DEFAULT NULL,
      setuju_data_pribadi TINYINT(1) DEFAULT 0,
      nama_responden VARCHAR(150) DEFAULT '',
      email_responden VARCHAR(150) DEFAULT '',
      telp_responden VARCHAR(50) DEFAULT '',
      detail_jawaban JSON DEFAULT NULL,
      saran TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_skm_layanan (layanan_slug),
      INDEX idx_skm_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // Migrasi aman jika tabel sudah pernah dibuat sebelumnya
  const [cols] = await db.query('SHOW COLUMNS FROM skm_responden');
  const colNames = new Set(cols.map((c) => c.Field));
  const alters = [];
  if (!colNames.has('jenis_disabilitas')) alters.push("ADD COLUMN jenis_disabilitas VARCHAR(255) DEFAULT '' AFTER disabilitas");
  if (!colNames.has('ipak_1')) alters.push('ADD COLUMN ipak_1 TINYINT DEFAULT NULL AFTER u9');
  if (!colNames.has('ipak_2')) alters.push('ADD COLUMN ipak_2 TINYINT DEFAULT NULL AFTER ipak_1');
  if (!colNames.has('ipak_3')) alters.push('ADD COLUMN ipak_3 TINYINT DEFAULT NULL AFTER ipak_2');
  if (!colNames.has('ipak_4')) alters.push('ADD COLUMN ipak_4 TINYINT DEFAULT NULL AFTER ipak_3');
  if (!colNames.has('ipak_5')) alters.push('ADD COLUMN ipak_5 TINYINT DEFAULT NULL AFTER ipak_4');
  if (!colNames.has('nilai_ipak')) alters.push('ADD COLUMN nilai_ipak DECIMAL(6,3) DEFAULT NULL AFTER nilai_ikm');
  if (!colNames.has('kepercayaan_pusat')) alters.push('ADD COLUMN kepercayaan_pusat TINYINT DEFAULT NULL AFTER nilai_ipak');
  if (!colNames.has('kepercayaan_daerah')) alters.push('ADD COLUMN kepercayaan_daerah TINYINT DEFAULT NULL AFTER kepercayaan_pusat');
  if (!colNames.has('setuju_data_pribadi')) alters.push('ADD COLUMN setuju_data_pribadi TINYINT(1) DEFAULT 0 AFTER kepercayaan_daerah');
  if (!colNames.has('nama_responden')) alters.push("ADD COLUMN nama_responden VARCHAR(150) DEFAULT '' AFTER setuju_data_pribadi");
  if (!colNames.has('email_responden')) alters.push("ADD COLUMN email_responden VARCHAR(150) DEFAULT '' AFTER nama_responden");
  if (!colNames.has('telp_responden')) alters.push("ADD COLUMN telp_responden VARCHAR(50) DEFAULT '' AFTER email_responden");
  if (!colNames.has('detail_jawaban')) alters.push('ADD COLUMN detail_jawaban JSON DEFAULT NULL AFTER telp_responden');
  // Pastikan u1..u9 DECIMAL(4,2) untuk rata-rata 2 pertanyaan per unsur (misal 3.50)
  for (let i = 1; i <= 9; i++) {
    const c = cols.find((x) => x.Field === `u${i}`);
    if (c && !String(c.Type).toLowerCase().startsWith('decimal')) {
      alters.push(`MODIFY COLUMN u${i} DECIMAL(4,2) NOT NULL`);
    }
  }
  if (alters.length > 0) {
    await db.query(`ALTER TABLE skm_responden ${alters.join(', ')}`);
  }
  skmSchemaReady = true;
};

exports.getIKM = async (req, res) => {
  try {
    const cached = cache.get('statistik:ikm');
    if (cached) return res.json(cached);

    await ensureSkmTable();
    const [[agg]] = await db.query(`
      SELECT
        COUNT(*) AS totalResponden,
        AVG(u1) AS avg_u1, AVG(u2) AS avg_u2, AVG(u3) AS avg_u3,
        AVG(u4) AS avg_u4, AVG(u5) AS avg_u5, AVG(u6) AS avg_u6,
        AVG(u7) AS avg_u7, AVG(u8) AS avg_u8, AVG(u9) AS avg_u9,
        AVG(nilai_ipak) AS avg_ipak,
        AVG(kepercayaan_pusat) AS avg_pusat,
        AVG(kepercayaan_daerah) AS avg_daerah
      FROM skm_responden
    `);

    const totalResponden = Number(agg?.totalResponden || 0);
    const [layananRows] = await db.query(`
      SELECT
        layanan_slug,
        COUNT(*) AS responden,
        AVG(nilai_ikm) AS avg_ikm,
        AVG(nilai_ipak) AS avg_ipak
      FROM skm_responden
      GROUP BY layanan_slug
    `);
    const layananMap = new Map(layananRows.map((r) => [r.layanan_slug, r]));
    const perLayanan = SKM_LAYANAN_LIST.map((lay) => {
      const hit = layananMap.get(lay.slug);
      const avgIkm = hit ? Number(Number(hit.avg_ikm).toFixed(2)) : 0;
      const avgIpak = hit && hit.avg_ipak != null ? Number(Number(hit.avg_ipak).toFixed(2)) : 0;
      return {
        ...lay,
        responden: hit ? Number(hit.responden) : 0,
        nilai: avgIkm,
        nilaiIpak: avgIpak,
        predikat: getPredikatIKM(avgIkm)
      };
    });

    const [recentRows] = await db.query(`
      SELECT id, layanan_slug, nama_layanan, tanggal_layanan, pendidikan, usia, pekerjaan,
             disabilitas, jenis_disabilitas, nilai_ikm, nilai_ipak, kepercayaan_pusat, kepercayaan_daerah,
             nama_responden, saran, created_at
      FROM skm_responden
      ORDER BY created_at DESC
      LIMIT 15
    `);

    let nilai = 0;
    const unsur = IKM_UNSUR_META.map((item, idx) => {
      const avg = Number(agg?.[`avg_u${idx + 1}`] || 0);
      return {
        kode: item.kode,
        nama: item.nama,
        nrr: totalResponden > 0 ? Number(avg.toFixed(3)) : 0,
        nilai: totalResponden > 0 ? Number((avg * 25).toFixed(2)) : 0
      };
    });

    if (totalResponden > 0) {
      const sumNrr = unsur.reduce((acc, u) => acc + u.nrr, 0);
      nilai = Number(((sumNrr / 9) * 25).toFixed(3));
    }

    const payload = {
      nilai,
      predikat: getPredikatIKM(nilai),
      nilaiIpak: totalResponden > 0 && agg?.avg_ipak != null ? Number(Number(agg.avg_ipak).toFixed(2)) : 0,
      kepercayaanPusat: totalResponden > 0 && agg?.avg_pusat != null ? Number(Number(agg.avg_pusat).toFixed(2)) : 0,
      kepercayaanDaerah: totalResponden > 0 && agg?.avg_daerah != null ? Number(Number(agg.avg_daerah).toFixed(2)) : 0,
      totalResponden,
      tahun: new Date().getFullYear(),
      sumber: 'by_system',
      unsur,
      perLayanan,
      recentResponden: recentRows
    };

    cache.set('statistik:ikm', payload, 30000);
    res.json(payload);
  } catch (err) {
    console.error('Gagal membaca IKM otomatis:', err.message);
    res.status(500).json({ message: 'Gagal memuat data IKM otomatis' });
  }
};

const isLikert4 = (v) => Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= 4;

exports.submitSKM = async (req, res) => {
  const body = req.body || {};
  const {
    layanan_slug,
    tanggal_layanan,
    jenis_kelamin = '',
    pendidikan,
    usia,
    pekerjaan,
    disabilitas = false,
    jenis_disabilitas = [],
    jawaban = null,
    kepercayaan_pusat,
    kepercayaan_daerah,
    setuju_data_pribadi = false,
    nama_responden = '',
    email_responden = '',
    telp_responden = '',
    saran = ''
  } = body;

  const layanan = SKM_LAYANAN_LIST.find((l) => l.slug === layanan_slug);
  if (!layanan) {
    return res.status(400).json({ message: 'Pilih salah satu dari 4 jenis layanan resmi terlebih dahulu.' });
  }
  if (!tanggal_layanan || !/^\d{4}-\d{2}-\d{2}$/.test(String(tanggal_layanan))) {
    return res.status(400).json({ message: 'Tanggal menerima layanan wajib diisi.' });
  }
  if (!pendidikan || !String(pendidikan).trim()) {
    return res.status(400).json({ message: 'Pendidikan wajib dipilih.' });
  }
  const cleanUsia = Number(usia);
  if (!Number.isInteger(cleanUsia) || cleanUsia < 10 || cleanUsia > 110) {
    return res.status(400).json({ message: 'Usia harus berupa angka valid (10 - 110 tahun).' });
  }
  if (!pekerjaan || !String(pekerjaan).trim()) {
    return res.status(400).json({ message: 'Pekerjaan wajib dipilih.' });
  }

  // Mendukung format lengkap 17 bagian skm.go.id (jawaban: { u1_1..u9_2, ipak_1..ipak_5 })
  let uScores = [];
  let ipakScores = [null, null, null, null, null];
  let detailJson = null;

  if (jawaban && typeof jawaban === 'object') {
    const reqKeys = [
      'u1_1', 'u1_2',
      'u2_1', 'u2_2',
      'u3_1',
      'u4_1',
      'u5_1',
      'u6_1', 'u6_2',
      'u7_1', 'u7_2',
      'u8_1',
      'u9_1', 'u9_2',
      'ipak_1', 'ipak_2', 'ipak_3', 'ipak_4', 'ipak_5'
    ];
    for (const k of reqKeys) {
      if (!isLikert4(jawaban[k])) {
        return res.status(400).json({ message: 'Seluruh pertanyaan penilaian (Bagian 3 - Bagian 16) wajib diisi.' });
      }
    }
    const n = (k) => Number(jawaban[k]);
    uScores = [
      Number(((n('u1_1') + n('u1_2')) / 2).toFixed(2)),
      Number(((n('u2_1') + n('u2_2')) / 2).toFixed(2)),
      n('u3_1'),
      n('u4_1'),
      n('u5_1'),
      Number(((n('u6_1') + n('u6_2')) / 2).toFixed(2)),
      Number(((n('u7_1') + n('u7_2')) / 2).toFixed(2)),
      n('u8_1'),
      Number(((n('u9_1') + n('u9_2')) / 2).toFixed(2))
    ];
    ipakScores = [n('ipak_1'), n('ipak_2'), n('ipak_3'), n('ipak_4'), n('ipak_5')];
    detailJson = JSON.stringify(jawaban);
  } else {
    const rawU = [body.u1, body.u2, body.u3, body.u4, body.u5, body.u6, body.u7, body.u8, body.u9].map(Number);
    if (rawU.some((s) => !Number.isFinite(s) || s < 1 || s > 4)) {
      return res.status(400).json({ message: 'Seluruh 9 unsur penilaian (U1 - U9) wajib diisi dengan skala 1 sampai 4.' });
    }
    uScores = rawU;
  }

  const cleanSaran = String(saran || '').trim().slice(0, 1500);
  if (!cleanSaran) {
    return res.status(400).json({ message: 'Kritik dan Saran wajib diisi pada Bagian 17.' });
  }

  const kp = kepercayaan_pusat != null ? Number(kepercayaan_pusat) : null;
  const kd = kepercayaan_daerah != null ? Number(kepercayaan_daerah) : null;
  if (kp != null && (!Number.isInteger(kp) || kp < 1 || kp > 10)) {
    return res.status(400).json({ message: 'Tingkat kepercayaan pemerintah pusat harus skala 1 - 10.' });
  }
  if (kd != null && (!Number.isInteger(kd) || kd < 1 || kd > 10)) {
    return res.status(400).json({ message: 'Tingkat kepercayaan pemerintah daerah harus skala 1 - 10.' });
  }

  const nilaiIkmResponden = Number(((uScores.reduce((a, b) => a + b, 0) / 9) * 25).toFixed(3));
  const nilaiIpakResponden =
    ipakScores[0] != null
      ? Number(((ipakScores.reduce((a, b) => a + b, 0) / 5) * 25).toFixed(3))
      : null;

  const cleanJenisDisabilitas = disabilitas
    ? (Array.isArray(jenis_disabilitas) ? jenis_disabilitas.join(', ') : String(jenis_disabilitas || '')).slice(0, 255)
    : '';

  try {
    await ensureSkmTable();
    await db.query(
      `INSERT INTO skm_responden
        (layanan_slug, nama_layanan, tanggal_layanan, jenis_kelamin, pendidikan, usia, pekerjaan,
         disabilitas, jenis_disabilitas,
         u1, u2, u3, u4, u5, u6, u7, u8, u9,
         ipak_1, ipak_2, ipak_3, ipak_4, ipak_5,
         nilai_ikm, nilai_ipak, kepercayaan_pusat, kepercayaan_daerah,
         setuju_data_pribadi, nama_responden, email_responden, telp_responden,
         detail_jawaban, saran)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        layanan.slug,
        `${layanan.judul} - ${layanan.subjudul}`,
        tanggal_layanan,
        String(jenis_kelamin || '').trim().slice(0, 30),
        String(pendidikan).trim().slice(0, 80),
        cleanUsia,
        String(pekerjaan).trim().slice(0, 100),
        disabilitas ? 1 : 0,
        cleanJenisDisabilitas,
        ...uScores,
        ...ipakScores,
        nilaiIkmResponden,
        nilaiIpakResponden,
        kp,
        kd,
        setuju_data_pribadi ? 1 : 0,
        setuju_data_pribadi ? String(nama_responden || '').trim().slice(0, 150) : '',
        setuju_data_pribadi ? String(email_responden || '').trim().slice(0, 150) : '',
        setuju_data_pribadi ? String(telp_responden || '').trim().slice(0, 50) : '',
        detailJson,
        cleanSaran
      ]
    );
    cache.delByPrefix('statistik:');
    res.status(201).json({
      message: 'Terima kasih! Penilaian SKM Anda berhasil disimpan dan langsung memperbarui Nilai IKM secara otomatis.',
      nilaiResponden: nilaiIkmResponden,
      nilaiIpakResponden,
      predikatResponden: getPredikatIKM(nilaiIkmResponden)
    });
  } catch (err) {
    console.error('Gagal menyimpan SKM:', err.message);
    res.status(500).json({ message: 'Gagal menyimpan survei SKM.' });
  }
};

exports.updateIKM = async (req, res) => {
  return res.status(403).json({
    message: 'Nilai IKM dihitung otomatis by system dari survei masyarakat (SKM) dan tidak dapat diubah secara manual oleh admin.'
  });
};
