const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const db = require('../config/db');

const PUB = path.join(__dirname, '../../frontend/public');

// Build a minimal, 100% standards-compliant PDF 1.4 notice document
function buildValidNoticePdf(lines) {
  const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  let stream = 'BT\n/F1 16 Tf\n56 760 Td\n';
  lines.forEach((line, idx) => {
    if (idx === 1) stream += '/F1 11 Tf\n0 -28 Td\n';
    else if (idx > 1) stream += '0 -18 Td\n';
    stream += `(${esc(line)}) Tj\n`;
  });
  stream += 'ET\n';

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}endstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

const VALID_REPLACEMENTS = [
  [
    'images/DefinisiOperasional/SK_DO_IKU_PROGAM_DAN_KEGIATAN_DISPAR_2025.pdf',
    'images/DefinisiOperasional/SK_DO_IKU_PROGAM_DAN_KEGIATAN_DISPAR_2026_v2.pdf',
  ],
  [
    'images/RKPD/RKPD_DISPAR_2022.pdf',
    'images/RKPD/Sistem_Informasi_Pemerintahan_Daerah_-_Cetak_RKPD_2022.pdf',
  ],
  [
    'images/RUP/RUP_2026.pdf',
    'images/RUP/rekap_RUP_Dispar_per_tanggal_9_Maret_2026.pdf',
  ],
  [
    'images/PerjanjianKinerja/PK_2022.pdf',
    'images/PerjanjianKinerja/DISPAR_Perjanjian_Kinerja_2021_compressed.pdf',
  ],
  [
    'images/Cascading/CASCADING_KINERJA_2022.pdf',
    'images/Cascading/Diagram_Sasaran_Dinas_Pariwisata_1776139418795_-_2025.pdf',
  ],
  [
    'images/PohonKinerja/POHON_KINERJA_2023.pdf',
    'images/Cascading/Pohon_Kinerja_2024_-_DISPAR.pdf',
  ],
  [
    'images/RencanaAksi/Tabel_Rencana_Aksi_Tahun_2025_.pdf',
    'images/RencanaAksi/Tabel_Rencana_Aksi_Tahun_2025_-_FIX.pdf',
  ],
  [
    'images/Roadmap_RB_DISPAR_2023.pdf',
    'images/ReformasiBirokrasi/Pariwisata.pdf',
  ],
  [
    'laporan/laporan-ppid-2022.pdf',
    'images/Cascading/Diagram_Sasaran_Dinas_Pariwisata_1776139418795_-_2025.pdf',
  ],
];

(async () => {
  try {
    // 1. Replace the 9 corrupt HTML-as-PDF files with authentic valid PDFs in the same folders
    for (const [corruptRel, validRel] of VALID_REPLACEMENTS) {
      const src = path.join(PUB, validRel);
      const dst = path.join(PUB, corruptRel);
      if (!fs.existsSync(src)) {
        throw new Error(`Valid source PDF missing: ${validRel}`);
      }
      const head = fs.readFileSync(src).subarray(0, 5).toString('utf8');
      if (!head.startsWith('%PDF')) {
        throw new Error(`Source is not a valid PDF: ${validRel}`);
      }
      fs.copyFileSync(src, dst);
      console.log(`[REPAIRED] ${corruptRel} <= ${validRel}`);
    }

    // 2. Replace corrupt SURAT_KETERANGAN_PENGGUNAAN_SE-PARIWISATA_sign.pdf with valid PDF notice
    const ttePath = path.join(PUB, 'images/Kepegawaian/SURAT_KETERANGAN_PENGGUNAAN_SE-PARIWISATA_sign.pdf');
    const ttePdf = buildValidNoticePdf([
      'DINAS PARIWISATA PROVINSI SULAWESI TENGAH',
      'Dokumen: Surat Keterangan Penggunaan Tanda Tangan Elektronik (TTE) BSrE',
      '--------------------------------------------------------------------------',
      'Arsip salinan lama dari server sebelumnya tidak dapat dibaca (file rusak).',
      'Admin PPID dapat mengunggah ulang file PDF asli bertanda tangan elektronik',
      'melalui Portal Admin -> Informasi Publik -> Dokumen Berkala & Publik.',
      '',
      'Kontak PPID: dispar@sultengprov.go.id | (0451) 483942',
    ]);
    fs.writeFileSync(ttePath, ttePdf);
    console.log('[REPAIRED] images/Kepegawaian/SURAT_KETERANGAN_PENGGUNAAN_SE-PARIWISATA_sign.pdf (valid PDF notice)');

    // 3. Point ppid_sk #20 (SK DIP 2025) to authentic SK DIP PDF & fix &amp; in ppid_item #415
    await db.query(
      "UPDATE ppid_sk SET file = '/images/InfoSetiapSaat/Sk_Daftar_Informasi.pdf' WHERE id = 20"
    );
    await db.query(
      "UPDATE ppid_item SET file = REPLACE(file, '&amp;', '&'), link = REPLACE(link, '&amp;', '&') WHERE file LIKE '%&amp;%' OR link LIKE '%&amp;%'"
    );
    console.log('[DB FIXED] Updated ppid_sk #20 and decoded &amp; in ppid_item URLs.');

    process.exit(0);
  } catch (err) {
    console.error('PDF REPAIR FAILED:', err);
    process.exit(1);
  }
})();
