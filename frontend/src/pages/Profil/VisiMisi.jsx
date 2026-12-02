import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Compass } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import { motion } from 'framer-motion';
import api from '../../services/api';
import useContentEffect from '../../hooks/useContentEffect';

const DEFAULT_VISI = 'Berani Mewujudkan Sulawesi Tengah sebagai Wilayah Pertanian dan Industri yang Maju dan Berkelanjutan 2025-2029.';

const DEFAULT_MISI = [
  'Mewujudkan masyarakat sehat, cerdas dan sejahtera melalui pemenuhan kebutuhan dasar dan penyediaan lapangan kerja.',
  'Mewujudkan masyarakat bahagia dan produktif melalui peningkatan ekonomi berbasis potensi unggulan daerah dan pemberdayaan ekonomi kerakyatan yang berkeadilan.',
  'Mewujudkan pembangunan infrastruktur berbasis lingkungan dan tata ruang yang berkelanjutan berorientasi pada konektivitas antar wilayah dan antar sektor.',
  'Meningkatkan tata kelola pemerintahan bersih, inovatif, kolaboratif serta keamanan daerah yang tangguh berlandaskan nilai religius dan kearifan lokal.',
];

const DEFAULT_TUJUAN = {
  judul: 'Meningkatnya PDRB Sektor Unggulan Pariwisata dan Ekonomi Kreatif',
  deskripsi:
    'Tujuan ini ditetapkan sebagai pedoman dalam perencanaan, pelaksanaan, serta evaluasi berbagai program dan kegiatan yang bertujuan untuk meningkatkan kualitas layanan, daya saing, serta kontribusi pada sektor pariwisata dan ekonomi kreatif terhadap pembangunan daerah.',
};

const toPlainLines = (raw = '') =>
  String(raw)
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .split(/\r?\n/)
    .map((line) => line.trim());

// Format yang ditulis Admin:
// VISI:\n<kalimat visi>\n\nMISI:\n1. ...\n2. ...\n\nTUJUAN STRATEGIS:\n<judul>\n<penjelasan>
const parseVisiMisi = (raw) => {
  const sections = { visi: [], misi: [], tujuan: [] };
  let current = null;
  toPlainLines(raw).forEach((line) => {
    const head = line.match(/^(VISI|MISI|TUJUAN\s+STRATEGIS)\s*:?\s*(.*)$/i);
    if (head) {
      const key = head[1].toUpperCase();
      current = key === 'VISI' ? 'visi' : key === 'MISI' ? 'misi' : 'tujuan';
      if (head[2]) sections[current].push(head[2]);
      return;
    }
    if (current && line) sections[current].push(line);
  });

  const visi = sections.visi.join(' ').replace(/^["“]|["”]$/g, '').trim();
  const misi = sections.misi.map((l) => l.replace(/^(\d+[.)]|[-•*])\s*/, '').trim()).filter(Boolean);
  const [tujuanJudul, ...tujuanRest] = sections.tujuan;
  return {
    visi,
    misi,
    tujuan: tujuanJudul ? { judul: tujuanJudul, deskripsi: tujuanRest.join(' ') } : null,
  };
};

const VisiMisi = () => {
  const [visi, setVisi] = useState(DEFAULT_VISI);
  const [misi, setMisi] = useState(DEFAULT_MISI);
  const [tujuan, setTujuan] = useState(DEFAULT_TUJUAN);

  useContentEffect(() => {
    api
      .get('/profil/visi_misi')
      .then((res) => {
        const row = Array.isArray(res.data) ? res.data[0] : null;
        if (!row?.konten) return;
        const parsed = parseVisiMisi(row.konten);
        setVisi(parsed.visi || DEFAULT_VISI);
        setMisi(parsed.misi.length > 0 ? parsed.misi : DEFAULT_MISI);
        setTujuan(parsed.tujuan || DEFAULT_TUJUAN);
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <Helmet>
        <title>Visi dan Misi - Dinas Pariwisata Sulteng</title>
      </Helmet>

      <PageHeader
        badge="Profil Kelembagaan"
        badgeIcon={Compass}
        title="Visi dan Misi"
        subtitle="Arah haluan dan komitmen pembangunan Dinas Pariwisata Provinsi Sulawesi Tengah periode 2025-2029."
        breadcrumbs={[
          { label: 'Profil' },
          { label: 'Visi dan Misi' }
        ]}
      />

      <section className="py-16 lg:py-24 bg-white">
        <div className="container-custom max-w-5xl">
          {/* VISI */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16"
          >
            <div className="flex items-center gap-3 mb-6">
              <span className="w-12 h-px bg-gold-400" />
              <h2 className="text-sm font-semibold text-navy-900 uppercase tracking-widest">
                Visi
              </h2>
            </div>
            <blockquote className="border-l-4 border-gold-400 pl-6 lg:pl-8">
              <p className="text-2xl lg:text-3xl font-medium text-navy-900 leading-snug">
                "{visi}"
              </p>
            </blockquote>
          </motion.div>

          {/* MISI */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-3 mb-8">
              <span className="w-12 h-px bg-gold-400" />
              <h2 className="text-sm font-semibold text-navy-900 uppercase tracking-widest">
                Misi
              </h2>
            </div>
            <div className="space-y-6">
              {misi.map((item, idx) => (
                <div key={idx} className="flex gap-5 lg:gap-8 group">
                  <span className="flex-shrink-0 text-3xl lg:text-4xl font-bold text-gold-400 tabular-nums w-12">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <p className="text-base lg:text-lg text-gray-700 leading-relaxed pt-1 lg:pt-2 group-hover:text-navy-900 transition-colors">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Tujuan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-20 p-8 lg:p-10 bg-gray-50 border-l-4 border-navy-900"
          >
            <div className="flex items-center gap-2 mb-3">
              <ArrowRight size={18} className="text-navy-900" />
              <h3 className="text-sm font-semibold text-navy-900 uppercase tracking-widest">
                Tujuan Strategis
              </h3>
            </div>
            <p className="text-xl lg:text-2xl font-semibold text-navy-900 mb-4">
              {tujuan.judul}
            </p>
            {tujuan.deskripsi && (
              <p className="text-gray-600 leading-relaxed">
                {tujuan.deskripsi}
              </p>
            )}
          </motion.div>
        </div>
      </section>
    </>
  );
};

export default VisiMisi;
