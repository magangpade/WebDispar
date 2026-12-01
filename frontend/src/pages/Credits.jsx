import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './Credits.css';

// ============================================================
//  DATA TIM MAGANGPADE — ganti `photo` jika sudah ada foto asli
// ============================================================
const makeDummyPortrait = (cx, cy, r, variant) => {
  const extra =
    variant === 'oval'
      ? `<ellipse cx="${cx}" cy="${cy + 26}" rx="84" ry="109" />`
      : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" role="img">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#28231a"/>
      <stop offset="0.55" stop-color="#171512"/>
      <stop offset="1" stop-color="#0d0c0b"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#c9a96a" stop-opacity="0.30"/>
      <stop offset="0.6" stop-color="#c9a96a" stop-opacity="0.08"/>
      <stop offset="1" stop-color="#c9a96a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sil" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#23201b"/>
      <stop offset="1" stop-color="#070707"/>
    </linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.45"/>
    </linearGradient>
  </defs>
  <rect width="400" height="500" fill="url(#bg)"/>
  <circle cx="${cx}" cy="${cy}" r="176" fill="url(#glow)"/>
  <g fill="url(#sil)">
    ${extra}
    <circle cx="${cx}" cy="${cy}" r="${r}"/>
    <path d="M54 500 C54 398 124 344 ${cx} 344 C276 344 346 398 346 500 Z"/>
  </g>
  <rect y="330" width="400" height="170" fill="url(#fade)"/>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const MEMBERS = [
  {
    index: 0,
    tab: 'Abubakar',
    initials: 'AS',
    name: 'Abubakar Shiddiq',
    role: 'Ketua Kelompok',
    desc: 'Mengoordinasikan keenam anggota tim selama Program MBKM di Dinas Pariwisata Provinsi Sulawesi Tengah.',
    photo: '/credits/abubakar.jpg',
    dummyPhoto: makeDummyPortrait(198, 198, 71),
    fields: [
      { label: 'Program Studi', value: 'Teknik Informatika' },
      { label: 'Universitas', value: 'Universitas Tadulako' },
      { label: 'Program', value: 'Program MBKM — Dispar Sulteng, 2026' },
    ],
  },
  {
    index: 1,
    tab: 'Ikhram',
    initials: 'MI',
    name: 'Muh. Ikhram',
    role: 'Anggota',
    desc: 'Fokus di sisi frontend dan rancangan antarmuka selama Program MBKM di Dinas Pariwisata Sulteng.',
    photo: '/credits/ikhram.jpg',
    dummyPhoto: makeDummyPortrait(208, 194, 68),
    fields: [
      { label: 'Program Studi', value: 'Sistem Informasi' },
      { label: 'Universitas', value: 'Universitas Tadulako' },
      { label: 'Program', value: 'Program MBKM — Dispar Sulteng, 2026' },
    ],
  },
  {
    index: 2,
    tab: 'Ratih',
    initials: 'RA',
    name: 'Ni Komang Ayu Ratih Asrati',
    role: 'Anggota',
    desc: 'Bagian dari tim Program MBKM di Dinas Pariwisata Sulteng.',
    photo: '/credits/ratih.jpg',
    dummyPhoto: makeDummyPortrait(200, 196, 66, 'oval'),
    fields: [
      { label: 'Program Studi', value: 'Sistem Informasi' },
      { label: 'Universitas', value: 'Universitas Tadulako' },
      { label: 'Program', value: 'Program MBKM — Dispar Sulteng, 2026' },
    ],
  },
  {
    index: 3,
    tab: 'Aulia',
    initials: 'AA',
    name: 'Aulia Ramadhani Asri',
    role: 'Anggota',
    desc: 'Bagian dari tim Program MBKM di Dinas Pariwisata Sulteng.',
    photo: '/credits/aulia.jpg',
    dummyPhoto: makeDummyPortrait(192, 198, 64, 'oval'),
    fields: [
      { label: 'Program Studi', value: 'Sistem Informasi' },
      { label: 'Universitas', value: 'Universitas Tadulako' },
      { label: 'Program', value: 'Program MBKM — Dispar Sulteng, 2026' },
    ],
  },
  {
    index: 4,
    tab: 'Dani',
    initials: 'DA',
    name: 'Dani',
    role: 'Anggota',
    desc: 'Bagian dari tim Program MBKM di Dinas Pariwisata Provinsi Sulawesi Tengah.',
    photo: null,
    dummyPhoto: makeDummyPortrait(212, 196, 73),
    fields: [{ label: 'Program', value: 'Program MBKM — Dispar Sulteng, 2026' }],
  },
  {
    index: 5,
    tab: 'Nabil',
    initials: 'NA',
    name: 'Nabil',
    role: 'Anggota',
    desc: 'Bagian dari tim Program MBKM di Dinas Pariwisata Provinsi Sulawesi Tengah.',
    photo: '/credits/nabil.jpg',
    dummyPhoto: makeDummyPortrait(200, 200, 69),
    fields: [{ label: 'Program', value: 'Program MBKM — Dispar Sulteng, 2026' }],
  },
];

const FOLDER_VARS = [
  { folder: '#d3af6f', ink: '#38280e' },
  { folder: '#dcba7d', ink: '#38280e' },
  { folder: '#e2c384', ink: '#38280e' },
  { folder: '#e7cb8f', ink: '#33270e' },
  { folder: '#ecd49c', ink: '#33270e' },
  { folder: '#e6cc8d', ink: '#33270e' },
];

export default function CreditsPage() {
  const navigate = useNavigate();
  const [deckState, setDeckState] = useState('idle'); // 'idle' | 'floated' | 'paper'
  const [active, setActive] = useState(null);
  const [openPaperIdx, setOpenPaperIdx] = useState(null);
  const [leavingIdx, setLeavingIdx] = useState(null);

  const timerRef = useRef(null);
  const seqRef = useRef(0);
  const paperRefs = useRef({});

  const getBackMs = () => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return reduce ? 60 : 300;
  };

  const clearTimer = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const toIdle = useCallback(() => {
    const id = ++seqRef.current;
    clearTimer();
    if (deckState === 'paper' && active !== null) {
      const closing = active;
      setDeckState('idle');
      setOpenPaperIdx(null);
      setLeavingIdx(closing);
      timerRef.current = window.setTimeout(() => {
        if (id !== seqRef.current) return;
        setLeavingIdx(null);
        setActive(null);
      }, getBackMs() + 40);
    } else {
      setDeckState('idle');
      setActive(null);
      setOpenPaperIdx(null);
      setLeavingIdx(null);
    }
  }, [deckState, active]);

  const floatFolder = (idx) => {
    seqRef.current++;
    clearTimer();
    setDeckState('floated');
    setActive(idx);
    setOpenPaperIdx(null);
    setLeavingIdx(null);
  };

  const openPaper = (idx) => {
    seqRef.current++;
    clearTimer();
    setDeckState('paper');
    setActive(idx);
    setLeavingIdx(null);
    setOpenPaperIdx(null);
    // Trigger reflow before adding .open class so CSS transition runs smoothly
    requestAnimationFrame(() => {
      const el = paperRefs.current[idx];
      if (el) void el.offsetWidth;
      setOpenPaperIdx(idx);
    });
  };

  const onFolderClick = (idx) => {
    if (deckState === 'idle') {
      floatFolder(idx);
    } else if (deckState === 'floated') {
      if (active === idx) openPaper(idx);
      else floatFolder(idx);
    } else if (deckState === 'paper') {
      if (active === idx) {
        toIdle();
      } else {
        const id = ++seqRef.current;
        const oldIdx = active;
        setOpenPaperIdx(null);
        setLeavingIdx(oldIdx);
        setDeckState('floated');
        setActive(idx);
        timerRef.current = window.setTimeout(() => {
          if (id !== seqRef.current) return;
          setLeavingIdx(null);
        }, getBackMs() + 40);
      }
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && deckState !== 'idle') toIdle();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      clearTimer();
    };
  }, [deckState, toIdle]);

  const stripTheme = active !== null ? FOLDER_VARS[active] : FOLDER_VARS[2];

  return (
    <div className="credits-scope">
      <button
        type="button"
        className="credits-exit"
        onClick={() => navigate(-1)}
        aria-label="Kembali ke halaman sebelumnya"
      >
        ← Keluar
      </button>

      <main className="app" aria-label="Created by Team: MagangPade — Credits">
        <div className="deck" data-state={deckState}>
          {MEMBERS.map((m) => {
            const isFloated = active === m.index && deckState !== 'idle';
            return (
              <button
                key={m.index}
                className={`folder f-manila-${m.index}${isFloated ? ' floated' : ''}`}
                type="button"
                style={{ '--i': m.index }}
                aria-pressed={isFloated ? 'true' : 'false'}
                aria-label={`Folder ${m.name}`}
                onClick={() => onFolderClick(m.index)}
              >
                <span className="tab">{m.tab}</span>
                <span className="folder-body">
                  <span className="folder-inner">
                    <span className="f-name">{m.name}</span>
                    <span className="f-role">{m.role}</span>
                    <span className="f-hint">
                      Ketuk lagi untuk mengeluarkan kertas profil{' '}
                      <span className="arr" aria-hidden="true">↑</span>
                    </span>
                  </span>
                </span>
              </button>
            );
          })}

          <div className="cover" aria-hidden="true">
            <span className="cover-tab">Credits — 2026</span>
            <div className="cover-inner">
              <p className="cover-created">Created by Team</p>
              <div className="cover-title-wrap">
                <span className="badge-by" aria-hidden="true">by</span>
                <div className="cover-title">MagangPade</div>
              </div>
              <div className="cover-offer">
                <p>Ketuk satu folder untuk membuka</p>
                <span className="rule" aria-hidden="true" />
              </div>
              <p className="cover-meta">Program MBKM — Dinas Pariwisata Sulawesi Tengah</p>
            </div>
          </div>

          <button
            className="side-strip"
            type="button"
            style={{ '--folder': stripTheme.folder, '--folder-ink': stripTheme.ink }}
            aria-label="Masukkan kembali kertas profil ke folder"
            onClick={toIdle}
          >
            <span className="strip-arrow" aria-hidden="true">←</span>
            <span className="strip-init">
              {active !== null ? MEMBERS[active].initials : '—'}
            </span>
            <span className="strip-label">
              Masukkan
              <br />
              kembali
            </span>
          </button>

          <div className="tab-hits" aria-hidden="true">
            {MEMBERS.map((m) => (
              <button
                key={m.index}
                className="tab-hit"
                type="button"
                tabIndex={-1}
                onClick={() => onFolderClick(m.index)}
              />
            ))}
          </div>

          {MEMBERS.map((m) => {
            const isOpen = deckState === 'paper' && openPaperIdx === m.index;
            const isLeaving = leavingIdx === m.index;
            const isShown = (deckState === 'paper' && active === m.index) || isLeaving;
            const num = String(m.index + 1).padStart(2, '0');
            const total = String(MEMBERS.length).padStart(2, '0');

            return (
              <article
                key={m.index}
                ref={(el) => {
                  paperRefs.current[m.index] = el;
                }}
                className={`paper${isOpen ? ' open' : ''}${isLeaving ? ' leaving' : ''}`}
                hidden={!isShown}
                aria-label={`Profil ${m.name}`}
              >
                <div className="sheet">
                  <div className="p-photo">
                    <figure>
                      <img
                        src={m.photo || m.dummyPhoto}
                        alt={m.photo ? `Foto ${m.name}` : `Potret dummy ${m.name}`}
                      />
                      <figcaption>{m.photo ? m.name : 'Foto — dummy'}</figcaption>
                    </figure>
                  </div>
                  <div className="p-info">
                    <p className="p-kicker">Kertas Profil — Berkas {num}</p>
                    <h2 className="p-name">{m.name}</h2>
                    <p className="p-role">{m.role}</p>
                    <div className="p-rule" aria-hidden="true" />
                    <p className="p-desc">{m.desc}</p>
                    <dl className="p-fields">
                      {m.fields.map((f) => (
                        <div className="row" key={f.label}>
                          <dt>{f.label}</dt>
                          <dd>{f.value}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="p-foot">
                      <span className="p-no">
                        Berkas {num} dari {total}
                      </span>
                      <button className="btn-back" type="button" onClick={toIdle}>
                        ← Masukkan kembali
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
