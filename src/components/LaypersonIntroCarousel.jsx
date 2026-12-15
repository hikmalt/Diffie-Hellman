import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  KeyRound,
  Lock,
  Wifi,
  Smartphone,
  ShieldCheck,
} from 'lucide-react';
import CharacterAvatar from './CharacterAvatar';
import { playSfx } from '../lib/soundEngine';

const SLIDES = [
  {
    id: 'masalah-nyata',
    num: '01 / 04',
    title: 'Bisakah Pegawai WhatsApp Mengintip Isi Chat Anda?',
    summary:
      'Setiap pesan WhatsApp dari HP Anda (Anton) ke teman (Reza) pasti melintasi server pusat di tengah jalan. Server tetap tidak bisa membacanya karena sebelum chat dikirim, kedua HP sudah meracik satu kunci rahasia yang identik lewat metode Diffie-Hellman tanpa pernah mengirim kunci aslinya ke server.',
    takeaway: 'Server WhatsApp hanya mengantar kotak pesan terkunci; kunci pembukanya hanya ada di HP Anda dan HP teman.',
  },
  {
    id: 'trik-cat',
    num: '02 / 04',
    title: 'Bagaimana Bisa Punya Kunci Sama Tanpa Mengirimnya?',
    summary:
      'Bayangkan pencampuran cat sebagai pembuat kata sandi: Anton dan Reza sepakat memakai cat dasar Kuning (terlihat penyadap). Anton mengaduk Kuning + Merah rahasianya menjadi Oranye; Reza mengaduk Kuning + Biru rahasianya menjadi Hijau. Mereka bertukar Oranye dan Hijau, lalu menuang warna rahasianya masing-masing hingga tercipta 1 warna Cokelat yang 100% sama.',
    takeaway: 'Di dunia nyata ada jutaan gradasi cat: sekali teraduk rata, Eve tidak bisa memisahkan balik catnya untuk mencuri takaran rahasia.',
  },
  {
    id: 'ubah-apa',
    num: '03 / 04',
    title: 'Apa yang Diubah? Dari Bahan Masuk ke Hasil Akhir',
    summary:
      'Di perangkat digital, warna cat diganti bilangan: bahan masuknya (Input) berupa dua bilangan terbuka ditambah satu rahasia lokal Anton (6) dan satu rahasia lokal Reza (15). Hasil akhirnya (Output) berupa satu kunci rahasia bersama. Diffie-Hellman tidak mengacak teks chat secara langsung, melainkan mencetak kunci bersama untuk algoritma enkripsi seperti AES.',
    takeaway: 'Alur kerja dua tahap: Diffie-Hellman menyiapkan kunci kembar, lalu AES-256 mengacak isi pesan Anda.',
  },
  {
    id: 'gunanya-apa',
    num: '04 / 04',
    title: 'Di Mana Metode Ini Bekerja Setiap Hari?',
    summary:
      'Tanpa Diffie-Hellman, 1.000 pengguna saja butuh 499.500 pasang kunci rahasia terpisah (rumus n(n-1)/2) yang harus diantar manual! Berkat varian modernnya (ECDH / X25519), HP dan server langsung meracik kunci baru otomatis dalam sepersekian milidetik lalu menghapusnya ketika sesi berakhir.',
    takeaway: 'Menjadi fondasi utama HTTPS (TLS 1.3), WhatsApp/Signal, VPN WireGuard, dan koneksi server SSH.',
  },
];

function SlideVisual({ slideId }) {
  if (slideId === 'masalah-nyata') {
    return (
      <div className="rounded-2xl border border-[#E5E3DC] bg-[#FAF9F5] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#6B7280]">
          <span>Tokoh Standar Kriptografi: Anton (Pengirim) • Reza (Penerima) • Eve (Penyadap)</span>
          <span className="inline-flex items-center gap-1 text-[#B91C1C]">
            <Wifi className="h-3.5 w-3.5" /> Server di tengah tidak punya kunci
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#DBEAFE] bg-white p-3.5 text-center">
            <CharacterAvatar role="alice" state="locked" compact badge="Kunci A" />
            <div className="mt-2.5 w-full rounded-lg bg-[#EFF6FF] px-2.5 py-1.5 text-[11px] font-semibold text-[#1E3A8A]">
              &ldquo;Ketemu jam 7 ya!&rdquo;
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-[#FECACA] bg-white p-3.5 text-center">
            <CharacterAvatar role="eve" state="snooping" compact badge="Server / Eve" />
            <motion.div
              animate={{ opacity: [0.55, 1, 0.55] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="mt-2.5 w-full rounded-lg bg-[#FEF2F2] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#B91C1C]"
            >
              #9xK2@m!7qP
            </motion.div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-[#CCFBF1] bg-white p-3.5 text-center">
            <CharacterAvatar role="bob" state="locked" compact badge="Kunci B" />
            <div className="mt-2.5 w-full rounded-lg bg-[#F0FDF4] px-2.5 py-1.5 text-[11px] font-semibold text-[#14532D]">
              &ldquo;Ketemu jam 7 ya!&rdquo;
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slideId === 'trik-cat') {
    return (
      <div className="rounded-2xl border border-[#E5E3DC] bg-[#FAF9F5] p-5">
        <div className="mb-3 flex items-center justify-between text-[11px] font-semibold text-[#6B7280]">
          <span>Pencampuran Cat Satu Arah (Warna Akhir = Kunci)</span>
          <span className="rounded-md bg-[#FEF9C3] px-2 py-0.5 font-bold text-[#854D0E]">Cat Dasar: Kuning</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#DBEAFE] bg-white p-3.5 text-center">
            <span className="text-[11px] font-bold text-[#1D4ED8]">Anton (Privat)</span>
            <div className="my-2.5 flex items-center gap-1.5">
              <span className="h-5 w-5 rounded bg-[#FACC15] border border-black/10" title="Kuning" />
              <span className="text-xs font-bold">+</span>
              <span className="h-5 w-5 rounded bg-[#EF4444] border border-black/10" title="Merah" />
              <span className="text-xs font-bold">=</span>
              <span className="h-5 w-5 rounded bg-[#F97316] border border-black/10" title="Oranye" />
            </div>
            <div className="w-full rounded-lg bg-[#78350F] px-2 py-1 text-[10px] font-bold text-white">
              Hijau + Merah = Cokelat (Kunci)
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D6D3CB] bg-white/80 p-3.5 text-center">
            <span className="text-[10px] font-bold tracking-wider text-[#6B7280] uppercase">Ditukar Terbuka</span>
            <div className="my-2.5 flex flex-col gap-1.5 text-[11px] font-bold">
              <span className="rounded-full bg-[#F97316] px-3 py-0.5 text-white">Oranye →</span>
              <span className="rounded-full bg-[#22C55E] px-3 py-0.5 text-white">← Hijau</span>
            </div>
            <span className="text-[10px] leading-snug text-[#6B7280]">Cat teraduk mustahil dipisahkan balik</span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-[#CCFBF1] bg-white p-3.5 text-center">
            <span className="text-[11px] font-bold text-[#0F766E]">Reza (Privat)</span>
            <div className="my-2.5 flex items-center gap-1.5">
              <span className="h-5 w-5 rounded bg-[#FACC15] border border-black/10" title="Kuning" />
              <span className="text-xs font-bold">+</span>
              <span className="h-5 w-5 rounded bg-[#2563EB] border border-black/10" title="Biru" />
              <span className="text-xs font-bold">=</span>
              <span className="h-5 w-5 rounded bg-[#22C55E] border border-black/10" title="Hijau" />
            </div>
            <div className="w-full rounded-lg bg-[#78350F] px-2 py-1 text-[10px] font-bold text-white">
              Oranye + Biru = Cokelat (Kunci)
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slideId === 'ubah-apa') {
    return (
      <div className="rounded-2xl border border-[#E5E3DC] bg-[#FAF9F5] p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E5E3DC] bg-white p-4">
            <span className="font-mono text-[10px] font-bold text-[#1D4ED8] uppercase">1. Masukan</span>
            <ul className="mt-2 space-y-1 text-xs text-[#374151]">
              <li>• Bilangan publik (p, g)</li>
              <li>• Rahasia Anton (a)</li>
              <li>• Rahasia Reza (b)</li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#E5E3DC] bg-white p-4">
            <span className="font-mono text-[10px] font-bold text-[#0F766E] uppercase">2. Proses</span>
            <p className="mt-2 text-xs leading-relaxed text-[#374151]">
              Bertukar hasil campuran publik (A &amp; B) lalu menggabungkannya dengan rahasia masing-masing.
            </p>
          </div>

          <div className="rounded-xl border border-[#86EFAC] bg-[#F0FDF4] p-4">
            <span className="font-mono text-[10px] font-bold text-[#166534] uppercase">3. Keluaran</span>
            <p className="mt-2 text-xs font-bold leading-relaxed text-[#14532D]">
              1 Kunci Rahasia Identik yang siap dipakai algoritma enkripsi AES-256.
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[#E5E3DC] bg-white px-3 py-2 text-[11px] font-semibold text-[#374151]">
          <span className="inline-flex items-center gap-1 text-[#0F766E]">
            <ShieldCheck className="h-3.5 w-3.5" /> 1. Sertifikat Digital: cek KTP asli
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
          <span className="inline-flex items-center gap-1 text-[#1D4ED8]">
            <KeyRound className="h-3.5 w-3.5" /> 2. Diffie-Hellman: cetak kunci
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
          <span className="inline-flex items-center gap-1 text-[#15803D]">
            <Lock className="h-3.5 w-3.5" /> 3. AES-256: kunci pesan
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#E5E3DC] bg-[#FAF9F5] p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          { icon: Lock, label: 'HTTPS / TLS 1.3', desc: 'Ikon gembok saat mengakses M-Banking dan toko daring.' },
          { icon: Smartphone, label: 'WhatsApp & Signal', desc: 'Enkripsi End-to-End agar pesan hanya terbaca pengirim & penerima.' },
          { icon: ShieldCheck, label: 'VPN WireGuard', desc: 'Terowongan rahasia anti-intip saat terhubung di Wi-Fi kafe atau kampus.' },
          { icon: KeyRound, label: 'Koneksi SSH', desc: 'Kendali jarak jauh aman untuk mengelola server tanpa takut perintahnya disadap.' },
        ].map((item) => {
          const IconComp = item.icon;
          return (
            <div key={item.label} className="rounded-xl border border-[#E5E3DC] bg-white p-3.5">
              <div className="flex items-center gap-2 text-[#111318]">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                  <IconComp className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-extrabold">{item.label}</span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#4B5563]">{item.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function LaypersonIntroCarousel() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { amount: 0.3, once: false });

  const [index, setIndex] = useState(0);
  const [pausedByHover, setPausedByHover] = useState(false);
  const [modControlled, setModControlled] = useState(false);

  useEffect(() => {
    const onMod = (e) => {
      const d = e?.detail || {};
      if (!d.active) {
        setModControlled(false);
        return;
      }
      if (d.stepId === 'cerita' && typeof d.slide === 'number') {
        setModControlled(true);
        setIndex(d.slide % SLIDES.length);
      } else {
        setModControlled(false);
      }
    };
    window.addEventListener('dh-moderator-cue', onMod);
    return () => window.removeEventListener('dh-moderator-cue', onMod);
  }, []);

  const activelyTicking = isInView && !pausedByHover && !modControlled;

  useEffect(() => {
    if (!activelyTicking) return undefined;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 6800);
    return () => window.clearInterval(timer);
  }, [activelyTicking]);

  const goTo = (nextIdx) => {
    playSfx('flip');
    setIndex((nextIdx + SLIDES.length) % SLIDES.length);
  };

  const active = SLIDES[index];

  return (
    <section
      ref={sectionRef}
      id="kenalan-awam"
      data-aos="fade-up"
      onMouseEnter={() => setPausedByHover(true)}
      onMouseLeave={() => setPausedByHover(false)}
      className="min-w-0 rounded-2xl border border-[#E5E3DC] bg-white p-4 shadow-xs sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EFECE6] pb-5">
        <div>
          <div className="flex items-center gap-2.5 font-mono text-[11px] font-bold tracking-wider text-[#1D4ED8] uppercase">
            <span>01 / Gambaran Dasar</span>
            <span className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium normal-case text-[#6B7280]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${activelyTicking ? 'animate-pulse bg-[#16A34A]' : 'bg-[#CBD5E1]'}`}
              />
              {activelyTicking ? 'Otomatis' : 'Dijeda'}
            </span>
          </div>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#111318]">
            Memahami Diffie-Hellman dalam 4 Tahap Ringkas
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            onMouseEnter={() => playSfx('hover')}
            onClick={() => goTo(index - 1)}
            aria-label="Slide sebelumnya"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D6D3CB] bg-white text-[#111318] hover:bg-[#FAF9F5] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            onMouseEnter={() => playSfx('hover')}
            onClick={() => goTo(index + 1)}
            aria-label="Slide berikutnya"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#111318] text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </motion.button>
        </div>
      </div>

      {/* Slim Progress Indicator */}
      <div className="mt-4 grid grid-cols-4 gap-2">
        {SLIDES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onMouseEnter={() => playSfx('hover')}
            onClick={() => goTo(idx)}
            className="relative h-1.5 overflow-hidden rounded-full bg-[#ECEAE3] cursor-pointer"
            aria-label={`Slide ${idx + 1}: ${s.title}`}
          >
            <motion.div
              key={`${idx}-${index}-${activelyTicking}`}
              initial={{ width: idx < index ? '100%' : '0%' }}
              animate={{ width: idx <= index ? '100%' : '0%' }}
              transition={{ duration: idx === index && activelyTicking ? 6.8 : 0.3, ease: 'linear' }}
              className={`h-full rounded-full ${idx === index ? 'bg-[#1D4ED8]' : 'bg-[#94A3B8]'}`}
            />
          </button>
        ))}
      </div>

      {/* Balanced items-center layout (zero hollow empty gaps!) */}
      <div className="mt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="grid items-center gap-6 lg:grid-cols-12"
          >
            <div className="space-y-4 lg:col-span-5">
              <span className="font-mono text-xs font-bold text-[#1D4ED8]">{active.num}</span>
              <h3 className="text-xl font-extrabold leading-snug text-[#111318]">{active.title}</h3>
              <p className="text-sm leading-relaxed text-[#4B5563]">{active.summary}</p>
              <div className="border-l-2 border-[#16A34A] bg-[#F0FDF4]/70 py-2.5 pr-3 pl-3.5 text-xs font-semibold leading-relaxed text-[#14532D]">
                {active.takeaway}
              </div>
            </div>

            <div className="lg:col-span-7">
              <SlideVisual slideId={active.id} />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
