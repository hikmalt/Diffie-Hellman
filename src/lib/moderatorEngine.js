// Interactive Guided Moderator TTS + Smart Same-Origin Welcome TTS
// Fully synchronized with page auto-scroll, live interactive animations across every section,
// and automatic BGM pause/resume (music pauses completely while Moderator/Welcome speaks,
// then resumes automatically when finished!).

import { playSfx, resumeBgmAfterSpeech, suspendBgmForSpeech } from './soundEngine';

const VISITOR_STORAGE_KEY = 'dh_lab_visitor_name';
const VISITOR_COOKIE_KEYS = ['dh_user_name', 'user_name', 'nama', 'username', 'display_name'];
const VISITOR_STORAGE_KEYS = ['dh_lab_visitor_name', 'user_name', 'nama', 'username', 'display_name'];
const VISITOR_QUERY_KEYS = ['nama', 'name', 'user', 'halo'];

export const MODERATOR_STEPS = [
  {
    id: 'hero',
    label: '1. Pengenalan & Masalah WhatsApp',
    audio: '/assets/moderator_tts/01_mod_hero.mp3',
    sectionId: 'top',
    cues: [
      {
        at: 0,
        selector: '#top h1',
        caption: 'Halo! Saya Moderator Diffie-Hellman yang akan memandu kamu keliling website ini dari awal sampai akhir.',
      },
      {
        at: 0.34,
        selector: '#top p',
        caption: 'Bisakah pegawai WhatsApp mengintip chat rahasia kita? Jawabannya TIDAK BISA!',
      },
      {
        at: 0.64,
        selector: '#top .grid',
        caption: 'Diffie-Hellman menciptakan 1 kunci rahasia kembar jarak jauh tanpa pernah mengirim kunci aslinya lewat internet.',
      },
    ],
  },
  {
    id: 'cerita',
    label: '2. Cerita Singkat & Sejarah 1976',
    audio: '/assets/moderator_tts/02_mod_cerita.mp3',
    sectionId: 'kenalan-awam',
    cues: [
      {
        at: 0,
        selector: '#kenalan-awam',
        sync: { slide: 0 },
        caption: 'Sekarang kita lihat inti ceritanya di tahap pengenalan: kenapa pesan di jaringan terbuka butuh kunci rahasia.',
      },
      {
        at: 0.36,
        selector: '#kenalan-awam',
        sync: { slide: 1 },
        caption: 'Sebelum 1976 orang harus bertemu tatap muka. Lewat Diffie & Hellman, kunci kembar diracik mandiri di ruang terbuka!',
      },
      {
        at: 0.72,
        selector: '#kenalan-awam',
        sync: { slide: 2 },
        caption: 'Kunci asli tidak pernah dikirim lewat internet, sehingga penyadap tetap tidak bisa membacanya.',
      },
    ],
  },
  {
    id: 'cat',
    label: '3. Analogi Cat (Warna = Kunci)',
    audio: '/assets/moderator_tts/03_mod_cat.mp3',
    sectionId: 'analogi-awam',
    cues: [
      {
        at: 0,
        selector: '#analogi-awam',
        sync: { paintStep: 1 },
        caption: 'Langkah 1: Anggap warna akhir = kata sandi! Anton & Reza sepakat memakai cat dasar KUNING secara terbuka.',
      },
      {
        at: 0.28,
        selector: '#analogi-awam',
        sync: { paintStep: 2 },
        caption: 'Langkah 2: Anton aduk MERAH rahasianya jadi ORANYE; Reza aduk BIRU rahasianya jadi HIJAU.',
      },
      {
        at: 0.54,
        selector: '#analogi-awam',
        sync: { paintStep: 3 },
        caption: 'Langkah 3: Mereka tukar kaleng di depan Eve. Sekali teraduk rata, cat mustahil dipisahkan balik!',
      },
      {
        at: 0.78,
        selector: '#analogi-awam',
        sync: { paintStep: 4 },
        caption: 'Langkah 4: Aduk lagi dengan rahasia masing-masing -> keduanya mendapat 1 warna COKELAT (kata sandi) yang 100% sama!',
      },
    ],
  },
  {
    id: 'jam',
    label: '4. Pangkat & Jam Dinding Modulo',
    audio: '/assets/moderator_tts/04_mod_jam.mp3',
    sectionId: 'kenapa-pangkat-mod',
    cues: [
      {
        at: 0,
        selector: '#kenapa-pangkat-mod',
        sync: { clockIdx: 0 },
        caption: 'Modulo itu persis seperti jam dinding: maju 15 jam dari pukul 12 menunjuk angka 3 (15 mod 12 = 3).',
      },
      {
        at: 0.48,
        selector: '#kenapa-pangkat-mod',
        sync: { clockIdx: 2 },
        caption: 'Saat pangkat digabung jam 23 (5^6 mod 23 = 8), menghitung maju cepat, tapi menebak balik butuh miliaran tahun!',
      },
    ],
  },
  {
    id: 'simulasi',
    label: '5. Simulasi Angka Kecil (p=23, g=5)',
    audio: '/assets/moderator_tts/05_mod_simulasi.mp3',
    sectionId: 'mesin-dhke',
    cues: [
      {
        at: 0,
        selector: '#mesin-dhke',
        sync: { dhStep: 1 },
        caption: 'Tahap 1: Anton & Reza sepakat memakai parameter publik p = 23 dan g = 5.',
      },
      {
        at: 0.28,
        selector: '#mesin-dhke',
        sync: { dhStep: 2 },
        caption: 'Tahap 2: Anton (rahasia a = 6) menghitung A = 8; Reza (rahasia b = 15) menghitung B = 19.',
      },
      {
        at: 0.52,
        selector: '#mesin-dhke',
        sync: { dhStep: 3 },
        caption: 'Tahap 3: Angka 8 dan 19 meluncur lewat jalur publik di depan Eve (rahasia 6 dan 15 tetap aman di HP!).',
      },
      {
        at: 0.74,
        selector: '#mesin-dhke',
        sync: { dhStep: 5 },
        caption: 'Tahap 5: Keduanya menghasilkan kunci akhir identik Z = 2, padahal angka 2 tidak pernah lewat jaringan!',
      },
    ],
  },
  {
    id: 'mitm',
    label: '6. Kelemahan & Serangan MITM',
    audio: '/assets/moderator_tts/06_mod_mitm.mp3',
    sectionId: 'simulasi-mitm',
    cues: [
      {
        at: 0,
        selector: '#simulasi-mitm',
        sync: { mitmMode: 'mitm' },
        caption: 'Kelemahan fatal DH murni: tanpa cek identitas, Eve menyamar di tengah (MITM) dan mengubah 25 juta jadi 999 juta!',
      },
      {
        at: 0.68,
        selector: '#simulasi-mitm',
        sync: { mitmMode: 'authenticated' },
        caption: 'Solusi wajib: pasangkan tanda tangan digital Ed25519 / sertifikat HTTPS agar penyamaran Eve langsung diblokir!',
      },
    ],
  },
  {
    id: 'ecdh',
    label: '7. Evolusi ECDH -> HKDF -> AES',
    audio: '/assets/moderator_tts/07_mod_ecdh.mp3',
    sectionId: 'kurva-eliptik',
    cues: [
      {
        at: 0,
        selector: '#kurva-eliptik',
        sync: { scalarK: 5 },
        caption: 'ECDH (Kurva Eliptik) ibarat pantulan bola biliar: hampir 16x lebih cepat & 12x lebih ringkas dari DH klasik!',
      },
      {
        at: 0.38,
        selector: '#kurva-eliptik .bg-\\[\\#F8FAFF\\]',
        sync: { scalarK: 17 },
        caption: 'Tim 3 tahap dunia nyata: 1. ECDH buat kunci kembar -> 2. HKDF-SHA256 rapikan -> 3. AES-256-GCM kunci pesan!',
      },
      {
        at: 0.74,
        selector: '#kurva-eliptik',
        sync: { scalarK: 17, runWebCrypto: true },
        caption: 'Sekarang browser sedang menjalankan handshake ECDH P-256 + HKDF + AES-256-GCM asli secara langsung!',
      },
    ],
  },
  {
    id: 'penutup',
    label: '8. Penerapan Nyata & Pantun Penutup',
    audio: '/assets/moderator_tts/08_mod_penutup_pantun.mp3',
    sectionId: 'kuis-interaktif',
    cues: [
      {
        at: 0,
        selector: '#kuis-interaktif',
        caption: 'Penerapan nyata: HTTPS TLS 1.3, WhatsApp & Signal, VPN WireGuard, hingga hibrida pasca-kuantum ML-KEM!',
      },
      {
        at: 0.34,
        selector: '#kuis-interaktif',
        caption: 'Pantun 1: Beli cendol di dekat taman, minumnya bareng es kelapa muda. Pakai Diffie-Hellman, chat aman, penyadap melongo saja!',
      },
      {
        at: 0.64,
        selector: '#kuis-interaktif',
        caption: 'Pantun 2: Campur kuning dengan cat merah, tukar dilihat si Eve. Walau jaringan penuh celah, kunci tetap kembar, privasi tetap safe!',
      },
    ],
  },
];

let modAudio = null;
let modActive = false;
let modPaused = false;
let modStepIdx = 0;
let modCueIdx = 0;
let modProgress = 0;
let modCaption = '';
let welcomeRunning = false;
let welcomeDone = false;
let welcomeHooked = false;
let detectedName = '';
let highlightedEl = null;

const modListeners = new Set();

function dispatchModCue(detail) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('dh-moderator-cue', { detail }));
}

function sanitizeName(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const cleaned = raw
    .replace(/[<>'"`;{}()[\]\\/]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 36);
  return cleaned.length >= 2 ? cleaned : '';
}

function readSameOriginCookie(key) {
  if (typeof document === 'undefined' || !document.cookie) return '';
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const k = part.slice(0, eq).trim();
    if (k === key) {
      try {
        return decodeURIComponent(part.slice(eq + 1).trim());
      } catch {
        return part.slice(eq + 1).trim();
      }
    }
  }
  return '';
}

/**
 * Smart same-origin visitor name detector (100% browser security & Same-Origin Policy compliant).
 * Checks: URL query (?nama= / ?name= / ?user=), same-origin cookies, and same-origin localStorage/sessionStorage.
 * Returns empty string if no name is present (so Welcome TTS stays silent as requested).
 */
export function detectVisitorName() {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    for (const qk of VISITOR_QUERY_KEYS) {
      const val = sanitizeName(params.get(qk));
      if (val) {
        saveVisitorName(val, false);
        return val;
      }
    }
  } catch {
    // Ignore URL parsing errors
  }

  for (const ck of VISITOR_COOKIE_KEYS) {
    const val = sanitizeName(readSameOriginCookie(ck));
    if (val) return val;
  }

  for (const store of [window.localStorage, window.sessionStorage]) {
    try {
      for (const sk of VISITOR_STORAGE_KEYS) {
        const val = sanitizeName(store.getItem(sk));
        if (val) return val;
      }
    } catch {
      // Ignore storage access restrictions
    }
  }
  return '';
}

export function saveVisitorName(name, triggerNotify = true) {
  const clean = sanitizeName(name);
  detectedName = clean;
  if (typeof window !== 'undefined') {
    try {
      if (clean) {
        window.localStorage.setItem(VISITOR_STORAGE_KEY, clean);
        document.cookie = `dh_user_name=${encodeURIComponent(clean)}; path=/; max-age=2592000; SameSite=Lax`;
      } else {
        window.localStorage.removeItem(VISITOR_STORAGE_KEY);
        document.cookie = 'dh_user_name=; path=/; max-age=0; SameSite=Lax';
      }
    } catch {
      // Ignore storage errors
    }
  }
  if (triggerNotify) notifyMod();
  return clean;
}

function getModSnapshot() {
  const step = MODERATOR_STEPS[modStepIdx] || MODERATOR_STEPS[0];
  return {
    active: modActive,
    paused: modPaused,
    welcomeRunning,
    visitorName: detectedName,
    stepIdx: modStepIdx,
    totalSteps: MODERATOR_STEPS.length,
    stepLabel: step.label,
    progress: modProgress,
    caption: modCaption || step.cues[0]?.caption || '',
  };
}

function notifyMod() {
  const snap = getModSnapshot();
  modListeners.forEach((fn) => fn(snap));
}

export function subscribeModerator(fn) {
  modListeners.add(fn);
  fn(getModSnapshot());
  return () => modListeners.delete(fn);
}

function clearSpotlight() {
  if (highlightedEl) {
    highlightedEl.classList.remove('moderator-spotlight');
    highlightedEl = null;
  }
}

function focusElement(selector, fallbackSectionId, forceScroll = false) {
  if (typeof document === 'undefined') return;
  const el =
    (selector ? document.querySelector(selector) : null) ||
    (fallbackSectionId ? document.getElementById(fallbackSectionId) : null);
  if (!el) return;
  if (highlightedEl !== el) {
    clearSpotlight();
    el.classList.add('moderator-spotlight');
    highlightedEl = el;
  }
  const rect = el.getBoundingClientRect();
  const desiredTop = Math.max(0, window.scrollY + rect.top - 84);
  if (forceScroll || Math.abs(rect.top - 84) > 120) {
    window.scrollTo({ top: desiredTop, behavior: 'smooth' });
  }
}

function applyCue(step, cueIdx, forceScroll = false) {
  const cue = step.cues[cueIdx];
  if (!cue) return;
  modCaption = cue.caption;
  focusElement(cue.selector, step.sectionId, forceScroll);
  dispatchModCue({
    active: true,
    stepId: step.id,
    cueIdx,
    ...(cue.sync || {}),
  });
}

function pickBestIndonesianVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const idVoices = voices.filter((v) => /^id[-_]?id/i.test(v.lang) || /indones/i.test(v.name));
  if (!idVoices.length) return null;
  return idVoices.find((v) => /gadis|ardi|natural|neural|google/i.test(v.name)) || idVoices[0];
}

function speakShortPhrase(text) {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve(false);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'id-ID';
      utter.rate = 1.02;
      utter.pitch = 1.03;
      const v = pickBestIndonesianVoice();
      if (v) utter.voice = v;
      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        resolve(ok);
      };
      utter.onend = () => finish(true);
      utter.onerror = () => finish(false);
      window.setTimeout(() => finish(true), 4800);
      window.speechSynthesis.speak(utter);
    } catch {
      resolve(false);
    }
  });
}

function ensureModAudio() {
  if (typeof window === 'undefined') return null;
  if (!modAudio) {
    modAudio = new Audio();
    window.__DH_LAB_MOD_AUDIO__ = modAudio;
    modAudio.preload = 'auto';
    modAudio.volume = 0.96;

    modAudio.addEventListener('timeupdate', () => {
      if (!modActive || !Number.isFinite(modAudio.duration) || modAudio.duration <= 0) return;
      const ratio = Math.min(1, Math.max(0, modAudio.currentTime / modAudio.duration));
      modProgress = ratio;
      const step = MODERATOR_STEPS[modStepIdx];
      if (step && step.cues.length) {
        let nextCue = 0;
        for (let i = 0; i < step.cues.length; i += 1) {
          if (ratio >= step.cues[i].at) nextCue = i;
        }
        if (nextCue !== modCueIdx) {
          modCueIdx = nextCue;
          applyCue(step, nextCue, false);
        }
      }
      notifyMod();
    });

    modAudio.addEventListener('ended', () => {
      if (welcomeRunning) return;
      if (!modActive) return;
      if (modStepIdx < MODERATOR_STEPS.length - 1) {
        playModeratorStep(modStepIdx + 1);
      } else {
        stopModerator();
      }
    });
  }
  return modAudio;
}

export async function playWelcomeForName(name) {
  const clean = sanitizeName(name);
  if (!clean) return false;
  if (welcomeRunning) return false;

  welcomeRunning = true;
  welcomeDone = true;
  modCaption = `Hai, selamat datang ${clean}! Ini adalah website interaktif Diffie-Hellman.`;
  // Completely pause BGM so Welcome TTS speaks clearly FIRST before music begins!
  suspendBgmForSpeech();
  notifyMod();

  await speakShortPhrase(`Hai, selamat datang ${clean}!`);

  // Follow immediately with studio neural voice intro clip
  const audio = ensureModAudio();
  if (audio && welcomeRunning) {
    await new Promise((resolve) => {
      const onFinish = () => {
        audio.removeEventListener('ended', onFinish);
        audio.removeEventListener('error', onFinish);
        resolve();
      };
      audio.addEventListener('ended', onFinish, { once: true });
      audio.addEventListener('error', onFinish, { once: true });
      audio.pause();
      audio.src = '/assets/moderator_tts/00_welcome_intro.mp3';
      audio.load();
      audio.play().catch(onFinish);
    });
  }

  welcomeRunning = false;
  if (!modActive) {
    modCaption = '';
    resumeBgmAfterSpeech();
  }
  notifyMod();
  return true;
}

export function initWelcomeTts() {
  if (typeof window === 'undefined' || welcomeHooked) return;
  welcomeHooked = true;
  // Warm up browser speechSynthesis voice list early so Indonesian voice is ready on first click
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.getVoices();
    } catch {
      // Ignore
    }
  }
  detectedName = detectVisitorName();
  notifyMod();

  // Strict rule: if no visitor name is available from same-origin sources/URL, Welcome TTS does NOT run
  if (!detectedName || welcomeDone) return;

  // Hold BGM paused until Welcome TTS finishes speaking!
  suspendBgmForSpeech();

  const runOnce = () => {
    window.removeEventListener('pointerdown', runOnce);
    window.removeEventListener('keydown', runOnce);
    if (!welcomeDone && detectedName && !modActive) {
      playWelcomeForName(detectedName);
    }
  };
  window.addEventListener('pointerdown', runOnce, { passive: true, once: true });
  window.addEventListener('keydown', runOnce, { passive: true, once: true });
}

function playModeratorStep(idx) {
  const audio = ensureModAudio();
  if (!audio) return;
  const clamped = Math.max(0, Math.min(MODERATOR_STEPS.length - 1, idx));
  modStepIdx = clamped;
  modCueIdx = 0;
  modProgress = 0;
  modActive = true;
  modPaused = false;
  welcomeRunning = false;

  // Completely pause BGM while Moderator is speaking
  suspendBgmForSpeech();

  const step = MODERATOR_STEPS[clamped];
  applyCue(step, 0, true);
  notifyMod();

  audio.pause();
  audio.src = step.audio;
  audio.load();
  audio.play().catch(() => {
    modPaused = true;
    notifyMod();
  });
}

export function startModerator(startIdx = 0) {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
  playSfx('whoosh');
  playModeratorStep(startIdx);
}

export function togglePauseModerator() {
  if (!modActive || !modAudio) return;
  if (modPaused) {
    modPaused = false;
    suspendBgmForSpeech();
    modAudio.play().catch(() => {});
  } else {
    modPaused = true;
    modAudio.pause();
    resumeBgmAfterSpeech();
  }
  notifyMod();
}

export function nextModeratorStep() {
  if (!modActive) return;
  playSfx('flip');
  if (modStepIdx < MODERATOR_STEPS.length - 1) {
    playModeratorStep(modStepIdx + 1);
  } else {
    stopModerator();
  }
}

export function prevModeratorStep() {
  if (!modActive) return;
  playSfx('flip');
  playModeratorStep(Math.max(0, modStepIdx - 1));
}

export function stopModerator() {
  modActive = false;
  modPaused = false;
  welcomeRunning = false;
  modProgress = 0;
  modCaption = '';
  clearSpotlight();
  dispatchModCue({ active: false });
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
  if (modAudio) {
    modAudio.pause();
    modAudio.removeAttribute('src');
    modAudio.load();
  }
  resumeBgmAfterSpeech();
  notifyMod();
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    stopModerator();
  });
}
