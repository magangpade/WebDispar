const db = require('../config/db');
const cache = require('../utils/cache');

const PROFIL_TTL_MS = 5 * 60 * 1000;

let pejabatPdfColumnEnsured = false;
async function ensurePejabatPdfColumn() {
  if (pejabatPdfColumnEnsured) return;
  const [columns] = await db.query('SHOW COLUMNS FROM pejabat LIKE ?', ['file_pdf']);
  if (!columns.length) await db.query('ALTER TABLE pejabat ADD COLUMN file_pdf VARCHAR(255) NULL AFTER foto');
  pejabatPdfColumnEnsured = true;
}

const VIDEO_LABEL_OPTIONS = ['Profil Daerah', 'Jelajah Desa'];

const DEFAULT_VIDEO_BERANDA = [
  {
    judul: 'Video Pariwisata Sulawesi Tengah',
    label: 'Profil Daerah',
    konten: 'Tonton dokumentasi pariwisata langsung di YouTube.',
    gambar: null,
    file_pdf: 'https://www.youtube.com/watch?v=voGg26hCInU',
  },
  {
    judul: 'Video Desa Wisata Sulawesi Tengah',
    label: 'Jelajah Desa',
    konten: 'Tonton dokumentasi desa wisata langsung di YouTube.',
    gambar: null,
    file_pdf: 'https://www.youtube.com/watch?v=42oGdqocrlw',
  },
];

let profilLabelColumnEnsured = false;
async function ensureProfilLabelColumn() {
  if (profilLabelColumnEnsured) return;
  const [columns] = await db.query('SHOW COLUMNS FROM profil LIKE ?', ['label']);
  if (!columns.length) {
    await db.query('ALTER TABLE profil ADD COLUMN label VARCHAR(100) NULL AFTER judul');
    await db.query(
      "UPDATE profil SET label = CASE WHEN LOWER(COALESCE(judul, '')) LIKE '%desa%' THEN 'Jelajah Desa' ELSE 'Profil Daerah' END WHERE kategori = 'video_beranda' AND (label IS NULL OR label = '')"
    );
    cache.delByPrefix('profil:');
  }
  profilLabelColumnEnsured = true;
}

let videoBerandaEnsured = false;
async function ensureDefaultVideoBeranda() {
  if (videoBerandaEnsured) return;
  try {
    await ensureProfilLabelColumn();
    await db.query(`
      CREATE TABLE IF NOT EXISTS _seed_flags (
        flag_key VARCHAR(80) PRIMARY KEY,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    const [flag] = await db.query(
      'SELECT 1 FROM _seed_flags WHERE flag_key = ? LIMIT 1',
      ['video_beranda_v1']
    );
    if (flag.length === 0) {
      const [existing] = await db.query(
        'SELECT id FROM profil WHERE kategori = ? LIMIT 1',
        ['video_beranda']
      );
      if (existing.length === 0) {
        for (const v of DEFAULT_VIDEO_BERANDA) {
          await db.query(
            'INSERT INTO profil (kategori, judul, label, konten, gambar, file_pdf) VALUES (?, ?, ?, ?, ?, ?)',
            ['video_beranda', v.judul, v.label, v.konten, v.gambar, v.file_pdf]
          );
        }
      }
      await db.query(
        'INSERT IGNORE INTO _seed_flags (flag_key) VALUES (?)',
        ['video_beranda_v1']
      );
    }
    videoBerandaEnsured = true;
  } catch (err) {
    console.warn('[WARN] ensureDefaultVideoBeranda:', err.message);
  }
}

exports.getAllProfil = async (req, res) => {
  try {
    const cacheKey = 'profil:all';
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);
    const [rows] = await db.query('SELECT * FROM profil ORDER BY id DESC');
    cache.set(cacheKey, rows, PROFIL_TTL_MS);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getByKategori = async (req, res) => {
  try {
    const kat = String(req.params.kategori || '').trim();
    if (kat === 'video_beranda') {
      await ensureProfilLabelColumn();
      await ensureDefaultVideoBeranda();
    }
    const cacheKey = `profil:kat:${kat}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);
    const sql =
      kat === 'video_beranda'
        ? 'SELECT * FROM profil WHERE kategori = ? ORDER BY id ASC'
        : 'SELECT * FROM profil WHERE kategori = ?';
    const [rows] = await db.query(sql, [kat]);
    cache.set(cacheKey, rows, PROFIL_TTL_MS);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getPejabat = async (req, res) => {
  try {
    await ensurePejabatPdfColumn();
    const cacheKey = 'profil:pejabat';
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);
    const [rows] = await db.query('SELECT * FROM pejabat ORDER BY urutan ASC');
    cache.set(cacheKey, rows, PROFIL_TTL_MS);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createProfil = async (req, res) => {
  const { kategori, judul, konten, file_pdf, label } = req.body;
  const gambar = req.files?.gambar?.[0]?.filename || req.file?.filename || null;
  const pdfFile = req.files?.file_pdf?.[0]?.filename || (file_pdf ? String(file_pdf).trim() : null);
  try {
    if (kategori === 'video_beranda') {
      await ensureProfilLabelColumn();
      const nextLabel = label ? String(label).trim() : 'Profil Daerah';
      if (!VIDEO_LABEL_OPTIONS.includes(nextLabel)) {
        return res.status(400).json({ message: 'Label video tidak valid' });
      }
      await db.query(
        'INSERT INTO profil (kategori, judul, label, konten, gambar, file_pdf) VALUES (?, ?, ?, ?, ?, ?)',
        [kategori, judul, nextLabel, konten, gambar, pdfFile]
      );
    } else {
      await db.query(
        'INSERT INTO profil (kategori, judul, konten, gambar, file_pdf) VALUES (?, ?, ?, ?, ?)',
        [kategori, judul, konten, gambar, pdfFile]
      );
    }
    cache.delByPrefix('profil:');
    res.status(201).json({ message: 'Profil berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProfil = async (req, res) => {
  const { kategori, judul, konten, file_pdf, file_pdf_lama, gambar_lama, label } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM profil WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Profil tidak ditemukan' });
    const current = rows[0];
    const nextKategori = kategori ?? current.kategori;
    const gambar = req.files?.gambar?.[0]?.filename
      || req.file?.filename
      || (gambar_lama !== undefined ? (gambar_lama || null) : current.gambar);
    const pdfFile = req.files?.file_pdf?.[0]?.filename
      || (file_pdf !== undefined
        ? (String(file_pdf).trim() || null)
        : (file_pdf_lama !== undefined ? (file_pdf_lama || null) : current.file_pdf));

    if (nextKategori === 'video_beranda') {
      await ensureProfilLabelColumn();
      const nextLabel = label !== undefined ? String(label).trim() : (current.label || 'Profil Daerah');
      if (!VIDEO_LABEL_OPTIONS.includes(nextLabel)) {
        return res.status(400).json({ message: 'Label video tidak valid' });
      }
      await db.query(
        'UPDATE profil SET kategori=?, judul=?, label=?, konten=?, gambar=?, file_pdf=? WHERE id=?',
        [
          nextKategori,
          judul ?? current.judul,
          nextLabel,
          konten ?? current.konten,
          gambar,
          pdfFile,
          req.params.id,
        ]
      );
    } else {
      await db.query(
        'UPDATE profil SET kategori=?, judul=?, konten=?, gambar=?, file_pdf=? WHERE id=?',
        [
          nextKategori,
          judul ?? current.judul,
          konten ?? current.konten,
          gambar,
          pdfFile,
          req.params.id,
        ]
      );
    }
    cache.delByPrefix('profil:');
    res.json({ message: 'Profil berhasil diupdate' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteProfil = async (req, res) => {
  try {
    await db.query('DELETE FROM profil WHERE id = ?', [req.params.id]);
    cache.delByPrefix('profil:');
    res.json({ message: 'Profil berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updatePejabat = async (req, res) => {
  const { nama, nip, jabatan, urutan, foto_lama, file_pdf_lama } = req.body;
  try {
    await ensurePejabatPdfColumn();
    const [rows] = await db.query('SELECT * FROM pejabat WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Pejabat tidak ditemukan' });
    const current = rows[0];
    const foto = req.files?.foto?.[0]?.filename || req.file?.filename || (foto_lama !== undefined ? (foto_lama || null) : current.foto);
    const filePdf = req.files?.file_pdf?.[0]?.filename || (file_pdf_lama !== undefined ? (file_pdf_lama || null) : current.file_pdf);
    await db.query('UPDATE pejabat SET nama=?, nip=?, jabatan=?, foto=?, file_pdf=?, urutan=? WHERE id=?', [
      nama ?? current.nama,
      nip ?? current.nip,
      jabatan ?? current.jabatan,
      foto,
      filePdf,
      urutan !== undefined ? (Number(urutan) || 0) : current.urutan,
      req.params.id,
    ]);
    cache.delByPrefix('profil:');
    res.json({ message: 'Pejabat berhasil diupdate' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createPejabat = async (req, res) => {
  const { nama, nip, jabatan, urutan } = req.body;
  const foto = req.files?.foto?.[0]?.filename || null;
  const filePdf = req.files?.file_pdf?.[0]?.filename || null;
  try {
    await ensurePejabatPdfColumn();
    await db.query('INSERT INTO pejabat (nama, nip, jabatan, foto, file_pdf, urutan) VALUES (?, ?, ?, ?, ?, ?)', [nama, nip, jabatan, foto, filePdf, urutan || 0]);
    cache.delByPrefix('profil:');
    res.status(201).json({ message: 'Pejabat berhasil ditambahkan' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deletePejabat = async (req, res) => {
  try {
    await db.query('DELETE FROM pejabat WHERE id = ?', [req.params.id]);
    cache.delByPrefix('profil:');
    res.json({ message: 'Pejabat berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

let pesanColsEnsured = false;
async function ensurePesanKontakTable() {
  if (pesanColsEnsured) return;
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
  `);
  const [cols] = await db.query('SHOW COLUMNS FROM pesan_kontak');
  const names = new Set(cols.map((c) => c.Field));
  if (!names.has('status')) {
    await db.query("ALTER TABLE pesan_kontak ADD COLUMN status VARCHAR(30) DEFAULT 'Baru'");
  }
  if (!names.has('catatan_admin')) {
    await db.query('ALTER TABLE pesan_kontak ADD COLUMN catatan_admin TEXT NULL');
  }
  pesanColsEnsured = true;
}

exports.createPesanKontak = async (req, res) => {
  const { nama, email, subjek, pesan } = req.body || {};
  if (!nama || !email || !subjek || !pesan) {
    return res.status(400).json({ message: 'Semua kolom wajib diisi' });
  }
  try {
    await ensurePesanKontakTable();
    await db.query(
      'INSERT INTO pesan_kontak (nama, email, subjek, pesan, status, catatan_admin) VALUES (?, ?, ?, ?, ?, ?)',
      [nama.trim(), email.trim(), subjek.trim(), pesan.trim(), 'Baru', null]
    );
    res.status(201).json({ message: 'Pesan berhasil dikirim' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getPesanKontak = async (req, res) => {
  try {
    await ensurePesanKontakTable();
    const [rows] = await db.query('SELECT * FROM pesan_kontak ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updatePesanKontak = async (req, res) => {
  const { nama, email, subjek, pesan, status, catatan_admin } = req.body || {};
  try {
    await ensurePesanKontakTable();
    const [rows] = await db.query('SELECT * FROM pesan_kontak WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Pesan kontak tidak ditemukan' });
    const cur = rows[0];
    await db.query(
      'UPDATE pesan_kontak SET nama=?, email=?, subjek=?, pesan=?, status=?, catatan_admin=? WHERE id=?',
      [
        nama ?? cur.nama,
        email ?? cur.email,
        subjek ?? cur.subjek,
        pesan ?? cur.pesan,
        status ?? cur.status ?? 'Baru',
        catatan_admin !== undefined ? catatan_admin : cur.catatan_admin,
        req.params.id,
      ]
    );
    res.json({ message: 'Pesan kontak berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deletePesanKontak = async (req, res) => {
  try {
    await db.query('DELETE FROM pesan_kontak WHERE id = ?', [req.params.id]);
    res.json({ message: 'Pesan kontak berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
