const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { getPengunjung, trackVisitor, resetPengunjung, getIKM, submitSKM, updateIKM, getWisatawan } = require('../controllers/statistikController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

const skmSubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Terlalu banyak pengiriman survei dari perangkat ini. Silakan coba lagi beberapa saat.' }
});

router.get('/pengunjung', getPengunjung);
router.post('/track', trackVisitor);
router.delete('/pengunjung/reset', verifyToken, isAdmin, resetPengunjung);
router.get('/ikm', getIKM);
router.post('/skm', skmSubmitLimiter, submitSKM);
router.put('/ikm', verifyToken, isAdmin, updateIKM);
router.get('/wisatawan', getWisatawan);

module.exports = router;