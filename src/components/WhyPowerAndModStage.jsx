import { useState, useEffect, useRef } from 'react';
import { motion, useInView, animate } from 'framer-motion';
import { Clock, ShieldAlert, ShieldCheck, Search } from 'lucide-react';
import { modPow } from '../lib/dhCrypto';
import { playSfx } from '../lib/soundEngine';

const EXPERIMENTS = [
  {
    id: 'add',
    label: '1. Coba Tambah (+)',
    formula: '5 + 6 = 11',
    publicSeen: 'Eve melihat: angka awal 5 dan hasil 11',
    eveAction: 'Eve langsung hitung balik: 11 - 5 = 6 (KETAHUAN!)',
    safe: false,
    lesson: 'Operasi tambah terlalu mudah dibalik dengan pengurangan. Rahasia langsung bocor dalam 1 detik.',
  },
  {
    id: 'mul',
    label: '2. Coba Kali (×)',
    formula: '5 × 6 = 30',
    publicSeen: 'Eve melihat: angka awal 5 dan hasil 30',
    eveAction: 'Eve langsung hitung balik: 30 ÷ 5 = 6 (KETAHUAN!)',
    safe: false,
    lesson: 'Operasi kali juga langsung jebol karena Eve cukup membaginya (30 ÷ 5 = 6).',
  },
  {
    id: 'modpow',
    label: '3. Pangkat + mod (Jam Dinding!)',
    formula: '5⁶ mod 23 = 8',
    publicSeen: 'Eve melihat: 5, jam 23 angka, dan jarum berhenti di 8',
    eveAction: 'Eve bingung: jarum sudah berputar berapa kali? Pangkat 2? 6? 50?',
    safe: true,
    lesson:
      'Inilah rahasianya! Pangkat membuat angka melonjak (15.625), lalu mod 23 memutarnya seperti jarum jam hingga berhenti di angka 8. Menghitung maju sangat cepat, tapi menebak balik jumlah putarannya nyaris mustahil pada angka 600 digit!',
  },
];

const CLOCK_DEMOS = [
  { id: 'c12a', dial: 12, label: '15 mod 12 = 3', stop: 3, spins: 1, note: 'Jam 12 angka: maju 15 langkah → berputar 1× lalu berhenti di angka 3.' },
  { id: 'c12b', dial: 12, label: '27 mod 12 = 3', stop: 3, spins: 2, note: 'Maju 27 langkah → berputar 2× lalu BERHENTI DI ANGKA 3 LAGI! Penyadap tak tahu 15 atau 27.' },
  { id: 'c23a', dial: 23, label: '5⁶ mod 23 = 8', stop: 8, spins: 3, note: 'Kunci Anton: 5⁶ = 15.625 di jam 23 angka → berputar 679× lalu berhenti di angka 8!' },
  { id: 'c23b', dial: 23, label: '5¹⁵ mod 23 = 19', stop: 19, spins: 4, note: 'Kunci Reza: 5¹⁵ = 30,5 miliar di jam 23 angka → berputar miliaran kali lalu berhenti di angka 19!' },
];

// Interactive clock + "Play as Eve" chaotic-jump mini-game proving why mod hides the exponent
function ModuloClockVisual({ activeId }) {
  const [clockIdx, setClockIdx] = useState(2);
  const [eveGuess, setEveGuess] = useState(null); // null = preset mode; 1..22 = live Eve guess on mod 23

  useEffect(() => {
    const onMod = (e) => {
      const d = e?.detail || {};
      if (d.active && d.stepId === 'jam' && typeof d.clockIdx === 'number') {
        setEveGuess(null);
        setClockIdx(d.clockIdx);
      }
    };
    window.addEventListener('dh-moderator-cue', onMod);
    return () => window.removeEventListener('dh-moderator-cue', onMod);
  }, []);

  const demo = CLOCK_DEMOS[clockIdx];

  const isGuessMode = eveGuess !== null;
  const dial = isGuessMode ? 23 : demo.dial;
  const stop = isGuessMode ? Number(modPow(5, eveGuess, 23)) : demo.stop;
  const spins = isGuessMode ? 0 : demo.spins;
  const eveWon = isGuessMode && stop === 8;

  // Target angle clockwise from 12 o'clock (0 deg = number 0 at top)
  const targetClockDeg = (stop / dial) * 360;
  const handGroupRef = useRef(null);
  const currentDegRef = useRef(targetClockDeg);
  const prevPresetKey = useRef('');

  useEffect(() => {
    const el = handGroupRef.current;
    if (!el) return undefined;

    const presetKey = isGuessMode ? `guess-${eveGuess}` : `${demo.id}-${activeId}`;
    if (prevPresetKey.current === presetKey) {
      el.setAttribute('transform', `rotate(${targetClockDeg} 100 100)`);
      currentDegRef.current = targetClockDeg;
      return undefined;
    }
    prevPresetKey.current = presetKey;

    let fromDeg = 0;
    let toDeg = spins * 360 + targetClockDeg;
    let duration = 1.05 + spins * 0.12;
    let ease = [0.16, 1, 0.3, 1];

    if (isGuessMode) {
      // Smooth forward swing around center (100, 100) for responsive Eve slider play
      const curMod = ((currentDegRef.current % 360) + 360) % 360;
      let delta = targetClockDeg - curMod;
      if (delta <= 0) delta += 360;
      fromDeg = curMod;
      toDeg = curMod + delta;
      duration = 0.45;
      ease = [0.22, 1, 0.36, 1];
    }

    const ctrl = animate(fromDeg, toDeg, {
      duration,
      ease,
      onUpdate: (v) => {
        currentDegRef.current = v;
        if (handGroupRef.current) {
          handGroupRef.current.setAttribute('transform', `rotate(${v} 100 100)`);
        }
      },
    });
    return () => ctrl.stop();
  }, [activeId, demo.id, eveGuess, isGuessMode, spins, targetClockDeg]);

  const handColor = eveWon ? '#15803D' : '#1D4ED8';

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5E3DC] bg-[#FAF9F5] p-5 text-center">
      <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#1D4ED8] uppercase">
        <Clock className="h-3.5 w-3.5" />
        <span>Coba Sendiri: Jam Dinding &ldquo;mod&rdquo;</span>
      </div>

      <svg viewBox="0 0 200 200" className="h-44 w-44" aria-label={`Ilustrasi Jam Dinding Modulo ${dial}`}>
        <circle cx="100" cy="100" r="86" fill="#FFFFFF" stroke="#D6D3CB" strokeWidth="2" />
        <circle cx="100" cy="100" r="56" fill="none" stroke="#F1F0EA" strokeWidth="1" strokeDasharray="3 3" />
        {Array.from({ length: dial }).map((_, n) => {
          const rad = ((n / dial) * 360 - 90) * (Math.PI / 180);
          const tx = 100 + Math.cos(rad) * 70;
          const ty = 100 + Math.sin(rad) * 70;
          const isStop = n === stop;
          const isTarget = isGuessMode && n === 8 && !eveWon;
          return (
            <g key={n}>
              {isStop && <circle cx={tx} cy={ty} r="10.5" fill={handColor} />}
              {isTarget && <circle cx={tx} cy={ty} r="10" fill="none" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="2 2" />}
              <text
                x={tx}
                y={ty + 3}
                textAnchor="middle"
                fontSize={dial === 12 ? '9.5' : isStop ? '8.5' : '7'}
                fontWeight={isStop || isTarget ? '800' : '600'}
                fill={isStop ? '#FFFFFF' : isTarget ? '#DC2626' : '#64748B'}
                fontFamily="JetBrains Mono"
              >
                {n}
              </text>
            </g>
          );
        })}

        {/* Native SVG rotate(deg 100 100) updated via setAttribute: 100% locked to exact center (100,100) in all browsers */}
        <g ref={handGroupRef} transform={`rotate(${targetClockDeg} 100 100)`}>
          <line x1="100" y1="112" x2="100" y2="48" stroke={handColor} strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="100,41 95.5,51 104.5,51" fill={handColor} />
        </g>
        <circle cx="100" cy="100" r="5.5" fill="#111318" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>

      {/* 4 Clickable Live Clock Presets */}
      <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
        {CLOCK_DEMOS.map((c, i) => (
          <button
            key={c.id}
            type="button"
            data-tip-title="Prasetel Jam Modulo"
            data-tip="Klik untuk melihat jarum jam berputar berkali-kali lalu berhenti di sisa pembagiannya."
            onMouseEnter={() => playSfx('hover')}
            onClick={() => {
              playSfx('click');
              setEveGuess(null);
              setClockIdx(i);
            }}
            className={`rounded-lg border px-2 py-1 font-mono text-[10px] font-bold transition cursor-pointer ${
              !isGuessMode && clockIdx === i
                ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                : 'border-[#D6D3CB] bg-white text-[#4B5563] hover:bg-[#EFEDE6]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Mini-Game: Play as Eve & watch chaotic jumping on mod 23 */}
      <div
        data-tip-title="Mini-Game Detektif Eve"
        data-tip="Geser pangkat x dari 1 sampai 22: lihat jarum jam melompat acak sampai Anda menemukan x = 6!"
        className="mt-3 w-full rounded-xl border border-[#E5E3DC] bg-white p-3 text-left"
      >
        <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-bold text-[#111318]">
          <span className="inline-flex items-center gap-1 text-[#B91C1C]">
            <Search className="h-3 w-3" />
            Coba Jadi Eve: Cari x agar 5<sup>x</sup> mod 23 = 8
          </span>
          <span className="font-mono text-[#1D4ED8]">x = {eveGuess ?? '?'}</span>
        </div>
        <input
          type="range"
          min={1}
          max={22}
          value={eveGuess ?? 1}
          onChange={(e) => {
            const g = Number(e.target.value);
            const hit = Number(modPow(5, g, 23)) === 8;
            playSfx(hit ? 'success' : 'click');
            setEveGuess(g);
          }}
          aria-label="Geser tebakan pangkat Eve dari 1 sampai 22"
          className="lab-slider mt-2 w-full"
        />
        <p className={`mt-1.5 text-[11px] leading-snug ${eveWon ? 'font-bold text-[#15803D]' : 'text-[#4B5563]'}`}>
          {isGuessMode ? (
            eveWon ? (
              <>
                Ketemu! 5<sup>{eveGuess}</sup> mod 23 = 8. Perhatikan loncatan jarumnya acak (5→2→10→4→20→8): pada jam
                600 digit, Eve butuh ribuan tahun menebak!
              </>
            ) : (
              <>
                5<sup>{eveGuess}</sup> mod 23 = {stop} (bukan 8). Geser terus dan lihat betapa liarnya jarum jam
                melompat acak!
              </>
            )
          ) : (
            demo.note
          )}
        </p>
      </div>
    </div>
  );
}

export default function WhyPowerAndModStage() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { amount: 0.3, once: false });

  const [idx, setIdx] = useState(0);
  const [autoMode, setAutoMode] = useState(true);
  const [modControlled, setModControlled] = useState(false);

  useEffect(() => {
    const onMod = (e) => {
      const d = e?.detail || {};
      if (!d.active) {
        setModControlled(false);
        return;
      }
      if (d.stepId === 'jam') {
        setModControlled(true);
        setIdx(2); // Switch directly to the Pangkat & Modulo clock experiment
      } else {
        setModControlled(false);
      }
    };
    window.addEventListener('dh-moderator-cue', onMod);
    return () => window.removeEventListener('dh-moderator-cue', onMod);
  }, []);

  useEffect(() => {
    if (!isInView || !autoMode || modControlled) return undefined;
    const t = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % EXPERIMENTS.length);
    }, 4500);
    return () => window.clearInterval(t);
  }, [isInView, autoMode, modControlled]);

  const active = EXPERIMENTS[idx];

  return (
    <section
      ref={sectionRef}
      id="kenapa-pangkat-mod"
      data-aos="fade-up"
      className="min-w-0 rounded-2xl border border-[#E5E3DC] bg-white p-4 shadow-xs sm:p-8"
    >
      <div className="mb-6 border-b border-[#EFECE6] pb-5">
        <div className="flex items-center gap-2.5 font-mono text-[11px] font-bold tracking-wider text-[#1D4ED8] uppercase">
          <span>02.5 / Jembatan Dari Cat ke Angka</span>
          <span className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium normal-case text-[#6B7280]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${isInView && autoMode ? 'animate-pulse bg-[#16A34A]' : 'bg-[#CBD5E1]'}`}
            />
            {isInView && autoMode ? 'Berganti otomatis' : 'Pilihan Anda'}
          </span>
        </div>
        <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#111318]">
          Kenapa Komputer Pakai Pangkat dan &ldquo;mod&rdquo;? Bukan Tambah atau Kali Saja?
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#4B5563]">
          Komputer tidak punya kaleng cat sungguhan, jadi ia butuh perhitungan angka yang punya sifat persis seperti
          cat: <strong>gampang dihitung maju, tapi mustahil ditebak balik</strong>. Pahami dua bahan utamanya dulu:
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E5E3DC] bg-[#FAF9F5] p-3.5 text-xs leading-relaxed text-[#374151]">
            <div className="font-bold text-[#111318]">Apa itu Pangkat (misal 5⁶)?</div>
            <p className="mt-1">
              Artinya mengalikan angka <strong>5</strong> dengan dirinya sendiri sebanyak <strong>6 kali</strong> (5 × 5
              × 5 × 5 × 5 × 5 = <strong>15.625</strong>). Angka langsung melonjak sangat tinggi!
            </p>
          </div>
          <div className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF]/60 p-3.5 text-xs leading-relaxed text-[#1E3A8A]">
            <div className="font-bold text-[#1D4ED8]">Apa itu Modulo (misal mod 23)?</div>
            <p className="mt-1">
              Artinya <strong>sisa pembagian seperti jam dinding</strong>: setiap melewati 23, jarum kembali ke 0. Orang
              lain hanya melihat angka berhentinya (<strong>8</strong>), tanpa tahu jarum sudah berputar berapa ratus kali!
            </p>
          </div>
        </div>
      </div>

      {/* 3 Clickable Comparison Tabs */}
      <p className="mb-2.5 text-xs font-semibold text-[#4B5563]">
        Bayangkan Anton memilih angka rahasia <strong className="text-[#111318]">6</strong> dan mencampurnya dengan
        angka terbuka <strong className="text-[#111318]">5</strong> di depan penyadap Eve. Bandingkan 3 cara berikut:
      </p>
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {EXPERIMENTS.map((exp, i) => {
          const isSelected = i === idx;
          return (
            <motion.button
              key={exp.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onMouseEnter={() => playSfx('hover')}
              onClick={() => {
                playSfx(exp.safe ? 'success' : 'alert');
                setAutoMode(false);
                setIdx(i);
              }}
              className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                isSelected
                  ? exp.safe
                    ? 'border-[#16A34A] bg-[#F0FDF4]'
                    : 'border-[#DC2626] bg-[#FEF2F2]'
                  : 'border-[#E5E3DC] bg-[#FAF9F5] hover:bg-[#EFEDE6]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#111318]">{exp.label}</span>
                {exp.safe ? (
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#15803D]" />
                ) : (
                  <ShieldAlert className="h-4 w-4 shrink-0 text-[#DC2626]" />
                )}
              </div>
              <div className="mt-1 font-mono text-xs font-bold text-[#4B5563]">{exp.formula}</div>
            </motion.button>
          );
        })}
      </div>

      {/* Visual Side-by-Side: Explanation + Interactive Modulo Clock */}
      <div className="grid items-center gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="rounded-xl border border-[#E5E3DC] bg-[#FAF9F5] p-4">
            <div className="font-mono text-[11px] font-bold text-[#6B7280] uppercase">Yang Dihitung Anton (Rahasia = 6)</div>
            <div className="mt-1 font-mono text-lg font-extrabold text-[#111318]">{active.formula}</div>
            <div className="mt-1.5 text-xs text-[#4B5563]">{active.publicSeen}</div>
          </div>

          <div
            className={`rounded-xl border p-4 ${
              active.safe ? 'border-[#86EFAC] bg-[#F0FDF4]' : 'border-[#FCA5A5] bg-[#FEF2F2]'
            }`}
          >
            <div
              className={`text-xs font-extrabold ${active.safe ? 'text-[#166534]' : 'text-[#991B1B]'}`}
            >
              {active.eveAction}
            </div>
            <p className={`mt-1.5 text-xs leading-relaxed ${active.safe ? 'text-[#14532D]' : 'text-[#7F1D1D]'}`}>
              {active.lesson}
            </p>
          </div>

          <div className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF]/60 p-3.5 text-xs leading-relaxed text-[#1E3A8A]">
            <strong>Kenapa hasil akhir Anton &amp; Reza bisa sama persis?</strong> Ingat aturan pangkat di sekolah:{' '}
            <span className="font-mono font-bold">(5⁶)¹⁵</span> hasilnya sama persis dengan{' '}
            <span className="font-mono font-bold">(5¹⁵)⁶</span> (sama-sama <strong>5⁹⁰</strong>)! Jadi walau urutan
            mengaduknya dibalik, jarum jam mereka berhenti di angka yang <strong>100% sama</strong>!
          </div>
        </div>

        <div className="lg:col-span-5">
          <ModuloClockVisual activeId={active.id} />
        </div>
      </div>
    </section>
  );
}
