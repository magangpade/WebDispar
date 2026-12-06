const fs = require('fs');
const path = require('path');
const db = require('../config/db');
const cache = require('../utils/cache');

const ANALYTICS_JSON = path.join(__dirname, '../data/analytics_insights.json');
const AI_MODELS_JSON = path.join(__dirname, '../data/ai_models.json');

const DEFAULT_STOPWORDS = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'pada', 'dengan', 'untuk', 'ini', 'itu', 'adalah',
  'sebagai', 'oleh', 'dalam', 'akan', 'juga', 'atau', 'serta', 'dapat', 'bisa', 'ada',
  'tidak', 'tersebut', 'merupakan', 'memiliki', 'salah', 'satu', 'berada', 'terletak',
  'sekitar', 'menjadi', 'lebih', 'sangat', 'karena', 'namun', 'tetapi', 'sehingga', 'agar',
  'para', 'kami', 'kita', 'anda', 'mereka', 'sudah', 'telah', 'masih', 'hanya', 'bagi',
  'saat', 'ketika', 'hingga', 'sampai', 'antara', 'seperti', 'secara', 'lain', 'lainnya',
  'sumber', 'provinsi', 'sulawesi', 'tengah', 'kabupaten', 'kota', 'kecamatan', 'desa',
  'wisata', 'objek', 'destinasi', 'tempat', 'lokasi', 'pengunjung', 'wisatawan', 'menuju',
]);

const ONTOLOGY_TAGS = {
  'Bahari & Pantai': ['pantai', 'laut', 'pulau', 'snorkeling', 'diving', 'terumbu', 'karang', 'pasir', 'teluk', 'ubur', 'bahari', 'togean', 'togian', 'sombori', 'selam', 'perahu'],
  'Alam & Air Terjun': ['air terjun', 'danau', 'gunung', 'hutan', 'cagar', 'alam', 'goa', 'bukit', 'lembah', 'sungai', 'taman nasional', 'trekking', 'saluopa', 'lindu', 'poso'],
  'Budaya & Megalitikum': ['megalit', 'patung', 'sejarah', 'monumen', 'adat', 'tradisional', 'tenun', 'festival', 'budaya', 'suku', 'bajo', 'kerajaan', 'prasejarah', 'palindo', 'nosarara'],
  'Desa Wisata & Ekraf': ['desa wisata', 'tenun', 'kerajinan', 'umkm', 'ekraf', 'homestay', 'kearifan', 'lokal', 'towale', 'malangga', 'tete', 'luk panenteng'],
  'Kuliner & Rekreasi Kota': ['kuliner', 'taman', 'kota', 'kafe', 'rekreasi', 'makan', 'kopi', 'keluarga', 'santai', 'sunset', 'pemandangan', 'olahraga'],
};

let cachedModels = null;
let cachedModelsCheckedAt = 0;
let cachedOfflineAnalytics = null;
let cachedOfflineCheckedAt = 0;
const FILE_CACHE_TTL_MS = 5 * 60 * 1000;

function loadAiModels() {
  const now = Date.now();
  if (cachedModels && now - cachedModelsCheckedAt < FILE_CACHE_TTL_MS) {
    return cachedModels;
  }
  try {
    cachedModels = JSON.parse(fs.readFileSync(AI_MODELS_JSON, 'utf8'));
    cachedModelsCheckedAt = now;
    return cachedModels;
  } catch {
    return cachedModels;
  }
}

function loadOfflineAnalytics() {
  const now = Date.now();
  if (cachedOfflineAnalytics && now - cachedOfflineCheckedAt < FILE_CACHE_TTL_MS) {
    return cachedOfflineAnalytics;
  }
  try {
    if (fs.existsSync(ANALYTICS_JSON)) {
      cachedOfflineAnalytics = JSON.parse(fs.readFileSync(ANALYTICS_JSON, 'utf8'));
      cachedOfflineCheckedAt = now;
    }
    return cachedOfflineAnalytics;
  } catch {
    return cachedOfflineAnalytics;
  }
}

function stripHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-zA-Z0-9#]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text, stopwords = DEFAULT_STOPWORDS) {
  const raw = String(text || '').toLowerCase().match(/[a-z0-9]+/g) || [];
  return raw.filter((t) => t.length > 2 && !stopwords.has(t));
}

function makeNgrams(tokens) {
  const ngrams = [...tokens];
  for (let i = 0; i < tokens.length - 1; i += 1) {
    ngrams.push(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return ngrams;
}

function detectTags(text) {
  const low = String(text || '').toLowerCase();
  const tags = [];
  for (const [tag, kws] of Object.entries(ONTOLOGY_TAGS)) {
    if (kws.some((kw) => low.includes(kw))) tags.push(tag);
  }
  return tags.length > 0 ? tags : ['Alam & Wisata Umum'];
}

function classifySentimentText(text) {
  const models = loadAiModels();
  const clean = stripHtml(text);
  if (!clean) {
    return {
      label: 'Netral',
      confidence: 50,
      probabilities: { Positif: 0.33, Netral: 0.34, 'Keluhan Prioritas': 0.33 },
      matched_features: [],
      model: 'Multinomial Naive Bayes (TF-IDF)',
    };
  }

  const stopwords = models?.stopwords ? new Set(models.stopwords) : DEFAULT_STOPWORDS;
  const tokens = tokenize(clean, stopwords);
  const ngrams = makeNgrams(tokens);

  const nb = models?.naive_bayes_model;
  if (!nb) {
    // Fallback lexicon only if JSON hasn't been generated yet
    const low = clean.toLowerCase();
    const negHits = ['rusak', 'error', 'gagal', 'lambat', 'kecewa', 'macet', 'kotor', 'keluhan', 'buram', 'hilang'].filter((k) => low.includes(k));
    const posHits = ['bagus', 'keren', 'puas', 'terima kasih', 'lengkap', 'cepat', 'indah', 'mantap', 'membantu', 'ramah'].filter((k) => low.includes(k));
    if (negHits.length > posHits.length) {
      return { label: 'Keluhan Prioritas', confidence: 78, matched_features: negHits, model: 'Lexicon Fallback' };
    }
    if (posHits.length > negHits.length) {
      return { label: 'Positif', confidence: 78, matched_features: posHits, model: 'Lexicon Fallback' };
    }
    return { label: 'Netral', confidence: 70, matched_features: [], model: 'Lexicon Fallback' };
  }

  // Build sublinear TF-IDF vector using exact vocabulary & IDF from scikit-learn
  const tfMap = new Map();
  for (const g of ngrams) {
    if (Object.prototype.hasOwnProperty.call(nb.vocabulary, g)) {
      const idx = nb.vocabulary[g];
      tfMap.set(idx, (tfMap.get(idx) || 0) + 1);
    }
  }

  let normSq = 0;
  const tfidfVec = [];
  for (const [idx, count] of tfMap.entries()) {
    const val = (1 + Math.log(count)) * nb.idf[idx];
    tfidfVec.push([idx, val]);
    normSq += val * val;
  }
  const norm = Math.sqrt(normSq) || 1;
  const normalized = tfidfVec.map(([idx, val]) => [idx, val / norm]);

  // Compute Naive Bayes log posterior per class
  const logScores = nb.classes.map((_, cIdx) => {
    let score = nb.class_log_prior[cIdx];
    const featProbs = nb.feature_log_prob[cIdx];
    for (const [idx, weight] of normalized) {
      score += weight * featProbs[idx];
    }
    return score;
  });

  // Softmax with temperature scaling for interpretable confidence calibration
  const maxLog = Math.max(...logScores);
  const exps = logScores.map((s) => Math.exp((s - maxLog) * 2.2));
  const sumExp = exps.reduce((a, b) => a + b, 0) || 1;
  const probs = exps.map((e) => e / sumExp);

  let bestIdx = 0;
  for (let i = 1; i < probs.length; i += 1) {
    if (probs[i] > probs[bestIdx]) bestIdx = i;
  }

  // Identify top matched vocabulary terms for explainability
  const matchedTerms = [];
  for (const g of new Set(ngrams)) {
    if (Object.prototype.hasOwnProperty.call(nb.vocabulary, g)) {
      matchedTerms.push(g);
    }
  }

  const probabilities = {};
  nb.classes.forEach((cls, i) => {
    probabilities[cls] = Number(probs[i].toFixed(4));
  });

  return {
    label: nb.classes[bestIdx],
    confidence: Math.round(probs[bestIdx] * 100),
    probabilities,
    matched_features: matchedTerms.slice(0, 6),
    model: 'Multinomial Naive Bayes (TF-IDF)',
  };
}

// POST /api/ai/rekomendasi — Content-Based Filtering (TF-IDF + Cosine Similarity + Ontology Boost)
exports.getRekomendasiWisata = async (req, res) => {
  try {
    const {
      query = '',
      minat = [],
      kabupaten = '',
      limit = 6,
    } = req.body || {};

    const topK = Math.min(Math.max(Number(limit) || 6, 1), 15);
    const minatArr = Array.isArray(minat) ? minat : [];

    let items = cache.get('ai:corpus');
    if (!items) {
      const [[dtwRows], [desaRows]] = await Promise.all([
        db.query('SELECT id, kabupaten, judul, deskripsi, gambar FROM dtw ORDER BY id DESC'),
        db.query('SELECT id, kabupaten, nama, deskripsi, gambar FROM desa_wisata ORDER BY id DESC'),
      ]);

      items = [
        ...dtwRows.map((r) => ({
          uid: `dtw_${r.id}`,
          id: r.id,
          tipe: 'Daya Tarik Wisata',
          nama: r.judul || '',
          kabupaten: r.kabupaten || '',
          gambar: r.gambar || '',
          deskripsi: stripHtml(r.deskripsi || ''),
        })),
        ...desaRows.map((r) => ({
          uid: `desa_${r.id}`,
          id: r.id,
          tipe: 'Desa Wisata',
          nama: r.nama || '',
          kabupaten: r.kabupaten || '',
          gambar: r.gambar || '',
          deskripsi: stripHtml(r.deskripsi || ''),
        })),
      ].map((it) => {
        const fullText = `${it.nama} ${it.nama} ${it.tipe} ${it.kabupaten} ${it.deskripsi}`;
        return {
          ...it,
          tags: detectTags(fullText),
          ngrams: makeNgrams(tokenize(fullText)),
        };
      });
      cache.set('ai:corpus', items, 120000);
    }

    const filteredItems = kabupaten && kabupaten !== 'Semua'
      ? items.filter((it) => it.kabupaten.toLowerCase() === kabupaten.toLowerCase())
      : items;

    const pool = filteredItems.length > 0 ? filteredItems : items;

    // Expand selected ontology interests into rich semantic query terms
    const minatExpanded = minatArr
      .map((m) => `${m} ${(ONTOLOGY_TAGS[m] || []).join(' ')}`)
      .join(' ');
    const fullQuery = `${query} ${minatExpanded}`.trim();

    if (!fullQuery) {
      return res.json({
        query: '',
        minat: minatArr,
        kabupaten: kabupaten || 'Semua',
        algoritma: 'TF-IDF (1-2 gram, sublinear) + Cosine Similarity + Ontology Boost',
        total_kandidat: pool.length,
        rekomendasi: pool.slice(0, topK).map((it, idx) => ({
          rank: idx + 1,
          id: it.id,
          tipe: it.tipe,
          nama: it.nama,
          kabupaten: it.kabupaten,
          gambar: it.gambar,
          deskripsi: it.deskripsi,
          tags: it.tags,
          cosine_similarity: 0,
          skor_persen: Math.max(78 - idx * 4, 60),
          matched_terms: [],
          alasan: `Destinasi unggulan kategori ${it.tags.join(', ')} di ${it.kabupaten}.`,
        })),
      });
    }

    // Build TF-IDF matrix across corpus + query
    const N = pool.length;
    const dfMap = new Map();
    for (const it of pool) {
      for (const term of new Set(it.ngrams)) {
        dfMap.set(term, (dfMap.get(term) || 0) + 1);
      }
    }

    const idf = (term) => Math.log((N + 1) / ((dfMap.get(term) || 0) + 1)) + 1;

    const toVector = (ngrams) => {
      const tf = new Map();
      for (const t of ngrams) tf.set(t, (tf.get(t) || 0) + 1);
      const vec = new Map();
      let normSq = 0;
      for (const [t, c] of tf.entries()) {
        const w = (1 + Math.log(c)) * idf(t);
        vec.set(t, w);
        normSq += w * w;
      }
      return { vec, norm: Math.sqrt(normSq) || 1 };
    };

    const qNgrams = makeNgrams(tokenize(fullQuery));
    const qVec = toVector(qNgrams);
    const qTermSet = new Set(tokenize(query || fullQuery));

    const scored = pool.map((it) => {
      const dVec = toVector(it.ngrams);
      let dot = 0;
      const matched = [];
      for (const [t, qw] of qVec.vec.entries()) {
        const dw = dVec.vec.get(t);
        if (dw) {
          dot += qw * dw;
          if (!t.includes(' ') && qTermSet.has(t)) matched.push(t);
        }
      }
      const cosine = dot / (qVec.norm * dVec.norm);

      // Ontology tag overlap boost
      const tagMatches = minatArr.filter((m) => it.tags.includes(m));
      const ontologyBoost = minatArr.length > 0 ? (tagMatches.length / minatArr.length) * 0.25 : 0;

      // Exact title / kabupaten phrase bonus
      const qLow = String(query || '').toLowerCase().trim();
      const titleBonus = qLow && it.nama.toLowerCase().includes(qLow) ? 0.22 : 0;
      const combined = cosine + ontologyBoost + titleBonus;

      return {
        ...it,
        cosine_similarity: Number(cosine.toFixed(4)),
        combined_score: combined,
        matched_terms: [...new Set(matched)].slice(0, 6),
        tag_matches: tagMatches,
      };
    });

    scored.sort((a, b) => b.combined_score - a.combined_score);
    const maxScore = Math.max(scored[0]?.combined_score || 0.01, 0.05);

    const rekomendasi = scored.slice(0, topK).map((it, idx) => {
      // Calibrate match percentage cleanly between 52% and 98% relative to best similarity
      const rel = it.combined_score / maxScore;
      const skorPersen = it.combined_score > 0
        ? Math.min(98, Math.max(50, Math.round(52 + rel * 44)))
        : Math.max(45 - idx * 3, 35);

      const reasons = [];
      if (it.matched_terms.length > 0) {
        reasons.push(`kata kunci relevan: ${it.matched_terms.join(', ')}`);
      }
      if (it.tag_matches.length > 0) {
        reasons.push(`sesuai minat ${it.tag_matches.join(' & ')}`);
      }
      if (reasons.length === 0) {
        reasons.push(`kemiripan profil konten (${it.tags.join(', ')})`);
      }

      return {
        rank: idx + 1,
        id: it.id,
        tipe: it.tipe,
        nama: it.nama,
        kabupaten: it.kabupaten,
        gambar: it.gambar,
        deskripsi: it.deskripsi,
        tags: it.tags,
        cosine_similarity: it.cosine_similarity,
        skor_persen: skorPersen,
        matched_terms: it.matched_terms,
        alasan: `Direkomendasikan karena ${reasons.join(' dan ')}.`,
      };
    });

    res.json({
      query,
      minat: minatArr,
      kabupaten: kabupaten || 'Semua',
      algoritma: 'TF-IDF (1-2 gram, sublinear) + Cosine Similarity + Ontology Boost',
      total_kandidat: pool.length,
      rekomendasi,
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghitung rekomendasi wisata', error: err.message });
  }
};

// POST /api/ai/sentimen — Single or Batch Sentiment & Priority Classification
exports.analyzeSentiment = async (req, res) => {
  try {
    const { text, items } = req.body || {};
    if (Array.isArray(items)) {
      const results = items.slice(0, 200).map((it) => ({
        id: it.id,
        ...classifySentimentText(it.text || ''),
      }));
      return res.json({ count: results.length, results });
    }
    if (typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ message: 'Parameter text atau items wajib diisi.' });
    }
    return res.json(classifySentimentText(text));
  } catch (err) {
    res.status(500).json({ message: 'Gagal menganalisis sentimen', error: err.message });
  }
};

const MONTH_MAP = {
  Januari: 1, Februari: 2, Maret: 3, April: 4,
  Mei: 5, Juni: 6, Juli: 7, Agustus: 8,
  September: 9, Oktober: 10, November: 11, Desember: 12,
};
const MONTH_NAMES = Object.keys(MONTH_MAP);

const KABUPATEN_LIST = [
  { name: 'Kota Palu', aliases: ['palu'] },
  { name: 'Kabupaten Donggala', aliases: ['donggala', 'banawa', 'towale', 'tanjung karang'] },
  { name: 'Kabupaten Sigi', aliases: ['sigi', 'lindu', 'palolo', 'kulawi', 'biromaru'] },
  { name: 'Kabupaten Parigi Moutong', aliases: ['parigi', 'moutong', 'tomini'] },
  { name: 'Kabupaten Poso', aliases: ['poso', 'tentena', 'saluopa', 'lore', 'napu', 'bada', 'besoa'] },
  { name: 'Kabupaten Tojo Una-Una', aliases: ['tojo', 'una-una', 'ampana', 'togean', 'togian', 'kadidiri', 'malenge', 'katupat'] },
  { name: 'Kabupaten Banggai', aliases: ['banggai', 'luwuk', 'kilo 5', 'salodik', 'mokokat'] },
  { name: 'Kabupaten Banggai Kepulauan', aliases: ['banggai kepulauan', 'bangkep', 'salakan', 'paisu pok', 'luk panenteng'] },
  { name: 'Kabupaten Banggai Laut', aliases: ['banggai laut', 'balut', 'oyong'] },
  { name: 'Kabupaten Morowali', aliases: ['morowali', 'sombori', 'bungku'] },
  { name: 'Kabupaten Morowali Utara', aliases: ['morowali utara', 'morut', 'kolonodale', 'tana taa'] },
  { name: 'Kabupaten Tolitoli', aliases: ['tolitoli', 'toli-toli', 'malangga', 'galang'] },
  { name: 'Kabupaten Buol', aliases: ['buol'] },
];

function matchesKabupaten(kabName, aliases, rawText) {
  const low = String(rawText || '').toLowerCase();
  if (low.includes(kabName.toLowerCase())) return true;
  if (kabName === 'Kabupaten Banggai') {
    if (low.includes('banggai kepulauan') || low.includes('banggai laut')) {
      return ['luwuk', 'salodik', 'mokokat'].some((a) => low.includes(a));
    }
    return low.includes('banggai') || low.includes('luwuk');
  }
  if (kabName === 'Kabupaten Morowali') {
    if (low.includes('morowali utara')) {
      return ['sombori', 'bungku'].some((a) => low.includes(a));
    }
    return low.includes('morowali') || low.includes('sombori');
  }
  return aliases.some((a) => low.includes(a));
}

function runLiveKMeans3(matrix) {
  const n = matrix.length;
  const dims = matrix[0]?.length || 1;
  // StandardScaler (Z-Score)
  const means = Array(dims).fill(0);
  const stds = Array(dims).fill(1);
  for (let d = 0; d < dims; d += 1) {
    const m = matrix.reduce((acc, row) => acc + row[d], 0) / Math.max(n, 1);
    means[d] = m;
    const variance = matrix.reduce((acc, row) => acc + (row[d] - m) ** 2, 0) / Math.max(n, 1);
    stds[d] = Math.sqrt(variance) || 1;
  }
  const scaled = matrix.map((row) => row.map((v, d) => (v - means[d]) / stds[d]));
  const distSq = (a, b) => a.reduce((acc, v, d) => acc + (v - b[d]) ** 2, 0);

  // Deterministic LCG PRNG + Multi-start K-Means (25 runs, pilih inertia/WCSS terendah seperti scikit-learn!)
  let seed = 42;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  let bestLabels = Array(n).fill(0);
  let bestInertia = Infinity;

  for (let run = 0; run < 25; run += 1) {
    // Pilih 3 titik awal berbeda
    const picked = new Set();
    while (picked.size < Math.min(3, n)) {
      picked.add(Math.floor(nextRand() * n));
    }
    const centroids = [...picked].map((i) => [...scaled[i]]);
    let labels = Array(n).fill(0);

    for (let iter = 0; iter < 50; iter += 1) {
      let changed = false;
      const nextLabels = scaled.map((pt, idx) => {
        let bestC = 0;
        let bestD = Infinity;
        for (let c = 0; c < centroids.length; c += 1) {
          const d = distSq(pt, centroids[c]);
          if (d < bestD) {
            bestD = d;
            bestC = c;
          }
        }
        if (bestC !== labels[idx]) changed = true;
        return bestC;
      });
      labels = nextLabels;
      if (!changed) break;

      for (let c = 0; c < centroids.length; c += 1) {
        const members = scaled.filter((_, idx) => labels[idx] === c);
        if (members.length > 0) {
          centroids[c] = Array.from({ length: dims }, (_, d) =>
            members.reduce((acc, m) => acc + m[d], 0) / members.length
          );
        }
      }
    }

    // Hindari solusi klaster kosong atau singleton ekstrem jika ada solusi non-singleton
    const counts = [0, 1, 2].map((c) => labels.filter((l) => l === c).length);
    const hasSingleton = counts.some((cnt) => cnt < 2);
    const inertia = scaled.reduce((acc, pt, idx) => acc + distSq(pt, centroids[labels[idx]]), 0);
    const effectiveScore = inertia + (hasSingleton ? 12 : 0);

    if (effectiveScore < bestInertia) {
      bestInertia = effectiveScore;
      bestLabels = labels;
    }
  }

  const labels = bestLabels;

  // Silhouette Score
  const dist = (a, b) => Math.sqrt(distSq(a, b));
  let silSum = 0;
  for (let i = 0; i < n; i += 1) {
    const ci = labels[i];
    const same = [];
    const otherMap = new Map();
    for (let j = 0; j < n; j += 1) {
      if (i === j) continue;
      const d = dist(scaled[i], scaled[j]);
      if (labels[j] === ci) same.push(d);
      else {
        if (!otherMap.has(labels[j])) otherMap.set(labels[j], []);
        otherMap.get(labels[j]).push(d);
      }
    }
    const a = same.length ? same.reduce((x, y) => x + y, 0) / same.length : 0;
    let b = Infinity;
    for (const arr of otherMap.values()) {
      const avg = arr.reduce((x, y) => x + y, 0) / arr.length;
      if (avg < b) b = avg;
    }
    if (!Number.isFinite(b)) b = 0;
    const s = Math.max(a, b) > 0 ? (b - a) / Math.max(a, b) : 0;
    silSum += s;
  }
  const silhouette = Number((silSum / Math.max(n, 1)).toFixed(4));
  return { labels, silhouette };
}

// GET /api/ai/analytics-summary — Dihitung REAL-TIME langsung dari MySQL (otomatis adaptif ke tahun & input terbaru!)
exports.getAnalyticsSummary = async (req, res) => {
  try {
    const cachedSummary = cache.get('ai:analytics-summary');
    if (cachedSummary) return res.json(cachedSummary);

    const [
      [kunjunganRows],
      [hunianRows],
      [dtwRows],
      [desaRows],
      [paketRows],
      [eventRows],
      [beritaRows],
    ] = await Promise.all([
      db.query('SELECT tahun, bulan, domestik, mancanegara FROM statistik_kunjungan'),
      db.query('SELECT tahun, bulan, tpk_bintang, tpk_non_bintang, rata_lama_menginap, jumlah_tamu FROM statistik_hunian').catch(() => [[]]),
      db.query('SELECT id, kabupaten, judul, deskripsi FROM dtw'),
      db.query('SELECT id, kabupaten, nama, deskripsi FROM desa_wisata'),
      db.query('SELECT id, judul, deskripsi FROM paket_wisata'),
      db.query('SELECT id, judul, lokasi, deskripsi FROM kalender_event'),
      db.query('SELECT id, judul, LEFT(konten, 600) AS konten FROM berita'),
    ]);

    // 1. LIVE K-MEANS CLUSTERING 13 KABUPATEN/KOTA
    const kabStats = KABUPATEN_LIST.map(({ name, aliases }) => {
      const dtwMatch = dtwRows.filter((x) => String(x.kabupaten || '').trim().toLowerCase() === name.toLowerCase());
      const desaMatch = desaRows.filter((x) => String(x.kabupaten || '').trim().toLowerCase() === name.toLowerCase());
      const paketCnt = paketRows.filter((p) => matchesKabupaten(name, aliases, `${p.judul || ''} ${stripHtml(p.deskripsi)}`)).length;
      const eventCnt = eventRows.filter((e) => matchesKabupaten(name, aliases, `${e.judul || ''} ${e.lokasi || ''} ${stripHtml(e.deskripsi)}`)).length;
      const beritaCnt = beritaRows.filter((b) => matchesKabupaten(name, aliases, `${b.judul || ''} ${stripHtml(b.konten)}`)).length;

      const corpus = [
        ...dtwMatch.map((x) => `${x.judul || ''} ${stripHtml(x.deskripsi)}`),
        ...desaMatch.map((x) => `${x.nama || ''} ${stripHtml(x.deskripsi)}`),
      ].join(' ').toLowerCase();

      const catHits = Object.values(ONTOLOGY_TAGS).filter((kws) => kws.some((kw) => corpus.includes(kw))).length;
      const skorKomposit = Number(
        (dtwMatch.length * 3.0 + desaMatch.length * 4.0 + paketCnt * 2.5 + eventCnt * 3.0 + beritaCnt * 0.25 + catHits * 2.0).toFixed(2)
      );

      return {
        kabupaten: name,
        jumlah_dtw: dtwMatch.length,
        jumlah_desa_wisata: desaMatch.length,
        jumlah_paket: paketCnt,
        jumlah_event: eventCnt,
        eksposur_berita: beritaCnt,
        keragaman_atraksi: catHits,
        skor_komposit: skorKomposit,
      };
    });

    // Gunakan log1p pada eksposur_berita agar outlier 127 berita di Kota Palu tidak mengisolasi klaster jadi 1 kota saja
    const featureMatrix = kabStats.map((k) => [
      k.jumlah_dtw,
      k.jumlah_desa_wisata,
      k.jumlah_paket,
      k.jumlah_event,
      Math.log1p(k.eksposur_berita),
      k.keragaman_atraksi,
    ]);
    const { labels: kmLabels, silhouette: liveSilhouette } = runLiveKMeans3(featureMatrix);

    // Urutkan 3 klaster berdasarkan rata-rata skor komposit (tertinggi = unggulan)
    const clusterMeans = [0, 1, 2].map((c) => {
      const members = kabStats.filter((_, i) => kmLabels[i] === c);
      const avg = members.length ? members.reduce((a, b) => a + b.skor_komposit, 0) / members.length : -1;
      return { c, avg };
    }).sort((a, b) => b.avg - a.avg);

    const tierByCluster = {
      [clusterMeans[0].c]: { tier: 'unggulan', label: 'Wilayah Unggulan' },
      [clusterMeans[1].c]: { tier: 'berkembang', label: 'Wilayah Berkembang' },
      [clusterMeans[2].c]: { tier: 'prioritas', label: 'Perlu Dorongan Promosi' },
    };

    const kabClustered = kabStats.map((k, idx) => ({
      ...k,
      klaster_tier: tierByCluster[kmLabels[idx]]?.tier || 'berkembang',
      klaster_label: tierByCluster[kmLabels[idx]]?.label || 'Wilayah Berkembang',
    }));

    // 2. LIVE DYNAMIC-YEAR FORECASTING (otomatis mendeteksi tahun terbaru di DB -> prediksi tahun berikutnya!)
    const normalizedVisits = kunjunganRows
      .map((r) => ({
        tahun: Number(r.tahun),
        bulan: String(r.bulan || '').trim(),
        bulan_num: MONTH_MAP[String(r.bulan || '').trim()] || 0,
        domestik: Number(r.domestik) || 0,
        mancanegara: Number(r.mancanegara) || 0,
      }))
      .filter((r) => r.tahun > 2000 && r.bulan_num >= 1 && r.bulan_num <= 12)
      .sort((a, b) => (a.tahun - b.tahun) || (a.bulan_num - b.bulan_num));

    const years = [...new Set(normalizedVisits.map((r) => r.tahun))].sort((a, b) => a - b);
    const minYear = years[0] || new Date().getFullYear();
    const latestYear = years[years.length - 1] || new Date().getFullYear();
    const prevYear = years.length >= 2 ? years[years.length - 2] : latestYear;
    const forecastYear = latestYear + 1;

    // Agregasi tahunan
    const yearlySummary = years.map((yr) => {
      const rowsYr = normalizedVisits.filter((r) => r.tahun === yr);
      return {
        tahun: yr,
        total_domestik: rowsYr.reduce((a, b) => a + b.domestik, 0),
        total_mancanegara: rowsYr.reduce((a, b) => a + b.mancanegara, 0),
        jumlah_bulan: rowsYr.length,
      };
    });

    // Hitung profil musiman per bulan dari seluruh tahun di database
    const seasonalProfile = MONTH_NAMES.map((mName, idx) => {
      const mNum = idx + 1;
      const mRows = normalizedVisits.filter((r) => r.bulan_num === mNum);
      const avgDom = mRows.length ? mRows.reduce((a, b) => a + b.domestik, 0) / mRows.length : 0;
      const avgMan = mRows.length ? mRows.reduce((a, b) => a + b.mancanegara, 0) / mRows.length : 0;
      return { bulan: mName, bulan_num: mNum, avg_dom: avgDom, avg_man: avgMan, avg_total: avgDom + avgMan };
    });

    const sortedSeason = [...seasonalProfile].sort((a, b) => b.avg_total - a.avg_total);
    const peakMonths = sortedSeason.slice(0, 3).map((x) => x.bulan);
    const lowMonths = sortedSeason.slice(-3).reverse().map((x) => x.bulan);

    // Hitung pertumbuhan YoY teredam (damped YoY factor antara 2 tahun penuh terakhir)
    const latestRows = normalizedVisits.filter((r) => r.tahun === latestYear);
    const prevRows = normalizedVisits.filter((r) => r.tahun === prevYear);
    const latestAvgDom = latestRows.length ? latestRows.reduce((a, b) => a + b.domestik, 0) / latestRows.length : 0;
    const prevAvgDom = prevRows.length ? prevRows.reduce((a, b) => a + b.domestik, 0) / prevRows.length : latestAvgDom || 1;
    const latestAvgMan = latestRows.length ? latestRows.reduce((a, b) => a + b.mancanegara, 0) / latestRows.length : 0;
    const prevAvgMan = prevRows.length ? prevRows.reduce((a, b) => a + b.mancanegara, 0) / prevRows.length : latestAvgMan || 1;

    const yoyDom = Math.min(1.15, Math.max(1.03, latestAvgDom / Math.max(prevAvgDom, 1)));
    const yoyMan = Math.min(1.18, Math.max(1.02, latestAvgMan / Math.max(prevAvgMan, 1)));

    const overallSeasonalAvgDom = seasonalProfile.reduce((a, b) => a + b.avg_dom, 0) / 12 || 1;
    const overallSeasonalAvgMan = seasonalProfile.reduce((a, b) => a + b.avg_man, 0) / 12 || 1;

    const historicalBaseYear = [];
    const forecastNextYear = MONTH_NAMES.map((mName, idx) => {
      const mNum = idx + 1;
      const curRow = latestRows.find((r) => r.bulan_num === mNum);
      const prevRow = prevRows.find((r) => r.bulan_num === mNum);
      const seasonalIdxDom = seasonalProfile[idx].avg_dom / overallSeasonalAvgDom;
      const seasonalIdxMan = seasonalProfile[idx].avg_man / overallSeasonalAvgMan;

      const baseDom = curRow ? curRow.domestik : (prevRow ? prevRow.domestik : latestAvgDom * seasonalIdxDom);
      const baseMan = curRow ? curRow.mancanegara : (prevRow ? prevRow.mancanegara : latestAvgMan * seasonalIdxMan);

      historicalBaseYear.push({
        bulan: mName,
        domestik: curRow ? curRow.domestik : 0,
        mancanegara: curRow ? curRow.mancanegara : 0,
      });

      // Blend: 65% realisasi bulan tahun terakhir * YoY + 35% pola musiman historis * level tahun terakhir * YoY
      const predDom = Math.round(
        Math.max(0, 0.65 * (baseDom * yoyDom) + 0.35 * (latestAvgDom * seasonalIdxDom * yoyDom))
      );
      const predMan = Math.round(
        Math.max(0, 0.65 * (baseMan * yoyMan) + 0.35 * (latestAvgMan * seasonalIdxMan * yoyMan))
      );

      return {
        tahun: forecastYear,
        bulan: mName,
        bulan_num: mNum,
        domestik_pred: predDom,
        mancanegara_pred: predMan,
        total_pred: predDom + predMan,
      };
    });

    const totalForecastDom = forecastNextYear.reduce((a, b) => a + b.domestik_pred, 0);
    const totalForecastMan = forecastNextYear.reduce((a, b) => a + b.mancanegara_pred, 0);
    const totalBaseDom = latestRows.reduce((a, b) => a + b.domestik, 0);
    const totalBaseMan = latestRows.reduce((a, b) => a + b.mancanegara, 0);

    yearlySummary.push({
      tahun: forecastYear,
      total_domestik: totalForecastDom,
      total_mancanegara: totalForecastMan,
      is_forecast: true,
    });

    // 3. LIVE TPK HUNIAN TERBARU
    const hunianYears = [...new Set(hunianRows.map((h) => Number(h.tahun)).filter((y) => y > 2000))].sort((a, b) => a - b);
    const latestHunianYear = hunianYears[hunianYears.length - 1] || latestYear;
    const latestHunianRows = hunianRows.filter((h) => Number(h.tahun) === latestHunianYear);
    const avgTpkBintang = latestHunianRows.length
      ? Number((latestHunianRows.reduce((a, b) => a + (Number(b.tpk_bintang) || 0), 0) / latestHunianRows.length).toFixed(2))
      : 0;
    const avgTpkNonBintang = latestHunianRows.length
      ? Number((latestHunianRows.reduce((a, b) => a + (Number(b.tpk_non_bintang) || 0), 0) / latestHunianRows.length).toFixed(2))
      : 0;

    // 4. REKOMENDASI KEBIJAKAN DINAMIS SESUAI DATA TERBARU
    const unggulanNames = kabClustered.filter((k) => k.klaster_tier === 'unggulan').map((k) => k.kabupaten);
    const prioritasNames = kabClustered.filter((k) => k.klaster_tier === 'prioritas').map((k) => k.kabupaten);

    const operationalInsights = [
      {
        kategori: 'Strategi Pemerataan Wilayah',
        judul: `Prioritas Promosi & Paket Wisata untuk ${prioritasNames.length} Kabupaten Potensial`,
        deskripsi: prioritasNames.length
          ? `Wilayah ${prioritasNames.join(', ')} saat ini memiliki jumlah destinasi, paket wisata, dan publikasi berita yang lebih rendah dibanding wilayah unggulan (${unggulanNames.join(', ')}). Disarankan memfokuskan pendampingan desa wisata dan publikasi digital di wilayah prioritas ini.`
          : 'Sebaran destinasi dan publikasi di 13 kabupaten/kota sudah merata pada kategori berkembang dan unggulan.',
      },
      {
        kategori: 'Optimasi Kalender Event',
        judul: `Pemanfaatan Musim Puncak (${peakMonths.join(', ')}) & Stimulasi Bulan Sepi (${lowMonths.join(', ')})`,
        deskripsi: `Berdasarkan pola kunjungan tahun ${minYear}–${latestYear}, puncak kunjungan terjadi pada bulan ${peakMonths.join(', ')}. Penjadwalan festival unggulan pada bulan ${lowMonths.join(', ')} dapat membantu meratakan tingkat hunian kamar hotel sepanjang tahun.`,
      },
      {
        kategori: `Proyeksi Pertumbuhan ${forecastYear}`,
        judul: `Estimasi Kunjungan ${forecastYear}: ${totalForecastDom.toLocaleString('id-ID')} Wisnus & ${totalForecastMan.toLocaleString('id-ID')} Wisman`,
        deskripsi: `Dibanding realisasi ${latestYear} (${totalBaseDom.toLocaleString('id-ID')} Wisnus & ${totalBaseMan.toLocaleString('id-ID')} Wisman), perkiraan tahun ${forecastYear} menunjukkan tren positif yang perlu diimbangi kesiapan akomodasi (rata-rata TPK hotel ${latestHunianYear}: ${avgTpkBintang}%) serta promosi berkelanjutan.`,
      },
    ];

    // Sertakan juga benchmark evaluasi offline Python (bila tersedia) sebagai metadata tambahan
    const offlineAnalytics = loadOfflineAnalytics();
    const aiModels = loadAiModels();

    const summaryPayload = {
      computed_mode: 'live_mysql',
      data_mining: {
        generated_at: new Date().toISOString(),
        dataset_summary: {
          statistik_kunjungan_bulan: normalizedVisits.length,
          statistik_hunian_bulan: hunianRows.length,
          total_dtw: dtwRows.length,
          total_desa_wisata: desaRows.length,
          total_paket_wisata: paketRows.length,
          total_event: eventRows.length,
          total_berita: beritaRows.length,
          total_kabupaten_kota: kabClustered.length,
        },
        clustering: {
          algorithm: 'Live K-Means Clustering (Z-Score Standardized)',
          n_clusters: 3,
          silhouette_score_k3: liveSilhouette,
          kabupaten: kabClustered,
        },
        forecasting: {
          min_year: minYear,
          base_year: latestYear,
          forecast_year: forecastYear,
          peak_season_months: peakMonths,
          low_season_months: lowMonths,
          yearly_summary: yearlySummary,
          historical_base_year: historicalBaseYear,
          forecast_next_year: forecastNextYear,
          model_evaluation_domestik: offlineAnalytics?.forecasting?.model_evaluation_domestik || [],
          model_evaluation_mancanegara: offlineAnalytics?.forecasting?.model_evaluation_mancanegara || [],
        },
        korelasi_hunian: {
          tahun: latestHunianYear,
          avg_tpk_bintang: avgTpkBintang,
          avg_tpk_non_bintang: avgTpkNonBintang,
        },
        operational_insights: operationalInsights,
      },
      ai_evaluation: aiModels
        ? {
            generated_at: aiModels.generated_at,
            recommender: aiModels.recommender_evaluation,
            sentiment: aiModels.sentiment_evaluation,
          }
        : null,
    };

    cache.set('ai:analytics-summary', summaryPayload, 120000);
    res.json(summaryPayload);
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghitung analitik langsung dari database', error: err.message });
  }
};
