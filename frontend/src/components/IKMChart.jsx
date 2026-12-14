import useContentEffect from '../hooks/useContentEffect';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Check, ClipboardEdit, Users } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { UI_STRINGS } from '../utils/translations';

const IKMGaugeChart = ({ nilai = 0, predikatLabel = 'BELUM ADA RESPONDEN' }) => {
  const numVal = Number(nilai) || 0;
  const pct = Math.min(Math.max(numVal / 100, 0), 1);
  const angle = -180 + pct * 180;
  const rad = (angle * Math.PI) / 180;
  const cx = 100, cy = 95, r = 68;
  const nx = cx + r * 0.72 * Math.cos(rad);
  const ny = cy + r * 0.72 * Math.sin(rad);
  const arcR = 75;
  const ax = cx + arcR * Math.cos(rad);
  const ay = cy + arcR * Math.sin(rad);
  const activeArcPath = pct <= 0.005 ? '' : `M 25 95 A 75 75 0 0 1 ${ax.toFixed(1)} ${ay.toFixed(1)}`;

  const badgeTone =
    numVal <= 0
      ? 'bg-slate-100 text-slate-600'
      : numVal >= 88.31
        ? 'bg-[#D1FAE5] text-[#047857]'
        : numVal >= 76.61
          ? 'bg-sky-100 text-sky-800'
          : numVal >= 65
            ? 'bg-amber-100 text-amber-800'
            : 'bg-red-100 text-red-700';

  return (
    <div className="relative flex flex-col items-center w-full">
      <svg viewBox="0 0 200 115" className="w-48 h-auto overflow-visible">
        {/* Background Arc */}
        <path
          d="M 25 95 A 75 75 0 0 1 175 95"
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* Active Arc (Green Emerald) */}
        {activeArcPath && (
          <path
            d={activeArcPath}
            fill="none"
            stroke="#10B981"
            strokeWidth="14"
            strokeLinecap="round"
          />
        )}
        {/* Needle Line */}
        <line
          x1={cx}
          y1={cy}
          x2={nx}
          y2={ny}
          stroke="#0F172A"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r="6" fill="#0F172A" />
        <circle cx={cx} cy={cy} r="2.5" fill="#FFFFFF" />
      </svg>

      {/* Nilai dan Predikat */}
      <div className="flex flex-col items-center -mt-3 gap-1.5">
        <span className="text-3xl font-extrabold text-[#0F172A] tracking-tight tabular-nums">
          {numVal > 0 ? numVal.toFixed(2) : '0.00'}
        </span>
        <span className={`px-3 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider uppercase ${badgeTone}`}>
          {predikatLabel}
        </span>
      </div>
    </div>
  );
};

const IKMChart = () => {
  const { language } = useLanguage();
  const strings = UI_STRINGS[language] || UI_STRINGS.ID;
  const [data, setData] = useState(null);

  useContentEffect(() => {
    let active = true;
    api
      .get('/statistik/ikm')
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const totalResponden = Number(data?.totalResponden || 0);
  const nilai = totalResponden > 0 ? Number(data?.nilai || 0) : 0;
  const rawPredikat = (data?.predikat || '').trim();
  const predikatUpper =
    totalResponden > 0
      ? rawPredikat.toUpperCase() || 'BAIK'
      : language === 'EN'
        ? 'NO RESPONDENTS YET'
        : 'BELUM ADA RESPONDEN';

  return (
    <article className="w-full bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-5 flex flex-col justify-between items-center text-center h-full">
      {/* Header */}
      <div className="w-full flex flex-col items-center gap-1">
        <span className="text-[10px] font-bold text-[#059669] tracking-wider uppercase">
          {strings?.serviceEval || 'EVALUASI PELAYANAN'}
        </span>
        <h3 className="font-extrabold text-[#1E293B] text-base leading-tight">
          {strings?.ikmTitle || 'Indeks Kepuasan Masyarakat (IKM)'}
        </h3>
        <p className="text-slate-400 text-[11px] leading-tight max-w-[250px]">
          {language === 'EN'
            ? 'Automatically calculated from public SKM survey submissions'
            : 'Dihitung otomatis oleh sistem dari survei masyarakat (SKM)'}
          {data?.tahun ? ` (${data.tahun})` : ''}
        </p>
      </div>

      {/* Gauge Visualization */}
      <div className="my-2 w-full flex justify-center">
        <IKMGaugeChart nilai={nilai} predikatLabel={predikatUpper} />
      </div>

      {/* Info Responden & Tombol Isi Survei */}
      <div className="w-full pt-2 space-y-2">
        <div className="w-full py-1.5 px-3 rounded-lg bg-[#F1F5F9] flex items-center justify-center gap-2 text-slate-700 text-xs font-bold">
          <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>
            {language === 'EN'
              ? `Based on ${totalResponden} respondents`
              : `Berdasarkan ${totalResponden} responden masyarakat`}
          </span>
          {totalResponden > 0 && (
            <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0">
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </div>
          )}
        </div>

        <Link
          to="/skm"
          className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
        >
          <ClipboardEdit className="w-3.5 h-3.5" />
          <span>{language === 'EN' ? 'Fill Public SKM Survey' : 'Isi Survei Kepuasan (SKM)'}</span>
        </Link>
      </div>

      {(data?.unsur || []).length > 0 && (
        <details className="w-full mt-3 text-left text-xs">
          <summary className="cursor-pointer font-semibold text-primary-700">
            {language === 'EN' ? '9 Service Element Scores (U1–U9)' : 'Rincian Nilai 9 Unsur Pelayanan (U1–U9)'}
          </summary>
          <dl className="mt-2 space-y-1.5">
            {data.unsur.map((unsur) => (
              <div key={unsur.kode} className="flex justify-between gap-3 border-b border-slate-100 pb-1 last:border-0">
                <dt className="text-slate-600">
                  {unsur.kode} — {unsur.nama}
                </dt>
                <dd className="font-bold tabular-nums text-slate-900 shrink-0">
                  {totalResponden > 0 ? `${Number(unsur.nilai).toFixed(1)} (${Number(unsur.nrr).toFixed(2)})` : '-'}
                </dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </article>
  );
};

export default IKMChart;
