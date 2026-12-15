import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { Eye, KeyRound, RefreshCw, ShieldCheck, Unlink } from 'lucide-react';
import CharacterAvatar from './CharacterAvatar';
import { mixHexColors, mixThreeColors } from '../lib/dhCrypto';
import { playSfx } from '../lib/soundEngine';

const PUBLIC_PAINTS = [
  { name: 'Kuning Dasar (Publik)', short: 'Kuning', hex: '#FACC15' },
  { name: 'Biru Langit (Publik)', short: 'Biru Langit', hex: '#38BDF8' },
  { name: 'Putih Perak (Publik)', short: 'Perak', hex: '#94A3B8' },
];

const SECRET_A_PAINTS = [
  { name: 'Merah Rahasia', short: 'Merah', hex: '#EF4444' },
  { name: 'Oranye Terang', short: 'Oranye', hex: '#FB923C' },
  { name: 'Merah Muda', short: 'Pink', hex: '#F472B6' },
];

const SECRET_B_PAINTS = [
  { name: 'Biru Rahasia', short: 'Biru', hex: '#2563EB' },
  { name: 'Ungu Violet', short: 'Ungu', hex: '#7C3AED' },
  { name: 'Hijau Mint', short: 'Hijau', hex: '#10B981' },
];

export default function PaintAnalogyStage() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { amount: 0.3, once: false });

  const [pubIdx, setPubIdx] = useState(0);
  const [aIdx, setAIdx] = useState(0);
  const [bIdx, setBIdx] = useState(0);
  const [step, setStep] = useState(1);
  const [modControlled, setModControlled] = useState(false);

  useEffect(() => {
    const onMod = (e) => {
      const d = e?.detail || {};
      if (!d.active) {
        setModControlled(false);
        return;
      }
      if (d.stepId === 'cat' && typeof d.paintStep === 'number') {
        setModControlled(true);
        setPubIdx(0);
        setAIdx(0);
        setBIdx(0);
        setStep(d.paintStep);
      } else {
        setModControlled(false);
      }
    };
    window.addEventListener('dh-moderator-cue', onMod);
    return () => window.removeEventListener('dh-moderator-cue', onMod);
  }, []);

  const pubColor = PUBLIC_PAINTS[pubIdx];
  const aliceSecret = SECRET_A_PAINTS[aIdx];
  const bobSecret = SECRET_B_PAINTS[bIdx];

  const mixAlicePub = mixHexColors(pubColor.hex, aliceSecret.hex, 0.5);
  const mixBobPub = mixHexColors(pubColor.hex, bobSecret.hex, 0.5);
  const finalSecret = mixThreeColors(pubColor.hex, aliceSecret.hex, bobSecret.hex);

  // Pure automatic viewport-aware animation (yields to Moderator when guided tour is active)
  const activelyPlaying = isInView && !modControlled;
  useEffect(() => {
    if (!activelyPlaying) return undefined;
    const delay = step === 4 ? 3400 : 1850;
    const timer = window.setTimeout(() => {
      setStep((s) => (s >= 4 ? 1 : s + 1));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [activelyPlaying, step]);

  return (
    <section
      ref={sectionRef}
      id="analogi-awam"
      data-aos="fade-up"
      className="min-w-0 rounded-2xl border border-[#E5E3DC] bg-white p-4 shadow-xs sm:p-8"
    >
      <div className="mb-5 flex flex-col justify-between gap-4 border-b border-[#EFECE6] pb-5 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2.5 font-mono text-[11px] font-bold tracking-wider text-[#1D4ED8] uppercase">
            <span>02 / Analogi Visual</span>
            <span className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium normal-case text-[#6B7280]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${activelyPlaying ? 'animate-pulse bg-[#16A34A]' : 'bg-[#CBD5E1]'}`}
              />
              {activelyPlaying ? 'Berjalan otomatis' : 'Dijeda'}
            </span>
          </div>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#111318]">
            Analogi Pencampuran Cat Satu Arah (Warna Akhir = Kunci Rahasia)
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#4B5563]">
            Anggap <strong>kode warna cat akhir</strong> itu seperti <strong>kata sandi rahasia</strong>. Anton dan
            Reza ingin mendapatkan 1 warna akhir yang 100% sama tanpa pernah mengirim warna rahasia masing-masing lewat
            jalur terbuka.
          </p>
        </div>

        <span className="shrink-0 rounded-full border border-[#E5E3DC] bg-[#FAF9F5] px-3 py-1 font-mono text-[11px] font-bold text-[#111318]">
          Tahap {step} / 4
        </span>
      </div>

      {/* 3-Point Ultra-Clear Layperson Bridge (Answers the 3 biggest questions about the paint analogy!) */}
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF]/60 p-3 text-xs leading-relaxed text-[#1E3A8A]">
          <div className="flex items-center gap-1.5 font-bold text-[#1D4ED8]">
            <KeyRound className="h-3.5 w-3.5 shrink-0" />
            <span>1. Warna Akhir = Kata Sandi</span>
          </div>
          <p className="mt-1 text-[11px]">
            Tujuan akhirnya adalah mendapatkan <strong>1 kode warna kembar</strong> ({finalSecret.toUpperCase()}) yang
            berfungsi sebagai kunci gembok pesan.
          </p>
        </div>
        <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2]/60 p-3 text-xs leading-relaxed text-[#7F1D1D]">
          <div className="flex items-center gap-1.5 font-bold text-[#B91C1C]">
            <Unlink className="h-3.5 w-3.5 shrink-0" />
            <span>2. Mudah Diaduk, Mustahil Dipisah</span>
          </div>
          <p className="mt-1 text-[11px]">
            Di dunia nyata ada jutaan gradasi warna: sekali cat teraduk rata, Eve <strong>tidak bisa memisahkan balik</strong>{' '}
            untuk menebak takaran rahasianya.
          </p>
        </div>
        <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4]/70 p-3 text-xs leading-relaxed text-[#14532D]">
          <div className="flex items-center gap-1.5 font-bold text-[#15803D]">
            <RefreshCw className="h-3.5 w-3.5 shrink-0" />
            <span>3. Urutan Aduk Boleh Dibalik</span>
          </div>
          <p className="mt-1 text-[11px]">
            <strong>(Kuning + Biru) + Merah</strong> menghasilkan warna yang sama persis dengan{' '}
            <strong>(Kuning + Merah) + Biru</strong>!
          </p>
        </div>
      </div>

      {/* Color Pickers */}
      <div className="mb-7 grid gap-4 sm:grid-cols-3">
        <div
          data-tip-title="Cat Dasar Publik"
          data-tip="Ganti warna dasar di sini! Eve juga melihat warna ini, tapi warna kunci akhir tetap aman."
          className="rounded-2xl border border-[#E5E3DC] bg-[#FAF9F5] p-4"
        >
          <p className="text-xs font-bold tracking-wide text-[#4B5563] uppercase">
            1. Cat Dasar Publik (Diketahui Semua)
          </p>
          <div className="mt-2.5 flex gap-2">
            {PUBLIC_PAINTS.map((c, idx) => (
              <button
                key={c.hex}
                type="button"
                onMouseEnter={() => playSfx('hover')}
                onClick={() => {
                  playSfx('click');
                  setPubIdx(idx);
                  setStep(4);
                }}
                className={`flex flex-1 flex-col items-center gap-1.5 rounded-xl border p-2 text-[11px] font-medium transition cursor-pointer ${
                  pubIdx === idx ? 'border-[#111318] bg-white shadow-xs' : 'border-transparent hover:bg-white/60'
                }`}
              >
                <span className="h-6 w-full rounded-lg border border-black/10" style={{ backgroundColor: c.hex }} />
                <span className="truncate text-[#111318]">{c.short}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF]/60 p-4">
          <p className="text-xs font-bold tracking-wide text-[#1D4ED8] uppercase">
            2. Cat Rahasia Anton (Disimpan Privat)
          </p>
          <div className="mt-2.5 flex gap-2">
            {SECRET_A_PAINTS.map((c, idx) => (
              <button
                key={c.hex}
                type="button"
                onMouseEnter={() => playSfx('hover')}
                onClick={() => {
                  playSfx('click');
                  setAIdx(idx);
                  setStep(4);
                }}
                className={`flex flex-1 flex-col items-center gap-1.5 rounded-xl border p-2 text-[11px] font-medium transition cursor-pointer ${
                  aIdx === idx ? 'border-[#1D4ED8] bg-white shadow-xs' : 'border-transparent hover:bg-white/60'
                }`}
              >
                <span className="h-6 w-full rounded-lg border border-black/10" style={{ backgroundColor: c.hex }} />
                <span className="truncate text-[#111318]">{c.short}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#CCFBF1] bg-[#F0FDFA]/70 p-4">
          <p className="text-xs font-bold tracking-wide text-[#0F766E] uppercase">
            3. Cat Rahasia Reza (Disimpan Privat)
          </p>
          <div className="mt-2.5 flex gap-2">
            {SECRET_B_PAINTS.map((c, idx) => (
              <button
                key={c.hex}
                type="button"
                onMouseEnter={() => playSfx('hover')}
                onClick={() => {
                  playSfx('click');
                  setBIdx(idx);
                  setStep(4);
                }}
                className={`flex flex-1 flex-col items-center gap-1.5 rounded-xl border p-2 text-[11px] font-medium transition cursor-pointer ${
                  bIdx === idx ? 'border-[#0F766E] bg-white shadow-xs' : 'border-transparent hover:bg-white/60'
                }`}
              >
                <span className="h-6 w-full rounded-lg border border-black/10" style={{ backgroundColor: c.hex }} />
                <span className="truncate text-[#111318]">{c.short}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Step Progress & Plain-Indonesian Narrator */}
      <div className="mb-6 space-y-2.5">
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#ECEAE3]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  step >= n ? 'w-full bg-[#1D4ED8]' : 'w-0'
                }`}
              />
            </div>
          ))}
        </div>
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
            step === 4
              ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
              : 'border-[#DBEAFE] bg-[#EFF6FF]/60 text-[#1E3A8A]'
          }`}
        >
          {step === 1 &&
            `Tahap 1: Anton dan Reza sepakat memakai cat dasar publik ${pubColor.name}. Eve di tengah boleh tahu warna dasar ini.`}
          {step === 2 &&
            `Tahap 2: Di ruangan tertutup, Anton mencampur cat dasar + ${aliceSecret.name} (Campuran A), sementara Reza mencampur cat dasar + ${bobSecret.name} (Campuran B).`}
          {step === 3 &&
            'Tahap 3: Kaleng Campuran A dan B dikirim di depan Eve. Eve melihat keduanya, tetapi sekali teraduk rata mustahil dipisahkan lagi untuk mencuri takaran rahasianya!'}
          {step === 4 &&
            `Tahap 4 (Kunci Kembar Terbentuk!): Anton menambahkan ${aliceSecret.short} ke kiriman Reza, Reza menambahkan ${bobSecret.short} ke kiriman Anton. Keduanya tiba di 1 kode warna identik (${finalSecret.toUpperCase()})!`}
        </motion.div>
      </div>

      {/* Animated Visual Sandbox */}
      <div className="grid items-stretch gap-5 xl:grid-cols-11">
        {/* Anton Lab */}
        <div className="flex flex-col justify-center gap-4 rounded-2xl border border-[#DBEAFE] bg-[#F8FAFC] p-4 sm:p-5 xl:col-span-4">
          <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:gap-4 sm:text-left">
            <CharacterAvatar
              role="alice"
              compact
              state={step === 4 ? 'locked' : step >= 2 ? 'mixing' : 'idle'}
              badge={step >= 2 ? 'Campur' : 'Privat'}
            />
            <div className="min-w-0 flex-1">
              <div className="font-mono text-[11px] font-bold text-[#1D4ED8] uppercase">Zona Privat Anton</div>
              <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                {step === 1 && `Siap mencampur ${pubColor.short} + ${aliceSecret.short} rahasia Anton.`}
                {step === 2 && `Anton mengaduk ${pubColor.short} + ${aliceSecret.short} jadi Campuran A.`}
                {step === 3 && 'Anton mengirim Campuran A lewat jalur terbuka & menerima Campuran B.'}
                {step === 4 && `Anton menuang ${aliceSecret.short} ke Campuran B → warna kunci akhir identik!`}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
            <div className="rounded-xl border border-[#E5E3DC] bg-white p-2">
              <div className="mx-auto h-7 w-7 rounded-lg border border-black/10" style={{ backgroundColor: aliceSecret.hex }} />
              <span className="mt-1 block text-[#4B5563]">Rahasia a</span>
            </div>
            <div className="rounded-xl border border-[#E5E3DC] bg-white p-2">
              <motion.div
                animate={{ scale: step >= 2 ? 1 : 0.75, opacity: step >= 2 ? 1 : 0.4 }}
                className="mx-auto h-7 w-7 rounded-lg border border-black/10"
                style={{ backgroundColor: step >= 2 ? mixAlicePub : '#E5E7EB' }}
              />
              <span className="mt-1 block text-[#1D4ED8]">Campuran A</span>
            </div>
            <div
              data-tip-title="Kunci Rahasia Akhir (Z)"
              data-tip="Warna akhir Anton & Reza selalu 100% sama walau urutan mengaduknya dibalik!"
              className="rounded-xl border border-[#E5E3DC] bg-white p-2"
            >
              <motion.div
                animate={{ scale: step === 4 ? [1, 1.15, 1] : 0.75, opacity: step === 4 ? 1 : 0.35 }}
                transition={{ duration: 0.5 }}
                className="mx-auto h-7 w-7 rounded-lg border border-black/15"
                style={{ backgroundColor: step === 4 ? finalSecret : '#E5E7EB' }}
              />
              <span className="mt-1 block text-[#15803D]">Kunci Z</span>
            </div>
          </div>
        </div>

        {/* Center Public Channel & Eve */}
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#D6D3CB] bg-[#FAF9F5] p-5 xl:col-span-3">
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#B91C1C]">
            <Eye className="h-3.5 w-3.5" />
            Jalur Terbuka
          </span>

          {/* Flowing Swatch Pipe */}
          <div className="relative flex w-full flex-col gap-2.5 py-2">
            <div className="relative flex h-8 w-full items-center justify-between overflow-hidden rounded-full border border-[#D6D3CB] bg-white px-2">
              <span className="font-mono text-[10px] font-semibold text-[#4B5563]">A →</span>
              <AnimatePresence>
                {step >= 3 && (
                  <motion.div
                    key="paint-pipe-a"
                    initial={{ x: -60, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs"
                    style={{ backgroundColor: mixAlicePub }}
                  >
                    <span className="drop-shadow-xs">Campuran A</span>
                  </motion.div>
                )}
              </AnimatePresence>
              <span className="font-mono text-[10px] font-semibold text-[#4B5563]">→ Reza</span>
            </div>

            <div className="relative flex h-8 w-full items-center justify-between overflow-hidden rounded-full border border-[#D6D3CB] bg-white px-2">
              <span className="font-mono text-[10px] font-semibold text-[#4B5563]">Anton ←</span>
              <AnimatePresence>
                {step >= 3 && (
                  <motion.div
                    key="paint-pipe-b"
                    initial={{ x: 60, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs"
                    style={{ backgroundColor: mixBobPub }}
                  >
                    <span className="drop-shadow-xs">Campuran B</span>
                  </motion.div>
                )}
              </AnimatePresence>
              <span className="font-mono text-[10px] font-semibold text-[#4B5563]">← B</span>
            </div>
          </div>

          <CharacterAvatar role="eve" compact state={step >= 3 ? 'snooping' : 'idle'} badge="Gagal Tebak" />

          <p className="text-center text-[11px] leading-snug text-[#7F1D1D]">
            {step >= 3
              ? 'Eve melihat Cat Publik + A + B, tapi tidak bisa memisahkan catnya balik untuk meniru Kunci Z!'
              : 'Eve menunggu kiriman di jalur internet terbuka...'}
          </p>
        </div>

        {/* Reza Lab */}
        <div className="flex flex-col justify-center gap-4 rounded-2xl border border-[#CCFBF1] bg-[#F8FAFC] p-4 sm:p-5 xl:col-span-4">
          <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:gap-4 sm:text-left">
            <CharacterAvatar
              role="bob"
              compact
              state={step === 4 ? 'locked' : step >= 2 ? 'mixing' : 'idle'}
              badge={step >= 2 ? 'Campur' : 'Privat'}
            />
            <div className="min-w-0 flex-1">
              <div className="font-mono text-[11px] font-bold text-[#0F766E] uppercase">Zona Privat Reza</div>
              <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                {step === 1 && `Siap mencampur ${pubColor.short} + ${bobSecret.short} rahasia Reza.`}
                {step === 2 && `Reza mengaduk ${pubColor.short} + ${bobSecret.short} jadi Campuran B.`}
                {step === 3 && 'Reza mengirim Campuran B lewat jalur terbuka & menerima Campuran A.'}
                {step === 4 && `Reza menuang ${bobSecret.short} ke Campuran A → warna kunci akhir identik!`}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
            <div className="rounded-xl border border-[#E5E3DC] bg-white p-2">
              <div className="mx-auto h-7 w-7 rounded-lg border border-black/10" style={{ backgroundColor: bobSecret.hex }} />
              <span className="mt-1 block text-[#4B5563]">Rahasia b</span>
            </div>
            <div className="rounded-xl border border-[#E5E3DC] bg-white p-2">
              <motion.div
                animate={{ scale: step >= 2 ? 1 : 0.75, opacity: step >= 2 ? 1 : 0.4 }}
                className="mx-auto h-7 w-7 rounded-lg border border-black/10"
                style={{ backgroundColor: step >= 2 ? mixBobPub : '#E5E7EB' }}
              />
              <span className="mt-1 block text-[#0F766E]">Campuran B</span>
            </div>
            <div
              data-tip-title="Kunci Rahasia Akhir (Z)"
              data-tip="Warna akhir Anton & Reza selalu 100% sama walau urutan mengaduknya dibalik!"
              className="rounded-xl border border-[#E5E3DC] bg-white p-2"
            >
              <motion.div
                animate={{ scale: step === 4 ? [1, 1.15, 1] : 0.75, opacity: step === 4 ? 1 : 0.35 }}
                transition={{ duration: 0.5 }}
                className="mx-auto h-7 w-7 rounded-lg border border-black/15"
                style={{ backgroundColor: step === 4 ? finalSecret : '#E5E7EB' }}
              />
              <span className="mt-1 block text-[#15803D]">Kunci Z</span>
            </div>
          </div>
        </div>
      </div>

      {/* Match Banner */}
      {step === 4 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 sm:flex-row"
        >
          <div className="flex items-center gap-3">
            <div
              className="h-11 w-11 shrink-0 rounded-xl border border-black/15 shadow-inner"
              style={{ backgroundColor: finalSecret }}
            />
            <div>
              <div className="flex items-center gap-1.5 text-sm font-bold text-[#166534]">
                <ShieldCheck className="h-4 w-4" />
                Kunci Rahasia Warna Identik Terbentuk ({finalSecret.toUpperCase()})!
              </div>
              <p className="text-xs text-[#15803D]">
                Baik ({pubColor.short} + {bobSecret.short} + {aliceSecret.short}) maupun ({pubColor.short} +{' '}
                {aliceSecret.short} + {bobSecret.short}) menghasilkan 1 kode warna kata sandi yang sama persis!
              </p>
            </div>
          </div>
          <span className="font-mono text-xs font-semibold text-[#166534]">Urutan Boleh Dibalik (Komutatif)</span>
        </motion.div>
      )}
    </section>
  );
}
