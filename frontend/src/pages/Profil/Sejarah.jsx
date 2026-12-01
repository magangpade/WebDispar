import { Helmet } from 'react-helmet-async';
import { Landmark } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import DynamicPageSupplement from '../../components/DynamicPageSupplement';

const Sejarah = () => (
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
    <section className="py-12 lg:py-16 bg-slate-50/60">
      <div className="container-custom max-w-5xl">
        <DynamicPageSupplement kategori="sejarah" badge="Profil Kelembagaan" emptyMessage="Belum ada konten yang diterbitkan." />
      </div>
    </section>
  </>
);

export default Sejarah;
