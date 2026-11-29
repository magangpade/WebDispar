const express = require('express');
const router = express.Router();
const { getPengunjung, trackVisitor, resetPengunjung, getIKM, updateIKM, getWisatawan } = require('../controllers/statistikController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

router.get('/pengunjung', getPengunjung);
router.post('/track', trackVisitor);
router.delete('/pengunjung/reset', verifyToken, isAdmin, resetPengunjung);
router.get('/ikm', getIKM);
router.put('/ikm', verifyToken, isAdmin, updateIKM);
router.get('/wisatawan', getWisatawan);

module.exports = router;