import { useEffect, useState, useRef } from 'react';
import AOS from 'aos';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion';
import { Lock, ArrowRight, Play, Square, FastForward } from 'lucide-react';
import LottiePlayer from './components/LottiePlayer';
import keyExchangeLottie from './assets/lottie/keyExchangeLottie.json';
import LaypersonIntroCarousel from './components/LaypersonIntroCarousel';
import MythVsFact3DGrid from './components/MythVsFact3DGrid';
import PaintAnalogyStage from './components/PaintAnalogyStage';
import WhyPowerAndModStage from './components/WhyPowerAndModStage';
import DhStepSimulator from './components/DhStepSimulator';
import MitmAttackArena from './components/MitmAttackArena';
import EllipticAndWebCryptoLab from './components/EllipticAndWebCryptoLab';
import TlsAndQuizSection from './components/TlsAndQuizSection';
import PlainGlossaryStrip from './components/PlainGlossaryStrip';
import AudioDock from './components/AudioDock';
import ModeratorControl from './components/ModeratorControl';
import DhTerminalConsole from './components/DhTerminalConsole';
import SmartTooltipLayer from './components/SmartTooltipLayer';
import { playSfx, resumeBgmIfWanted } from './lib/soundEngine';

const NAV_LINKS = [
  { href: '#kenalan-awam', label: 'Konsep' },
  { href: '#analogi-awam', label: 'Analogi' },
  { href: '#kenapa-pangkat-mod', label: 'Modulo' },
  { href: '#mesin-dhke', label: 'Simulasi' },
  { href: '#simulasi-mitm', label: 'MITM' },
  { href: '#kamus-istilah', label: 'Kamus' },
  { href: '#kuis-interaktif', label: 'Kuis' },
];

const TOUR_STAGES = [
  { id: 'kenalan-awam', label: '1/9 • Rahasia WhatsApp', ms: 14000 },
  { id: 'cek-fakta', label: '2/9 • Tiga Fakta Penting', ms: 7500 },
  { id: 'analogi-awam', label: '3/9 • Analogi Cat (Warna = Kunci)', ms: 10500 },
  { id: 'kenapa-pangkat-mod', label: '4/9 • Kenapa Pakai Pangkat & mod?', ms: 12000 },
  { id: 'mesin-dhke', label: '5/9 • Simulasi Angka Kecil', ms: 11000 },
  { id: 'simulasi-mitm', label: '6/9 • Serangan Penyadap MITM', ms: 11500 },
  { id: 'kurva-eliptik', label: '7/9 • Kurva Eliptik & Web Crypto', ms: 9500 },
  { id: 'kamus-istilah', label: '8/9 • Kamus 15 Istilah Cepat', ms: 8500 },
  { id: 'kuis-interaktif', label: '9/9 • Tantangan Kuis Akhir', ms: 0 },
];

export default function App() {
  const [tourIdx, setTourIdx] = useState(-1); // -1 = inactive
  const tourTimerRef = useRef(null);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('theme-cyber');
    }
  }, []);

  const { scrollYProgress, scrollY } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });
  const parallaxSlow = useTransform(scrollY, [0, 1400], [0, -90]);
  const parallaxOpposite = useTransform(scrollY, [0, 1400], [0, 75]);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 78;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  const stopTour = () => {
    if (tourTimerRef.current) {
      window.clearTimeout(tourTimerRef.current);
      tourTimerRef.current = null;
    }
    setTourIdx(-1);
  };

  const startTour = () => {
    playSfx('whoosh');
    resumeBgmIfWanted();
    setTourIdx(0);
    scrollToSection(TOUR_STAGES[0].id);
  };

  const nextTourStage = () => {
    playSfx('flip');
    setTourIdx((cur) => {
      if (cur < 0 || cur >= TOUR_STAGES.length - 1) {
        return -1;
      }
      const nxt = cur + 1;
      scrollToSection(TOUR_STAGES[nxt].id);
      return nxt;
    });
  };

  // Drive automated top-to-bottom guided tour timer
  useEffect(() => {
    if (tourIdx < 0) return undefined;
    const stage = TOUR_STAGES[tourIdx];
    if (!stage || stage.ms <= 0) {
      // Arrived at final quiz stage!
      playSfx('success');
      try {
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 } });
      } catch {
        // Ignore confetti errors
      }
      const doneTimer = window.setTimeout(() => setTourIdx(-1), 4500);
      tourTimerRef.current = doneTimer;
      return () => window.clearTimeout(doneTimer);
    }

    const t = window.setTimeout(() => {
      const nxt = tourIdx + 1;
      if (nxt < TOUR_STAGES.length) {
        playSfx('scrollDown');
        setTourIdx(nxt);
        scrollToSection(TOUR_STAGES[nxt].id);
      } else {
        setTourIdx(-1);
      }
    }, stage.ms);
    tourTimerRef.current = t;
    return () => window.clearTimeout(t);
  }, [tourIdx]);

  // Respect user manual scroll wheel so guided tour never fights the user
  useEffect(() => {
    if (tourIdx < 0) return undefined;
    const onManualScroll = () => stopTour();
    window.addEventListener('wheel', onManualScroll, { passive: true, once: true });
    window.addEventListener('touchmove', onManualScroll, { passive: true, once: true });
    return () => {
      window.removeEventListener('wheel', onManualScroll);
      window.removeEventListener('touchmove', onManualScroll);
    };
  }, [tourIdx]);

  useEffect(() => {
    AOS.init({
      duration: 600,
      once: true,
      easing: 'ease-out-cubic',
      offset: 36,
    });

    const sections = Array.from(document.querySelectorAll('main section[id]'));
    let lastSectionId = '';
    let lastScrollY = window.scrollY;
    let anchorY = window.scrollY;
    let scrollDir = 'down';

    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastScrollY) > 4) {
        scrollDir = y >= lastScrollY ? 'down' : 'up';
        lastScrollY = y;
      }
      if (Math.abs(y - anchorY) >= 380) {
        playSfx(scrollDir === 'down' ? 'scrollDown' : 'scrollUp');
        anchorY = y;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id !== lastSectionId) {
            lastSectionId = entry.target.id;
            anchorY = window.scrollY;
            playSfx(scrollDir === 'down' ? 'scrollDown' : 'scrollUp');
          }
        });
      },
      { threshold: 0.35 },
    );
    sections.forEach((sec) => observer.observe(sec));
    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="bg-grid-paper relative min-h-screen overflow-x-clip text-[#111318]">
      {/* Global Interactive Hover & Touch Tooltip Layer */}
      <SmartTooltipLayer />

      {/* Thin Scroll Reading Progress Line */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="fixed top-0 right-0 left-0 z-50 h-0.5 origin-left bg-[#1D4ED8]"
      />

      {/* Subtle Parallax Background Accents */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <motion.div
          style={{ y: parallaxSlow }}
          className="absolute top-32 -left-24 h-72 w-72 rounded-full bg-[#DBEAFE]/22 blur-3xl"
        />
        <motion.div
          style={{ y: parallaxOpposite }}
          className="absolute top-[520px] -right-24 h-80 w-80 rounded-full bg-[#CCFBF1]/20 blur-3xl"
        />
      </div>

      {/* Crisp Sticky Header */}
      <header className="sticky top-0 z-50 border-b border-[#E5E3DC] bg-[#FAF9F5]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <a
            href="#"
            onMouseEnter={() => playSfx('hover')}
            onClick={() => playSfx('click')}
            className="flex min-w-0 items-center gap-2.5"
          >
            <img
              src="/assets/logo-diffie-hellman.svg"
              alt="Logo Diffie-Hellman"
              className="h-8 w-8 shrink-0 object-contain"
            />
            <div className="min-w-0 leading-tight">
              <span className="block truncate text-xs font-extrabold tracking-tight text-[#111318] sm:text-sm">
                Diffie-Hellman
              </span>
              <span className="hidden truncate text-[10px] font-medium text-[#6B7280] sm:block">
                Kriptografi Kunci Publik
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Navigasi Bagian">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                data-tip={`Lompat cepat ke bagian ${item.label}`}
                onMouseEnter={() => playSfx('hover')}
                onClick={() => {
                  stopTour();
                  playSfx('click');
                }}
                className="whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-semibold text-[#4B5563] transition hover:bg-[#EFEDE6] hover:text-[#111318]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <ModeratorControl />
            <AudioDock />
          </div>
        </div>
      </header>

      {/* Live Game-Like Guided Tour Progress Pill (ONLY visible while auto-tour is running) */}
      <AnimatePresence>
        {tourIdx >= 0 && TOUR_STAGES[tourIdx] && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="fixed top-16 inset-x-0 z-40 mx-auto flex w-fit max-w-[calc(100vw-1rem)] items-center gap-2 rounded-full border border-[#1D4ED8]/30 bg-[#111318]/95 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md"
          >
            <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#22C55E]" />
            <span className="min-w-0 truncate">{TOUR_STAGES[tourIdx].label}</span>
            {tourIdx < TOUR_STAGES.length - 1 && (
              <button
                type="button"
                onClick={nextTourStage}
                className="ml-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold hover:bg-white/25 cursor-pointer"
                title="Lanjut langsung ke tahap berikutnya"
              >
                Lanjut <FastForward className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                stopTour();
              }}
              className="inline-flex items-center gap-1 rounded-full bg-red-500/80 px-2 py-0.5 text-[11px] font-bold hover:bg-red-500 cursor-pointer"
              title="Hentikan tur otomatis"
            >
              <Square className="h-2.5 w-2.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-6xl space-y-12 px-3 py-6 sm:space-y-14 sm:px-6 sm:py-12">
        {/* Clean Open Hero with ONE Single Game-Start CTA */}
        <section id="top" className="perspective-1000 grid items-center gap-8 pt-2 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-[#1D4ED8] uppercase">
              <span>Laboratorium Kriptografi Interaktif</span>
              <span className="text-[#CBD5E1]">/</span>
              <span className="text-[#6B7280]">DHKE &amp; ECDH</span>
            </div>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#111318] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Pernah Penasaran: Bisakah Chat WhatsApp Anda{' '}
              <span className="font-editorial italic font-normal text-[#1D4ED8]">Diintip Pegawai WhatsApp?</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#4B5563] sm:text-[15px]">
              Jawabannya <strong>tidak bisa</strong>, padahal seluruh pesan Anda melewati server mereka. Rahasianya ada
              pada protokol <strong>Diffie-Hellman</strong>: cara matematis agar HP Anda dan HP lawan bicara bisa
              meracik <strong>satu kunci rahasia yang sama persis</strong> tanpa pernah mengirim kunci aslinya lewat
              jaringan.
            </p>

            {/* Clean Typographic 3-Point Breakdown */}
            <div className="mt-6 grid gap-4 border-t border-[#E5E3DC] pt-5 sm:grid-cols-3">
              <div className="border-l-2 border-[#1D4ED8] pl-3">
                <span className="block font-mono text-[10px] font-bold tracking-wider text-[#1D4ED8] uppercase">
                  Metode Apa
                </span>
                <p className="mt-1 text-xs leading-snug font-semibold text-[#111318]">
                  Kesepakatan kunci rahasia kembar jarak jauh
                </p>
              </div>
              <div className="border-l-2 border-[#0F766E] pl-3">
                <span className="block font-mono text-[10px] font-bold tracking-wider text-[#0F766E] uppercase">
                  Mengubah Apa
                </span>
                <p className="mt-1 text-xs leading-snug font-semibold text-[#111318]">
                  Angka terbuka + rahasia HP → 1 Kunci Kembar
                </p>
              </div>
              <div className="border-l-2 border-[#16A34A] pl-3">
                <span className="block font-mono text-[10px] font-bold tracking-wider text-[#16A34A] uppercase">
                  Gunanya Apa
                </span>
                <p className="mt-1 text-xs leading-snug font-semibold text-[#111318]">
                  Kunci untuk melindungi WhatsApp, Bank &amp; HTTPS
                </p>
              </div>
            </div>

            {/* ONE Single Game-Start Guided Tour Button (zero button clutter!) */}
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <motion.button
                type="button"
                data-tip-title="Tur Otomatis Interaktif"
                data-tip="Klik sekali: halaman memandu Anda otomatis dari konsep dasar, animasi cat, jam modulo, hingga kuis akhir!"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.96 }}
                onMouseEnter={() => playSfx('hover')}
                onClick={startTour}
                className="inline-flex items-center gap-2.5 rounded-xl bg-[#111318] px-6 py-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1D4ED8] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                Mulai Pahami dari Nol (Tur Otomatis Sampai Selesai)
              </motion.button>
              <span className="text-xs text-[#6B7280]">atau scroll bebas ke bawah</span>
            </div>
          </div>

          {/* Right Column: Compact Self-Contained Visual Card */}
          <motion.div
            data-tip-title="Prinsip Inti Diffie-Hellman"
            data-tip="HP Anda dan HP teman meracik 1 kunci gembok kembar secara mandiri tanpa pernah mengirim kunci aslinya lewat internet."
            whileHover={{ rotateX: 3, rotateY: -4 }}
            transition={{ type: 'spring', stiffness: 220, damping: 20 }}
            onMouseEnter={() => playSfx('hover')}
            className="rounded-2xl border border-[#E2DFD7] bg-white p-5 shadow-xs lg:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3">
              <span className="font-mono text-[11px] font-bold text-[#4B5563]">PRINSIP INTI</span>
              <span className="font-mono text-[11px] font-semibold text-[#15803D]">Kunci tak pernah dikirim</span>
            </div>

            <div className="flex flex-col items-center py-4">
              <div className="h-44 w-44">
                <LottiePlayer animationData={keyExchangeLottie} loop className="h-full w-full" />
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1.5 text-[#1D4ED8]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#1D4ED8]" /> HP Anda
                </span>
                <ArrowRight className="h-3 w-3 text-[#9CA3AF]" />
                <span className="inline-flex items-center gap-1 rounded-md bg-[#F0FDF4] px-2 py-0.5 text-[#15803D]">
                  <Lock className="h-3 w-3" /> Kunci Identik
                </span>
                <ArrowRight className="h-3 w-3 rotate-180 text-[#9CA3AF]" />
                <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0F766E]" /> HP Teman
                </span>
              </div>
            </div>

            <a
              href="#mesin-dhke"
              onMouseEnter={() => playSfx('hover')}
              onClick={() => playSfx('click')}
              className="flex flex-col gap-2 rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] p-3 transition hover:border-[#1D4ED8]/40"
            >
              <div className="flex items-center justify-between text-[11px] font-bold text-[#111318]">
                <span>Simulasi Lengkap di Browser</span>
                <span className="rounded-md bg-[#DBEAFE] px-2 py-0.5 font-mono text-[10px] text-[#1D4ED8]">100% Client-Side</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-[10px] font-semibold text-[#4B5563]">
                <span className="rounded-lg border border-[#E5E3DC] bg-white px-2 py-1">Analogi Cat</span>
                <span className="rounded-lg border border-[#E5E3DC] bg-white px-2 py-1">Arena MITM</span>
                <span className="rounded-lg border border-[#E5E3DC] bg-white px-2 py-1">ECDH P-256</span>
              </div>
            </a>
          </motion.div>
        </section>

        {/* Interactive Command Prompt / Cybersecurity CLI Shell */}
        <DhTerminalConsole />

        {/* Interactive Learning Stages */}
        <LaypersonIntroCarousel />
        <MythVsFact3DGrid />
        <PaintAnalogyStage />
        <WhyPowerAndModStage />
        <DhStepSimulator />
        <MitmAttackArena />
        <EllipticAndWebCryptoLab />
        <PlainGlossaryStrip />
        <TlsAndQuizSection />
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 mt-14 border-t border-[#E5E3DC] bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-xs text-[#4B5563] sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-3">
            <img src="/assets/logo-diffie-hellman.svg" alt="Logo Diffie-Hellman" width={32} height={32} loading="lazy" decoding="async" className="h-8 w-8 shrink-0 object-contain" />
            <div>
              <p className="font-bold text-[#111318]">
                Diffie-Hellman Interactive Lab: Kriptografi Kunci Publik
              </p>
              <p className="mt-0.5">
                Analogi Cat • Jam Modulo • Simulasi MITM • Kurva Eliptik ECDH • Web Crypto API
              </p>
            </div>
          </div>
          <div className="font-mono text-[11px] text-[#6B7280]">
            React 19 • Tailwind CSS • Web Crypto API
          </div>
        </div>
      </footer>
    </div>
  );
}
