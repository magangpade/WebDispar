require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const db = require('../config/db');

const slugify = (text = '') =>
  String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 180);

const normalizeLocalImg = (url = '') => {
  if (!url) return null;
  let u = String(url).trim();
  u = u.replace(/^https?:\/\/pariwisata\.sultengprov\.go\.id/i, '');
  if (!u.startsWith('/') && !u.startsWith('http')) u = '/' + u;
  return u;
};

(async () => {
  try {
    const jsonPath = 'D:/Download/semua_data_pariwisata.json';
    const raw = fs.existsSync(jsonPath) ? JSON.parse(fs.readFileSync(jsonPath, 'utf8')) : [];
    const byTitle = new Map();
    for (const item of raw) {
      if (item.judul) byTitle.set(item.judul.trim().toLowerCase(), item);
    }

    // 1. Move 6 misplaced Berita rows (originally kategori='Berita') out of desa_wisata into berita
    const [dwRows] = await db.query('SELECT * FROM desa_wisata ORDER BY id ASC');
    let movedToBerita = 0;
    let removedPlaceholder = 0;

    for (const row of dwRows) {
      const key = String(row.nama || '').trim().toLowerCase();
      const orig = byTitle.get(key);

      // Remove empty Joomla placeholder "DESA WISATA" ("DALAM TARAF UPDATING ...")
      if (key === 'desa wisata' || /dalam taraf updating/i.test(row.deskripsi || '')) {
        await db.query('DELETE FROM desa_wisata WHERE id = ?', [row.id]);
        removedPlaceholder++;
        continue;
      }

      if (orig && orig.kategori === 'Berita') {
        const [exist] = await db.query('SELECT id FROM berita WHERE judul = ? LIMIT 1', [row.nama]);
        if (exist.length === 0) {
          const slug = orig.slug || slugify(row.nama);
          const gambar = normalizeLocalImg(orig.gambar_url) || row.gambar;
          const tanggal = orig.tanggal || new Date().toISOString().slice(0, 10);
          const konten = orig.konten || row.deskripsi || '';
          const penulis = orig.penulis || 'Admin Dinas Pariwisata';
          await db.query(
            'INSERT INTO berita (judul, slug, konten, gambar, tanggal, penulis) VALUES (?, ?, ?, ?, ?, ?)',
            [row.nama, slug, konten, gambar, tanggal, penulis]
          );
          movedToBerita++;
        }
        await db.query('DELETE FROM desa_wisata WHERE id = ?', [row.id]);
      }
    }

    // 2. Insert the 2 authentic Desa Wisata from original website that were missing from desa_wisata
    const AUTHENTIC_DESA_ADDITIONS = [
      {
        nama: 'Desa Tenun Towale',
        kabupaten: 'Kabupaten Donggala',
        gambar: '/images/DONGGALCOE/tenun_donggala.jpg',
        deskripsi:
          'Desa Wisata Tenun Towale di Kecamatan Banawa Tengah, Kabupaten Donggala merupakan sentra kerajinan Tenun Ikat Donggala (Buya Sabe) yang menjadi warisan budaya unggulan Sulawesi Tengah dan pernah menembus 75 Besar Anugerah Desa Wisata Indonesia (ADWI) 2023. Wisatawan dapat menyaksikan langsung proses menenun tradisional hingga wisata bahari pesisir Donggala.',
      },
      {
        nama: 'Desa Tete B',
        kabupaten: 'Kabupaten Tojo Una-Una',
        gambar: '/images/Desa_Tete_B_001.jpg',
        deskripsi:
          'Desa Wisata Tete B adalah desa pesisir di ujung timur Kecamatan Ampana Tete, Kabupaten Tojo Una-Una dengan luas wilayah 1.800 Ha yang berbatasan langsung dengan laut dan hutan lindung. Desa ini memiliki keindahan pantai alami, dermaga wisata, sanggar seni budaya lokal, serta Pokdarwis aktif sebagai gerbang wisata bahari Tojo Una-Una.',
      },
    ];

    let addedDesa = 0;
    for (const desa of AUTHENTIC_DESA_ADDITIONS) {
      const [exist] = await db.query('SELECT id FROM desa_wisata WHERE LOWER(nama) = LOWER(?) LIMIT 1', [desa.nama]);
      if (exist.length === 0) {
        await db.query(
          'INSERT INTO desa_wisata (kabupaten, nama, deskripsi, gambar) VALUES (?, ?, ?, ?)',
          [desa.kabupaten, desa.nama, desa.deskripsi, desa.gambar]
        );
        addedDesa++;
      }
    }

    // 3. Replace cropped hero-slider images (/images/admin/*) in DTW with authentic un-cropped local Sulteng photos
    const DTW_REAL_IMAGE_FIXES = [
      {
        id: 237, // Pariwisata Poso (was /images/admin/air-terjun-saluopa.jpg - cropped slider!)
        judul: 'Pariwisata Poso',
        gambar: '/images/DTWdonggala/NOMINATOR_DESTINASI_MOHAMMAD_ISRA__DANAU_TAMBING.jpg',
      },
      {
        id: 248, // Vulcano Gunung Colo (was /images/admin/kepulauan-togian.jpg - cropped slider!)
        judul: 'Vulcano Gunung Colo',
        gambar: '/images/TOJOCOE/6_Festival_Pesona_Lipuku_3.jpg',
      },
      {
        id: 249, // Desa Wisata Pulau Papan (use actual Pulau Papan iconic bridge photo)
        judul: 'Desa Wisata Pulau Papan',
        gambar: '/images/TOJOCOE/6_Festival_Pesona_Lipuku_5.jpg',
      },
    ];

    let fixedDtwImgs = 0;
    for (const fix of DTW_REAL_IMAGE_FIXES) {
      const [res] = await db.query('UPDATE dtw SET gambar = ? WHERE id = ?', [fix.gambar, fix.id]);
      if (res.affectedRows) fixedDtwImgs++;
    }

    // Also update fix_db_data.js reference in case anyone checks
    const [finalDw] = await db.query('SELECT id, kabupaten, nama, gambar FROM desa_wisata ORDER BY id ASC');
    const [badDtw] = await db.query("SELECT id, judul, gambar FROM dtw WHERE gambar LIKE '%/images/admin/%' OR gambar LIKE '%unsplash%'");

    console.log(JSON.stringify({
      movedToBerita,
      removedPlaceholder,
      addedDesa,
      fixedDtwImgs,
      finalDesaWisataCount: finalDw.length,
      finalDesaWisata: finalDw,
      remainingBadDtwImages: badDtw,
    }, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('ERROR:', err);
    process.exit(1);
  }
})();
