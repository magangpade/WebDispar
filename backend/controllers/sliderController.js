const db = require('../config/db');
const cache = require('../utils/cache');

let sliderTableEnsured = false;
async function ensureSliderTable() {
  if (sliderTableEnsured) return;
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS slider (
        id INT AUTO_INCREMENT PRIMARY KEY,
        judul VARCHAR(255) DEFAULT '',
        gambar VARCHAR(255) NOT NULL,
        link_url VARCHAR(500) NULL DEFAULT NULL,
        urutan INT DEFAULT 1,
        aktif TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    const [cols] = await db.query("SHOW COLUMNS FROM slider LIKE 'link_url'");
    if (cols.length === 0) {
      await db.query('ALTER TABLE slider ADD COLUMN link_url VARCHAR(500) NULL DEFAULT NULL AFTER gambar');
    }
    sliderTableEnsured = true;
  } catch (err) {
    console.warn('[WARN] ensureSliderTable:', err.message);
  }
}

exports.getAll = async (req, res) => {
  try {
    await ensureSliderTable();
    const cached = cache.get('slider:all');
    if (cached) return res.json(cached);
    const [rows] = await db.query('SELECT * FROM slider ORDER BY urutan ASC, created_at DESC');
    cache.set('slider:all', rows, 300000);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getActive = async (req, res) => {
  try {
    await ensureSliderTable();
    const cached = cache.get('slider:active');
    if (cached) return res.json(cached);
    const [rows] = await db.query('SELECT * FROM slider WHERE aktif = 1 ORDER BY urutan ASC');
    cache.set('slider:active', rows, 300000);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  const { judul, urutan, link_url } = req.body;
  const gambar = req.file ? req.file.filename : null;
  if (!gambar) {
    return res.status(400).json({ message: 'Gambar slider wajib diunggah' });
  }
  const cleanLink = typeof link_url === 'string' && link_url.trim() ? link_url.trim() : null;
  try {
    await ensureSliderTable();
    await db.query('INSERT INTO slider (judul, gambar, link_url, urutan, aktif) VALUES (?, ?, ?, ?, 1)', [
      judul || '',
      gambar,
      cleanLink,
      parseInt(urutan) || 1
    ]);
    cache.delByPrefix('slider:');
    res.status(201).json({ message: 'Slider berhasil ditambahkan' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggle = async (req, res) => {
  const { aktif } = req.body;
  try {
    await db.query('UPDATE slider SET aktif = ? WHERE id = ?', [aktif ? 1 : 0, req.params.id]);
    cache.delByPrefix('slider:');
    res.json({ message: 'Status slider berhasil diubah' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  const { judul, urutan, aktif, gambar_lama, link_url } = req.body;
  try {
    await ensureSliderLinkColumn();
    const [rows] = await db.query('SELECT * FROM slider WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Slider tidak ditemukan' });
    }
    const current = rows[0];
    const gambar = req.file ? req.file.filename : (gambar_lama || current.gambar);
    const nextAktif = aktif !== undefined ? (aktif === '1' || aktif === 1 || aktif === true || aktif === 'Aktif' ? 1 : 0) : current.aktif;
    const nextLink = link_url !== undefined ? (typeof link_url === 'string' && link_url.trim() ? link_url.trim() : null) : current.link_url;
    await db.query(
      'UPDATE slider SET judul = ?, urutan = ?, aktif = ?, gambar = ?, link_url = ? WHERE id = ?',
      [judul ?? current.judul, parseInt(urutan, 10) || current.urutan, nextAktif, gambar, nextLink, req.params.id]
    );
    cache.delByPrefix('slider:');
    res.json({ message: 'Slider berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    await db.query('DELETE FROM slider WHERE id = ?', [req.params.id]);
    cache.delByPrefix('slider:');
    res.json({ message: 'Slider berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
