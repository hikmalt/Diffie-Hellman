import { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { ShieldCheck, AlertTriangle, Binary } from 'lucide-react';
import CharacterAvatar from './CharacterAvatar';
import { playSfx } from '../lib/soundEngine';
import {
  clampInt,
  isPrime,
  getPrimitiveRoots,
  modPow,
  squareAndMultiplyTrace,
  validatePublicKey,
} from '../lib/dhCrypto';

const PRESETS = [
  { label: 'Laporan Bab 2 (p=23, g=5)', p: 23, g: 5, a: 6, b: 15 },
  { label: 'Laporan Bab 4.2 (p=47, g=2)', p: 47, g: 2, a: 9, b: 14 },
  { label: 'Klasik (p=107, g=2)', p: 107, g: 2, a: 29, b: 43 },
];

export default function DhStepSimulator() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { amount: 0.25, once: false });

  const [pInput, setPInput] = useState(23);
  const [gInput, setGInput] = useState(5);
  const [aSecret, setASecret] = useState(6);
  const [bSecret, setBSecret] = useState(15);
  const [step, setStep] = useState(1);
  const [showTrace, setShowTrace] = useState(false);
  const [modControlled, setModControlled] = useState(false);

  useEffect(() => {
    const onMod = (e) => {
      const d = e?.detail || {};
      if (!d.active) {
        setModControlled(false);
        return;
      }
      if (d.stepId === 'simulasi' && typeof d.dhStep === 'number') {
        setModControlled(true);
        setPInput(23);
        setGInput(5);
        setASecret(6);
        setBSecret(15);
        setStep(d.dhStep);
      } else {
        setModControlled(false);
      }
    };
    window.addEventListener('dh-moderator-cue', onMod);
    return () => window.removeEventListener('dh-moderator-cue', onMod);
  }, []);

  const safeP = useMemo(() => (isPrime(pInput) && pInput >= 7 ? pInput : 23), [pInput]);
  const roots = useMemo(() => getPrimitiveRoots(safeP), [safeP]);
  const safeG = useMemo(() => {
    if (gInput >= 2 && gInput < safeP) return gInput;
    return roots[0] || 2;
  }, [gInput, safeP, roots]);

  const safeA = clampInt(aSecret, 2, safeP - 2, 6);
  const safeB = clampInt(bSecret, 2, safeP - 2, 15);

  const pubA = Number(modPow(safeG, safeA, safeP));
  const pubB = Number(modPow(safeG, safeB, safeP));
  const sharedA = Number(modPow(pubB, safeA, safeP));
  const sharedB = Number(modPow(pubA, safeB, safeP));

  const valA = validatePublicKey(pubA, safeP);
  const valB = validatePublicKey(pubB, safeP);
  const isPrimRoot = roots.includes(safeG);

  const traceA = useMemo(() => squareAndMultiplyTrace(safeG, safeA, safeP), [safeG, safeA, safeP]);

  // Pure automatic viewport-aware step loop (yields cleanly to Moderator when active)
  const activelyPlaying = isInView && !modControlled;
  useEffect(() => {
    if (!activelyPlaying) return undefined;
    const delay = step === 5 ? 3600 : 1650;
    const timer = window.setTimeout(() => {
      setStep((s) => (s >= 5 ? 1 : s + 1));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [activelyPlaying, step]);

  const applyPreset = (pr) => {
    playSfx('click');
    setPInput(pr.p);
    setGInput(pr.g);
    setASecret(pr.a);
    setBSecret(pr.b);
    setStep(5);
  };

  return (
    <section
      ref={sectionRef}
      id="mesin-dhke"
      data-aos="fade-up"
      className="min-w-0 rounded-2xl border border-[#E5E3DC] bg-white p-4 shadow-xs sm:p-8"
    >
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#EFECE6] pb-5 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2.5 font-mono text-[11px] font-bold tracking-wider text-[#0F766E] uppercase">
            <span>03 / Simulasi Angka Kecil</span>
            <span className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium normal-case text-[#6B7280]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${activelyPlaying ? 'animate-pulse bg-[#16A34A]' : 'bg-[#CBD5E1]'}`}
              />
              {activelyPlaying ? 'Otomatis' : 'Dijeda'}
            </span>
          </div>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#111318]">
            Pertukaran Kunci Diffie-Hellman Klasik (DHKE)
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#4B5563]">
            Prinsipnya sama persis dengan analogi cat di atas, hanya warnanya dipetakan ke angka. Ingat aturan hurufnya:{' '}
            <strong>huruf kecil (a, b) = rahasia di saku</strong>,{' '}
            <strong>huruf BESAR (A, B) = campuran yang dikirim terbuka</strong>, dan <strong>Z = kunci kembar akhir</strong>.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((pr) => (
            <button
              key={pr.label}
              type="button"
              onClick={() => applyPreset(pr)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                safeP === pr.p && safeG === pr.g
                  ? 'border-[#111318] bg-[#111318] text-white'
                  : 'border-[#E5E3DC] bg-[#FAF9F5] text-[#111318] hover:bg-[#EFEDE6]'
              }`}
            >
              {pr.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls Grid */}
      <div className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          data-tip-title="Ukuran Jam Dinding (p)"
          data-tip="Ganti bilangan prima p (misal 47 atau 107) untuk mencoba ukuran jam dinding modulo yang lebih besar!"
          className="rounded-2xl border border-[#E5E3DC] bg-[#FAF9F5] p-4"
        >
          <label htmlFor="dh-prime-p" className="flex items-center justify-between text-xs font-bold text-[#111318]">
            <span>Ukuran Jam Dinding (p)</span>
            <span className="font-mono text-sm text-[#1D4ED8]">{pInput}</span>
          </label>
          <select
            id="dh-prime-p"
            name="dhPrimeP"
            value={safeP}
            onChange={(e) => {
              const newP = clampInt(e.target.value, 7, 499, 23);
              setPInput(newP);
              const rts = getPrimitiveRoots(newP);
              if (rts.length > 0 && !rts.includes(safeG)) setGInput(rts[0]);
              setASecret(Math.min(safeA, newP - 2));
              setBSecret(Math.min(safeB, newP - 2));
            }}
            className="mt-2.5 w-full rounded-xl border border-[#D6D3CB] bg-white px-3 py-2 font-mono text-xs font-semibold text-[#111318]"
          >
            {[11, 17, 23, 29, 37, 47, 59, 83, 107, 167, 263, 467].map((primeVal) => (
              <option key={primeVal} value={primeVal}>
                p = {primeVal} {primeVal === 23 ? '(Contoh Bab 2)' : primeVal === 47 ? '(Bab 4.2)' : ''}
              </option>
            ))}
          </select>
          <span className="mt-1.5 block text-[11px] text-[#4B5563]">
            Bilangan prima (hanya habis dibagi 1 &amp; dirinya sendiri)
          </span>
        </div>

        <div
          data-tip-title="Ukuran Jam Dinding (p)"
          data-tip="Ganti bilangan prima p (misal 47 atau 107) untuk mencoba ukuran jam dinding modulo yang lebih besar!"
          className="rounded-2xl border border-[#E5E3DC] bg-[#FAF9F5] p-4"
        >
          <label htmlFor="dh-gen-g" className="flex items-center justify-between text-xs font-bold text-[#111318]">
            <span>Angka Dasar Umum (g)</span>
            <span className="font-mono text-sm text-[#1D4ED8]">{safeG}</span>
          </label>
          <select
            id="dh-gen-g"
            name="dhGenG"
            value={safeG}
            onChange={(e) => setGInput(clampInt(e.target.value, 2, safeP - 1, 5))}
            className="mt-2.5 w-full rounded-xl border border-[#D6D3CB] bg-white px-3 py-2 font-mono text-xs font-semibold text-[#111318]"
          >
            {(roots.length ? roots.slice(0, 12) : [2, 3, 5]).map((rt) => (
              <option key={rt} value={rt}>
                g = {rt} (Roda Merata)
              </option>
            ))}
          </select>
          <span className="mt-1.5 block text-[11px] text-[#15803D]">
            {isPrimRoot ? `Roda pemutar merata: menjangkau semua ${safeP - 1} posisi jam` : 'Generator non-primitif'}
          </span>
        </div>

        <div
          data-tip-title="Rahasia di Saku Anton (a)"
          data-tip="Geser angka rahasia Anton! Kunci ini hanya ada di HP Anton dan tidak pernah dikirim ke internet."
          className="rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF]/60 p-4"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[#1D4ED8]">
            <span>Rahasia Anton (a)</span>
            <span className="font-mono text-sm">{safeA}</span>
          </div>
          <input
            id="dh-secret-a"
            name="dhSecretA"
            aria-label="Rahasia Anton (a)"
            type="range"
            min={2}
            max={Math.max(3, safeP - 2)}
            value={safeA}
            onChange={(e) => setASecret(clampInt(e.target.value, 2, safeP - 2, 6))}
            className="lab-slider mt-4 w-full"
          />
          <span className="mt-2 block text-[11px] text-[#1E40AF]">
            Angka rahasia tetap di HP Anton (tidak pernah dikirim)
          </span>
        </div>

        <div
          data-tip-title="Rahasia di Saku Reza (b)"
          data-tip="Geser angka rahasia Reza! Meski diubah bebas, kunci kembar Z_A dan Z_B akan selalu sama persis."
          className="rounded-2xl border border-[#CCFBF1] bg-[#F0FDFA]/70 p-4"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[#0F766E]">
            <span>Rahasia Reza (b)</span>
            <span className="font-mono text-sm">{safeB}</span>
          </div>
          <input
            id="dh-secret-b"
            name="dhSecretB"
            aria-label="Rahasia Reza (b)"
            type="range"
            min={2}
            max={Math.max(3, safeP - 2)}
            value={safeB}
            onChange={(e) => setBSecret(clampInt(e.target.value, 2, safeP - 2, 15))}
            className="lab-slider mt-4 w-full"
          />
          <span className="mt-2 block text-[11px] text-[#115E59]">
            Angka rahasia tetap di HP Reza (tidak pernah dikirim)
          </span>
        </div>
      </div>

      {/* Plain-Indonesian Prime & Primitive Root Callout */}
      <div className="mb-6 rounded-xl border border-[#E5E3DC] bg-[#FAF9F5] px-4 py-3 text-xs leading-relaxed text-[#4B5563]">
        <strong className="text-[#111318]">Kenapa harus bilangan prima (p) dan roda pemutar (g)?</strong> Jika memakai
        jam biasa atau angka dasar sembarangan (misal p=29, g=7 di Bab 4.2), jarum jam hanya macet di 7 posisi angka
        sehingga mudah ditebak. Dengan <strong>bilangan prima aman</strong> dan <strong>akar primitif (g)</strong>,
        jarum melompat acak menyentuh seluruh posisi jam secara merata tanpa celah!
      </div>

      {/* Minimal Auto-Progress Step Strip + Live Plain-Indonesian Narrator */}
      <div className="mb-6 space-y-2.5">
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#ECEAE3]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  step >= n ? 'w-full bg-[#1D4ED8]' : 'w-0'
                }`}
              />
            </div>
          ))}
          <span className="ml-2 shrink-0 font-mono text-[11px] font-bold text-[#4B5563]">
            Langkah {step}/5
          </span>
        </div>

        <motion.div
          key={step}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
            step === 5
              ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
              : 'border-[#DBEAFE] bg-[#EFF6FF]/60 text-[#1E3A8A]'
          }`}
        >
          {step === 1 &&
            `Tahap 1: Anton dan Reza sepakat memakai jam dinding p = ${safeP} dan angka dasar g = ${safeG} (terbuka, boleh dilihat Eve).`}
          {step === 2 &&
            `Tahap 2: Di HP masing-masing, Anton menghitung campuran publik A = ${pubA} dan Reza menghitung B = ${pubB}.`}
          {step === 3 &&
            `Tahap 3: Anton mengirim A = ${pubA} dan Reza mengirim B = ${pubB} lewat internet terbuka. Eve melihat keduanya, tetapi tidak tahu angka rahasia a = ${safeA} maupun b = ${safeB}.`}
          {step === 4 && (
            <>
              Tahap 4: Anton memangkatkan kiriman Reza dengan rahasianya ({pubB}
              <sup>{safeA}</sup> mod {safeP}), sementara Reza memangkatkan kiriman Anton ({pubA}
              <sup>{safeB}</sup> mod {safeP}).
            </>
          )}
          {step === 5 &&
            `Tahap 5 (Berhasil!): Jarum jam Anton dan Reza sama-sama berhenti di angka rahasia kembar Z = ${sharedA}! Kunci ini siap dipakai mengunci pesan.`}
        </motion.div>
      </div>

      {/* Main Anton <-> Network <-> Reza Stage (xl:grid-cols-11 prevents split-screen cramping) */}
      <div className="grid items-stretch gap-5 xl:grid-cols-11">
        {/* Anton */}
        <div className="flex flex-col justify-center gap-4 rounded-2xl border border-[#DBEAFE] bg-[#F8FAFC] p-4 sm:p-5 xl:col-span-4">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
            <CharacterAvatar role="alice" compact state={step === 5 ? 'locked' : 'idle'} badge={`a = ${safeA}`} />
            <div className="w-full min-w-0 flex-1 space-y-2 text-xs">
              <div className="font-mono text-[11px] font-bold text-[#1D4ED8] uppercase">Perhitungan Anton</div>
              <div className="rounded-xl border border-[#E5E3DC] bg-white p-2.5 font-mono">
                <div className="text-[#6B7280]">Campuran Publik A = gᵃ mod p (dikirim)</div>
                <div className="mt-0.5 text-sm font-bold text-[#111318]">
                  {step >= 2 ? (
                    <>
                      {safeG}
                      <sup>{safeA}</sup> mod {safeP} = {pubA}
                    </>
                  ) : (
                    'Menunggu...'
                  )}
                </div>
              </div>
              <div className="rounded-xl border border-[#E5E3DC] bg-white p-2.5 font-mono">
                <div className="text-[#6B7280]">Kunci Kembar Z_A = Bᵃ mod p (rahasia)</div>
                <div className="mt-0.5 text-sm font-bold text-[#15803D]">
                  {step >= 4 ? (
                    <>
                      {pubB}
                      <sup>{safeA}</sup> mod {safeP} = {sharedA}
                    </>
                  ) : (
                    'Menunggu B...'
                  )}
                </div>
                <div className="mt-0.5 font-sans text-[10px] text-[#6B7280]">
                  = (kiriman Reza) dipangkatkan (rahasia Anton) di jam {safeP}
                </div>
              </div>
            </div>
          </div>

          <div
            className={`mt-4 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
              valB.ok ? 'bg-[#F0FDF4] text-[#166534]' : 'bg-[#FEF2F2] text-[#991B1B]'
            }`}
          >
            {valB.ok ? <ShieldCheck className="h-4 w-4 shrink-0" /> : <AlertTriangle className="h-4 w-4 shrink-0" />}
            <span>Cek Keamanan Kunci Reza: {valB.ok ? 'Aman (bukan nilai lemah)' : valB.reason}</span>
          </div>
        </div>

        {/* Network */}
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#D6D3CB] bg-[#FAF9F5] p-4 xl:col-span-3">
          <span className="font-mono text-[11px] font-bold text-[#4B5563]">
            Publik: p = {safeP}, g = {safeG}
          </span>

          <div className="w-full space-y-2">
            <AnimatePresence>
              {step >= 3 && (
                <motion.div
                  key="pkt-alice-to-bob"
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="relative overflow-hidden rounded-xl border border-[#BFDBFE] bg-white px-3 py-2 font-mono text-xs font-bold text-[#1D4ED8] shadow-xs"
                >
                  <div className="relative z-10 flex items-center justify-between">
                    <span>Anton → Reza</span>
                    <span>A = {pubA}</span>
                  </div>
                  <motion.div
                    animate={{ x: ['-100%', '220%'] }}
                    transition={{ repeat: Infinity, duration: 1.8, ease: 'linear' }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#1D4ED8]/15 to-transparent"
                  />
                </motion.div>
              )}
              {step >= 3 && (
                <motion.div
                  key="pkt-bob-to-alice"
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="relative overflow-hidden rounded-xl border border-[#99F6E4] bg-white px-3 py-2 font-mono text-xs font-bold text-[#0F766E] shadow-xs"
                >
                  <div className="relative z-10 flex items-center justify-between">
                    <span>Anton ← Reza</span>
                    <span>B = {pubB}</span>
                  </div>
                  <motion.div
                    animate={{ x: ['220%', '-100%'] }}
                    transition={{ repeat: Infinity, duration: 1.8, ease: 'linear' }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#0F766E]/15 to-transparent"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <CharacterAvatar role="eve" compact state={step >= 3 ? 'snooping' : 'idle'} badge="Lihat p,g,A,B" />

          {step >= 5 && sharedA === sharedB && (
            <motion.div
              initial={{ scale: 0.85, rotateX: -24, opacity: 0 }}
              animate={{ scale: 1, rotateX: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 16 }}
              className="w-full rounded-xl bg-[#15803D] p-2.5 text-center text-white shadow-sm"
            >
              <div className="font-mono text-xs font-bold">Kunci Kembar Cocok: Z = {sharedA}!</div>
              <div className="mt-0.5 text-[10px] text-green-100">
                Karena ({safeG}
                <sup>{safeA}</sup>)<sup>{safeB}</sup> = ({safeG}
                <sup>{safeB}</sup>)<sup>{safeA}</sup> mod {safeP} (seperti urutan campur cat!)
              </div>
            </motion.div>
          )}
        </div>

        {/* Reza */}
        <div className="flex flex-col justify-center gap-4 rounded-2xl border border-[#CCFBF1] bg-[#F8FAFC] p-4 sm:p-5 xl:col-span-4">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
            <CharacterAvatar role="bob" compact state={step === 5 ? 'locked' : 'idle'} badge={`b = ${safeB}`} />
            <div className="w-full min-w-0 flex-1 space-y-2 text-xs">
              <div className="font-mono text-[11px] font-bold text-[#0F766E] uppercase">Perhitungan Reza</div>
              <div className="rounded-xl border border-[#E5E3DC] bg-white p-2.5 font-mono">
                <div className="text-[#6B7280]">Campuran Publik B = gᵇ mod p (dikirim)</div>
                <div className="mt-0.5 text-sm font-bold text-[#111318]">
                  {step >= 2 ? (
                    <>
                      {safeG}
                      <sup>{safeB}</sup> mod {safeP} = {pubB}
                    </>
                  ) : (
                    'Menunggu...'
                  )}
                </div>
              </div>
              <div className="rounded-xl border border-[#E5E3DC] bg-white p-2.5 font-mono">
                <div className="text-[#6B7280]">Kunci Kembar Z_B = Aᵇ mod p (rahasia)</div>
                <div className="mt-0.5 text-sm font-bold text-[#15803D]">
                  {step >= 4 ? (
                    <>
                      {pubA}
                      <sup>{safeB}</sup> mod {safeP} = {sharedB}
                    </>
                  ) : (
                    'Menunggu A...'
                  )}
                </div>
                <div className="mt-0.5 font-sans text-[10px] text-[#6B7280]">
                  = (kiriman Anton) dipangkatkan (rahasia Reza) di jam {safeP}
                </div>
              </div>
            </div>
          </div>

          <div
            className={`mt-4 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
              valA.ok ? 'bg-[#F0FDF4] text-[#166534]' : 'bg-[#FEF2F2] text-[#991B1B]'
            }`}
          >
            {valA.ok ? <ShieldCheck className="h-4 w-4 shrink-0" /> : <AlertTriangle className="h-4 w-4 shrink-0" />}
            <span>Cek Keamanan Kunci Anton: {valA.ok ? 'Aman (bukan nilai lemah)' : valA.reason}</span>
          </div>
        </div>
      </div>

      {/* Expandable Binary Square-and-Multiply Table */}
      <div className="mt-6 rounded-2xl border border-[#E5E3DC] bg-[#FAF9F5] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#111318]">
            <Binary className="h-4 w-4 text-[#1D4ED8]" />
            <span>
              Detail Teknis (Opsional): Cara Komputer Menghitung Cepat {safeG}
              <sup>{safeA}</sup> mod {safeP} (Square-and-Multiply)
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              playSfx('click');
              setShowTrace((v) => !v);
            }}
            className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
          >
            {showTrace ? 'Tutup Detail Teknis' : 'Buka Detail Teknis'}
          </button>
        </div>

        {showTrace && (
          <div className="mt-3 space-y-3">
            <div className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF]/70 p-3.5 text-xs leading-relaxed text-[#1E3A8A]">
              <strong>Kenapa komputer tidak mengalikan satu per satu?</strong> Bayangkan harus mengangkat beban{' '}
              <strong>13 kg</strong>: cara lambat adalah mengangkat batu 1 kg sebanyak 13 kali, sedangkan cara cerdas
              memakai pelat kelipatan dua (<strong>8 + 4 + 1 kg</strong>). Begitu pula komputer membaca pangkat rahasia
              dalam bahasa <strong>biner</strong> (kode 0 dan 1, misalnya 6 ditulis <span className="font-mono font-bold">110</span>{' '}
              karena 4 + 2 + 0 = 6): tiap bertemu <strong>0</strong> ia cukup mengkuadratkan (lompat ganda), dan tiap
              bertemu <strong>1</strong> ia mengkuadratkan lalu mengalikan basisnya. Pangkat 600 digit pun selesai dalam{' '}
              <strong>1 milidetik</strong>!
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left font-mono text-xs">
                <thead>
                  <tr className="border-b-2 border-[#111318] text-[#4B5563]">
                    <th className="py-2 pr-3">Langkah</th>
                    <th className="py-2 pr-3">Bit Rahasia</th>
                    <th className="py-2 pr-3">Nilai Awal</th>
                    <th className="py-2 pr-3">Kuadrat (mod p)</th>
                    <th className="py-2 pr-3">Hasil Langkah</th>
                    <th className="py-2">Rincian Hitungan</th>
                  </tr>
                </thead>
                <tbody>
                  {traceA.steps.map((st) => (
                    <tr key={st.step} className="border-b border-[#E5E3DC] text-[#111318]">
                      <td className="py-2 pr-3">#{st.step}</td>
                      <td className="py-2 pr-3">
                        <span
                          className={`rounded px-1.5 py-0.5 font-bold ${
                            st.bit === '1' ? 'bg-[#DBEAFE] text-[#1D4ED8]' : 'bg-[#E5E7EB] text-[#4B5563]'
                          }`}
                        >
                          {st.bit}
                        </span>
                      </td>
                      <td className="py-2 pr-3">{st.rBefore}</td>
                      <td className="py-2 pr-3">{st.squared}</td>
                      <td className="py-2 pr-3 font-bold text-[#1D4ED8]">{st.after}</td>
                      <td className="py-2 text-[#4B5563]">{st.opDesc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
