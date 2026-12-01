import useContentEffect from '../../hooks/useContentEffect';
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FileText, Download, ExternalLink, ShieldCheck, Clock, CheckCircle } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import api from '../../services/api';
import { getImageSrc } from '../../utils/imageHelper';
import { sanitizeHtml } from '../../utils/sanitize';

const FALLBACK_DOCS = [
  {
    id: 'default-setiap-saat',
    judul: 'SK Penetapan Daftar Informasi Publik (Setiap Saat)',
    konten:
      'Surat Keputusan Kepala Dinas Pariwisata Daerah Provinsi Sulawesi Tengah mengenai penetapan daftar informasi publik yang wajib tersedia setiap saat.',
    file_pdf: '/images/InfoSetiapSaat/Sk_Daftar_Informasi.pdf',
  },
];

const resolveDocUrl = (val) => {
  if (!val) return '';
  const str = String(val).trim();
  if (!str) return '';
  if (str.startsWith('http://') || str.startsWith('https://') || str.startsWith('/')) return str;
  return `/uploads/${str}`;
};

const InformasiSetiapSaat = () => {
  const [docs, setDocs] = useState(FALLBACK_DOCS);
  const [loaded, setLoaded] = useState(false);

  useContentEffect(() => {
    api
      .get('/profil/ppid_setiap_saat')
      .then((res) => {
        if (Array.isArray(res.data)) {
          setDocs(res.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const daftarInformasi = [
    {
      kategori: 'Informasi Regulasi & Kebijakan',
      items: [
        'Daftar rancangan dan peraturan perundang-undangan di bidang kepariwisataan.',
        'Keputusan Kepala Dinas Pariwisata dan petunjuk teknis pelaksanaan program kerja.',
        'Standar Operasional Prosedur (SOP) pelayanan publik bidang pariwisata.',
      ],
    },
    {
      kategori: 'Informasi Organisasi & Kelembagaan',
      items: [
        'Profil lengkap pimpinan dan struktur kelembagaan organisasi dinas.',
        'Tugas pokok, fungsi, dan wewenang masing-masing bidang/seksi dinas pariwisata.',
        'Rencana Strategis (Renstra) dan Rencana Kinerja Tahunan (Renja).',
      ],
    },
    {
      kategori: 'Informasi Kinerja & Pelayanan',
      items: [
        'Laporan Akuntabilitas Kinerja Instansi Pemerintah (LAKIP / SAKIP).',
        'Pedoman dan prosedur permohonan informasi serta pengajuan keberatan informasi.',
        'Data statistik kunjungan wisatawan dan kalender event pariwisata daerah.',
      ],
    },
  ];

  return (
    <>
      <Helmet>
        <title>Informasi Setiap Saat - PPID Dinas Pariwisata Provinsi Sulawesi Tengah</title>
        <meta
          name="description"
          content="Daftar Informasi Publik yang Wajib Tersedia Setiap Saat pada PPID Pelaksana Dinas Pariwisata Provinsi Sulawesi Tengah."
        />
      </Helmet>

      <PageHeader
        badge="PPID Pelaksana Dispar Sulteng"
        badgeIcon={Clock}
        title="Informasi Setiap Saat"
        subtitle="Informasi publik yang wajib disediakan oleh Badan Publik dan siap tersedia setiap saat ketika terdapat permohonan dari masyarakat sesuai amanat UU No. 14 Tahun 2008."
        breadcrumbs={[
          { label: 'PPID', path: '/ppid/profil' },
          { label: 'Informasi Publik', path: '/ppid/daftar-informasi-publik' },
          { label: 'Informasi Setiap Saat' }
        ]}
      />

      <div className="bg-gray-50/60 py-12 lg:py-16">
        <div className="container-custom max-w-5xl space-y-8">
          {/* Daftar Dokumen Resmi Setiap Saat (Live dari Database / Admin) */}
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
                        <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                          <FileText size={26} />
                        </div>
                        <div>
                          <span className="inline-block px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-700 mb-1">
                            Dokumen Resmi Setiap Saat
                          </span>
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
                            <ExternalLink size={16} />
                            <span>Buka Dokumen</span>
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
              Belum ada dokumen Informasi Setiap Saat yang dipublikasikan.
            </div>
          ) : null}

          {/* Penjelasan Ketentuan UU KIP */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:p-8">
            <div className="flex items-center gap-3 mb-6">
              <ShieldCheck className="text-primary-600" size={24} />
              <h2 className="text-xl font-bold text-navy-900">
                Cakupan Informasi yang Wajib Disediakan Setiap Saat
              </h2>
            </div>

            <p className="text-sm text-gray-600 leading-relaxed mb-8">
              Berdasarkan Pasal 11 Undang-Undang Nomor 14 Tahun 2008 tentang Keterbukaan Informasi Publik, Badan Publik wajib menyediakan Informasi Publik setiap saat yang meliputi daftar seluruh informasi publik yang berada di bawah penguasaannya, keputusan badan publik beserta pertimbangannya, seluruh kebijakan yang ada beserta dokumen pendukungnya, serta rencana kerja proyek dan anggaran dinas.
            </p>

            <div className="grid md:grid-cols-3 gap-6">
              {daftarInformasi.map((group, idx) => (
                <div key={idx} className="bg-gray-50 rounded-xl p-5 border border-gray-100 flex flex-col">
                  <h3 className="font-bold text-navy-900 text-base mb-3 pb-2 border-b border-gray-200/60">
                    {group.kategori}
                  </h3>
                  <ul className="space-y-2.5 text-xs lg:text-sm text-gray-600 flex-1">
                    {group.items.map((item, itemIdx) => (
                      <li key={itemIdx} className="flex items-start gap-2">
                        <CheckCircle size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs text-gray-500">
                Membutuhkan informasi publik lainnya yang belum tersedia di portal web?
              </div>
              <Link
                to="/ppid/layanan-publik/form-permohonan"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800 transition-colors"
              >
                Isi Formulir Permohonan Informasi
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default InformasiSetiapSaat;
