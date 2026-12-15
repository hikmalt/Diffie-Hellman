// Unified Audio Engine: Streams 4 focus instrumental MP3 tracks from /assets/backsound/
// + 6 interactive UI sound effects from /assets/interaktif_sound/ (with zero-latency preload)

const RAW_PLAYLIST_TRACKS = [
  // 4 Instrumental Focus Tracks (assets/backsound/)
  { id: 'amb-0', category: 'instrumental', title: 'Senja Lo-Fi', artist: 'Ambient Instrumental', file: '00_Ambient_Senja_LoFi.mp3' },
  { id: 'amb-1', category: 'instrumental', title: 'Fokus Koding Malam', artist: 'Ambient Instrumental', file: '01_Ambient_Fokus_Koding_Malam.mp3' },
  { id: 'amb-2', category: 'instrumental', title: 'Piano Hujan Tenang', artist: 'Ambient Instrumental', file: '02_Ambient_Piano_Hujan_Tenang.mp3' },
  { id: 'amb-3', category: 'instrumental', title: 'Energi Presentasi', artist: 'Ambient Instrumental', file: '03_Ambient_Energi_Presentasi.mp3' },
];

export const PLAYLIST_TRACKS = RAW_PLAYLIST_TRACKS.map((t) => ({
  ...t,
  cover: `/assets/covers/${t.id}.webp`,
}));

const SFX_FILES = {
  hover: '/assets/interaktif_sound/sfx_hover.mp3',
  scroll: '/assets/interaktif_sound/sfx_scroll_down.mp3',
  scrollDown: '/assets/interaktif_sound/sfx_scroll_down.mp3',
  scrollUp: '/assets/interaktif_sound/sfx_scroll_up.mp3',
  click: '/assets/interaktif_sound/sfx_click.mp3',
  flip: '/assets/interaktif_sound/sfx_flip.mp3',
  whoosh: '/assets/interaktif_sound/sfx_whoosh.mp3',
  success: '/assets/interaktif_sound/sfx_success.mp3',
  alert: '/assets/interaktif_sound/sfx_alert.mp3',
};

let bgmAudio = null;
let bgmPlaying = false;
let bgmWanted = true;
let waitingForGesture = false;
let sfxEnabled = true;
let userHasInteracted = false;
let trackIndex = 0;
let playMode = 'sequence'; // 'sequence' (default auto-next) | 'repeat-one' (loop current) | 'shuffle' (random)
let playHistory = [];
let currentTime = 0;
let duration = 0;
let volume = 0.28;
let bgmDucked = false;
let bgmDuckRatio = 0.2;
let bgmSuspendedBySpeech = false;
let bgmWasActiveBeforeSpeech = false;
let lastHoverTs = 0;
let lastScrollTs = 0;
let gestureHooked = false;
let playReqSeq = 0;
let isSwitchingTrack = false;
let unlockHandler = null;
let bgmChannel = null;
let storageHandler = null;
let unloadHandler = null;

const TAB_ID = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const BGM_CHANNEL_NAME = 'dh-lab-bgm-arbitration-v1';
const BGM_STORAGE_KEY = 'dh-lab-bgm-active-tab';

function teardownPreviousSingleton() {
  if (typeof window === 'undefined') return;
  if (window.__DH_LAB_BGM_AUDIO__) {
    try {
      window.__DH_LAB_BGM_AUDIO__.pause();
      window.__DH_LAB_BGM_AUDIO__.removeAttribute('src');
      window.__DH_LAB_BGM_AUDIO__.load();
    } catch {
      // Ignore cleanup errors
    }
    window.__DH_LAB_BGM_AUDIO__ = null;
  }
  if (window.__DH_LAB_BGM_CLEANUP__) {
    try {
      window.__DH_LAB_BGM_CLEANUP__();
    } catch {
      // Ignore cleanup errors
    }
    window.__DH_LAB_BGM_CLEANUP__ = null;
  }
}

// Stop any orphaned Audio element or listener left behind by Vite HMR reloads
teardownPreviousSingleton();

function removeUnlockListeners() {
  if (typeof window === 'undefined' || !unlockHandler) return;
  window.removeEventListener('pointerdown', unlockHandler);
  window.removeEventListener('keydown', unlockHandler);
  window.removeEventListener('touchstart', unlockHandler);
  unlockHandler = null;
}

function claimPlaybackAcrossTabs() {
  if (typeof window === 'undefined') return;
  try {
    if (bgmChannel) {
      bgmChannel.postMessage({ type: 'CLAIM_BGM', tabId: TAB_ID, ts: Date.now() });
    }
  } catch {
    // Ignore channel errors
  }
  try {
    window.localStorage.setItem(BGM_STORAGE_KEY, JSON.stringify({ tabId: TAB_ID, ts: Date.now() }));
  } catch {
    // Ignore storage quota/privacy restrictions
  }
}

function pauseFromOtherTab() {
  bgmWanted = false;
  waitingForGesture = false;
  playReqSeq += 1;
  removeUnlockListeners();
  if (bgmAudio && !bgmAudio.paused) {
    bgmAudio.pause();
  }
  bgmPlaying = false;
  notify();
}

function setupCrossTabLock() {
  if (typeof window === 'undefined') return;
  if (!bgmChannel && typeof BroadcastChannel !== 'undefined') {
    try {
      bgmChannel = new BroadcastChannel(BGM_CHANNEL_NAME);
      bgmChannel.onmessage = (ev) => {
        const msg = ev?.data;
        if (msg && msg.type === 'CLAIM_BGM' && msg.tabId !== TAB_ID) {
          pauseFromOtherTab();
        }
      };
    } catch {
      bgmChannel = null;
    }
  }
  if (!storageHandler) {
    storageHandler = (ev) => {
      if (ev.key !== BGM_STORAGE_KEY || !ev.newValue) return;
      try {
        const parsed = JSON.parse(ev.newValue);
        if (parsed && parsed.tabId !== TAB_ID) {
          pauseFromOtherTab();
        }
      } catch {
        // Ignore malformed storage payload
      }
    };
    window.addEventListener('storage', storageHandler);
  }
  if (!unloadHandler) {
    unloadHandler = () => {
      if (bgmAudio) {
        try {
          bgmAudio.pause();
        } catch {
          // Ignore
        }
      }
    };
    window.addEventListener('pagehide', unloadHandler);
    window.addEventListener('beforeunload', unloadHandler);
  }
}

const sfxCache = new Map();
const listeners = new Set();

function getSnapshot() {
  const realPlaying = Boolean(bgmAudio && !bgmAudio.paused && !bgmAudio.ended);
  return {
    bgmPlaying: isSwitchingTrack ? bgmPlaying : realPlaying,
    bgmWanted,
    waitingForGesture,
    sfxEnabled,
    trackIndex,
    playMode,
    currentTime,
    duration,
    volume,
    currentTrack: PLAYLIST_TRACKS[trackIndex],
  };
}

function notify() {
  const snap = getSnapshot();
  listeners.forEach((fn) => fn(snap));
}

export function subscribeAudio(listener) {
  listeners.add(listener);
  listener(getSnapshot());
  return () => listeners.delete(listener);
}

export function getAudioState() {
  return getSnapshot();
}

function isAudioSyncedToCurrentTrack(audio) {
  const track = PLAYLIST_TRACKS[trackIndex];
  if (!audio || !track) return false;
  return audio.dataset?.trackId === track.id;
}

function ensureBgmAudio() {
  if (typeof window === 'undefined') return null;
  setupCrossTabLock();
  if (!bgmAudio) {
    bgmAudio = new Audio();
    window.__DH_LAB_BGM_AUDIO__ = bgmAudio;
    bgmAudio.preload = 'metadata';
    bgmAudio.volume = volume;
    bgmAudio.addEventListener('timeupdate', () => {
      if (!isAudioSyncedToCurrentTrack(bgmAudio)) return;
      const nextTime = bgmAudio.currentTime || 0;
      const nextDur = Number.isFinite(bgmAudio.duration) ? bgmAudio.duration : 0;
      if (Math.floor(nextTime) !== Math.floor(currentTime) || nextDur !== duration) {
        currentTime = nextTime;
        duration = nextDur;
        notify();
      }
    });
    bgmAudio.addEventListener('loadedmetadata', () => {
      if (!isAudioSyncedToCurrentTrack(bgmAudio)) return;
      duration = Number.isFinite(bgmAudio.duration) ? bgmAudio.duration : 0;
      notify();
    });
    bgmAudio.addEventListener('ended', () => {
      if (!bgmWanted || !isAudioSyncedToCurrentTrack(bgmAudio)) return;
      if (playMode === 'repeat-one') {
        bgmAudio.currentTime = 0;
        bgmAudio.play().catch(() => {});
      } else {
        nextTrack();
      }
    });
    bgmAudio.addEventListener('play', () => {
      if (!isAudioSyncedToCurrentTrack(bgmAudio)) return;
      bgmPlaying = true;
      waitingForGesture = false;
      claimPlaybackAcrossTabs();
      notify();
    });
    bgmAudio.addEventListener('pause', () => {
      if (!isSwitchingTrack) {
        bgmPlaying = false;
        notify();
      }
    });
    bgmAudio.addEventListener('error', () => {
      isSwitchingTrack = false;
      bgmPlaying = false;
      notify();
    });
  }
  return bgmAudio;
}

function loadCurrentTrackUrl(forceReload = false) {
  const audio = ensureBgmAudio();
  if (!audio) return null;
  const track = PLAYLIST_TRACKS[trackIndex];
  const url = `/assets/backsound/${encodeURIComponent(track.file)}`;
  const needsLoad = forceReload || audio.dataset.trackId !== track.id || !audio.src || !audio.src.endsWith(url);
  if (needsLoad) {
    isSwitchingTrack = true;
    audio.pause();
    audio.dataset.trackId = track.id;
    audio.src = url;
    audio.load();
    currentTime = 0;
    duration = 0;
    isSwitchingTrack = false;
  }
  audio.loop = playMode === 'repeat-one';
  audio.volume = bgmDucked ? Math.max(0.02, volume * bgmDuckRatio) : volume;
  return audio;
}

export async function startBgm(forceReload = false) {
  const audio = loadCurrentTrackUrl(forceReload);
  if (!audio) return false;
  const targetTrackId = PLAYLIST_TRACKS[trackIndex].id;
  bgmWanted = true;
  const reqId = ++playReqSeq;
  claimPlaybackAcrossTabs();

  try {
    await audio.play();
    if (reqId !== playReqSeq || audio.dataset.trackId !== targetTrackId) {
      return true;
    }
    bgmPlaying = true;
    waitingForGesture = false;
    removeUnlockListeners();
    notify();
    return true;
  } catch (err) {
    if (reqId !== playReqSeq) return false;
    // AbortError happens when user rapidly clicks Next/Prev while loading; ignore and let latest request win
    if (err && err.name === 'AbortError') return false;
    waitingForGesture = true;
    bgmPlaying = false;
    notify();
    return false;
  }
}

export function resumeBgmIfWanted() {
  if (bgmWanted && (!bgmAudio || bgmAudio.paused)) {
    startBgm();
  }
}

export function stopBgm() {
  bgmWanted = false;
  waitingForGesture = false;
  playReqSeq += 1;
  removeUnlockListeners();
  if (bgmAudio) {
    bgmAudio.pause();
  }
  if (typeof window !== 'undefined' && window.__DH_LAB_BGM_AUDIO__ && window.__DH_LAB_BGM_AUDIO__ !== bgmAudio) {
    try {
      window.__DH_LAB_BGM_AUDIO__.pause();
    } catch {
      // Ignore
    }
  }
  bgmPlaying = false;
  notify();
}

export function toggleBgm() {
  const isActuallyPlaying = Boolean(bgmAudio && !bgmAudio.paused && !bgmAudio.ended);
  if (isActuallyPlaying || bgmPlaying) {
    stopBgm();
  } else {
    startBgm();
  }
  return bgmPlaying;
}

export function setVolume(nextVol) {
  volume = Math.max(0, Math.min(1, Number(nextVol)));
  if (bgmAudio) {
    bgmAudio.volume = bgmDucked ? Math.max(0.02, volume * bgmDuckRatio) : volume;
  }
  notify();
}

export function setBgmDuck(ducked, ratio = 0.2) {
  bgmDucked = Boolean(ducked);
  bgmDuckRatio = Math.max(0.05, Math.min(0.6, Number(ratio) || 0.2));
  if (bgmAudio) {
    bgmAudio.volume = bgmDucked ? Math.max(0.02, volume * bgmDuckRatio) : volume;
  }
}

export function suspendBgmForSpeech() {
  if (!bgmSuspendedBySpeech) {
    const isActuallyPlaying = Boolean(bgmAudio && !bgmAudio.paused && !bgmAudio.ended);
    bgmWasActiveBeforeSpeech = isActuallyPlaying || bgmWanted;
    bgmSuspendedBySpeech = true;
  }
  playReqSeq += 1;
  if (bgmAudio && !bgmAudio.paused) {
    bgmAudio.pause();
  }
  bgmPlaying = false;
  notify();
}

export function resumeBgmAfterSpeech() {
  if (!bgmSuspendedBySpeech) return;
  const shouldResume = bgmWasActiveBeforeSpeech;
  bgmSuspendedBySpeech = false;
  bgmWasActiveBeforeSpeech = false;
  if (shouldResume) {
    bgmWanted = true;
    startBgm();
  } else {
    notify();
  }
}

export function setPlayMode(mode) {
  if (!['sequence', 'repeat-one', 'shuffle'].includes(mode)) return;
  playMode = mode;
  if (bgmAudio) {
    bgmAudio.loop = playMode === 'repeat-one';
  }
  notify();
}

export function cyclePlayMode() {
  const order = ['sequence', 'repeat-one', 'shuffle'];
  const nxt = order[(order.indexOf(playMode) + 1) % order.length];
  setPlayMode(nxt);
  return nxt;
}

export function seekTrack(seconds) {
  if (!bgmAudio || !Number.isFinite(bgmAudio.duration)) return;
  bgmAudio.currentTime = Math.max(0, Math.min(bgmAudio.duration, Number(seconds)));
  currentTime = bgmAudio.currentTime;
  notify();
}

export function selectTrack(idx, pushHistory = true) {
  const normalized = ((idx % PLAYLIST_TRACKS.length) + PLAYLIST_TRACKS.length) % PLAYLIST_TRACKS.length;
  if (pushHistory && normalized !== trackIndex) {
    playHistory.push(trackIndex);
    if (playHistory.length > 30) playHistory.shift();
  }
  const changed = normalized !== trackIndex;
  trackIndex = normalized;
  currentTime = 0;
  duration = 0;
  bgmWanted = true;
  userHasInteracted = true;
  removeUnlockListeners();
  notify(); // Immediate UI title update
  startBgm(changed);
}

export function nextTrack() {
  if (playMode === 'shuffle' && PLAYLIST_TRACKS.length > 1) {
    let pick = trackIndex;
    while (pick === trackIndex) {
      pick = Math.floor(Math.random() * PLAYLIST_TRACKS.length);
    }
    selectTrack(pick, true);
    return;
  }
  selectTrack(trackIndex + 1, true);
}

export function prevTrack() {
  if (playMode === 'shuffle' && playHistory.length > 0) {
    const prevIdx = playHistory.pop();
    selectTrack(prevIdx, false);
    return;
  }
  selectTrack(trackIndex - 1, false);
}

function fullCleanup() {
  removeUnlockListeners();
  if (bgmChannel) {
    try {
      bgmChannel.close();
    } catch {
      // Ignore
    }
    bgmChannel = null;
  }
  if (typeof window !== 'undefined') {
    if (storageHandler) {
      window.removeEventListener('storage', storageHandler);
      storageHandler = null;
    }
    if (unloadHandler) {
      window.removeEventListener('pagehide', unloadHandler);
      window.removeEventListener('beforeunload', unloadHandler);
      unloadHandler = null;
    }
  }
  if (bgmAudio) {
    try {
      bgmAudio.pause();
      bgmAudio.removeAttribute('src');
      bgmAudio.load();
    } catch {
      // Ignore
    }
    bgmAudio = null;
  }
}

if (typeof window !== 'undefined') {
  window.__DH_LAB_BGM_CLEANUP__ = fullCleanup;
}

if (import.meta.hot) {
  import.meta.hot.dispose(fullCleanup);
}

function preloadSfx() {
  if (typeof window === 'undefined') return;
  Object.entries(SFX_FILES).forEach(([key, url]) => {
    if (!sfxCache.has(key)) {
      const a = new Audio(url);
      a.preload = 'auto';
      sfxCache.set(key, a);
    }
  });
}

export function initAutoBgm() {
  if (typeof window === 'undefined' || gestureHooked) return;
  gestureHooked = true;
  setupCrossTabLock();
  preloadSfx();

  // Attempt immediate autoplay (works when browser allows, unless Welcome/Moderator speech holds audio)
  if (!bgmSuspendedBySpeech) {
    startBgm();
  }

  // Seamless fallback: first click/tap/keypress outside the audio dock unlocks audio automatically
  unlockHandler = (ev) => {
    userHasInteracted = true;
    if (bgmSuspendedBySpeech) return;
    // Never race with explicit clicks inside the AudioDock (Pause/Next/Track selection)
    if (ev?.target && typeof ev.target.closest === 'function' && ev.target.closest('[data-audio-dock]')) {
      return;
    }
    if (!bgmWanted || (bgmAudio && !bgmAudio.paused)) {
      removeUnlockListeners();
      return;
    }
    startBgm().then((ok) => {
      if (ok) removeUnlockListeners();
    });
  };

  window.addEventListener('pointerdown', unlockHandler, { passive: true });
  window.addEventListener('keydown', unlockHandler, { passive: true });
  window.addEventListener('touchstart', unlockHandler, { passive: true });
}

export function toggleSfx() {
  sfxEnabled = !sfxEnabled;
  if (sfxEnabled) {
    userHasInteracted = true;
    playSfx('click');
  }
  notify();
  return sfxEnabled;
}

export function playSfx(type = 'click') {
  if (!sfxEnabled || typeof window === 'undefined') return;
  const isScroll = type === 'scroll' || type === 'scrollDown' || type === 'scrollUp';
  if (type === 'hover') {
    if (!userHasInteracted) return;
    const nowMs = Date.now();
    if (nowMs - lastHoverTs < 85) return;
    lastHoverTs = nowMs;
  } else if (isScroll) {
    if (!userHasInteracted) return;
    const nowMs = Date.now();
    if (nowMs - lastScrollTs < 420) return;
    lastScrollTs = nowMs;
  } else {
    userHasInteracted = true;
  }

  const base = sfxCache.get(type);
  const url = SFX_FILES[type] || SFX_FILES.click;
  try {
    const node = base ? base.cloneNode() : new Audio(url);
    // Gentle, comfortable tactile SFX levels (never loud or startling, separate from BGM)
    node.volume = type === 'hover' ? 0.22 : isScroll ? 0.34 : 0.46;
    node.play().catch(() => {});
  } catch {
    // Ignore autoplay restrictions
  }
}
