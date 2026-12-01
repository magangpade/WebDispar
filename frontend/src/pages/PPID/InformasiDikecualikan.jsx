import useContentEffect from '../../hooks/useContentEffect';
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ShieldAlert, Download, Lock, Eye } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import api from '../../services/api';
import { getImageSrc } from '../../utils/imageHelper';
import { sanitizeHtml } from '../../utils/sanitize';

const FALLBACK_DOCS = [
  {
    id: 'default-dikecualikan',
    judul: 'SK Penetapan Klasifikasi Informasi Publik Yang Dikecualikan',
    konten:
      'Surat Keputusan Resmi Kepala Dinas Pariwisata Daerah Provinsi Sulawesi Tengah tentang Penetapan Klasifikasi Daftar Informasi Publik yang Dikecualikan berdasarkan hasil Uji Konsekuensi (Consequential Harm Test).',
    file_pdf: '/images/PPID/SK_Data_Informasi_Publik_Yang_Dikecualikan.pdf',
  },
];

const resolveDocUrl = (val) => {
  if (!val) return '';
  const str = String(val).trim();
  if (!str) return '';
  if (str.startsWith('http://') || str.startsWith('https://') || str.startsWith('/')) return str;
  return `/uploads/${str}`;
};

const InformasiDikecualikan = () => {
  const [docs, setDocs] = useState(FALLBACK_DOCS);
  const [loaded, setLoaded] = useState(false);

  useContentEffect(() => {
    api
      .get('/profil/ppid_dikecualikan')
      .then((res) => {
        if (Array.isArray(res.data)) {
          setDocs(res.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const klasifikasiList = [
    {
      kategori: 'Perlindungan Data Pribadi (Pasal 17 huruf g UU KIP)',
      alasan: 'Dapat mengungkapkan rahasia pribadi seseorang dan melanggar hak-hak pribadi ASN/masyarakat.',
      items: [
        'Riwayat kesehatan, catatan medis pribadi, dan data rekam medik pegawai.',
        'Nomor rekening bank pribadi, kondisi finansial personal, dan data keluarga pegawai di luar kewajiban LHKPN.',
        'Identitas lengkap pelapor (whistleblower) tindak pidana korupsi atau pelanggaran disiplin.',
      ],
    },
    {
      kategori: 'Keamanan Sistem Informasi & Siber (Pasal 17 huruf c & e UU KIP)',
      alasan: 'Dapat membahayakan keamanan infrastruktur teknologi informasi, database pemerintah, dan jaringan komunikasi.',
      items: [
        'Kredensial login, kata sandi, token autentikasi, dan kunci enkripsi server/CMS Dispar.',
        'Diagram topologi jaringan privat, celah keamanan (vulnerability audit), dan konfigurasi firewall dinas.',
        'Kode sumber tertutup (proprietary source code) aplikasi internal dinas.',
      ],
    },
    {
      kategori: 'Proses Pengadaan Barang & Jasa (Sebelum Pengumuman Resmi)',
      alasan: 'Dapat menciptakan persaingan usaha tidak sehat dan merugikan keuangan daerah/negara.',
      items: [
        'Harga Perkiraan Sendiri (HPS) dan rincian estimasi biaya sebelum dokumen lelang resmi dibuka di LPSE.',
        'Dokumen penawaran dari para peserta lelang tender sebelum tahap evaluasi selesai.',
      ],
    },
    {
      kategori: 'Pengawasan Internal & Penegakan Hukum (Pasal 17 huruf a UU KIP)',
      alasan: 'Dapat menghambat proses penyelidikan, penyidikan, atau pemeriksaan audit yang sedang berlangsung.',
      items: [
        'Laporan Hasil Audit/Pemeriksaan Inspektorat yang masih berstatus rahasia sebelum finalisasi.',
        'Keterangan saksi dan berkas penanganan sengketa hukum dinas yang masih berjalan di pengadilan.',
      ],
    },
  ];

  return (
    <>
      <Helmet>
        <title>Informasi Yang Dikecualikan - PPID Dinas Pariwisata Provinsi Sulawesi Tengah</title>
        <meta
          name="description"
          content="Daftar Informasi Publik Yang Dikecualikan PPID Pelaksana Dinas Pariwisata Provinsi Sulawesi Tengah sesuai UU No. 14 Tahun 2008."
        />
      </Helmet>

      <PageHeader
        badge="PPID Pelaksana Dispar Sulteng"
        badgeIcon={Lock}
        title="Informasi Yang Dikecualikan"
        subtitle="Informasi publik yang bersifat rahasia dan tidak dapat diakses publik berdasarkan hasil Uji Konsekuensi sebagaimana diatur dalam Pasal 17 UU No. 14 Tahun 2008 tentang Keterbukaan Informasi Publik."
        breadcrumbs={[
          { label: 'PPID', path: '/ppid/profil' },
          { label: 'Informasi Publik', path: '/ppid/daftar-informasi-publik' },
          { label: 'Informasi Yang Dikecualikan' }
        ]}
      />

      <div className="bg-gray-50/60 py-12 lg:py-16">
        <div className="container-custom max-w-5xl space-y-8">
          {/* Kartu Dokumen SK Resmi (Live dari Database / Admin) */}
          {docs.length > 0 ? (
            <div className="space-y-5">
              {docs.map((doc) => {
                const isImgPdf = /\.pdf(\?.*)?$/i.test(doc.gambar || '');
                const imgUrl = doc.gambar && !isImgPdf ? getImageSrc(doc.gambar, '') : '';
                const fileHref = resolveDocUrl(doc.file_pdf || (isImgPdf ? doc.gambar : ''));
                const hasHtml = typeof doc.konten === 'string' && /<[a-z][\s\S]*>/i.test(doc.konten);

                return (
                  <div
                    key={doc.id}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:p-8"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-5 border-b border-gray-100">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100">
                          <ShieldAlert size={26} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-800">
                              Surat Keputusan Resmi
                            </span>
                          </div>
                          <h2 className="text-xl font-bold text-navy-900">
                            {doc.judul}
                          </h2>
                          <p className="text-sm text-gray-500 mt-1">
                            Dinas Pariwisata Provinsi Sulawesi Tengah
                          </p>
                        </div>
                      </div>

                      {fileHref && (
                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                          <a
                            href={fileHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-gray-200 text-navy-800 hover:bg-gray-50 text-sm font-medium transition-colors"
                          >
                            <Eye size={16} />
                            <span>Lihat Dokumen</span>
                          </a>
                          <a
                            href={fileHref}
                            download
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium shadow-sm transition-colors"
                          >
                            <Download size={16} />
                            <span>Unduh Dokumen</span>
                          </a>
                        </div>
                      )}
                    </div>

                    {imgUrl && (
                      <div className="mt-5 rounded-xl overflow-hidden bg-slate-50 border border-gray-100">
                        <img decoding="async"
                          src={imgUrl}
                          alt={doc.judul}
                          loading="lazy"
                          className="w-full max-h-[420px] object-contain mx-auto"
                        />
                      </div>
                    )}

                    {doc.konten && (
                      hasHtml ? (
                        <div
                          className="prose prose-sm max-w-none text-gray-600 mt-4 leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: sanitizeHtml(doc.konten) }}
                        />
                      ) : (
                        <p className="text-sm text-gray-600 mt-4 leading-relaxed whitespace-pre-line">
                          {doc.konten}
                        </p>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          ) : loaded ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center text-gray-500 text-sm">
              Belum ada dokumen Informasi Dikecualikan yang dipublikasikan.
            </div>
          ) : null}

          {/* Ringkasan Klasifikasi Informasi Dikecualikan */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:p-8">
            <div className="flex items-center gap-3 mb-6">
              <Lock className="text-primary-600" size={24} />
              <h2 className="text-xl font-bold text-navy-900">
                Klasifikasi Informasi yang Dikecualikan
              </h2>
            </div>

            <p className="text-sm text-gray-600 leading-relaxed mb-8">
              Pengecualian informasi publik di lingkungan Dinas Pariwisata Daerah Provinsi Sulawesi Tengah dilakukan secara ketat dan terbatas melalui proses <strong>Uji Konsekuensi (Consequential Harm Test)</strong> dan <strong>Uji Kepentingan Publik (Public Interest Test)</strong>. Berikut adalah rincian klasifikasinya:
            </p>

            <div className="space-y-6">
              {klasifikasiList.map((kat, idx) => (
                <div key={idx} className="rounded-xl border border-gray-100 bg-gray-50/70 p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <span className="w-6 h-6 rounded-full bg-navy-900 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div>
                      <h3 className="font-bold text-navy-900 text-base">
                        {kat.kategori}
                      </h3>
                      <p className="text-xs text-amber-700 mt-0.5 font-medium">
                        Dasar Uji Konsekuensi: {kat.alasan}
                      </p>
                    </div>
                  </div>

                  <ul className="ml-9 space-y-2 text-xs lg:text-sm text-gray-600">
                    {kat.items.map((item, itemIdx) => (
                      <li key={itemIdx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mt-2 shrink-0"></span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs text-gray-500">
                Masyarakat berhak mengajukan keberatan apabila permohonan informasi ditolak atas dasar informasi dikecualikan.
              </div>
              <Link
                to="/ppid/layanan-publik/form-keberatan"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800 transition-colors"
              >
                Form Pengajuan Keberatan
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default InformasiDikecualikan;
