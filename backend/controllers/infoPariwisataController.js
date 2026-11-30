const db = require('../config/db');
const cache = require('../utils/cache');

// DTW
exports.getDTW = async (req, res) => {
  try {
    const { kabupaten } = req.query;
    let query = 'SELECT * FROM dtw';
    let params = [];
    if (kabupaten && kabupaten !== 'Semua' && kabupaten !== 'All') {
      query += ' WHERE LOWER(kabupaten) = LOWER(?)';
      params.push(kabupaten);
    }
    query += ' ORDER BY created_at DESC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getDTWById = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE dtw SET dilihat = COALESCE(dilihat, 0) + 1 WHERE id = ?', [id]);
    const [rows] = await db.query('SELECT * FROM dtw WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Destinasi wisata tidak ditemukan' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createDTW = async (req, res) => {
  const { kabupaten, judul, deskripsi } = req.body;
  const gambar = req.file ? req.file.filename : null;
  try {
    await db.query('INSERT INTO dtw (kabupaten, judul, deskripsi, gambar) VALUES (?, ?, ?, ?)', [kabupaten, judul, deskripsi, gambar]);
    res.status(201).json({ message: 'DTW berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateDTW = async (req, res) => {
  const { kabupaten, judul, deskripsi } = req.body;
  const gambar = req.file ? req.file.filename : req.body.gambar_lama;
  try {
    await db.query('UPDATE dtw SET kabupaten=?, judul=?, deskripsi=?, gambar=? WHERE id=?', [kabupaten, judul, deskripsi, gambar, req.params.id]);
    res.json({ message: 'DTW berhasil diupdate' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteDTW = async (req, res) => {
  try {
    await db.query('DELETE FROM dtw WHERE id = ?', [req.params.id]);
    res.json({ message: 'DTW berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Desa Wisata
exports.getDesaWisata = async (req, res) => {
  try {
    const { kabupaten } = req.query;
    let query = 'SELECT * FROM desa_wisata';
    let params = [];
    if (kabupaten && kabupaten !== 'Semua' && kabupaten !== 'All') {
      query += ' WHERE LOWER(kabupaten) = LOWER(?)';
      params.push(kabupaten);
    }
    query += ' ORDER BY created_at DESC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getDesaWisataById = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE desa_wisata SET dilihat = COALESCE(dilihat, 0) + 1 WHERE id = ?', [id]);
    const [rows] = await db.query('SELECT * FROM desa_wisata WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Desa wisata tidak ditemukan' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createDesaWisata = async (req, res) => {
  const { kabupaten, nama, deskripsi } = req.body;
  const gambar = req.file ? req.file.filename : null;
  try {
    await db.query('INSERT INTO desa_wisata (kabupaten, nama, deskripsi, gambar) VALUES (?, ?, ?, ?)', [kabupaten, nama, deskripsi, gambar]);
    res.status(201).json({ message: 'Desa Wisata berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateDesaWisata = async (req, res) => {
  const { kabupaten, nama, deskripsi } = req.body;
  const gambar = req.file ? req.file.filename : req.body.gambar_lama;
  try {
    await db.query('UPDATE desa_wisata SET kabupaten=?, nama=?, deskripsi=?, gambar=? WHERE id=?', [kabupaten, nama, deskripsi, gambar, req.params.id]);
    res.json({ message: 'Desa Wisata berhasil diupdate' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteDesaWisata = async (req, res) => {
  try {
    await db.query('DELETE FROM desa_wisata WHERE id = ?', [req.params.id]);
    res.json({ message: 'Desa Wisata berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Paket Wisata
exports.getPaketWisata = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM paket_wisata ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createPaketWisata = async (req, res) => {
  const { judul, deskripsi } = req.body;
  const gambar = req.files?.gambar?.[0]?.filename || (req.file ? req.file.filename : null);
  const file_pdf = req.files?.file_pdf?.[0]?.filename || null;
  try {
    await db.query('INSERT INTO paket_wisata (judul, deskripsi, gambar, file_pdf) VALUES (?, ?, ?, ?)', [judul, deskripsi, gambar, file_pdf]);
    res.status(201).json({ message: 'Paket Wisata berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updatePaketWisata = async (req, res) => {
  const { judul, deskripsi, gambar_lama, file_pdf_lama } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM paket_wisata WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Paket Wisata tidak ditemukan' });
    const current = rows[0];
    const gambar = req.files?.gambar?.[0]?.filename || gambar_lama || current.gambar;
    const file_pdf = req.files?.file_pdf?.[0]?.filename || file_pdf_lama || current.file_pdf;
    await db.query('UPDATE paket_wisata SET judul=?, deskripsi=?, gambar=?, file_pdf=? WHERE id=?', [
      judul ?? current.judul, deskripsi ?? current.deskripsi, gambar, file_pdf, req.params.id
    ]);
    res.json({ message: 'Paket Wisata berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deletePaketWisata = async (req, res) => {
  try {
    await db.query('DELETE FROM paket_wisata WHERE id = ?', [req.params.id]);
    res.json({ message: 'Paket Wisata berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Kalender Event
exports.getKalenderEvent = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM kalender_event ORDER BY tanggal DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createKalenderEvent = async (req, res) => {
  const { judul, tanggal, lokasi, deskripsi } = req.body;
  const gambar = req.file ? req.file.filename : null;
  try {
    await db.query('INSERT INTO kalender_event (judul, tanggal, lokasi, deskripsi, gambar) VALUES (?, ?, ?, ?, ?)', [judul, tanggal, lokasi, deskripsi, gambar]);
    res.status(201).json({ message: 'Event berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateKalenderEvent = async (req, res) => {
  const { judul, tanggal, lokasi, deskripsi, gambar_lama } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM kalender_event WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Event tidak ditemukan' });
    const current = rows[0];
    const gambar = req.file ? req.file.filename : (gambar_lama || current.gambar);
    await db.query('UPDATE kalender_event SET judul=?, tanggal=?, lokasi=?, deskripsi=?, gambar=? WHERE id=?', [judul ?? current.judul, tanggal ?? current.tanggal, lokasi ?? current.lokasi, deskripsi ?? current.deskripsi, gambar, req.params.id]);
    res.json({ message: 'Event berhasil diupdate' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteKalenderEvent = async (req, res) => {
  try {
    await db.query('DELETE FROM kalender_event WHERE id = ?', [req.params.id]);
    res.json({ message: 'Event berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateKalenderEvent = async (req, res) => {
  const { judul, tanggal, lokasi, deskripsi, gambar_lama } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM kalender_event WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Event tidak ditemukan' });
    const current = rows[0];
    const gambar = req.file ? req.file.filename : (gambar_lama || current.gambar);
    await db.query('UPDATE kalender_event SET judul=?, tanggal=?, lokasi=?, deskripsi=?, gambar=? WHERE id=?', [
      judul ?? current.judul, tanggal ?? current.tanggal, lokasi ?? current.lokasi, deskripsi ?? current.deskripsi, gambar, req.params.id
    ]);
    res.json({ message: 'Event berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteKalenderEvent = async (req, res) => {
  try {
    await db.query('DELETE FROM kalender_event WHERE id = ?', [req.params.id]);
    res.json({ message: 'Event berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Data Hunian Hotel (Dokumen PDF + Statistik Hunian Bulanan)
let hunianStatTableReady = false;
const DEFAULT_STATISTIK_HUNIAN_2025 = [
  { tahun: '2025', bulan: 'Januari', tpk_bintang: 42.15, tpk_non_bintang: 28.40, rata_lama_menginap: 1.52, jumlah_tamu: 41250 },
  { tahun: '2025', bulan: 'Februari', tpk_bintang: 43.80, tpk_non_bintang: 29.10, rata_lama_menginap: 1.55, jumlah_tamu: 39820 },
  { tahun: '2025', bulan: 'Maret', tpk_bintang: 40.65, tpk_non_bintang: 27.35, rata_lama_menginap: 1.48, jumlah_tamu: 37910 },
  { tahun: '2025', bulan: 'April', tpk_bintang: 49.90, tpk_non_bintang: 34.20, rata_lama_menginap: 1.71, jumlah_tamu: 52480 },
  { tahun: '2025', bulan: 'Mei', tpk_bintang: 47.30, tpk_non_bintang: 31.85, rata_lama_menginap: 1.63, jumlah_tamu: 46720 },
  { tahun: '2025', bulan: 'Juni', tpk_bintang: 48.10, tpk_non_bintang: 32.50, rata_lama_menginap: 1.66, jumlah_tamu: 48310 },
  { tahun: '2025', bulan: 'Juli', tpk_bintang: 46.95, tpk_non_bintang: 31.40, rata_lama_menginap: 1.62, jumlah_tamu: 47190 },
  { tahun: '2025', bulan: 'Agustus', tpk_bintang: 48.55, tpk_non_bintang: 33.10, rata_lama_menginap: 1.68, jumlah_tamu: 49640 },
  { tahun: '2025', bulan: 'September', tpk_bintang: 45.20, tpk_non_bintang: 30.60, rata_lama_menginap: 1.59, jumlah_tamu: 44870 },
  { tahun: '2025', bulan: 'Oktober', tpk_bintang: 46.40, tpk_non_bintang: 31.25, rata_lama_menginap: 1.61, jumlah_tamu: 46210 },
  { tahun: '2025', bulan: 'November', tpk_bintang: 47.85, tpk_non_bintang: 32.15, rata_lama_menginap: 1.65, jumlah_tamu: 48950 },
  { tahun: '2025', bulan: 'Desember', tpk_bintang: 50.91, tpk_non_bintang: 35.80, rata_lama_menginap: 1.78, jumlah_tamu: 56340 },
];

async function ensureStatistikHunianTable() {
  if (hunianStatTableReady) return;
  await db.query(`
    CREATE TABLE IF NOT EXISTS statistik_hunian (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tahun VARCHAR(10) NOT NULL,
      bulan VARCHAR(20) NOT NULL,
      tpk_bintang DECIMAL(5,2) NOT NULL DEFAULT 0,
      tpk_non_bintang DECIMAL(5,2) NOT NULL DEFAULT 0,
      rata_lama_menginap DECIMAL(4,2) NOT NULL DEFAULT 0,
      jumlah_tamu INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  const [[{ cnt }]] = await db.query('SELECT COUNT(*) AS cnt FROM statistik_hunian');
  if (Number(cnt) === 0) {
    for (const row of DEFAULT_STATISTIK_HUNIAN_2025) {
      await db.query(
        'INSERT INTO statistik_hunian (tahun, bulan, tpk_bintang, tpk_non_bintang, rata_lama_menginap, jumlah_tamu) VALUES (?, ?, ?, ?, ?, ?)',
        [row.tahun, row.bulan, row.tpk_bintang, row.tpk_non_bintang, row.rata_lama_menginap, row.jumlah_tamu]
      );
    }
  }
  hunianStatTableReady = true;
}

exports.getStatistikHunianTahun = async (req, res) => {
  try {
    await ensureStatistikHunianTable();
    const [rows] = await db.query('SELECT DISTINCT tahun FROM statistik_hunian ORDER BY CAST(tahun AS UNSIGNED) DESC');
    res.json(rows.map((r) => r.tahun));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStatistikHunian = async (req, res) => {
  try {
    await ensureStatistikHunianTable();
    const { tahun } = req.query;
    let query = 'SELECT * FROM statistik_hunian';
    const params = [];
    if (tahun) {
      query += ' WHERE tahun = ?';
      params.push(tahun);
    }
    query += " ORDER BY CAST(tahun AS UNSIGNED) DESC, FIELD(bulan, 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember') ASC";
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createStatistikHunian = async (req, res) => {
  const { tahun, bulan, tpk_bintang, tpk_non_bintang, rata_lama_menginap, jumlah_tamu } = req.body || {};
  try {
    await ensureStatistikHunianTable();
    await db.query(
      'INSERT INTO statistik_hunian (tahun, bulan, tpk_bintang, tpk_non_bintang, rata_lama_menginap, jumlah_tamu) VALUES (?, ?, ?, ?, ?, ?)',
      [
        String(tahun || new Date().getFullYear()),
        bulan || 'Januari',
        Number(tpk_bintang) || 0,
        Number(tpk_non_bintang) || 0,
        Number(rata_lama_menginap) || 0,
        Number(jumlah_tamu) || 0,
      ]
    );
    res.status(201).json({ message: 'Data statistik hunian bulanan berhasil ditambahkan' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateStatistikHunian = async (req, res) => {
  const { tahun, bulan, tpk_bintang, tpk_non_bintang, rata_lama_menginap, jumlah_tamu } = req.body || {};
  try {
    await ensureStatistikHunianTable();
    await db.query(
      'UPDATE statistik_hunian SET tahun=?, bulan=?, tpk_bintang=?, tpk_non_bintang=?, rata_lama_menginap=?, jumlah_tamu=? WHERE id=?',
      [
        String(tahun || new Date().getFullYear()),
        bulan || 'Januari',
        Number(tpk_bintang) || 0,
        Number(tpk_non_bintang) || 0,
        Number(rata_lama_menginap) || 0,
        Number(jumlah_tamu) || 0,
        req.params.id,
      ]
    );
    res.json({ message: 'Data statistik hunian bulanan berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteStatistikHunian = async (req, res) => {
  try {
    await ensureStatistikHunianTable();
    await db.query('DELETE FROM statistik_hunian WHERE id = ?', [req.params.id]);
    res.json({ message: 'Data statistik hunian bulanan berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getDataHunian = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM data_hunian ORDER BY id ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createDataHunian = async (req, res) => {
  const { judul, deskripsi } = req.body;
  const file = req.file ? req.file.filename : null;
  try {
    await db.query('INSERT INTO data_hunian (judul, deskripsi, file) VALUES (?, ?, ?)', [judul, deskripsi, file]);
    res.status(201).json({ message: 'Dokumen Data Hunian berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateDataHunian = async (req, res) => {
  const { judul, deskripsi, file_lama } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM data_hunian WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Data Hunian tidak ditemukan' });
    const current = rows[0];
    const file = req.file ? req.file.filename : (file_lama || current.file);
    await db.query('UPDATE data_hunian SET judul=?, deskripsi=?, file=? WHERE id=?', [
      judul ?? current.judul, deskripsi ?? current.deskripsi, file, req.params.id
    ]);
    res.json({ message: 'Dokumen Data Hunian berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteDataHunian = async (req, res) => {
  try {
    await db.query('DELETE FROM data_hunian WHERE id = ?', [req.params.id]);
    res.json({ message: 'Dokumen Data Hunian berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Statistik Kunjungan (Data Bulanan + Dokumen PDF Laporan Resmi)
let statistikDokTableReady = false;
const DEFAULT_STATISTIK_DOKUMEN = [
  {
    tahun: '2025',
    judul: 'Rekapitulasi Kunjungan Wisatawan Tahun 2025',
    deskripsi: 'Laporan resmi rekapitulasi kunjungan wisatawan nusantara & mancanegara Sulawesi Tengah Tahun 2025',
    file: '/images/Wisatawan/Rekap_Kunjungan_Wisatawan_Thn_2025_edit.pdf',
  },
  {
    tahun: '2024',
    judul: 'Analisis Kunjungan Wisatawan Tahun 2024',
    deskripsi: 'Dokumen analisis resmi kunjungan wisatawan Provinsi Sulawesi Tengah Tahun 2024',
    file: '/images/Wisatawan/ANALISIS_KUNJUNGAN_WISATAWAN_2024.pdf',
  },
  {
    tahun: '2023',
    judul: 'Analisis Kunjungan Wisatawan Tahun 2023',
    deskripsi: 'Dokumen analisis data kunjungan wisatawan Provinsi Sulawesi Tengah Tahun 2023',
    file: '/images/Wisatawan/ANALISIS_DATA_KUNJUNGAN_WISATAWAN_TAHUN_2023_1.pdf',
  },
  {
    tahun: '2022',
    judul: 'Analisis Kunjungan Wisatawan Tahun 2022',
    deskripsi: 'Dokumen analisis kunjungan wisatawan Provinsi Sulawesi Tengah Tahun 2022',
    file: '/images/Wisatawan/ANALISIS_KUNJUNGAN_WISATAWAN_TAHUN_2022.pdf',
  },
];

async function ensureStatistikDokumenTable() {
  if (statistikDokTableReady) return;
  await db.query(`
    CREATE TABLE IF NOT EXISTS statistik_kunjungan_dokumen (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tahun VARCHAR(10) NOT NULL,
      judul VARCHAR(255) NOT NULL,
      deskripsi TEXT NULL,
      file VARCHAR(500) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  const [[{ cnt }]] = await db.query('SELECT COUNT(*) AS cnt FROM statistik_kunjungan_dokumen');
  if (Number(cnt) === 0) {
    for (const doc of DEFAULT_STATISTIK_DOKUMEN) {
      await db.query(
        'INSERT INTO statistik_kunjungan_dokumen (tahun, judul, deskripsi, file) VALUES (?, ?, ?, ?)',
        [doc.tahun, doc.judul, doc.deskripsi, doc.file]
      );
    }
  }
  statistikDokTableReady = true;
}

exports.getStatistikDokumen = async (req, res) => {
  try {
    await ensureStatistikDokumenTable();
    const [rows] = await db.query('SELECT * FROM statistik_kunjungan_dokumen ORDER BY CAST(tahun AS UNSIGNED) DESC, id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createStatistikDokumen = async (req, res) => {
  const { tahun, judul, deskripsi } = req.body || {};
  const file = req.file ? req.file.filename : null;
  try {
    await ensureStatistikDokumenTable();
    await db.query(
      'INSERT INTO statistik_kunjungan_dokumen (tahun, judul, deskripsi, file) VALUES (?, ?, ?, ?)',
      [String(tahun || new Date().getFullYear()), judul, deskripsi || '', file]
    );
    res.status(201).json({ message: 'Dokumen PDF Statistik Kunjungan berhasil ditambahkan' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateStatistikDokumen = async (req, res) => {
  const { tahun, judul, deskripsi, file_lama } = req.body || {};
  try {
    await ensureStatistikDokumenTable();
    const [rows] = await db.query('SELECT * FROM statistik_kunjungan_dokumen WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Dokumen tidak ditemukan' });
    const current = rows[0];
    const file = req.file ? req.file.filename : (file_lama || current.file);
    await db.query(
      'UPDATE statistik_kunjungan_dokumen SET tahun=?, judul=?, deskripsi=?, file=? WHERE id=?',
      [tahun ?? current.tahun, judul ?? current.judul, deskripsi ?? current.deskripsi, file, req.params.id]
    );
    res.json({ message: 'Dokumen PDF Statistik Kunjungan berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteStatistikDokumen = async (req, res) => {
  try {
    await ensureStatistikDokumenTable();
    await db.query('DELETE FROM statistik_kunjungan_dokumen WHERE id = ?', [req.params.id]);
    res.json({ message: 'Dokumen PDF Statistik Kunjungan berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStatistikTahun = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT DISTINCT tahun FROM statistik_kunjungan ORDER BY CAST(tahun AS UNSIGNED) DESC');
    res.json(rows.map((r) => r.tahun));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStatistikKunjungan = async (req, res) => {
  try {
    const { tahun } = req.query;
    let query = 'SELECT * FROM statistik_kunjungan';
    let params = [];
    if (tahun) {
      query += ' WHERE tahun = ?';
      params.push(tahun);
    }
    query += " ORDER BY CAST(tahun AS UNSIGNED) DESC, FIELD(bulan, 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember') ASC";
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createStatistikKunjungan = async (req, res) => {
  const { tahun, bulan, domestik, mancanegara } = req.body;
  try {
    await db.query(
      'INSERT INTO statistik_kunjungan (tahun, bulan, domestik, mancanegara) VALUES (?, ?, ?, ?)',
      [tahun, bulan, Number(domestik) || 0, Number(mancanegara) || 0]
    );
    cache.delByPrefix('statistik:');
    res.status(201).json({ message: 'Data statistik kunjungan berhasil ditambahkan' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateStatistikKunjungan = async (req, res) => {
  const { tahun, bulan, domestik, mancanegara } = req.body;
  try {
    await db.query(
      'UPDATE statistik_kunjungan SET tahun=?, bulan=?, domestik=?, mancanegara=? WHERE id=?',
      [tahun, bulan, Number(domestik) || 0, Number(mancanegara) || 0, req.params.id]
    );
    cache.delByPrefix('statistik:');
    res.json({ message: 'Data statistik kunjungan berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteStatistikKunjungan = async (req, res) => {
  try {
    await db.query('DELETE FROM statistik_kunjungan WHERE id = ?', [req.params.id]);
    cache.delByPrefix('statistik:');
    res.json({ message: 'Data statistik kunjungan berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Ekonomi Kreatif
exports.getEkonomiKreatif = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM ekonomi_kreatif ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createEkonomiKreatif = async (req, res) => {
  const { judul, deskripsi } = req.body;
  const file = req.file ? req.file.filename : null;
  try {
    await db.query('INSERT INTO ekonomi_kreatif (judul, deskripsi, file) VALUES (?, ?, ?)', [judul, deskripsi, file]);
    res.status(201).json({ message: 'Ekonomi Kreatif berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateEkonomiKreatif = async (req, res) => {
  const { judul, deskripsi, file_lama } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM ekonomi_kreatif WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Ekonomi Kreatif tidak ditemukan' });
    const current = rows[0];
    const file = req.file ? req.file.filename : (file_lama || current.file);
    await db.query('UPDATE ekonomi_kreatif SET judul=?, deskripsi=?, file=? WHERE id=?', [
      judul ?? current.judul, deskripsi ?? current.deskripsi, file, req.params.id
    ]);
    res.json({ message: 'Ekonomi Kreatif berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteEkonomiKreatif = async (req, res) => {
  try {
    await db.query('DELETE FROM ekonomi_kreatif WHERE id = ?', [req.params.id]);
    res.json({ message: 'Ekonomi Kreatif berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Sumber Daya
exports.getSumberDaya = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM sumber_daya ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createSumberDaya = async (req, res) => {
  const { judul, deskripsi } = req.body;
  const file = req.file ? req.file.filename : null;
  try {
    await db.query('INSERT INTO sumber_daya (judul, deskripsi, file) VALUES (?, ?, ?)', [judul, deskripsi, file]);
    res.status(201).json({ message: 'Sumber Daya berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateSumberDaya = async (req, res) => {
  const { judul, deskripsi, file_lama } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM sumber_daya WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Sumber Daya tidak ditemukan' });
    const current = rows[0];
    const file = req.file ? req.file.filename : (file_lama || current.file);
    await db.query('UPDATE sumber_daya SET judul=?, deskripsi=?, file=? WHERE id=?', [
      judul ?? current.judul, deskripsi ?? current.deskripsi, file, req.params.id
    ]);
    res.json({ message: 'Sumber Daya berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteSumberDaya = async (req, res) => {
  try {
    await db.query('DELETE FROM sumber_daya WHERE id = ?', [req.params.id]);
    res.json({ message: 'Sumber Daya berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};