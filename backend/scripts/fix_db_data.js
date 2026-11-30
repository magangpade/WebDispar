require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const db = require('../config/db');

// Map UTF-8 bytes mis-decoded through CP437/CP850/Windows-1252 back to clean UTF-8
const MOJIBAKE_REPLACEMENTS = [
  [/ÔÇ£/g, '“'],
  [/ÔÇØ/g, '”'],
  [/ÔÇô/g, '–'],
  [/ÔÇö/g, '—'],
  [/ÔÇÖ/g, '’'],
  [/ÔÇÿ/g, '‘'],
  [/ÔÇª/g, '…'],
  [/ÔÇó/g, '•'],
  [/ÔÇ»/g, ' '],
  [/ÔÇî/g, ''],
  [/ÔÇï/g, ''],
  [/ÔÇ¢/g, '•'],
  [/ÔÇ¥/g, '”'],
  [/ÔÇ▓/g, '′'],
  [/ÔÇ│/g, '″'],
  [/┬á/g, ' '],
  [/┬▒/g, '±'],
  [/┬½/g, '«'],
  [/┬╗/g, '»'],
  [/┬░/g, '°'],
  [/┬®/g, '®'],
  [/┬©/g, '©'],
  [/┬╖/g, '·'],
  [/├®/g, 'é'],
  [/├¿/g, 'è'],
  [/├á/g, 'á'],
  [/├¡/g, 'í'],
  [/├│/g, 'ó'],
  [/├║/g, 'ú'],
  [/Penduku├▒g/g, 'Pendukung'],
  [/├▒/g, 'ñ'],
  [/â€œ/g, '“'],
  [/â€\u009d/g, '”'],
  [/â€/g, '”'],
  [/â€˜/g, '‘'],
  [/â€™/g, '’'],
  [/â€“/g, '–'],
  [/â€”/g, '—'],
  [/â€¦/g, '…'],
  [/â€¢/g, '•'],
  [/Â\u00a0/g, ' '],
  [/Â /g, ' '],
  [/Ã©/g, 'é'],
  [/Ã¨/g, 'è'],
  [/Ã¡/g, 'á'],
  [/Ã­/g, 'í'],
  [/Ã³/g, 'ó'],
  [/Ãº/g, 'ú'],
  [/Ã±/g, 'ñ'],
  [/ï»¿/g, ''],
];

const cleanMojibake = (str) => {
  if (typeof str !== 'string') return str;
  let out = str;
  for (const [pattern, replacement] of MOJIBAKE_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  // Clean any leftover non-breaking spaces / empty nbsp paragraphs
  out = out.replace(/\u00a0/g, ' ');
  return out;
};

// Real local Sulawesi Tengah images replacing fake Unsplash stock images in dtw & desa_wisata
const REAL_DTW_IMAGES = {
  234: '/images/2_Bukit_Salena.jpeg', // Nikmati Indahnya Kota Palu Sambil Berkuliner Dari Sini!
  235: '/images/palucoe/02.jpg', // Wisata Religi Kota Palu : Guru Tua
  236: '/images/BANGGAILAUT/kabarselebes_id.jpg', // Banggai Laut
  237: '/images/DTWdonggala/NOMINATOR_DESTINASI_MOHAMMAD_ISRA__DANAU_TAMBING.jpg', // Pariwisata Poso
  238: '/images/DESA_WISATA_LUK_PANENTENG_page-0001.jpg', // Kawasan Monumen Trikora Jaya Wijaya
  239: '/images/DESA_WISATA_LUK_PANENTENG_page-0005.jpg', // Danau Tendetung
  240: '/images/DESA_WISATA_LUK_PANENTENG_page-0008.jpg', // Pantai Puganda
  241: '/images/DESA_WISATA_LUK_PANENTENG_page-0003.jpg', // Paisu Pok
  242: '/images/DESA_WISATA_LUK_PANENTENG_page-0010.jpg', // Permandian Lukpanenteng Paisu Batango
  243: '/images/BANGGAICOE/01.jpg', // Tinalapu
  244: '/images/BANGGAICOE/iNews_id.jpg', // Ow Alam Salodik
  245: '/images/BANGGAICOE/inilahkoran_com.jpg', // Pulo Dua
  246: '/images/TOJOCOE/6_Festival_Pesona_Lipuku_1.jpg', // Air Panas Marowo
  247: '/images/TOJOCOE/6_Festival_Pesona_Lipuku_2.jpg', // Permandian Malotong
  248: '/images/TOJOCOE/6_Festival_Pesona_Lipuku_3.jpg', // Vulcano Gunung Colo
  249: '/images/TOJOCOE/6_Festival_Pesona_Lipuku_5.jpg', // Desa Wisata Pulau Papan
  250: '/images/PaketWisata/wisata_diving.jpg', // Goa Kelelawar Desa Kadoda (Pulau Papan)
  251: '/images/PaketWisata/kayak.jpg', // Pulau Enam (Bangkai Pesawat B24)
  252: '/images/TOJOCOE/6_Festival_Pesona_Lipuku_5.jpg', // Pulau Tilupan / Desa Katupat
  253: '/images/PaketWisata/wisata_mancing.jpg', // Api Alam (Tanjung Api)
  263: '/images/SIGICOE/WhatsApp_Image_2021-01-25_at_094110.jpeg', // Air Terjun Wera
  264: '/images/DTWdonggala/NOMINATOR_INSTAGRAM_ARNOLD_KEINDAHAN_ALAM_PAGI_HARI_MATNTIMALI_SIGI.jpg', // Bukit Sibedi
};

const CLEAN_SEJARAH_HTML = `<h3>Sejarah Singkat Dinas Pariwisata Provinsi Sulawesi Tengah</h3>
<p>Dinas Pariwisata Provinsi Sulawesi Tengah dibentuk berdasarkan Peraturan Daerah Nomor 18 Tahun 1981 pada tanggal 16 Desember 1982. Karena pembentukannya didasarkan pada Undang-Undang Nomor 5 Tahun 1974 tentang Pokok-Pokok Pemerintahan di Daerah, lembaga ini pada awalnya disebut Dinas Pariwisata Provinsi Daerah Tingkat I Sulawesi Tengah.</p>
<p>Selanjutnya, dengan ditetapkan dan berlakunya Keputusan Menteri Dalam Negeri Nomor 39 Tahun 1992 tentang Pedoman Organisasi Dinas Daerah serta Keputusan Menteri Dalam Negeri Nomor 49 Tahun 1993 tentang Pedoman Organisasi dan Tata Kerja Dinas Pariwisata Daerah Tingkat I, maka Organisasi dan Tata Kerja Dinas Pariwisata Daerah Tingkat I Sulawesi Tengah yang diatur melalui Peraturan Daerah Nomor 18 Tahun 1981 tersebut dilakukan perubahan, penyesuaian, dan penataan kembali yang dituangkan dalam Peraturan Daerah Nomor 11 Tahun 1997.</p>
<p>Berdasarkan Peraturan Daerah Nomor 3 Tahun 2000 tanggal 15 Maret 2001 tentang Pembentukan Organisasi dan Tata Kerja Dinas Daerah Provinsi Sulawesi Tengah, struktur organisasi yang diberlakukan merupakan penggabungan Bidang Permuseuman Sejarah dan Kepurbakalaan, Bidang Kesenian, Museum Negeri Provinsi Sulawesi Tengah, Taman Budaya pada Kantor Wilayah Pendidikan dan Kebudayaan Provinsi Sulawesi Tengah, serta Kantor Wilayah Pariwisata Seni dan Budaya (PARSENIBUD) Provinsi Sulawesi Tengah menjadi <strong>Dinas Kebudayaan dan Pariwisata Provinsi Sulawesi Tengah</strong>.</p>
<p>Berdasarkan Peraturan Daerah dimaksud, Dinas Kebudayaan dan Pariwisata Provinsi Sulawesi Tengah memiliki tugas pokok: <em>“Melaksanakan kewenangan desentralisasi dan tugas dekonsentrasi di bidang Kebudayaan dan Pariwisata.”</em></p>
<p>Dalam menyelenggarakan tugas tersebut, Dinas Kebudayaan dan Pariwisata Daerah mempunyai fungsi sebagai berikut:</p>
<ol>
<li>Penyusunan kebijakan teknis di bidang Nilai Budaya, Lingkungan Budaya, Kesenian, Sejarah dan Purbakala, Permuseuman, Pengembangan Produk Wisata, serta Promosi dan Pemasaran.</li>
<li>Pemberian izin dan pelaksanaan pelayanan umum lintas Kabupaten/Kota di bidang Kebudayaan dan Pariwisata.</li>
<li>Perencanaan di bidang Kebudayaan dan Pariwisata.</li>
<li>Pembinaan dan pengawasan Unit Pelaksana Teknis Dinas.</li>
<li>Pelaksanaan urusan Tata Usaha Dinas.</li>
</ol>
<p>Kemudian, Dinas Kebudayaan dan Pariwisata berganti nama menjadi <strong>Dinas Pariwisata dan Ekonomi Kreatif Provinsi Sulawesi Tengah</strong> sesuai Peraturan Gubernur Sulawesi Tengah Nomor 14 Tahun 2013 tentang Uraian Tugas, Fungsi, dan Tata Kerja Dinas Pariwisata dan Ekonomi Kreatif Daerah Provinsi Sulawesi Tengah, dan selanjutnya berkembang menjadi <strong>Dinas Pariwisata Provinsi Sulawesi Tengah</strong> yang mengemban urusan pemerintahan di bidang pariwisata dan ekonomi kreatif hingga saat ini.</p>`;

(async () => {
  try {
    // 1. Clean mojibake across EVERY table and text column
    const [tables] = await db.query('SHOW TABLES');
    const tnames = tables.map((r) => Object.values(r)[0]);
    let totalUpdatedRows = 0;

    for (const t of tnames) {
      const [cols] = await db.query(`DESCRIBE ${t}`);
      const pk = cols.find((c) => c.Key === 'PRI')?.Field;
      if (!pk) continue;
      const textCols = cols.filter((c) => /char|text/i.test(c.Type)).map((c) => c.Field);
      if (!textCols.length) continue;

      const [rows] = await db.query(`SELECT * FROM ${t}`);
      for (const row of rows) {
        const updates = {};
        for (const col of textCols) {
          if (typeof row[col] === 'string') {
            const cleaned = cleanMojibake(row[col]);
            if (cleaned !== row[col]) {
              updates[col] = cleaned;
            }
          }
        }
        const keys = Object.keys(updates);
        if (keys.length > 0) {
          const setClause = keys.map((k) => `\`${k}\` = ?`).join(', ');
          await db.query(`UPDATE ${t} SET ${setClause} WHERE \`${pk}\` = ?`, [
            ...keys.map((k) => updates[k]),
            row[pk],
          ]);
          totalUpdatedRows++;
        }
      }
    }
    console.log(`[MOJIBAKE CLEANED] Updated ${totalUpdatedRows} row(s) across DB.`);

    // 2. Replace fake Unsplash stock images in dtw with real local Sulawesi Tengah photos
    let dtwImgFixed = 0;
    for (const [id, imgPath] of Object.entries(REAL_DTW_IMAGES)) {
      const [res] = await db.query('UPDATE dtw SET gambar = ? WHERE id = ?', [imgPath, Number(id)]);
      if (res.affectedRows) dtwImgFixed++;
    }
    // Normalize kabupaten casing "Kabupaten Tojo Una-una" -> "Kabupaten Tojo Una-Una"
    await db.query("UPDATE dtw SET kabupaten = 'Kabupaten Tojo Una-Una' WHERE kabupaten = 'Kabupaten Tojo Una-una'");
    // Replace fake Unsplash image in desa_wisata #47
    await db.query(
      "UPDATE desa_wisata SET gambar = '/images/Desa_Wisata_Mbuang_Mbuang_Submit_Website_001.jpg' WHERE id = 47 AND gambar LIKE '%unsplash%'"
    );
    console.log(`[IMAGES FIXED] Replaced ${dtwImgFixed} DTW stock images + Desa Wisata #47 with real local Sulteng photos.`);

    // 3. Clean & structure Sejarah Singkat (profil id=58)
    await db.query("UPDATE profil SET konten = ? WHERE kategori = 'sejarah' AND id = 58", [CLEAN_SEJARAH_HTML]);
    console.log('[SEJARAH UPDATED] Cleaned and structured Sejarah Singkat HTML.');

    // 4. Verify zero remaining mojibake and zero remaining unsplash URLs in DB
    const badRe = /ÔÇ|┬á|â€|Ã[\x80-\xBF]|Â[\x80-\xBF]|ï»¿/;
    let remainingMojibake = 0;
    for (const t of tnames) {
      const [cols] = await db.query(`DESCRIBE ${t}`);
      const textCols = cols.filter((c) => /char|text/i.test(c.Type)).map((c) => c.Field);
      if (!textCols.length) continue;
      const [rows] = await db.query(`SELECT * FROM ${t}`);
      for (const r of rows) {
        for (const c of textCols) {
          if (typeof r[c] === 'string' && badRe.test(r[c])) {
            remainingMojibake++;
            console.log('  REMAINING:', t, c, r[c].match(/.{0,15}(?:ÔÇ|┬á|â€|Ã[\x80-\xBF]|Â[\x80-\xBF]).{0,15}/)?.[0]);
          }
        }
      }
    }
    const [[{ dtwExt }]] = await db.query("SELECT COUNT(id) AS dtwExt FROM dtw WHERE gambar LIKE '%unsplash%'");
    const [[{ desaExt }]] = await db.query("SELECT COUNT(id) AS desaExt FROM desa_wisata WHERE gambar LIKE '%unsplash%'");
    console.log('VERIFY:', { remainingMojibake, dtwExt, desaExt });
    process.exit(0);
  } catch (err) {
    console.error('FIX FAILED:', err);
    process.exit(1);
  }
})();
