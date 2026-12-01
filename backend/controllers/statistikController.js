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

const DEFAULT_IKM = {
  nilai: 89.444,
  predikat: 'SANGAT BAIK',
  unsur: [
    { kode: 'U1', nama: 'Persyaratan', nilai: 3533 },
    { kode: 'U2', nama: 'Prosedur', nilai: 3533 },
    { kode: 'U3', nama: 'Waktu Pelayanan', nilai: 3350 },
    { kode: 'U4', nama: 'Biaya/Tarif', nilai: 3983 },
    { kode: 'U5', nama: 'Produk Layanan', nilai: 3383 },
    { kode: 'U6', nama: 'Kompetensi Pelaksana', nilai: 3600 },
    { kode: 'U7', nama: 'Perilaku Pelaksana', nilai: 3617 },
    { kode: 'U8', nama: 'Sarana dan Prasarana', nilai: 3350 },
    { kode: 'U9', nama: 'Penanganan Pengaduan', nilai: 3850 }
  ]
};

const ensureIkmTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS pengaturan_ikm (
      id INT PRIMARY KEY,
      nilai DECIMAL(6,3) NOT NULL,
      predikat VARCHAR(50) NOT NULL,
      unsur JSON NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
};

exports.getIKM = async (req, res) => {
  try {
    const cached = cache.get('statistik:ikm');
    if (cached) return res.json(cached);

    await ensureIkmTable();
    const [rows] = await db.query('SELECT * FROM pengaturan_ikm WHERE id = 1');
    let payload = DEFAULT_IKM;
    if (rows.length > 0) {
      const row = rows[0];
      const unsur = typeof row.unsur === 'string' ? JSON.parse(row.unsur) : row.unsur;
      payload = {
        nilai: Number(row.nilai),
        predikat: row.predikat,
        unsur: Array.isArray(unsur) ? unsur : DEFAULT_IKM.unsur
      };
    }
    cache.set('statistik:ikm', payload, 300000);
    res.json(payload);
  } catch (err) {
    console.error('Gagal membaca IKM:', err.message);
    res.status(500).json({ message: 'Data IKM gagal dimuat' });
  }
};

exports.updateIKM = async (req, res) => {
  const { nilai, predikat, unsur } = req.body || {};
  const parseNumber = (value) => {
    if (!['number', 'string'].includes(typeof value) || String(value).trim() === '') return NaN;
    return Number(String(value).trim().replace(',', '.'));
  };
  const cleanNilai = parseNumber(nilai);
  const cleanPredikat = String(predikat || '').trim().toUpperCase();
  if (!Number.isFinite(cleanNilai) || cleanNilai < 0 || cleanNilai > 100) {
    return res.status(400).json({ message: 'Nilai IKM harus berupa angka antara 0 dan 100' });
  }
  if (!['SANGAT BAIK', 'BAIK', 'KURANG BAIK', 'TIDAK BAIK'].includes(cleanPredikat)) {
    return res.status(400).json({ message: 'Pilih predikat mutu yang tersedia' });
  }
  if (!Array.isArray(unsur) || unsur.length !== DEFAULT_IKM.unsur.length
    || DEFAULT_IKM.unsur.some((item) => unsur.filter((u) => u?.kode === item.kode).length !== 1)
    || unsur.some((item) => !Number.isFinite(parseNumber(item.nilai)) || parseNumber(item.nilai) < 0)) {
    return res.status(400).json({ message: 'Isi nilai yang valid untuk seluruh unsur U1 sampai U9' });
  }
  const cleanUnsur = DEFAULT_IKM.unsur.map((item) => ({
    ...item, nilai: parseNumber(unsur.find((u) => u.kode === item.kode).nilai),
  }));
  try {
    await ensureIkmTable();
    await db.query(
      `INSERT INTO pengaturan_ikm (id, nilai, predikat, unsur)
       VALUES (1, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
       nilai = VALUES(nilai), predikat = VALUES(predikat), unsur = VALUES(unsur)`,
      [Number(cleanNilai.toFixed(3)), cleanPredikat, JSON.stringify(cleanUnsur)]
    );
    cache.delByPrefix('statistik:');
    res.json({ message: 'Data IKM berhasil diperbarui', data: { nilai: Number(cleanNilai.toFixed(3)), predikat: cleanPredikat, unsur: cleanUnsur } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
