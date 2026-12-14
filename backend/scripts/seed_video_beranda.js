require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const db = require('../config/db');

const INITIAL_VIDEO_BERANDA = [
  {
    kategori: 'video_beranda',
    judul: 'Video Pariwisata Sulawesi Tengah',
    label: 'Profil Daerah',
    konten: 'Tonton dokumentasi pariwisata langsung di YouTube.',
    gambar: null,
    file_pdf: 'https://www.youtube.com/watch?v=voGg26hCInU',
  },
  {
    kategori: 'video_beranda',
    judul: 'Video Desa Wisata Sulawesi Tengah',
    label: 'Jelajah Desa',
    konten: 'Tonton dokumentasi desa wisata langsung di YouTube.',
    gambar: null,
    file_pdf: 'https://www.youtube.com/watch?v=42oGdqocrlw',
  },
];

(async () => {
  try {
    const [columns] = await db.query('SHOW COLUMNS FROM profil LIKE ?', ['label']);
    if (!columns.length) {
      await db.query('ALTER TABLE profil ADD COLUMN label VARCHAR(100) NULL AFTER judul');
      console.log('[MIGRATED] Added label column to profil table');
    }

    await db.query(
      "UPDATE profil SET label = CASE WHEN LOWER(COALESCE(judul, '')) LIKE '%desa%' THEN 'Jelajah Desa' ELSE 'Profil Daerah' END WHERE kategori = 'video_beranda' AND (label IS NULL OR label = '')"
    );

    await db.query(`
      CREATE TABLE IF NOT EXISTS _seed_flags (
        flag_key VARCHAR(80) PRIMARY KEY,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    const [existing] = await db.query(
      'SELECT id FROM profil WHERE kategori = ? LIMIT 1',
      ['video_beranda']
    );

    if (existing.length === 0) {
      for (const item of INITIAL_VIDEO_BERANDA) {
        await db.query(
          'INSERT INTO profil (kategori, judul, label, konten, gambar, file_pdf) VALUES (?, ?, ?, ?, ?, ?)',
          [item.kategori, item.judul, item.label, item.konten, item.gambar, item.file_pdf]
        );
        console.log(`[SEEDED] video_beranda: ${item.judul} (${item.label})`);
      }
    } else {
      console.log('[SKIP] video_beranda already exists in profil table');
    }

    await db.query(
      'INSERT IGNORE INTO _seed_flags (flag_key) VALUES (?)',
      ['video_beranda_v1']
    );
    process.exit(0);
  } catch (err) {
    console.error('Seed video_beranda failed:', err);
    process.exit(1);
  }
})();
