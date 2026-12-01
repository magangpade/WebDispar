const express = require('express');
const router = express.Router();
const {
  getDTW, getDTWById, createDTW, updateDTW, deleteDTW,
  getDesaWisata, getDesaWisataById, createDesaWisata, updateDesaWisata, deleteDesaWisata,
  getPaketWisata, createPaketWisata, updatePaketWisata, deletePaketWisata,
  getKalenderEvent, createKalenderEvent, updateKalenderEvent, deleteKalenderEvent,
  getDataHunian, createDataHunian, updateDataHunian, deleteDataHunian,
  getStatistikHunianTahun, getStatistikHunian, createStatistikHunian, updateStatistikHunian, deleteStatistikHunian,
  getStatistikKunjungan, getStatistikTahun, createStatistikKunjungan, updateStatistikKunjungan, deleteStatistikKunjungan,
  getStatistikDokumen, createStatistikDokumen, updateStatistikDokumen, deleteStatistikDokumen,
  getEkonomiKreatif, createEkonomiKreatif, updateEkonomiKreatif, deleteEkonomiKreatif,
  getSumberDaya, createSumberDaya, updateSumberDaya, deleteSumberDaya
} = require('../controllers/infoPariwisataController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.get('/dtw', getDTW);
router.get('/dtw/:id', getDTWById);
router.post('/dtw', verifyToken, isAdmin, upload.single('gambar'), createDTW);
router.put('/dtw/:id', verifyToken, isAdmin, upload.single('gambar'), updateDTW);
router.delete('/dtw/:id', verifyToken, isAdmin, deleteDTW);

router.get('/desa-wisata', getDesaWisata);
router.get('/desa-wisata/:id', getDesaWisataById);
router.post('/desa-wisata', verifyToken, isAdmin, upload.single('gambar'), createDesaWisata);
router.put('/desa-wisata/:id', verifyToken, isAdmin, upload.single('gambar'), updateDesaWisata);
router.delete('/desa-wisata/:id', verifyToken, isAdmin, deleteDesaWisata);

router.get('/paket-wisata', getPaketWisata);
router.post('/paket-wisata', verifyToken, isAdmin, upload.fields([{ name: 'gambar', maxCount: 1 }, { name: 'file_pdf', maxCount: 1 }]), createPaketWisata);
router.put('/paket-wisata/:id', verifyToken, isAdmin, upload.fields([{ name: 'gambar', maxCount: 1 }, { name: 'file_pdf', maxCount: 1 }]), updatePaketWisata);
router.delete('/paket-wisata/:id', verifyToken, isAdmin, deletePaketWisata);

router.get('/kalender-event', getKalenderEvent);
router.post('/kalender-event', verifyToken, isAdmin, upload.single('gambar'), createKalenderEvent);
router.put('/kalender-event/:id', verifyToken, isAdmin, upload.single('gambar'), updateKalenderEvent);
router.delete('/kalender-event/:id', verifyToken, isAdmin, deleteKalenderEvent);

router.get('/data-hunian', getDataHunian);
router.post('/data-hunian', verifyToken, isAdmin, upload.single('file'), createDataHunian);
router.put('/data-hunian/:id', verifyToken, isAdmin, upload.single('file'), updateDataHunian);
router.delete('/data-hunian/:id', verifyToken, isAdmin, deleteDataHunian);

router.get('/statistik-hunian/tahun', getStatistikHunianTahun);
router.get('/statistik-hunian', getStatistikHunian);
router.post('/statistik-hunian', verifyToken, isAdmin, createStatistikHunian);
router.put('/statistik-hunian/:id', verifyToken, isAdmin, updateStatistikHunian);
router.delete('/statistik-hunian/:id', verifyToken, isAdmin, deleteStatistikHunian);

router.get('/statistik-kunjungan/dokumen', getStatistikDokumen);
router.post('/statistik-kunjungan/dokumen', verifyToken, isAdmin, upload.single('file'), createStatistikDokumen);
router.put('/statistik-kunjungan/dokumen/:id', verifyToken, isAdmin, upload.single('file'), updateStatistikDokumen);
router.delete('/statistik-kunjungan/dokumen/:id', verifyToken, isAdmin, deleteStatistikDokumen);

router.get('/statistik-kunjungan/tahun', getStatistikTahun);
router.get('/statistik-kunjungan', getStatistikKunjungan);
router.post('/statistik-kunjungan', verifyToken, isAdmin, createStatistikKunjungan);
router.put('/statistik-kunjungan/:id', verifyToken, isAdmin, updateStatistikKunjungan);
router.delete('/statistik-kunjungan/:id', verifyToken, isAdmin, deleteStatistikKunjungan);

router.get('/ekonomi-kreatif', getEkonomiKreatif);
router.post('/ekonomi-kreatif', verifyToken, isAdmin, upload.single('file'), createEkonomiKreatif);
router.put('/ekonomi-kreatif/:id', verifyToken, isAdmin, upload.single('file'), updateEkonomiKreatif);
router.delete('/ekonomi-kreatif/:id', verifyToken, isAdmin, deleteEkonomiKreatif);

router.get('/sumber-daya', getSumberDaya);
router.post('/sumber-daya', verifyToken, isAdmin, upload.single('file'), createSumberDaya);
router.put('/sumber-daya/:id', verifyToken, isAdmin, upload.single('file'), updateSumberDaya);
router.delete('/sumber-daya/:id', verifyToken, isAdmin, deleteSumberDaya);

module.exports = router;