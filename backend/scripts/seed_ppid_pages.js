require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const db = require('../config/db');

const INITIAL_PPID_DOCS = [
  {
    kategori: 'ppid_setiap_saat',
    judul: 'SK Penetapan Daftar Informasi Publik (Setiap Saat)',
    konten:
      'Surat Keputusan Kepala Dinas Pariwisata Daerah Provinsi Sulawesi Tengah mengenai penetapan daftar informasi publik yang wajib tersedia setiap saat.',
    gambar: null,
    file_pdf: '/images/InfoSetiapSaat/Sk_Daftar_Informasi.pdf',
  },
  {
    kategori: 'ppid_dikecualikan',
    judul: 'SK Penetapan Klasifikasi Informasi Publik Yang Dikecualikan',
    konten:
      'Surat Keputusan Resmi Kepala Dinas Pariwisata Daerah Provinsi Sulawesi Tengah tentang Penetapan Klasifikasi Daftar Informasi Publik yang Dikecualikan berdasarkan hasil Uji Konsekuensi (Consequential Harm Test).',
    gambar: null,
    file_pdf: '/images/PPID/SK_Data_Informasi_Publik_Yang_Dikecualikan.pdf',
  },
];

(async () => {
  try {
    for (const item of INITIAL_PPID_DOCS) {
      const [existing] = await db.query(
        'SELECT id FROM profil WHERE kategori = ? LIMIT 1',
        [item.kategori]
      );
      if (existing.length === 0) {
        await db.query(
          'INSERT INTO profil (kategori, judul, konten, gambar, file_pdf) VALUES (?, ?, ?, ?, ?)',
          [item.kategori, item.judul, item.konten, item.gambar, item.file_pdf]
        );
        console.log(`[SEEDED] ${item.kategori}: ${item.judul}`);
      } else {
        console.log(`[SKIP] ${item.kategori} already has ${existing.length} row(s)`);
      }
    }
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
})();
