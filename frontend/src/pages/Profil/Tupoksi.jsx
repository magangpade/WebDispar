import { Helmet } from 'react-helmet-async';
import { Compass } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import DynamicPageSupplement from '../../components/DynamicPageSupplement';

const Tupoksi = () => (
  <>
      <Helmet>
        <title>Tugas Pokok dan Fungsi - Dinas Pariwisata Provinsi Sulawesi Tengah</title>
        <meta
          name="description"
          content="Tugas Pokok dan Fungsi Dinas Pariwisata Provinsi Sulawesi Tengah berdasarkan Pergub No. 57 Tahun 2022 jo Pergub No. 6 Tahun 2024."
        />
      </Helmet>

      <PageHeader
        badge="Kedudukan & Kewenangan"
        badgeIcon={Compass}
        title="Tugas Pokok dan Fungsi"
        subtitle="Dinas Pariwisata Provinsi Sulawesi Tengah berdasarkan regulasi tata kelola pemerintahan terbaru"
        breadcrumbs={[
          { label: 'Profil', path: '/profil/sejarah' },
          { label: 'Tugas Pokok & Fungsi' },
        ]}
      />

    <section className="py-12 lg:py-16 bg-slate-50/60">
      <div className="container-custom max-w-5xl">
        <DynamicPageSupplement kategori="tupoksi" badge="Profil Kelembagaan" emptyMessage="Belum ada konten yang diterbitkan." />
      </div>
    </section>
  </>
);

export default Tupoksi;
