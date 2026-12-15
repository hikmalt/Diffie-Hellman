import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SkipBack,
  SkipForward,
  Pause,
  Play,
  ListMusic,
  Volume1,
  Repeat,
  Repeat1,
  Shuffle,
} from 'lucide-react';
import {
  PLAYLIST_TRACKS,
  cyclePlayMode,
  initAutoBgm,
  nextTrack,
  playSfx,
  prevTrack,
  seekTrack,
  selectTrack,
  setPlayMode,
  setVolume,
  subscribeAudio,
  toggleBgm,
} from '../lib/soundEngine';

const MODE_META = {
  sequence: { label: 'Lanjut Otomatis', short: 'Urut', Icon: Repeat },
  'repeat-one': { label: 'Ulangi 1 Lagu', short: 'Loop 1', Icon: Repeat1 },
  shuffle: { label: 'Putar Acak', short: 'Acak', Icon: Shuffle },
};

function fmtTime(sec) {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function VinylDisc({ src, alt, playing, size = 'lg' }) {
  const dims =
    size === 'sm'
      ? { outer: 'h-5 w-5', art: 'h-2.5 w-2.5', hole: 'h-1 w-1', px: 20 }
      : size === 'md'
        ? { outer: 'h-10 w-10', art: 'h-5 w-5', hole: 'h-1.5 w-1.5', px: 40 }
        : { outer: 'h-14 w-14', art: 'h-8 w-8', hole: 'h-2 w-2', px: 56 };

  return (
    <span
      className={`vinyl-disc relative inline-flex shrink-0 items-center justify-center ${dims.outer} ${
        playing ? '' : 'vinyl-paused'
      }`}
      aria-hidden="true"
    >
      <img
        src={src}
        alt={alt}
        width={dims.px}
        height={dims.px}
        loading="lazy"
        decoding="async"
        className={`${dims.art} rounded-full border border-black/70 object-cover shadow-xs`}
      />
      <span
        className={`pointer-events-none absolute ${dims.hole} rounded-full border border-white/40 bg-[#0D0F13] shadow-inner`}
      />
    </span>
  );
}

// Compact Header Music Player + Dropdown Playlist (Focus Instrumental Playlist, Auto-Next / Loop-1 / Shuffle)
export default function AudioDock() {
  const containerRef = useRef(null);
  const trackListRef = useRef(null);
  const activeTrackBtnRef = useRef(null);
  const [audioState, setAudioState] = useState({
    bgmPlaying: false,
    bgmWanted: true,
    waitingForGesture: false,
    sfxEnabled: true,
    trackIndex: 0,
    playMode: 'sequence',
    currentTime: 0,
    duration: 0,
    volume: 0.28,
    currentTrack: PLAYLIST_TRACKS[0],
  });
  const [showList, setShowList] = useState(false);

  useEffect(() => {
    const unsub = subscribeAudio(setAudioState);
    initAutoBgm();
    return unsub;
  }, []);

  useEffect(() => {
    if (!showList) return undefined;
    const onOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowList(false);
      }
    };
    document.addEventListener('pointerdown', onOutside);
    return () => document.removeEventListener('pointerdown', onOutside);
  }, [showList]);

  // Auto-scroll ONLY inside the playlist box so the active track sits cleanly at the top
  useEffect(() => {
    if (!showList) return;
    const timer = window.setTimeout(() => {
      const listEl = trackListRef.current;
      const itemEl = activeTrackBtnRef.current;
      if (!listEl || !itemEl) return;
      const targetTop = Math.max(0, itemEl.offsetTop - listEl.offsetTop - 4);
      listEl.scrollTo({ top: targetTop, behavior: 'smooth' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [showList, audioState.trackIndex]);

  const filteredTracks = PLAYLIST_TRACKS.map((tr, idx) => ({ ...tr, origIdx: idx }));

  const activeMode = MODE_META[audioState.playMode] || MODE_META.sequence;
  const ActiveModeIcon = activeMode.Icon;

  return (
    <div
      ref={containerRef}
      data-audio-dock="true"
      className="relative flex items-center"
      role="region"
      aria-label="Pemutar Musik Latar di Header"
    >
      {/* Compact Header Music Pill */}
      <div className="flex items-center gap-1 rounded-full border border-[#D6D3CB] bg-white p-1 shadow-2xs">
        <motion.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          onMouseEnter={() => playSfx('hover')}
          onClick={() => {
            playSfx('click');
            prevTrack();
          }}
          aria-label="Lagu sebelumnya"
          title="Lagu sebelumnya"
          className="flex h-7 w-7 items-center justify-center rounded-full text-[#4B5563] transition hover:bg-[#EFEDE6] hover:text-[#111318] cursor-pointer"
        >
          <SkipBack className="h-3.5 w-3.5" />
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          onMouseEnter={() => playSfx('hover')}
          onClick={() => {
            playSfx('click');
            toggleBgm();
          }}
          className={`flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-1.5 text-[11px] font-bold transition cursor-pointer ${
            audioState.bgmPlaying
              ? 'bg-[#1D4ED8] text-white'
              : 'bg-[#FAF9F5] text-[#111318] hover:bg-[#EFEDE6]'
          }`}
          title={`${audioState.bgmPlaying ? 'Jeda' : 'Putar'}: ${audioState.currentTrack.title} - ${audioState.currentTrack.artist}`}
        >
          <VinylDisc
            src={audioState.currentTrack.cover}
            alt={audioState.currentTrack.title}
            playing={audioState.bgmPlaying}
            size="sm"
          />
          {audioState.bgmPlaying ? <Pause className="h-3 w-3 shrink-0" /> : <Play className="h-3 w-3 shrink-0" />}
          <span className="hidden max-w-[82px] truncate min-[400px]:inline sm:max-w-[125px]">
            {audioState.currentTrack.title}
          </span>
          {audioState.bgmPlaying && (
            <span className="ml-0.5 flex h-2.5 items-end gap-0.5" aria-hidden="true">
              <motion.span
                animate={{ height: ['35%', '100%', '45%'] }}
                transition={{ repeat: Infinity, duration: 0.72, ease: 'easeInOut' }}
                className="w-0.5 rounded-full bg-white"
              />
              <motion.span
                animate={{ height: ['85%', '30%', '95%'] }}
                transition={{ repeat: Infinity, duration: 0.58, ease: 'easeInOut' }}
                className="w-0.5 rounded-full bg-white"
              />
              <motion.span
                animate={{ height: ['40%', '90%', '35%'] }}
                transition={{ repeat: Infinity, duration: 0.82, ease: 'easeInOut' }}
                className="w-0.5 rounded-full bg-white"
              />
            </span>
          )}
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          onMouseEnter={() => playSfx('hover')}
          onClick={() => {
            playSfx('click');
            nextTrack();
          }}
          aria-label="Lagu berikutnya"
          title="Ganti ke lagu berikutnya"
          className="flex h-7 w-7 items-center justify-center rounded-full text-[#4B5563] transition hover:bg-[#EFEDE6] hover:text-[#111318] cursor-pointer"
        >
          <SkipForward className="h-3.5 w-3.5" />
        </motion.button>

        {/* 1-Click Quick Mode Toggle: Auto-Next / Loop-1 / Shuffle */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          onMouseEnter={() => playSfx('hover')}
          onClick={() => {
            playSfx('click');
            cyclePlayMode();
          }}
          aria-label={`Mode putar: ${activeMode.label}`}
          data-tip-title={`Mode Putar: ${activeMode.label}`}
          data-tip="Klik untuk berganti antara Lanjut Otomatis, Ulangi 1 Lagu (Loop), atau Putar Acak."
          className={`flex h-7 w-7 items-center justify-center rounded-full transition cursor-pointer ${
            audioState.playMode !== 'sequence'
              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
              : 'text-[#4B5563] hover:bg-[#EFEDE6] hover:text-[#111318]'
          }`}
        >
          <ActiveModeIcon className="h-3.5 w-3.5" />
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          onMouseEnter={() => playSfx('hover')}
          onClick={() => {
            playSfx('click');
            setShowList((v) => !v);
          }}
          aria-label="Daftar 27 lagu"
          data-tip-title="Daftar 27 Lagu & Volume"
          data-tip="Pilih dari 4 instrumental fokus + 23 lagu Anda, atur volume, atau geser posisi durasi."
          className={`flex h-7 w-7 items-center justify-center rounded-full transition cursor-pointer ${
            showList ? 'bg-[#EFF6FF] text-[#1D4ED8]' : 'text-[#4B5563] hover:bg-[#EFEDE6] hover:text-[#111318]'
          }`}
        >
          <ListMusic className="h-3.5 w-3.5" />
        </motion.button>
      </div>

      {/* Dropdown 27-Track Playlist Below Header */}
      <AnimatePresence>
        {showList && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute top-full right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#D6D3CB] bg-white/98 p-3 shadow-xl backdrop-blur-md"
          >
            <div className="flex items-center justify-between border-b border-[#ECEAE3] pb-2">
              <span className="text-[11px] font-extrabold tracking-wider text-[#111318] uppercase">
                Pemutar Musik ({PLAYLIST_TRACKS.length} Lagu)
              </span>
              <span className="font-mono text-[10px] font-bold text-[#1D4ED8]">{activeMode.label}</span>
            </div>

            {/* Playback Mode Switcher: Auto-Next (default) | Loop 1 | Shuffle */}
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl border border-[#E5E3DC] bg-[#FAF9F5] p-1 text-[10px] font-bold">
              {Object.entries(MODE_META).map(([modeKey, meta]) => {
                const IconComp = meta.Icon;
                const active = audioState.playMode === modeKey;
                return (
                  <button
                    key={modeKey}
                    type="button"
                    onMouseEnter={() => playSfx('hover')}
                    onClick={() => {
                      playSfx('click');
                      setPlayMode(modeKey);
                    }}
                    className={`flex items-center justify-center gap-1 rounded-lg py-1.5 transition cursor-pointer ${
                      active ? 'bg-[#111318] text-white shadow-2xs' : 'text-[#4B5563] hover:text-[#111318]'
                    }`}
                  >
                    <IconComp className="h-3 w-3" />
                    <span>{meta.short}</span>
                  </button>
                );
              })}
            </div>

            {/* Now Playing Spotify-Style Vinyl Card + Scrubber */}
            <div className="mt-2 rounded-xl border border-[#E5E3DC] bg-[#FAF9F5] p-2.5">
              <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <VinylDisc
                    src={audioState.currentTrack.cover}
                    alt={`Cover ${audioState.currentTrack.title}`}
                    playing={audioState.bgmPlaying}
                    size="lg"
                  />
                  {/* Subtle turntable stylus arm indicator */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-0.5 -right-1 h-4 w-1 origin-top rounded-full bg-[#374151] shadow-xs transition-transform duration-300 ${
                      audioState.bgmPlaying ? 'rotate-18' : '-rotate-12 opacity-60'
                    }`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-extrabold text-[#111318]">
                      {audioState.currentTrack.title}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                        audioState.bgmPlaying
                          ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                          : 'bg-[#ECEAE3] text-[#4B5563]'
                      }`}
                    >
                      {audioState.bgmPlaying ? 'Diputar' : 'Dijeda'}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[11px] font-semibold text-[#4B5563]">
                    {audioState.currentTrack.artist}
                  </div>
                  <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-[#6B7280]">
                    <span>{fmtTime(audioState.currentTime)}</span>
                    <span>{fmtTime(audioState.duration)}</span>
                  </div>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={audioState.duration || 100}
                step={0.5}
                value={Math.min(audioState.currentTime, audioState.duration || 100)}
                onChange={(e) => seekTrack(e.target.value)}
                aria-label="Posisi waktu lagu"
                className="lab-slider mt-2 w-full"
              />
            </div>

            {/* Volume Slider */}
            <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#E5E3DC] bg-[#FAF9F5] px-2.5 py-1.5">
              <Volume1 className="h-3.5 w-3.5 shrink-0 text-[#4B5563]" />
              <span className="text-[10px] font-bold text-[#4B5563]">Volume</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={audioState.volume}
                onChange={(e) => setVolume(e.target.value)}
                aria-label="Volume musik latar"
                className="lab-slider flex-1"
              />
              <span className="w-8 text-right font-mono text-[10px] font-bold text-[#111318]">
                {Math.round(audioState.volume * 100)}%
              </span>
            </div>

            {/* Category Filter Tabs */}
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-[#FAF9F5] p-1 text-[10px] font-bold">
              {[
                { id: 'all', label: `Semua (${PLAYLIST_TRACKS.length})` },
                { id: 'instrumental', label: 'Instrumental (4)' },
                { id: 'lagu', label: 'Lagu Anda (23)' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setTab(t.id);
                  }}
                  className={`rounded-lg py-1 transition cursor-pointer ${
                    tab === t.id ? 'bg-[#1D4ED8] text-white shadow-2xs' : 'text-[#4B5563] hover:text-[#111318]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Scrollable Track List with Album Covers & Active Spinning Vinyl */}
            <div ref={trackListRef} className="relative mt-2 max-h-60 space-y-1 overflow-y-auto pr-1">
              {filteredTracks.map((tr) => {
                const active = tr.origIdx === audioState.trackIndex;
                return (
                  <button
                    key={tr.id}
                    ref={active ? activeTrackBtnRef : null}
                    type="button"
                    onMouseEnter={() => playSfx('hover')}
                    onClick={() => {
                      playSfx('click');
                      selectTrack(tr.origIdx);
                    }}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-2 py-1.5 text-left text-xs transition cursor-pointer ${
                      active
                        ? 'border border-[#BFDBFE] bg-[#EFF6FF] font-bold text-[#1D4ED8]'
                        : 'text-[#111318] hover:bg-[#FAF9F5]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {active ? (
                        <VinylDisc
                          src={tr.cover}
                          alt={`Cover ${tr.title}`}
                          playing={audioState.bgmPlaying}
                          size="md"
                        />
                      ) : (
                        <img
                          src={tr.cover}
                          alt={`Cover ${tr.title}`}
                          width={40}
                          height={40}
                          loading="lazy"
                          decoding="async"
                          className="h-10 w-10 shrink-0 rounded-lg border border-[#E5E3DC] object-cover shadow-2xs"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="truncate leading-tight">
                          {tr.origIdx + 1}. {tr.title}
                        </div>
                        <div className="mt-0.5 truncate text-[10px] font-medium text-[#6B7280]">{tr.artist}</div>
                      </div>
                    </div>
                    {active && (
                      <span className="shrink-0 rounded-full bg-[#1D4ED8] px-2 py-0.5 text-[9px] font-bold text-white">
                        {audioState.bgmPlaying ? 'Diputar' : 'Aktif'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
