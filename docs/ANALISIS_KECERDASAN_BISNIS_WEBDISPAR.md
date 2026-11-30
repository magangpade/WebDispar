# Inventaris Fitur Kecerdasan Bisnis Website Dinas Pariwisata Sulawesi Tengah

**Proyek:** WebDispar  
**Branch yang diperiksa:** `fitur-webdispar-v2`  
**Tanggal pemeriksaan:** 30 November 2026  
**Ruang lingkup:** frontend React, backend Express, database MySQL, dashboard administrator, halaman statistik publik, serta modul analitik dan kecerdasan buatan.

## 1. Ringkasan Eksekutif

Website ini **sudah memiliki komponen yang relevan untuk mata kuliah Kecerdasan Bisnis (Business Intelligence/BI)**. Implementasinya tidak hanya berupa halaman publikasi informasi, tetapi sudah mencakup pengumpulan data, penyimpanan pada database, penyajian indikator, visualisasi, analisis perbandingan, prediksi, pengelompokan wilayah, rekomendasi destinasi, dan klasifikasi pesan masyarakat.

Fitur yang paling kuat untuk dijadikan objek tugas atau penelitian BI adalah:

1. **Dashboard statistik kunjungan wisatawan** untuk analisis wisatawan domestik dan mancanegara per bulan dan tahun.
2. **Dashboard statistik pengunjung website** untuk pemantauan aktivitas kunjungan portal.
3. **Dashboard tingkat penghunian kamar (TPK)** untuk membandingkan hotel bintang dan nonbintang.
4. **Analitik 13 kabupaten/kota** dengan K-Means untuk menentukan wilayah unggulan, berkembang, dan prioritas.
5. **Prediksi jumlah wisatawan tahun berikutnya** berdasarkan data historis dan pola musiman.
6. **Analisis sentimen/pesan masyarakat** menggunakan model klasifikasi teks.
7. **Rekomendasi destinasi cerdas** menggunakan kemiripan konten dan preferensi pengguna.
8. **Indeks Kepuasan Masyarakat (IKM)** dan data survei sebagai indikator kualitas layanan.

Dengan demikian, website ini telah mencakup empat tingkat analitik BI:

| Tingkat analitik | Pertanyaan bisnis | Implementasi pada website |
|---|---|---|
| Deskriptif | Apa yang telah terjadi? | Total kunjungan, statistik bulanan/tahunan, TPK, pengunjung website, jumlah konten dan layanan masuk |
| Diagnostik | Di mana dan kapan perbedaan terjadi? | Pertumbuhan tahunan, bulan puncak/sepi, perbandingan wilayah, hotel bintang dan nonbintang |
| Prediktif | Apa yang kemungkinan akan terjadi? | Proyeksi kunjungan wisatawan tahun berikutnya dan klasifikasi pesan |
| Preskriptif | Tindakan apa yang sebaiknya dilakukan? | Prioritas promosi wilayah, rekomendasi kalender event, dan rekomendasi destinasi |

## 2. Arsitektur BI yang Sudah Digunakan

```mermaid
flowchart LR
    A[Input admin] --> E[(MySQL)]
    B[Form dan survei publik] --> E
    C[Pelacakan pengunjung website] --> E
    D[Data statistik resmi dan dokumen PDF] --> E
    E --> F[REST API Express]
    F --> G[Agregasi KPI]
    F --> H[Analitik K-Means dan prediksi]
    F --> I[Model rekomendasi dan sentimen]
    G --> J[Dashboard Admin React]
    H --> J
    I --> J
    G --> K[Halaman statistik publik]
    I --> K
    J --> L[Informasi untuk keputusan]
    K --> M[Informasi untuk masyarakat]
```

Komponen arsitekturnya adalah:

- **Sumber data:** input admin, statistik resmi, formulir masyarakat, survei, konten destinasi, berita, event, paket wisata, dan pencatatan kunjungan portal.
- **Penyimpanan:** database operasional MySQL `sulteng_tourism`.
- **Pemrosesan:** controller dan REST API pada backend Express.
- **Analitik:** agregasi statistik, K-Means, proyeksi musiman, TF-IDF, cosine similarity, dan klasifikasi sentimen.
- **Presentasi:** dashboard administrator serta halaman statistik dan rekomendasi pada frontend React.
- **Visualisasi:** kartu KPI, grafik batang, grafik garis, grafik lingkaran, gauge IKM, tabel, dan insight berbentuk narasi.

> Catatan: arsitektur saat ini masih menggunakan database operasional secara langsung. Belum ditemukan data warehouse khusus, data mart, skema bintang, atau proses ETL terjadwal yang terpisah.

## 3. Inventaris Fitur BI yang Sudah Ada

### 3.1 Dashboard Utama Administrator

**URL:** `/portal-internal-dispar/dashboard`

Dashboard ini berperan sebagai **executive dashboard** untuk memberikan gambaran singkat kondisi portal dan layanan.

Informasi yang ditampilkan meliputi:

- jumlah berita;
- jumlah slider aktif dan total slider;
- jumlah daya tarik wisata;
- jumlah desa wisata;
- jumlah pengunjung website hari ini;
- jumlah pengunjung minggu berjalan;
- jumlah pengunjung bulan berjalan;
- jumlah seluruh pengunjung website;
- jumlah pesan masuk;
- jumlah permohonan informasi;
- jumlah pengajuan keberatan;
- jumlah survei masyarakat;
- notifikasi layanan yang belum dibaca;
- statistik wisatawan domestik dan mancanegara per tahun;
- jumlah kunjungan pada tahun terbaru;
- persentase pertumbuhan terhadap tahun sebelumnya.

**Visualisasi yang digunakan:**

- kartu KPI;
- grafik batang wisatawan domestik dan mancanegara;
- ringkasan pertumbuhan tahunan;
- daftar/notifikasi layanan masuk.

**Manfaat BI:**

- membantu admin memantau kondisi portal dalam satu halaman;
- mendeteksi peningkatan atau penurunan kunjungan;
- mengetahui beban layanan publik yang harus ditindaklanjuti;
- membandingkan performa konten dan data antarperiode.

**Sumber data utama:** tabel berita, slider, daya tarik wisata, desa wisata, `pengunjung`, `statistik_kunjungan`, pesan, permohonan, keberatan, dan survei.

### 3.2 Statistik Kunjungan Wisatawan

**URL publik:** `/info-pariwisata/pemasaran/statistik-kunjungan`  
**Pengelolaan admin:** `/portal-internal-dispar/info-pariwisata`

Fitur ini merupakan objek paling sesuai untuk proyek mata kuliah Kecerdasan Bisnis karena datanya mempunyai dimensi waktu dan kategori wisatawan.

Data yang tersedia:

- tahun;
- bulan;
- jumlah wisatawan domestik/wisatawan nusantara;
- jumlah wisatawan mancanegara;
- total wisatawan;
- dokumen statistik resmi yang dapat diunduh.

Dataset yang terisi saat pemeriksaan:

| Tahun | Wisatawan domestik | Wisatawan mancanegara | Jumlah bulan |
|---:|---:|---:|---:|
| 2022 | 1.317.958 | 3.280 | 12 |
| 2023 | 5.139.979 | 8.382 | 12 |
| 2024 | 9.216.969 | 23.973 | 12 |
| 2025 | 11.668.933 | 28.165 | 12 |

Total terdapat **48 baris statistik bulanan** dan **4 dokumen statistik tahunan** untuk rentang 2022–2025.

Fungsi analitik pada halaman publik:

- filter berdasarkan tahun;
- perbandingan domestik dan mancanegara;
- grafik batang per bulan;
- grafik komposisi/pie chart;
- ringkasan total dan pertumbuhan;
- identifikasi bulan tertinggi dan terendah;
- informasi target dan capaian;
- informasi daerah asal atau lokasi populer;
- unduh dokumen resmi.

**KPI yang dapat dihitung:**

```text
Total Wisatawan = Wisatawan Domestik + Wisatawan Mancanegara

Pertumbuhan YoY (%) =
((Total Tahun Berjalan - Total Tahun Sebelumnya) / Total Tahun Sebelumnya) x 100

Proporsi Wisman (%) =
(Wisatawan Mancanegara / Total Wisatawan) x 100

Rata-rata Bulanan = Total Wisatawan Tahunan / Jumlah Bulan Tersedia
```

**Keputusan yang dapat didukung:**

- menentukan bulan promosi utama;
- menyiapkan kapasitas layanan menjelang musim puncak;
- mengukur pertumbuhan pasar domestik dan internasional;
- mengevaluasi capaian target kunjungan;
- menyusun kalender event untuk mengisi bulan dengan kunjungan rendah.

### 3.3 Statistik Pengunjung Website

**Lokasi:** dashboard administrator dan komponen statistik pengunjung pada website.

Data pengunjung portal berbeda dari data kunjungan wisatawan. Data ini merekam aktivitas akses website, bukan jumlah orang yang berwisata ke Sulawesi Tengah.

Struktur data utama:

- alamat IP;
- tanggal kunjungan;
- jumlah hit;
- waktu pembuatan data.

Indikator yang disediakan:

- hari ini dan kemarin;
- minggu ini dan minggu sebelumnya;
- bulan ini dan bulan sebelumnya;
- seluruh periode;
- pertumbuhan antarperiode;
- fasilitas reset statistik oleh admin.

**Manfaat BI:** mengukur adopsi portal, mengevaluasi kampanye digital, dan memantau tren trafik.

**Batasan penting:**

- satu IP tidak selalu mewakili satu orang;
- beberapa pengguna dapat memakai IP yang sama;
- belum terdapat dimensi perangkat, browser, sumber rujukan, kampanye, lokasi pengguna, sesi, dan halaman yang dilihat;
- akses dari `localhost` diabaikan kecuali `ALLOW_LOCAL_VISITOR_TRACKING=true`;
- angka ini tidak boleh dicampur dengan statistik kunjungan wisatawan.

### 3.4 Statistik Tingkat Penghunian Kamar

**URL:** `/info-pariwisata/pemasaran/data-hunian`

Halaman ini menampilkan dua jenis informasi:

1. rekap akomodasi 13 kabupaten/kota; dan
2. statistik bulanan tingkat penghunian kamar.

Data bulanan mencakup:

- tahun dan bulan;
- TPK hotel bintang;
- TPK hotel nonbintang;
- rata-rata lama menginap;
- jumlah tamu;
- rata-rata tahunan;
- dokumen hunian yang dapat diunduh.

Visualisasi dan analisis:

- grafik perbandingan TPK bintang dan nonbintang;
- tabel bulanan;
- nilai rata-rata;
- perbandingan tren antarbulan;
- rekap hotel, kamar, restoran, dan TPK per kabupaten/kota.

**Manfaat BI:**

- mengukur pemanfaatan kapasitas akomodasi;
- melihat keterkaitan pertumbuhan wisatawan dengan okupansi hotel;
- menentukan kebutuhan promosi pada periode TPK rendah;
- membantu persiapan kapasitas pada periode puncak.

**Catatan implementasi:** tabel statistik hunian dibuat secara otomatis ketika endpoint pertama kali diakses dan dapat diisi data awal 12 bulan tahun 2025. Sementara itu, rekap 13 kabupaten/kota pada frontend masih berupa konstanta, sehingga belum seluruhnya dikelola melalui database.

### 3.5 Analitik dan Prediksi Administrator

**URL:** `/portal-internal-dispar/analitik`

Ini adalah fitur yang paling langsung menggunakan konsep data mining dan kecerdasan bisnis. Halamannya terdiri atas tiga kelompok analisis.

#### A. Pemetaan 13 Kabupaten/Kota

Sistem melakukan pengelompokan wilayah menggunakan **K-Means dengan tiga klaster**:

- wilayah unggulan;
- wilayah berkembang;
- wilayah prioritas.

Variabel pembentuk skor wilayah berasal dari data:

- jumlah daya tarik wisata;
- jumlah desa wisata;
- jumlah paket wisata;
- jumlah event;
- eksposur atau jumlah berita;
- keragaman daya tarik/kategori wisata.

Tahapan pemrosesan:

1. data setiap kabupaten/kota dihitung dari database;
2. fitur dinormalisasi dengan Z-Score/StandardScaler;
3. K-Means dijalankan dengan `k = 3`;
4. sistem mencoba beberapa inisialisasi secara deterministik dan memilih hasil dengan WCSS/inertia terbaik;
5. kualitas pengelompokan dihitung menggunakan silhouette score;
6. klaster diterjemahkan menjadi label kebijakan unggulan, berkembang, dan prioritas.

Output:

- KPI jumlah wilayah unggulan dan prioritas;
- grafik peringkat wilayah;
- tabel skor dan tier setiap kabupaten/kota;
- rekomendasi pemerataan promosi dan pengembangan paket wisata.

**Nilai BI:** mengubah data konten pariwisata yang tersebar menjadi segmentasi wilayah untuk membantu prioritas program.

**Batasan interpretasi:** skor menggambarkan kelengkapan dan eksposur data di dalam portal. Skor belum otomatis mewakili pendapatan pariwisata, jumlah tenaga kerja, kualitas infrastruktur, atau dampak ekonomi riil.

#### B. Proyeksi Wisatawan Tahun Berikutnya

Sistem mendeteksi tahun terbaru pada database dan menghasilkan prediksi 12 bulan untuk tahun berikutnya.

Metode yang digunakan:

- menghitung profil musiman setiap bulan dari seluruh tahun;
- menghitung pertumbuhan YoY antara dua tahun lengkap terakhir;
- meredam faktor pertumbuhan domestik pada rentang 1,03–1,15;
- meredam faktor pertumbuhan mancanegara pada rentang 1,02–1,18;
- menggabungkan 65% realisasi bulan pada tahun terbaru dan 35% pola musiman historis;
- menghasilkan prediksi domestik, mancanegara, dan total untuk setiap bulan.

Secara ringkas:

```text
Prediksi Bulanan =
65% x (Realisasi Bulan Terbaru x Faktor YoY)
+ 35% x (Level Tahun Terbaru x Indeks Musiman x Faktor YoY)
```

Output:

- total proyeksi wisatawan domestik;
- total proyeksi wisatawan mancanegara;
- bulan puncak dan bulan sepi;
- grafik realisasi tahun dasar dibandingkan proyeksi;
- tabel proyeksi bulanan;
- rekomendasi kesiapan promosi, event, dan akomodasi.

**Nilai BI:** memberikan early estimate untuk perencanaan kapasitas dan program tahun berikutnya.

**Batasan:** data historis yang tersedia hanya empat tahun/48 observasi bulanan. Prediksi merupakan estimasi berbasis tren dan pola musiman, bukan kepastian. Faktor eksternal seperti bencana, perubahan kebijakan penerbangan, kondisi ekonomi, dan event nasional belum menjadi variabel model.

#### C. Analisis Pesan Masyarakat

Admin dapat memasukkan teks untuk diklasifikasikan menjadi:

- `Positif`;
- `Netral`;
- `Keluhan Prioritas`.

Model yang digunakan pada aplikasi adalah **Multinomial Naive Bayes dengan fitur TF-IDF 1–2 gram**.

Evaluasi model yang tersimpan di repository:

| Model | Accuracy | Precision macro | Recall macro | F1 macro |
|---|---:|---:|---:|---:|
| Multinomial Naive Bayes, model yang digunakan | 66,67% | 67,14% | 66,67% | 65,66% |
| Logistic Regression | 72,50% | 72,47% | 72,50% | 72,32% |
| Linear SVM | 70,83% | 70,64% | 70,83% | 70,53% |

Evaluasi memakai **Stratified 5-Fold Cross-Validation** terhadap 120 sampel pada tiga kelas.

**Temuan penting:** Logistic Regression memperoleh hasil evaluasi terbaik, tetapi model yang digunakan aplikasi masih Multinomial Naive Bayes. Ini dapat dijadikan bahan analisis pemilihan model pada tugas kuliah.

**Manfaat BI:**

- membantu triase pesan dalam jumlah besar;
- menandai keluhan yang perlu segera ditangani;
- mengukur kecenderungan kepuasan atau masalah layanan;
- menjadi dasar dashboard kualitas pelayanan.

### 3.6 Rekomendasi Destinasi Cerdas

**URL:** `/info-pariwisata/rekomendasi-cerdas`

Pengguna memasukkan preferensi wisata, kemudian sistem mencocokkannya dengan konten destinasi.

Metode:

- tokenisasi teks;
- TF-IDF unigram dan bigram;
- cosine similarity;
- ontology tag/penambahan bobot berdasarkan tema wisata;
- pemeringkatan destinasi berdasarkan kecocokan relatif.

Evaluasi offline yang tersimpan:

- 49 destinasi;
- 1.200 fitur TF-IDF;
- 8 query evaluasi;
- mean Precision@5: 0,975;
- mean Recall@5: 0,975;
- mean NDCG@5: 0,9836;
- mean MRR: 1,0.

**Manfaat BI dan decision support:**

- menghubungkan preferensi wisatawan dengan produk destinasi;
- membantu promosi yang lebih terarah;
- dapat dikembangkan untuk mengukur minat pasar berdasarkan tema;
- dapat menjadi sumber data tren pencarian jika setiap query disimpan secara aman dan anonim.

**Batasan:** skor rekomendasi adalah skor kemiripan relatif, bukan probabilitas bahwa pengguna pasti menyukai destinasi. Evaluasi juga masih menggunakan jumlah query uji yang kecil.

### 3.7 Indeks Kepuasan Masyarakat dan Survei

IKM ditampilkan dengan gauge dan kategori mutu layanan. Nilai awal/fallback yang terdapat pada sistem adalah **89,444** dengan kategori **Sangat Baik**.

Komponen terkait:

- form survei publik;
- tabel data survei;
- jumlah survei pada dashboard;
- endpoint statistik IKM;
- konfigurasi nilai dan kategori IKM;
- visualisasi gauge.

**Manfaat BI:**

- mengukur kualitas layanan publik;
- membandingkan kepuasan antarperiode;
- mengidentifikasi aspek layanan yang lemah;
- menjadi KPI pelayanan Dinas Pariwisata.

**Batasan implementasi:** nilai IKM dapat berasal dari konfigurasi/default dan belum terbukti selalu dihitung langsung dari seluruh jawaban survei terbaru. Karena itu, laporan akademik harus membedakan nilai terkonfigurasi dengan nilai hasil kalkulasi survei.

### 3.8 Monitoring Layanan Masuk

**URL:** `/portal-internal-dispar/layanan-masuk`

Jenis data yang dipantau:

- pesan masyarakat;
- permohonan informasi publik;
- pengajuan keberatan;
- survei;
- status dibaca/belum dibaca;
- jumlah notifikasi.

**Kesesuaian dengan BI:** data ini dapat digunakan untuk analisis volume layanan, waktu respons, jenis permintaan, sentimen, isu paling sering muncul, dan kepatuhan penyelesaian layanan.

Saat ini fungsi utamanya masih monitoring operasional. Nilai BI-nya dapat ditingkatkan dengan menambahkan waktu penyelesaian, SLA, kategori masalah, unit penanggung jawab, dan status tindak lanjut.

### 3.9 Master Data Pariwisata sebagai Dimensi Analisis

Website mempunyai beberapa master data yang dapat menjadi dimensi atau sumber fitur analitik:

| Data | Contoh pemanfaatan BI |
|---|---|
| Daya tarik wisata | Analisis persebaran, kategori, dan wilayah dengan jumlah destinasi terbanyak |
| Desa wisata | Analisis perkembangan desa dan pemerataan produk wisata |
| Paket wisata | Analisis produk, harga, durasi, lokasi, dan ketersediaan paket |
| Kalender event | Analisis persebaran event berdasarkan waktu dan lokasi |
| Ekonomi kreatif | Analisis jenis usaha/produk kreatif penunjang pariwisata |
| Berita | Mengukur eksposur promosi setiap wilayah atau tema |
| Rencana penerbitan | Mengukur perencanaan dan konsistensi publikasi |
| Sumber daya/dokumen | Mendukung pelaporan dan transparansi data |

Data tersebut sudah dipakai sebagian pada pengelompokan 13 kabupaten/kota.

## 4. Pemetaan Database untuk BI

| Tabel/kelompok data | Isi utama | Peran dalam BI |
|---|---|---|
| `statistik_kunjungan` | tahun, bulan, domestik, mancanegara | fakta utama analisis kunjungan wisatawan |
| `statistik_kunjungan_dokumen` | dokumen statistik per tahun | bukti/sumber resmi dan unduhan publik |
| `pengunjung` | IP, tanggal, hits | fakta trafik website |
| `statistik_hunian` | TPK, lama menginap, tamu per bulan | fakta performa akomodasi |
| `data_hunian` | dokumen hunian | publikasi dokumen resmi |
| `dtw` | destinasi dan atribut wilayah/kategori | dimensi destinasi dan input clustering/rekomendasi |
| `desa_wisata` | data desa wisata | dimensi produk wilayah dan input clustering |
| `paket_wisata` | paket, lokasi, deskripsi | dimensi produk dan input clustering |
| `kalender_event` | event, tanggal, lokasi | dimensi waktu/event dan input clustering |
| `berita` | artikel dan cakupan wilayah | indikator eksposur promosi |
| `survey` | jawaban/penilaian masyarakat | sumber analisis kepuasan |
| `pengaturan_ikm` | nilai/kategori IKM | konfigurasi indikator layanan |
| pesan, permohonan, keberatan | permintaan dan keluhan masyarakat | fakta layanan publik dan sumber analisis sentimen |
| `users` | akun admin | kontrol akses pengelolaan data |

### Kandidat Skema Bintang untuk Pengembangan

Implementasi saat ini belum memakai skema bintang. Untuk tugas mata kuliah, data dapat dimodelkan menjadi:

```mermaid
erDiagram
    FACT_KUNJUNGAN }o--|| DIM_WAKTU : terjadi_pada
    FACT_KUNJUNGAN }o--|| DIM_JENIS_WISATAWAN : memiliki
    FACT_HUNIAN }o--|| DIM_WAKTU : terjadi_pada
    FACT_HUNIAN }o--|| DIM_JENIS_AKOMODASI : memiliki
    FACT_KONTEN_WILAYAH }o--|| DIM_WILAYAH : membahas
    FACT_KONTEN_WILAYAH }o--|| DIM_JENIS_KONTEN : bertipe
    FACT_LAYANAN }o--|| DIM_WAKTU : diterima_pada
    FACT_LAYANAN }o--|| DIM_JENIS_LAYANAN : bertipe
```

Contoh fact dan dimension:

- `fact_kunjungan`: jumlah domestik, mancanegara, dan total;
- `fact_hunian`: TPK, lama menginap, dan jumlah tamu;
- `fact_layanan`: jumlah pesan, waktu respons, status, dan sentimen;
- `dim_waktu`: tanggal, bulan, kuartal, semester, tahun;
- `dim_wilayah`: provinsi, kabupaten/kota, kecamatan;
- `dim_destinasi`: kategori dan jenis daya tarik;
- `dim_kanal`: website, form PPID, survei, dan kanal lain.

## 5. KPI yang Relevan untuk Mata Kuliah Kecerdasan Bisnis

| Sasaran | KPI | Data tersedia | Status |
|---|---|---|---|
| Pertumbuhan pariwisata | Total wisatawan per bulan/tahun | Ada | Sudah tampil |
| Pertumbuhan pasar | Pertumbuhan YoY domestik dan mancanegara | Ada | Sudah dihitung |
| Komposisi pasar | Persentase domestik vs mancanegara | Ada | Dapat dihitung/tampil |
| Musiman | Bulan puncak dan bulan sepi | Ada | Sudah dianalisis |
| Akomodasi | TPK hotel bintang/nonbintang | Ada | Sudah tampil |
| Digital engagement | Pengunjung dan hit website | Terbatas | Sudah tampil |
| Pemerataan wilayah | Skor dan klaster 13 kabupaten/kota | Ada dari konten | Sudah dianalisis |
| Kepuasan layanan | Nilai IKM | Ada sebagai konfigurasi/survei | Perlu validasi kalkulasi |
| Beban layanan | Jumlah pesan, permohonan, keberatan | Ada | Sudah tampil |
| Kecepatan layanan | Rata-rata waktu respons/SLA | Belum lengkap | Rekomendasi |
| Efektivitas promosi | Konversi kampanye ke kunjungan | Belum ada atribusi | Rekomendasi |
| Dampak ekonomi | Pendapatan, belanja, tenaga kerja | Belum ada | Rekomendasi |

## 6. Contoh Pertanyaan Bisnis yang Dapat Dijawab

Website dan database saat ini dapat digunakan untuk menjawab pertanyaan berikut:

1. Bagaimana tren wisatawan domestik dan mancanegara dari 2022 sampai 2025?
2. Bulan apa yang konsisten menjadi musim puncak atau musim sepi?
3. Seberapa besar pertumbuhan wisatawan dibandingkan tahun sebelumnya?
4. Apakah peningkatan jumlah wisatawan diikuti peningkatan TPK hotel?
5. Kabupaten/kota mana yang mempunyai inventaris dan eksposur pariwisata paling kuat?
6. Wilayah mana yang membutuhkan tambahan paket wisata, event, atau publikasi?
7. Berapa proyeksi wisatawan pada tahun berikutnya?
8. Apa jenis pesan masyarakat yang perlu diprioritaskan?
9. Destinasi apa yang paling sesuai dengan preferensi tertentu?
10. Apakah kenaikan trafik website berjalan searah dengan kenaikan kunjungan wisatawan?

Pertanyaan yang **belum dapat dijawab secara andal** tanpa data tambahan:

- berapa pendapatan pariwisata per kabupaten/kota;
- berapa pengeluaran rata-rata per wisatawan;
- kampanye mana yang benar-benar menghasilkan kunjungan;
- berapa lama wisatawan tinggal per wilayah;
- bagaimana profil demografi dan perilaku wisatawan;
- apa dampak pariwisata terhadap UMKM dan tenaga kerja;
- berapa conversion rate dari pencarian destinasi menjadi pemesanan.

## 7. Kualitas Data dan Risiko Interpretasi

### 7.1 Data Dinamis dan Data Statis Masih Bercampur

- Statistik kunjungan bulanan berasal dari database.
- Beberapa insight tahunan pada halaman statistik masih didefinisikan dalam konstanta frontend `YEAR_INSIGHTS`.
- Rekap hunian 13 kabupaten/kota masih berada pada konstanta frontend `HUNIAN_KABUPATEN`.
- Nilai IKM mempunyai fallback/default.

Akibatnya, perubahan database belum tentu otomatis memperbarui seluruh narasi pada halaman.

### 7.2 Database Operasional Belum Menjadi Data Warehouse

Dashboard membaca tabel aplikasi secara langsung. Ini cukup untuk skala saat ini, tetapi mempunyai risiko:

- definisi KPI tersebar pada frontend dan backend;
- riwayat perubahan data belum terkelola sebagai snapshot;
- query analitik dapat membebani database transaksi;
- belum ada satu lapisan semantic model sebagai sumber kebenaran KPI.

### 7.3 Keterbatasan Riwayat Data

Prediksi memakai empat tahun data bulanan. Jumlah ini cukup untuk demonstrasi konsep, tetapi masih terbatas untuk validasi prediksi jangka panjang.

### 7.4 Bias Kelengkapan Konten

Wilayah dengan konten lebih lengkap akan memperoleh skor lebih tinggi pada clustering, meskipun kondisi pariwisata riilnya belum tentu lebih unggul. Perlu penambahan data eksternal seperti kunjungan per wilayah, TPK per wilayah, aksesibilitas, pendapatan, dan tenaga kerja.

### 7.5 Privasi Data Pengunjung

Alamat IP termasuk data yang perlu dikelola secara hati-hati. Pengembangan berikutnya sebaiknya menggunakan anonimisasi/hash, retensi terbatas, pemberitahuan privasi, serta kontrol akses.

### 7.6 Evaluasi Model

- model sentimen yang digunakan bukan model dengan skor evaluasi tertinggi;
- dataset sentimen hanya 120 sampel;
- evaluasi recommender menggunakan 8 query;
- model perlu diuji pada data nyata dan dipantau setelah digunakan;
- confidence atau similarity tidak boleh dipresentasikan sebagai kebenaran mutlak.

## 8. Tingkat Kematangan BI Website

Penilaian berdasarkan implementasi yang ditemukan:

| Aspek | Kondisi | Tingkat |
|---|---|---|
| Pengumpulan data | Sudah ada data operasional, statistik, formulir, dan konten | Menengah |
| Integrasi data | Terhubung melalui MySQL dan REST API, tetapi belum ada ETL terpusat | Dasar–menengah |
| Dashboard | Dashboard admin dan visualisasi publik sudah tersedia | Menengah |
| Analitik deskriptif | Sudah cukup lengkap | Menengah–baik |
| Analitik prediktif | Sudah ada forecast, sentimen, dan recommender | Menengah/eksperimental |
| Analitik preskriptif | Sudah ada insight kebijakan otomatis | Awal–menengah |
| Tata kelola data | Definisi KPI, metadata, audit, dan quality checks belum terpusat | Dasar |
| Data warehouse | Belum ada | Belum diterapkan |
| Monitoring model | Evaluasi offline ada, monitoring produksi belum terlihat | Dasar |

Secara keseluruhan, website berada pada tingkat **BI operasional menuju analitik prediktif**, dengan beberapa modul AI yang sudah dapat didemonstrasikan tetapi masih perlu penguatan tata kelola dan validasi.

## 9. Rekomendasi Pengembangan

Rekomendasi berikut **belum semuanya menjadi fitur saat ini**.

### Prioritas 1 — Konsistensi dan Kualitas Data

1. Pindahkan `YEAR_INSIGHTS` dan `HUNIAN_KABUPATEN` dari konstanta frontend ke database.
2. Tambahkan validasi nilai kosong, duplikasi, angka negatif, dan kelengkapan 12 bulan.
3. Buat kamus data dan definisi resmi setiap KPI.
4. Simpan sumber, periode, tanggal pembaruan, dan penanggung jawab setiap dataset.
5. Bedakan jelas statistik wisatawan dan pengunjung website di seluruh tampilan.

### Prioritas 2 — Data Warehouse dan ETL

1. Bangun data mart pariwisata dengan fact dan dimension.
2. Buat proses ETL/ELT terjadwal dari database operasional.
3. Simpan snapshot historis agar perubahan data dapat diaudit.
4. Tambahkan logging hasil ETL dan laporan kualitas data.

### Prioritas 3 — Dashboard Manajerial

1. Tambahkan filter tahun, kabupaten/kota, kategori wisata, dan jenis pasar.
2. Tambahkan drill-down dari provinsi ke kabupaten/kota dan destinasi.
3. Tambahkan ekspor CSV/XLSX dan laporan PDF.
4. Tampilkan target vs realisasi dan indikator merah-kuning-hijau.
5. Tambahkan korelasi kunjungan, TPK, event, serta intensitas promosi.

### Prioritas 4 — Penguatan Analitik

1. Bandingkan forecast dengan baseline, MAE, RMSE, dan MAPE.
2. Lakukan backtesting berdasarkan tahun yang sudah diketahui.
3. Pertimbangkan model yang lebih baik bila data mencukupi, misalnya ETS, SARIMA, atau Prophet.
4. Evaluasi penggunaan Logistic Regression untuk sentimen karena skor validasinya lebih tinggi.
5. Tambahkan feedback pengguna untuk mengukur kualitas rekomendasi destinasi.
6. Simpan versi model, tanggal pelatihan, dataset, parameter, dan metrik evaluasi.

### Prioritas 5 — Penambahan Data Bisnis

Tambahkan data berikut agar analisis lebih sesuai dengan kebutuhan kebijakan:

- jumlah wisatawan per kabupaten/kota dan destinasi;
- asal daerah/negara wisatawan;
- lama tinggal dan pengeluaran wisatawan;
- pendapatan sektor pariwisata;
- okupansi per wilayah dan jenis akomodasi;
- data penerbangan dan transportasi;
- jumlah tenaga kerja dan UMKM pariwisata;
- anggaran dan hasil kampanye promosi;
- rating, ulasan, pencarian, klik, dan pemesanan;
- kapasitas dan realisasi pengunjung event.

## 10. Rekomendasi Topik Tugas/Proyek Mata Kuliah

### Topik Utama yang Paling Siap

**Judul:**  
“Implementasi Dashboard Kecerdasan Bisnis untuk Analisis dan Prediksi Kunjungan Wisatawan Sulawesi Tengah pada Website Dinas Pariwisata”

**Objek:** data `statistik_kunjungan` 2022–2025.

**Proses:**

1. ekstraksi data MySQL;
2. pembersihan dan validasi 48 data bulanan;
3. transformasi domestik, mancanegara, total, YoY, dan indeks musiman;
4. visualisasi tren dan komposisi;
5. identifikasi musim puncak/sepi;
6. prediksi 12 bulan berikutnya;
7. penyusunan rekomendasi kebijakan.

**Output:** dashboard, KPI, hasil forecast, evaluasi model, dan rekomendasi program.

### Alternatif Topik

1. **Clustering Potensi Pariwisata 13 Kabupaten/Kota Menggunakan K-Means.**
2. **Analisis Sentimen Pesan Masyarakat untuk Prioritas Pelayanan Publik.**
3. **Sistem Rekomendasi Destinasi Berbasis TF-IDF dan Cosine Similarity.**
4. **Analisis Hubungan Kunjungan Wisatawan dan Tingkat Penghunian Kamar.**
5. **Dashboard Monitoring Pelayanan Informasi Publik dan Kepuasan Masyarakat.**

## 11. Status Implementasi: Sudah Ada vs Usulan

### Sudah Ada dalam Website

- dashboard KPI administrator;
- statistik wisatawan bulanan dan tahunan;
- grafik domestik dan mancanegara;
- statistik pengunjung portal;
- statistik dan dokumen hunian;
- monitoring layanan masuk;
- IKM dan survei;
- clustering 13 kabupaten/kota;
- prediksi wisatawan tahun berikutnya;
- analisis sentimen teks;
- rekomendasi destinasi cerdas;
- insight kebijakan otomatis;
- pengelolaan data statistik melalui admin.

### Masih Perlu Dikembangkan

- data warehouse dan skema bintang;
- ETL terjadwal;
- data lineage dan katalog KPI;
- drill-down lintas dimensi;
- ekspor analitik yang lengkap;
- atribusi kampanye;
- analisis dampak ekonomi;
- dashboard SLA layanan;
- monitoring drift dan performa model produksi;
- data geospasial dan peta analitik;
- penghitungan IKM sepenuhnya dari jawaban survei terverifikasi.

## 12. Referensi Implementasi dalam Repository

File utama yang menjadi dasar inventaris ini:

- `frontend/src/App.jsx` — definisi rute publik dan administrator;
- `frontend/src/pages/Admin/Dashboard.jsx` — dashboard KPI dan statistik;
- `frontend/src/pages/Admin/AnalitikPrediksi.jsx` — clustering, forecast, dan sentimen;
- `frontend/src/pages/Admin/InfoPariwisata.jsx` — pengelolaan data statistik;
- `frontend/src/pages/Admin/LayananMasuk.jsx` — monitoring layanan publik;
- `frontend/src/pages/InfoPariwisata/Pemasaran/StatistikKunjungan.jsx` — visualisasi kunjungan;
- `frontend/src/pages/InfoPariwisata/Pemasaran/DataHunian.jsx` — analisis hunian;
- `frontend/src/pages/InfoPariwisata/RekomendasiCerdas.jsx` — rekomendasi destinasi;
- `frontend/src/components/IKMChart.jsx` — indikator IKM;
- `frontend/src/components/StatistikPengunjung.jsx` — trafik website;
- `backend/controllers/aiAnalyticsController.js` — mesin clustering, forecast, rekomendasi, dan sentimen;
- `backend/routes/aiAnalyticsRoutes.js` — endpoint analitik dan AI;
- `backend/routes/infoPariwisataRoutes.js` — endpoint data pariwisata;
- `backend/data/ai_models.json` — model dan evaluasi AI;
- `backend/data/analytics_insights.json` — snapshot insight/evaluasi analitik;
- `database/sulteng_tourism.sql` — struktur dan data awal database.

## 13. Kesimpulan

Website Dinas Pariwisata Sulawesi Tengah **sudah layak dijadikan studi kasus mata kuliah Kecerdasan Bisnis**. Fitur yang tersedia telah mencakup alur data dari pengumpulan, penyimpanan, pengolahan, visualisasi, analisis, sampai rekomendasi keputusan.

Data statistik pengunjung wisata merupakan pilihan utama karena mempunyai struktur waktu yang jelas, dapat divisualisasikan, dapat dihitung pertumbuhannya, dan sudah dipakai untuk prediksi. Untuk hasil akademik yang kuat, analisis perlu menegaskan bahwa sebagian fitur masih bersifat prototipe/eksperimental, data historis terbatas, dan beberapa insight masih berupa konfigurasi statis. Pengembangan selanjutnya sebaiknya berfokus pada kualitas data, data warehouse, ETL, definisi KPI, evaluasi model, dan penambahan data dampak ekonomi pariwisata.
