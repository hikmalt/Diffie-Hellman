import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  UserRound,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  MODERATOR_STEPS,
  initWelcomeTts,
  nextModeratorStep,
  playWelcomeForName,
  prevModeratorStep,
  saveVisitorName,
  startModerator,
  stopModerator,
  subscribeModerator,
  togglePauseModerator,
} from '../lib/moderatorEngine';
import { playSfx } from '../lib/soundEngine';

export default function ModeratorControl() {
  const [mod, setMod] = useState({
    active: false,
    paused: false,
    welcomeRunning: false,
    visitorName: '',
    stepIdx: 0,
    totalSteps: MODERATOR_STEPS.length,
    stepLabel: MODERATOR_STEPS[0].label,
    progress: 0,
    caption: '',
  });
  const [showNameBox, setShowNameBox] = useState(false);
  const [nameInput, setNameInput] = useState('');

  useEffect(() => {
    const unsub = subscribeModerator((snap) => {
      setMod(snap);
    });
    initWelcomeTts();
    return unsub;
  }, []);

  const handleToggleModerator = () => {
    playSfx('click');
    if (mod.active) {
      stopModerator();
    } else {
      startModerator(0);
    }
  };

  const handleSaveAndGreet = (e) => {
    e.preventDefault();
    const saved = saveVisitorName(nameInput);
    if (saved) {
      playSfx('success');
      setShowNameBox(false);
      playWelcomeForName(saved);
    }
  };

  return (
    <>
      {/* Compact Header "Moderator" Trigger Pill */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.94 }}
        onMouseEnter={() => playSfx('hover')}
        onClick={handleToggleModerator}
        aria-label={mod.active ? 'Hentikan Moderator AI' : 'Mulai Tur Suara Moderator'}
        data-tip-title="Moderator Suara Interaktif (TTS)"
        data-tip="Klik agar Moderator memandu seluruh isi web secara otomatis: scroll halus, sorot teks aktif, lengkap dengan pantun penutup!"
        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-bold shadow-2xs transition cursor-pointer ${
          mod.active || mod.welcomeRunning
            ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
            : 'border-[#D6D3CB] bg-white text-[#111318] hover:border-[#1D4ED8] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]'
        }`}
      >
        <Mic className={`h-3.5 w-3.5 shrink-0 ${mod.active && !mod.paused ? 'animate-pulse' : ''}`} />
        <span className="hidden sm:inline">{mod.active ? 'Stop Mod' : 'Moderator'}</span>
      </motion.button>

      {/* Floating Bottom-Center Moderator Live Caption & Control Dock (via Portal, zero clutter when idle) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {(mod.active || mod.welcomeRunning) && (
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 24, scale: 0.96 }}
                transition={{ duration: 0.22 }}
                data-audio-dock="true"
                className="fixed right-3 bottom-3 left-3 z-50 mx-auto max-w-2xl rounded-2xl border border-[#BFDBFE] bg-white/97 p-3.5 shadow-2xl backdrop-blur-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEAE3] pb-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-white">
                      <Volume2 className={`h-3.5 w-3.5 ${!mod.paused ? 'animate-pulse' : ''}`} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-extrabold tracking-wider text-[#1D4ED8] uppercase">
                          {mod.welcomeRunning ? 'Sapaan Selamat Datang' : `Moderator Diffie-Hellman (${mod.stepIdx + 1}/${mod.totalSteps})`}
                        </span>
                        {mod.visitorName && (
                          <span className="rounded-full bg-[#FEF3C7] px-1.5 py-0.5 text-[9px] font-bold text-[#92400E]">
                            Halo, {mod.visitorName}
                          </span>
                        )}
                      </div>
                      <div className="truncate text-xs font-bold text-[#111318]">{mod.stepLabel}</div>
                    </div>
                  </div>

                  {/* Playback Controls */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setNameInput(mod.visitorName || '');
                        setShowNameBox((v) => !v);
                      }}
                      title="Atur nama untuk sapaan selamat datang"
                      className="flex h-7 items-center gap-1 rounded-full border border-[#E5E3DC] bg-[#FAF9F5] px-2 text-[10px] font-bold text-[#4B5563] transition hover:border-[#1D4ED8] hover:text-[#1D4ED8] cursor-pointer"
                    >
                      <UserRound className="h-3 w-3" />
                      <span className="hidden min-[460px]:inline">Nama</span>
                    </button>

                    {mod.active && (
                      <>
                        <button
                          type="button"
                          onClick={prevModeratorStep}
                          disabled={mod.stepIdx === 0}
                          aria-label="Bab sebelumnya"
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E3DC] bg-white text-[#111318] transition hover:bg-[#FAF9F5] disabled:opacity-40 cursor-pointer"
                        >
                          <SkipBack className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={togglePauseModerator}
                          aria-label={mod.paused ? 'Lanjutkan Moderator' : 'Jeda Moderator'}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1D4ED8] text-white transition hover:bg-[#1E40AF] cursor-pointer"
                        >
                          {mod.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={nextModeratorStep}
                          aria-label="Bab berikutnya"
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E3DC] bg-white text-[#111318] transition hover:bg-[#FAF9F5] cursor-pointer"
                        >
                          <SkipForward className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={stopModerator}
                      aria-label="Hentikan Moderator"
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] transition hover:bg-[#FEE2E2] cursor-pointer"
                    >
                      <Square className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Live Highlighted Caption Bar */}
                <p className="mt-2 rounded-xl border border-[#FDE68A] bg-[#FEFCE8] px-3 py-2 text-xs leading-relaxed font-medium text-[#111318]">
                  <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-[#D97706]" />
                  {mod.caption}
                </p>

                {/* Step Progress Bar */}
                {mod.active && (
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEAE3]">
                    <div
                      className="h-full rounded-full bg-[#1D4ED8] transition-all duration-200"
                      style={{ width: `${Math.round(mod.progress * 100)}%` }}
                    />
                  </div>
                )}

                {/* Optional Inline Same-Origin Name Setter for Welcome TTS */}
                {showNameBox && (
                  <form onSubmit={handleSaveAndGreet} className="mt-2.5 flex items-center gap-2 border-t border-[#ECEAE3] pt-2">
                    <input
                      id="mod-visitor-name"
                      name="visitorName"
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="Ketik nama kamu (contoh: Anton)..."
                      maxLength={36}
                      className="min-w-0 flex-1 rounded-lg border border-[#D6D3CB] bg-[#FAF9F5] px-2.5 py-1 text-xs text-[#111318] focus:border-[#1D4ED8] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="shrink-0 rounded-lg bg-[#111318] px-3 py-1 text-[11px] font-bold text-white transition hover:bg-[#1D4ED8] cursor-pointer"
                    >
                      Simpan &amp; Sapa
                    </button>
                  </form>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
