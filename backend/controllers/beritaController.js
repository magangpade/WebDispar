const db = require('../config/db');
const cache = require('../utils/cache');

const BERITA_LIST_TTL_MS = 60 * 1000;
const BERITA_DETAIL_TTL_MS = 60 * 1000;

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

exports.getAll = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;
    const q = (req.query.q || '').trim().slice(0, 120);
    const isAuthed = Boolean(req.headers.authorization);
    const wantFull = isAuthed || (req.query.full === '1' && limit <= 10);

    const cacheKey = !wantFull ? `berita:list:${page}:${limit}:${q.toLowerCase()}` : null;
    if (cacheKey) {
      const cached = cache.get(cacheKey);
      if (cached) return res.json(cached);
    }

    let whereClause = '';
    const params = [];
    if (q) {
      whereClause = ' WHERE judul LIKE ? OR konten LIKE ?';
      const like = `%${q}%`;
      params.push(like, like);
    }

    const selectCols = wantFull
      ? 'id, judul, slug, konten, gambar, tanggal, penulis, kategori, dilihat'
      : 'id, judul, slug, LEFT(konten, 450) AS konten, gambar, tanggal, penulis, kategori, dilihat';

    const [rows] = await db.query(
      `SELECT ${selectCols} FROM berita${whereClause} ORDER BY tanggal DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    const [[{ total }]] = await db.query(`SELECT COUNT(*) as total FROM berita${whereClause}`, params);
    const payload = { data: rows, total, page, totalPages: Math.max(1, Math.ceil(total / limit)) };

    if (cacheKey) {
      cache.set(cacheKey, payload, BERITA_LIST_TTL_MS);
    }
    res.json(payload);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getBySlug = async (req, res) => {
  try {
    const slug = String(req.params.slug || '').trim();
    const cacheKey = `berita:slug:${slug}`;
    let article = cache.get(cacheKey);

    if (!article) {
      const [rows] = await db.query('SELECT * FROM berita WHERE slug = ? LIMIT 1', [slug]);
      if (rows.length === 0) return res.status(404).json({ message: 'Berita tidak ditemukan' });
      article = rows[0];
      cache.set(cacheKey, article, BERITA_DETAIL_TTL_MS);
    }

    if (!isLocalRequest(req)) {
      db.query('UPDATE berita SET dilihat = dilihat + 1 WHERE id = ?', [article.id]).catch(() => {});
    }
    res.json(article);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const slugifyText = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || `berita-${Date.now()}`;

async function ensureUniqueSlug(rawSlug, excludeId = null) {
  const base = slugifyText(rawSlug);
  let candidate = base;
  let counter = 2;
  while (counter <= 50) {
    const query = excludeId
      ? 'SELECT id FROM berita WHERE slug = ? AND id <> ? LIMIT 1'
      : 'SELECT id FROM berita WHERE slug = ? LIMIT 1';
    const params = excludeId ? [candidate, excludeId] : [candidate];
    const [existing] = await db.query(query, params);
    if (existing.length === 0) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return `${base}-${Date.now()}`;
}

exports.create = async (req, res) => {
  const { judul, slug, konten, tanggal, penulis, kategori } = req.body;
  if (!judul || !String(judul).trim()) {
    return res.status(400).json({ message: 'Judul berita wajib diisi' });
  }
  const gambar = req.file ? req.file.filename : null;
  const safeTanggal = tanggal && String(tanggal).trim()
    ? String(tanggal).trim()
    : new Date().toISOString().slice(0, 10);
  try {
    const uniqueSlug = await ensureUniqueSlug(slug || judul);
    await db.query(
      'INSERT INTO berita (judul, slug, konten, gambar, tanggal, penulis, kategori) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [judul.trim(), uniqueSlug, konten || '', gambar, safeTanggal, penulis || 'Admin', kategori || 'WARTA PARIWISATA']
    );
    cache.delByPrefix('berita:');
    res.status(201).json({ message: 'Berita berhasil dibuat', slug: uniqueSlug });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Slug berita sudah digunakan. Silakan ubah judul atau slug.' });
    }
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  const { judul, slug, konten, tanggal, penulis, kategori, gambar_lama } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM berita WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Berita tidak ditemukan' });
    const current = rows[0];
    const gambar = req.file ? req.file.filename : (gambar_lama !== undefined ? (gambar_lama || null) : current.gambar);
    const nextSlug = slug !== undefined && String(slug).trim()
      ? await ensureUniqueSlug(slug, req.params.id)
      : current.slug;
    const nextTanggal = tanggal !== undefined && String(tanggal).trim()
      ? String(tanggal).trim()
      : current.tanggal;
    await db.query(
      'UPDATE berita SET judul=?, slug=?, konten=?, gambar=?, tanggal=?, penulis=?, kategori=? WHERE id=?',
      [
        judul ?? current.judul,
        nextSlug,
        konten ?? current.konten,
        gambar,
        nextTanggal,
        penulis ?? current.penulis,
        kategori ?? current.kategori,
        req.params.id,
      ]
    );
    cache.delByPrefix('berita:');
    res.json({ message: 'Berita berhasil diupdate', slug: nextSlug });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Slug berita sudah digunakan oleh berita lain.' });
    }
    res.status(500).json({ message: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    await db.query('DELETE FROM berita WHERE id = ?', [req.params.id]);
    cache.delByPrefix('berita:');
    res.json({ message: 'Berita berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};