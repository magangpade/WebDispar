const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

exports.login = async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: 'Username dan password wajib diisi' });
  }
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE username = ? LIMIT 1', [username]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Username atau password salah' });
    }

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: 'Username atau password salah' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Terjadi kesalahan saat proses login' });
  }
};

exports.register = async (req, res) => {
  const { username, password, role } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: 'Username dan password wajib diisi' });
  }
  try {
    const [existing] = await db.query('SELECT id FROM users WHERE username = ? LIMIT 1', [username.trim()]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Username sudah digunakan' });
    }
    const hashed = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username.trim(), hashed, role || 'admin']);
    res.status(201).json({ message: 'User berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, username, role, created_at FROM users ORDER BY id ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateUserPassword = async (req, res) => {
  const { password, role } = req.body || {};
  try {
    if (password && password.length >= 6) {
      const hashed = await bcrypt.hash(password, 10);
      await db.query('UPDATE users SET password = ?, role = COALESCE(?, role) WHERE id = ?', [hashed, role || null, req.params.id]);
    } else if (role) {
      await db.query('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
    } else {
      return res.status(400).json({ message: 'Password minimal 6 karakter' });
    }
    res.json({ message: 'Akun admin berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  if (String(req.user?.id) === String(req.params.id)) {
    return res.status(400).json({ message: 'Tidak dapat menghapus akun yang sedang login' });
  }
  try {
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'Akun admin berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};