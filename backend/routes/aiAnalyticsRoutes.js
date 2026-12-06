const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/aiAnalyticsController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

// Publik: Sistem Rekomendasi Wisata Cerdas (AI Content-Based TF-IDF + Cosine Similarity)
router.post('/rekomendasi', ctrl.getRekomendasiWisata);

// Publik/Admin: Klasifikasi Sentimen & Prioritas Pesan (AI Multinomial Naive Bayes)
router.post('/sentimen', ctrl.analyzeSentiment);

// Admin: Ringkasan Hasil Data Mining (K-Means 13 Kabupaten + Forecasting 2026) & Evaluasi AI
router.get('/analytics-summary', verifyToken, isAdmin, ctrl.getAnalyticsSummary);

module.exports = router;
