const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const {
  getAllProfil, getByKategori, getPejabat,
  createProfil, updateProfil, deleteProfil,
  createPejabat, updatePejabat, deletePejabat,
  createPesanKontak, getPesanKontak, updatePesanKontak, deletePesanKontak
} = require('../controllers/profilController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Terlalu banyak pengiriman pesan. Silakan coba lagi beberapa saat.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Specific routes first
router.get('/all', getAllProfil);
router.get('/pejabat', getPejabat);
router.get('/pejabat/all', getPejabat);
const pejabatUpload = upload.fields([
  { name: 'foto', maxCount: 1 },
  { name: 'file_pdf', maxCount: 1 },
]);
router.post('/pejabat', verifyToken, isAdmin, pejabatUpload, createPejabat);
router.put('/pejabat/:id', verifyToken, isAdmin, pejabatUpload, updatePejabat);
router.delete('/pejabat/:id', verifyToken, isAdmin, deletePejabat);
router.post('/pesan', contactLimiter, createPesanKontak);
router.get('/pesan', verifyToken, isAdmin, getPesanKontak);
router.put('/pesan/:id', verifyToken, isAdmin, updatePesanKontak);
router.delete('/pesan/:id', verifyToken, isAdmin, deletePesanKontak);

// Parameterized route after specific routes
const profilUpload = upload.fields([
  { name: 'gambar', maxCount: 1 },
  { name: 'file_pdf', maxCount: 1 },
]);

router.get('/:kategori', getByKategori);
router.post('/', verifyToken, isAdmin, profilUpload, createProfil);
router.put('/:id', verifyToken, isAdmin, profilUpload, updateProfil);
router.delete('/:id', verifyToken, isAdmin, deleteProfil);

module.exports = router;
