const db = require('../config/db');
const cache = require('../utils/cache');

const RENCANA_TTL_MS = 5 * 60 * 1000;

exports.getAll = async (req, res) => {
  try {
    const cacheKey = 'rencana_terbit:all';
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);
    const [rows] = await db.query('SELECT * FROM rencana_terbit ORDER BY jadwal_rilis DESC');
    cache.set(cacheKey, rows, RENCANA_TTL_MS);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const normalizeStatus = (s) => (s === 'Rilis' || s === 'Terbit' ? 'Rilis' : 'Belum Rilis');

exports.create = async (req, res) => {
  const { judul, jadwal_rilis, status } = req.body;
  try {
    await db.query('INSERT INTO rencana_terbit (judul, jadwal_rilis, status) VALUES (?, ?, ?)', [judul, jadwal_rilis, normalizeStatus(status)]);
    cache.delByPrefix('rencana_terbit:');
    res.status(201).json({ message: 'Rencana Terbit berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  const { judul, jadwal_rilis, status } = req.body;
  try {
    await db.query('UPDATE rencana_terbit SET judul=?, jadwal_rilis=?, status=? WHERE id=?', [judul, jadwal_rilis, normalizeStatus(status), req.params.id]);
    cache.delByPrefix('rencana_terbit:');
    res.json({ message: 'Rencana Terbit berhasil diupdate' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    await db.query('DELETE FROM rencana_terbit WHERE id = ?', [req.params.id]);
    cache.delByPrefix('rencana_terbit:');
    res.json({ message: 'Rencana Terbit berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};