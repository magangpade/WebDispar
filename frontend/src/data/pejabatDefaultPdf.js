// PDF profil resmi pimpinan yang sudah tampil di halaman publik (frontend/public/images/ProfilPimpinan).
// Dipakai Admin sebagai fallback ketika kolom pejabat.file_pdf di database masih kosong,
// supaya preview PDF di panel Admin sama dengan yang dilihat pengunjung web publik.
export const PEJABAT_DEFAULT_PDF = {
  '196808251994122006': '/images/ProfilPimpinan/01_-_kadis_diah.pdf',
  '198105012000122001': '/images/ProfilPimpinan/profil_nency_ainun.pdf',
  '197111212000122001': '/images/ProfilPimpinan/profil_hasna.pdf',
  '197811222009042001': '/images/ProfilPimpinan/profil_joyce.pdf',
  '198701212006041008': '/images/ProfilPimpinan/profil_ilham.pdf',
  '197108222005022002': '/images/ProfilPimpinan/profil_widyawati.pdf',
};

export const getPejabatPdf = (pejabat) => {
  if (!pejabat) return '';
  if (pejabat.file_pdf) return pejabat.file_pdf;
  const nip = String(pejabat.nip || '').replace(/\s+/g, '');
  return PEJABAT_DEFAULT_PDF[nip] || '';
};
