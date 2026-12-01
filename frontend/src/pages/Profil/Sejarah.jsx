import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import PageHeader from '../../components/PageHeader';
import { Landmark, Calendar } from 'lucide-react';
import api from '../../services/api';
import { sanitizeHtml } from '../../utils/sanitize';
import useContentEffect from '../../hooks/useContentEffect';

const Sejarah = () => {
  const [data, setData] = useState(null);

  useContentEffect(() => {
    api.get('/profil/sejarah').then((res) => setData(res.data[0])).catch(() => {});
  }, []);

  const renderContent = (raw = '') => {
    const hasHtml = /<[a-z][\s\S]*>/i.test(raw);
    if (hasHtml) {
      return (
        <div
          className="prose prose-base max-w-none text-slate-700 text-justify"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(raw) }}
        />
      );
    }

    const blocks = raw
      .split(/\n{2,}/)
      .map((b) => b.trim())
      .filter(Boolean);

    return (
      <div className="space-y-5 text-slate-700 text-base leading-relaxed text-justify">
        {blocks.map((block, idx) => {
          const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
          const listLines = lines.filter((l) => /^\d+\.\s+/.test(l));
          if (listLines.length > 0) {
            const introLines = lines.filter((l) => !/^\d+\.\s+/.test(l));
            return (
              <div key={idx} className="space-y-3">
                {introLines.map((line, i) => (
                  <p key={i} className="font-semibold text-navy-900">
                    {line}
                  </p>
                ))}
                <ol className="list-decimal pl-6 space-y-2.5 text-slate-700">
                  {listLines.map((item, i) => (
                    <li key={i} className="leading-relaxed">
                      {item.replace(/^\d+\.\s+/, '')}
                    </li>
                  ))}
                </ol>
              </div>
            );
          }
          return (
            <p key={idx} className="leading-relaxed">
              {block}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <Helmet><title>Sejarah - Dinas Pariwisata Sulteng</title></Helmet>
      <PageHeader
        badge="Profil Kelembagaan"
        badgeIcon={Landmark}
        title="Sejarah Singkat"
        subtitle="Lintas sejarah pembentukan dan perjalanan Dinas Pariwisata Provinsi Sulawesi Tengah dalam memajukan kepariwisataan daerah."
        breadcrumbs={[
          { label: 'Profil' },
          { label: 'Sejarah' }
        ]}
      />
      <section className="py-12 lg:py-16 bg-slate-50/70">
        <div className="container-custom max-w-4xl">
          {data ? (
            <article className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
              <div className="theme-header-bg px-7 sm:px-10 py-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                    <Landmark size={13} />
                    Profil Kelembagaan Resmi
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                    {data.judul || 'Sejarah Singkat Dinas Pariwisata Provinsi Sulawesi Tengah'}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-semibold text-white">
                  <Calendar size={13} /> Sejak 1981
                </span>
              </div>

              <div className="p-7 sm:p-10">{renderContent(data.konten || '')}</div>
            </article>
          ) : (
            <div className="skeleton h-96 w-full rounded-2xl" />
          )}
        </div>
      </section>
    </>
  );
};

export default Sejarah;
