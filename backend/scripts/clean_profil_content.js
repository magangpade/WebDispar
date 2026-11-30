require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const db = require('../config/db');

const CLEAN_MAJALAH = [
  {
    judul: 'Majalah Pesona Sulawesi Tengah Edisi I - 2019',
    konten: 'Edisi Resmi Majalah Promosi Pariwisata Pesona Sulawesi Tengah Edisi I Tahun 2019.',
    gambar: '/images/MAJALAH_PESONA_Edisi_I_001.jpg',
    file_pdf: 'https://drive.google.com/file/d/1BH5D9htVorzZskUNze_oOToALnh60Q--/view?usp=sharing',
  },
  {
    judul: 'Majalah Pesona Sulawesi Tengah Edisi II - 2021',
    konten: 'Edisi Resmi Majalah Promosi Pariwisata Pesona Sulawesi Tengah Edisi II Tahun 2021.',
    gambar: '/images/MAJALAH_PESONA_Edisi_II_2021_001.jpg',
    file_pdf: 'https://drive.google.com/file/d/1MrIDSlwSyPWU3gR-h3VM2HhJk4EBrj8L/view?usp=sharing',
  },
  {
    judul: 'Booklet Pesona Kuliner Sulawesi Tengah',
    konten: 'Booklet resmi ragam kuliner khas dan gastronomi unggulan Provinsi Sulawesi Tengah.',
    gambar: '/images/seribumegalit/Booklet_Pesona_Kuliner_-_page_1_001.jpg',
    file_pdf: 'https://drive.google.com/file/d/1hgWI1J6RfyS0PljRM6pNQ1D4NO7QDZSN/view?usp=sharing',
  },
  {
    judul: 'Booklet Negeri Seribu Megalit',
    konten: 'Booklet resmi kawasan cagar budaya dan wisata sejarah Negeri Seribu Megalit Sulawesi Tengah.',
    gambar: '/images/seribumegalit/Booklet_megalit_2023_fix_001.jpg',
    file_pdf: 'https://drive.google.com/file/d/1Qxi2nxgq18p52nIS3cqcRbHqDAwbK7V1/view?pli=1',
  },
];

const CLEAN_LOGOS = [
  {
    judul: 'Logo Dinas Pariwisata Sulteng',
    konten: 'Logo resmi instansi Dinas Pariwisata Provinsi Sulawesi Tengah format resolusi tinggi (PNG HD).',
    gambar: '/images/dinas_pariwisata-COLOR_BLACK.png',
    file_pdf: 'https://drive.google.com/drive/folders/1MFchSdQjgHxKhrMTkgCRYQojPNkq-urZ?usp=sharing',
  },
  {
    judul: 'Branding Sulteng Nambaso',
    konten: 'Logo tagline pariwisata daerah Sulteng Nambaso (Sulawesi Tengah Hebat/Luar Biasa).',
    gambar: '/images/SultengNambaso.png',
    file_pdf: 'https://drive.google.com/file/d/1nrNj20HzegreqIou8Af2StNetltaWVMC/view?usp=drive_link',
  },
  {
    judul: 'Wonderful Indonesia',
    konten: 'Logo resmi kampanye kepariwisataan nasional Kementerian Pariwisata dan Ekonomi Kreatif.',
    gambar: '/images/media_1587964394_logo_wonderful_indonesia.png',
    file_pdf: 'https://drive.google.com/drive/folders/1Q-2fbXuovCZI6sWwF-bzZ2w0GpQJZSAA?usp=sharing',
  },
  {
    judul: 'Branding Sulawesi Tengah',
    konten: 'City branding Sulawesi Tengah Complete Destination untuk promosi pariwisata internasional.',
    gambar: '/images/Branding_Sulteng.png',
    file_pdf: 'https://drive.google.com/drive/folders/1ZyNtw7_tSY0LkDfh5xFQph6ElFvsXrS6?usp=sharing',
  },
  {
    judul: 'Logo 100% Sulawesi Tengah',
    konten: 'Stempel kampanye orisinalitas produk, destinasi, dan kerajinan khas Sulawesi Tengah.',
    gambar: '/images/PPID/Logo_100__Sulawesi_Tengah_-_Outline.png',
    file_pdf: 'https://drive.google.com/drive/folders/1O43KtomclfKs2AuojJXYJuDVZBOdyUqw',
  },
  {
    judul: 'Bangga Berwisata di Indonesia (BBWI)',
    konten: 'Gerakan nasional mendorong pergerakan wisatawan nusantara ke destinasi domestik.',
    gambar: '/images/PPID/BBWI_logo_2.png',
    file_pdf: 'https://drive.google.com/drive/folders/1X18KP8vl9rVxGDExxvanSQCoMU6pt44H?usp=sharing',
  },
  {
    judul: 'Desain Berdasarkan Lokus Destinasi',
    konten: 'Kumpulan logo dan template promosi berdasarkan lokus 13 kabupaten/kota se-Sulawesi Tengah.',
    gambar: '/images/PPID/DESAIN_BERDASARKAN_LOKUS.png',
    file_pdf: 'https://drive.google.com/file/d/17RxXc5b_i2qWsksOjwR-NgsLfTFD8fnz/view?usp=sharing',
  },
];

const CLEAN_SEJARAH_PLAIN = `Dinas Pariwisata Provinsi Sulawesi Tengah dibentuk berdasarkan Peraturan Daerah Nomor 18 Tahun 1981 pada tanggal 16 Desember 1982. Karena pembentukannya didasarkan pada Undang-Undang Nomor 5 Tahun 1974 tentang Pokok-Pokok Pemerintahan di Daerah, lembaga ini pada awalnya disebut Dinas Pariwisata Provinsi Daerah Tingkat I Sulawesi Tengah.

Selanjutnya, dengan ditetapkan dan berlakunya Keputusan Menteri Dalam Negeri Nomor 39 Tahun 1992 tentang Pedoman Organisasi Dinas Daerah serta Keputusan Menteri Dalam Negeri Nomor 49 Tahun 1993 tentang Pedoman Organisasi dan Tata Kerja Dinas Pariwisata Daerah Tingkat I, maka Organisasi dan Tata Kerja Dinas Pariwisata Daerah Tingkat I Sulawesi Tengah yang diatur melalui Peraturan Daerah Nomor 18 Tahun 1981 tersebut dilakukan perubahan, penyesuaian, dan penataan kembali yang dituangkan dalam Peraturan Daerah Nomor 11 Tahun 1997.

Berdasarkan Peraturan Daerah Nomor 3 Tahun 2000 tanggal 15 Maret 2001 tentang Pembentukan Organisasi dan Tata Kerja Dinas Daerah Provinsi Sulawesi Tengah, struktur organisasi yang diberlakukan merupakan penggabungan Bidang Permuseuman Sejarah dan Kepurbakalaan, Bidang Kesenian, Museum Negeri Provinsi Sulawesi Tengah, Taman Budaya pada Kantor Wilayah Pendidikan dan Kebudayaan Provinsi Sulawesi Tengah, serta Kantor Wilayah Pariwisata Seni dan Budaya (PARSENIBUD) Provinsi Sulawesi Tengah menjadi Dinas Kebudayaan dan Pariwisata Provinsi Sulawesi Tengah.

Berdasarkan Peraturan Daerah dimaksud, Dinas Kebudayaan dan Pariwisata Provinsi Sulawesi Tengah memiliki tugas pokok: “Melaksanakan kewenangan desentralisasi dan tugas dekonsentrasi di bidang Kebudayaan dan Pariwisata.”

Dalam menyelenggarakan tugas tersebut, Dinas Kebudayaan dan Pariwisata Daerah mempunyai fungsi sebagai berikut:
1. Penyusunan kebijakan teknis di bidang Nilai Budaya, Lingkungan Budaya, Kesenian, Sejarah dan Purbakala, Permuseuman, Pengembangan Produk Wisata, serta Promosi dan Pemasaran.
2. Pemberian izin dan pelaksanaan pelayanan umum lintas Kabupaten/Kota di bidang Kebudayaan dan Pariwisata.
3. Perencanaan di bidang Kebudayaan dan Pariwisata.
4. Pembinaan dan pengawasan Unit Pelaksana Teknis Dinas.
5. Pelaksanaan urusan Tata Usaha Dinas.

Kemudian, Dinas Kebudayaan dan Pariwisata berganti nama menjadi Dinas Pariwisata dan Ekonomi Kreatif Provinsi Sulawesi Tengah sesuai Peraturan Gubernur Sulawesi Tengah Nomor 14 Tahun 2013 tentang Uraian Tugas, Fungsi, dan Tata Kerja Dinas Pariwisata dan Ekonomi Kreatif Daerah Provinsi Sulawesi Tengah, dan selanjutnya berkembang menjadi Dinas Pariwisata Provinsi Sulawesi Tengah yang mengemban urusan pemerintahan di bidang pariwisata dan ekonomi kreatif hingga saat ini.`;

const CLEAN_VISI_MISI_PLAIN = `VISI:
Berani Mewujudkan Sulawesi Tengah sebagai Wilayah Pertanian dan Industri yang Maju dan Berkelanjutan 2025-2029.

MISI:
1. Mewujudkan masyarakat sehat, cerdas dan sejahtera melalui pemenuhan kebutuhan dasar dan penyediaan lapangan kerja.
2. Mewujudkan masyarakat bahagia dan produktif melalui peningkatan ekonomi berbasis potensi unggulan daerah dan pemberdayaan ekonomi kerakyatan yang berkeadilan.
3. Mewujudkan pembangunan infrastruktur berbasis lingkungan dan tata ruang yang berkelanjutan berorientasi pada konektivitas antar wilayah dan antar sektor.
4. Meningkatkan tata kelola pemerintahan bersih, inovatif, kolaboratif serta keamanan daerah yang tangguh berlandaskan nilai religius dan kearifan lokal.

TUJUAN STRATEGIS:
Meningkatnya PDRB Sektor Unggulan Pariwisata dan Ekonomi Kreatif.
Tujuan ini ditetapkan sebagai pedoman dalam perencanaan, pelaksanaan, serta evaluasi berbagai program dan kegiatan yang bertujuan untuk meningkatkan kualitas layanan, daya saing, serta kontribusi pada sektor pariwisata dan ekonomi kreatif terhadap pembangunan daerah.`;

const CLEAN_TUPOKSI_PLAIN = `Berdasarkan Peraturan Gubernur Sulawesi Tengah Nomor 57 Tahun 2022 yang telah dimutakhirkan dengan Peraturan Gubernur Nomor 6 Tahun 2024, Dinas Pariwisata Provinsi Sulawesi Tengah memiliki tugas pokok untuk membantu Gubernur dalam melaksanakan urusan pemerintahan di bidang pariwisata dan ekonomi kreatif yang menjadi kewenangan daerah.

Fungsi utamanya mencakup perumusan kebijakan teknis, pelaksanaan koordinasi, serta pembinaan dan pengawasan kebijakan di sektor pariwisata. Dinas ini berperan sebagai lokomotif penggerak potensi daerah melalui pengelolaan destinasi, strategi pemasaran yang efektif, serta penguatan ekosistem ekonomi kreatif guna meningkatkan kesejahteraan masyarakat dan pendapatan asli daerah (PAD).`;

(async () => {
  try {
    // 1. Replace legacy HTML majalah rows with the 4 real clean majalah items
    await db.query("DELETE FROM profil WHERE kategori = 'majalah'");
    for (const m of CLEAN_MAJALAH) {
      await db.query(
        'INSERT INTO profil (kategori, judul, konten, gambar, file_pdf) VALUES (?, ?, ?, ?, ?)',
        ['majalah', m.judul, m.konten, m.gambar, m.file_pdf]
      );
    }

    // 2. Replace legacy HTML logo rows with the 7 real clean official logos
    await db.query("DELETE FROM profil WHERE kategori = 'logo'");
    for (const l of CLEAN_LOGOS) {
      await db.query(
        'INSERT INTO profil (kategori, judul, konten, gambar, file_pdf) VALUES (?, ?, ?, ?, ?)',
        ['logo', l.judul, l.konten, l.gambar, l.file_pdf]
      );
    }

    // 3. Clean plain text for sejarah, visi_misi (remove misplaced PPID row #54), and tupoksi
    await db.query("UPDATE profil SET konten = ? WHERE kategori = 'sejarah'", [CLEAN_SEJARAH_PLAIN]);
    await db.query("DELETE FROM profil WHERE kategori = 'visi_misi' AND judul LIKE '%PPID%'");
    await db.query("UPDATE profil SET judul = 'Visi dan Misi Dinas Pariwisata 2025-2029', konten = ? WHERE kategori = 'visi_misi'", [CLEAN_VISI_MISI_PLAIN]);
    await db.query(
      "UPDATE profil SET judul = 'Tugas Pokok dan Fungsi Dinas Pariwisata Provinsi Sulawesi Tengah', konten = ?, file_pdf = '/documents/regulasi/Pergub_Sulteng_No_6_Tahun_2024.pdf' WHERE kategori = 'tupoksi'",
      [CLEAN_TUPOKSI_PLAIN]
    );

    console.log('[CLEANED] profil majalah (4), logo (7), sejarah, visi_misi, tupoksi — ZERO raw HTML!');
    process.exit(0);
  } catch (err) {
    console.error('CLEAN PROFIL FAILED:', err);
    process.exit(1);
  }
})();
