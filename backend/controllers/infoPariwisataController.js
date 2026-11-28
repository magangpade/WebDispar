const db = require('../config/db');
const cache = require('../utils/cache');

// DTW
exports.getDTW = async (req, res) => {
  try {
    const { kabupaten } = req.query;
    let query = 'SELECT * FROM dtw';
    let params = [];
    if (kabupaten) {
      query += ' WHERE kabupaten = ?';
      params.push(kabupaten);
    }
    query += ' ORDER BY created_at DESC';
    const [rows] = await db.query(query, params);
    res.json(rows);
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
    if (kabupaten) {
      query += ' WHERE kabupaten = ?';
      params.push(kabupaten);
    }
    query += ' ORDER BY created_at DESC';
    const [rows] = await db.query(query, params);
    res.json(rows);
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

// Data Hunian Hotel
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
    res.status(201).json({ message: 'Data Hunian berhasil dibuat' });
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
    await db.query('UPDATE data_hunian SET judul=?, deskripsi=?, file=? WHERE id=?', [judul ?? current.judul, deskripsi ?? current.deskripsi, file, req.params.id]);
    res.json({ message: 'Data Hunian berhasil diupdate' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteDataHunian = async (req, res) => {
  try {
    await db.query('DELETE FROM data_hunian WHERE id = ?', [req.params.id]);
    res.json({ message: 'Data Hunian berhasil dihapus' });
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
    res.json({ message: 'Data Hunian berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteDataHunian = async (req, res) => {
  try {
    await db.query('DELETE FROM data_hunian WHERE id = ?', [req.params.id]);
    res.json({ message: 'Data Hunian berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Statistik Kunjungan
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
    query += " ORDER BY tahun DESC, FIELD(bulan, 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember') ASC";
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

exports.createStatistikKunjungan = async (req, res) => {
  const { tahun, bulan, domestik, mancanegara } = req.body;
  try {
    await db.query('INSERT INTO statistik_kunjungan (tahun, bulan, domestik, mancanegara) VALUES (?, ?, ?, ?)', [tahun, bulan, Number(domestik) || 0, Number(mancanegara) || 0]);
    res.status(201).json({ message: 'Data Statistik Kunjungan berhasil ditambahkan' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateStatistikKunjungan = async (req, res) => {
  const { tahun, bulan, domestik, mancanegara } = req.body;
  try {
    await db.query('UPDATE statistik_kunjungan SET tahun=?, bulan=?, domestik=?, mancanegara=? WHERE id=?', [tahun, bulan, Number(domestik) || 0, Number(mancanegara) || 0, req.params.id]);
    res.json({ message: 'Data Statistik Kunjungan berhasil diupdate' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteStatistikKunjungan = async (req, res) => {
  try {
    await db.query('DELETE FROM statistik_kunjungan WHERE id = ?', [req.params.id]);
    res.json({ message: 'Data Statistik Kunjungan berhasil dihapus' });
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