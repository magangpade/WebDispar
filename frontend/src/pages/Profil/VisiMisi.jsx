import { Helmet } from 'react-helmet-async';
import { Compass } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import DynamicPageSupplement from '../../components/DynamicPageSupplement';

const VisiMisi = () => (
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

    <section className="py-12 lg:py-16 bg-slate-50/60">
      <div className="container-custom max-w-5xl">
        <DynamicPageSupplement kategori="visi_misi" badge="Profil Kelembagaan" emptyMessage="Belum ada konten yang diterbitkan." />
      </div>
    </section>
  </>
);

export default VisiMisi;
