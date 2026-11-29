const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const {
  getKategori, createKategori, updateKategori, deleteKategori,
  getAllItems, getItemsByKategori, createItem, updateItem, deleteItem,
  getRegulasi, createRegulasi, updateRegulasi, deleteRegulasi,
  getSK, createSK, updateSK, deleteSK,
  getLaporanTahunan,
  getPermohonan, createPermohonan, updatePermohonan, deletePermohonan,
  getKeberatan, createKeberatan, updateKeberatan, deleteKeberatan,
  getSurvey, createSurvey, updateSurvey, deleteSurvey, markSurveyRead, getFormNotifications,
  getBerkala
} = require('../controllers/ppidController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const publicFormLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { message: 'Terlalu banyak pengiriman formulir. Silakan coba lagi beberapa saat.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.get('/kategori', getKategori);
router.post('/kategori', verifyToken, isAdmin, createKategori);
router.put('/kategori/:id', verifyToken, isAdmin, updateKategori);
router.delete('/kategori/:id', verifyToken, isAdmin, deleteKategori);
router.get('/berkala', getBerkala);
router.get('/items', getAllItems);
router.get('/items/:kategoriId', getItemsByKategori);
router.post('/items', verifyToken, isAdmin, upload.single('file'), createItem);
router.put('/items/:id', verifyToken, isAdmin, upload.single('file'), updateItem);
router.delete('/items/:id', verifyToken, isAdmin, deleteItem);
router.get('/regulasi', getRegulasi);
router.post('/regulasi', verifyToken, isAdmin, upload.single('file'), createRegulasi);
router.put('/regulasi/:id', verifyToken, isAdmin, upload.single('file'), updateRegulasi);
router.delete('/regulasi/:id', verifyToken, isAdmin, deleteRegulasi);
router.get('/sk', getSK);
router.post('/sk', verifyToken, isAdmin, upload.single('file'), createSK);
router.put('/sk/:id', verifyToken, isAdmin, upload.single('file'), updateSK);
router.delete('/sk/:id', verifyToken, isAdmin, deleteSK);
router.get('/laporan-tahunan', getLaporanTahunan);
router.get('/permohonan', verifyToken, isAdmin, getPermohonan);
router.post('/permohonan', publicFormLimiter, createPermohonan);
router.put('/permohonan/:id', verifyToken, isAdmin, updatePermohonan);
router.delete('/permohonan/:id', verifyToken, isAdmin, deletePermohonan);
router.get('/keberatan', verifyToken, isAdmin, getKeberatan);
router.post('/keberatan', publicFormLimiter, createKeberatan);
router.put('/keberatan/:id', verifyToken, isAdmin, updateKeberatan);
router.delete('/keberatan/:id', verifyToken, isAdmin, deleteKeberatan);
router.get('/notifications', verifyToken, isAdmin, getFormNotifications);
router.get('/survey', verifyToken, isAdmin, getSurvey);
router.post('/survey', publicFormLimiter, createSurvey);
router.post('/survey/mark-read', verifyToken, isAdmin, markSurveyRead);
router.put('/survey/:id', verifyToken, isAdmin, updateSurvey);
router.delete('/survey/:id', verifyToken, isAdmin, deleteSurvey);

module.exports = router;