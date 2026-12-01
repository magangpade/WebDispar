import useContentEffect from '../../hooks/useContentEffect';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FileText, Download, ExternalLink, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';

const SuratKeputusan = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useContentEffect(() => {
    api.get('/ppid/sk')
      .then((res) => setData(res.data || []))
      .catch((err) => console.warn('Gagal memuat SK PPID:', err))
      .finally(() => setLoading(false));
  }, []);

  const tahunList = [...new Set(data.map((item) => String(item.tahun)))].sort((a, b) => Number(b) - Number(a));
  // Every saved document is visible, including new titles, years, and duplicates.
  const grouped = data.map((doc) => ({
    kategori: doc.judul,
    items: tahunList.map((tahun) => String(doc.tahun) === tahun ? doc : { tahun }),
  }));

  const resolveFileUrl = (file) => {
    if (!file) return '#';
    if (file.startsWith('http') || file.startsWith('/')) return file;
    return `/uploads/${file}`;
  };

  return (
    <>
      <Helmet><title>Surat Keputusan - PPID Dinas Pariwisata Sulteng</title></Helmet>

      <PageHeader
        badge="Regulasi & Ketetapan Hukum"
        badgeIcon={ShieldCheck}
        title="Surat Keputusan"
        subtitle="Surat Keputusan Kepala Dinas dan Ketetapan Resmi Layanan Informasi Publik Dinas Pariwisata Provinsi Sulawesi Tengah"
        breadcrumbs={[
          { label: 'PPID', path: '/ppid/profil' },
          { label: 'Surat Keputusan' }
        ]}
      />

      <section className="py-12 lg:py-16">
        <div className="container-custom">
          {loading ? <p role="status">Memuat surat keputusan...</p> : data.length === 0 ? <p role="status">Belum ada surat keputusan yang diterbitkan.</p> : null}
          <div className="card overflow-hidden overflow-x-auto shadow-sm border border-slate-200">
            <table className="w-full min-w-[900px] border-collapse">
              <thead className="theme-header-bg text-white">
                <tr>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider w-80">JENIS SK</th>
                  {tahunList.map((thn) => (
                    <th key={thn} className="px-3 py-4 text-center text-xs font-bold uppercase tracking-wider">{thn}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {grouped.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-4 text-sm font-semibold text-slate-900">
                      {row.kategori}
                    </td>
                    {row.items.map((item, iIdx) => {
                      const fileUrl = resolveFileUrl(item.file);
                      return (
                        <td key={iIdx} className="px-2 py-4 text-center align-middle">
                          {item.file ? (
                            <div className="inline-flex items-center gap-1.5 justify-center">
                              <a
                                href={fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`Buka ${item.judul || 'Dokumen SK'}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary-50 text-primary-700 hover:bg-primary-100 text-xs font-bold transition-colors border border-primary-200"
                              >
                                <ExternalLink size={12} />
                                <span>Lihat</span>
                              </a>
                              <a
                                href={fileUrl}
                                download
                                title={`Unduh PDF ${item.judul || 'Dokumen SK'}`}
                                className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                              >
                                <Download size={13} />
                              </a>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-300 font-semibold">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
};

export default SuratKeputusan;
