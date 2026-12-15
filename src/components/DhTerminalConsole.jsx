import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Terminal, Play, RotateCcw, Sparkles } from 'lucide-react';
import { modPow, runRealWebCryptoHandshake } from '../lib/dhCrypto';
import { playSfx } from '../lib/soundEngine';
import { startModerator } from '../lib/moderatorEngine';

const COMMAND_LIST = ['help', 'crack', 'decrypt', 'dh', 'mitm', 'crypto', 'bench', 'parfum', 'paint', 'whoami', 'moderator', 'goto', 'clear'];

const QUICK_CHIPS = [
  { cmd: 'crack', label: '$ crack', accent: true, tip: 'Simulasi membobol Diffie-Hellman (5-bit vs 17-bit vs 256-bit + batas AI, dibatasi 2,2 detik!)' },
  { cmd: 'dh 23 5 6 15', label: '$ dh', tip: 'Jalankan pertukaran kunci Anton & Reza (p=23, g=5)' },
  { cmd: 'mitm', label: '$ mitm', tip: 'Simulasi serangan Man-in-the-Middle Eve di terminal' },
  { cmd: 'crypto Halo Diffie-Hellman!', label: '$ crypto', tip: 'Uji ECDH P-256 + HKDF + AES-256-GCM asli di CPU browser' },
  { cmd: 'bench', label: '$ bench', tip: 'Tampilkan tabel benchmark OpenSSL FFDHE vs X25519' },
  { cmd: 'paint', label: '$ paint', tip: 'Tampilkan analogi pencampuran cat (warna akhir = kunci) versi CLI' },
  { cmd: 'whoami', label: '$ whoami', tip: 'Info lingkungan lab kriptografi & status keamanan web' },
  { cmd: 'moderator', label: '$ moderator', tip: 'Jalankan Moderator Suara AI (auto-scroll + animasi sinkron)' },
  { cmd: 'clear', label: '$ clear', tip: 'Bersihkan layar terminal' },
];

// 256-bit prime (2^255 - 19, bilangan prima asli kurva X25519!)
const PRIME_25519 = (1n << 255n) - 19n;

function makeBar(ratio, width = 20) {
  const clamped = Math.max(0, Math.min(1, ratio));
  const filled = Math.round(clamped * width);
  return `[${'#'.repeat(filled)}${'-'.repeat(width - filled)}]`;
}

function formatSciYears(years) {
  if (!Number.isFinite(years) || years <= 0) return '> 10^25 tahun';
  const exp = Math.floor(Math.log10(years));
  const mant = (years / 10 ** exp).toFixed(1).replace('.', ',');
  return `${mant} x 10^${exp} tahun`;
}

const INITIAL_LINES = [
  { type: 'sys', text: 'Diffie-Hellman Security Shell v2.6 [Interactive Crypto Lab]' },
  { type: 'muted', text: 'Kernel: WebCrypto-Subtle | Cipher: ECDH P-256 / X25519 + HKDF-SHA256 + AES-256-GCM | CSP: ENFORCED' },
  { type: 'ok', text: '[OK] Sistem siap. Ketik "help" atau klik tombol perintah cepat di atas (Tekan Tab untuk autocomplete).' },
];

export default function DhTerminalConsole() {
  const [lines, setLines] = useState(INITIAL_LINES);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [busy, setBusy] = useState(false);
  const outputRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(false);

  useEffect(() => {
    return () => {
      abortRef.current = true;
    };
  }, []);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTo({ top: outputRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [lines]);

  const replaceLastLine = (entry) => {
    setLines((prev) => {
      if (!prev.length) return [entry];
      return [...prev.slice(0, -1), entry];
    });
  };

  const appendBatch = async (entries, delayMs = 38) => {
    for (const item of entries) {
      if (abortRef.current) return;
      setLines((prev) => [...prev.slice(-110), item]);
      if (delayMs > 0) {
        await new Promise((r) => window.setTimeout(r, delayMs));
      }
    }
  };

  const runCrackSimulation = async () => {
    abortRef.current = false;
    await appendBatch(
      [
        { type: 'info', text: '=== SIMULASI MEMBOBOL / DEKRIPSI DIFFIE-HELLMAN (UJI NYATA CPU + BATAS AI) ===' },
        { type: 'muted', text: 'Misi Eve: Hanya tahu angka publik (p, g, A). Mencari pangkat rahasia "a" agar g^a mod p == A.' },
      ],
      45,
    );
    if (abortRef.current) return;

    // --- LEVEL 1: 5-bit (p = 23) ---
    const t1Start = performance.now();
    let found1 = -1;
    let tries1 = 0;
    for (let cand = 1; cand < 23; cand += 1) {
      tries1 += 1;
      if (modPow(5, cand, 23) === 8n) {
        found1 = cand;
        break;
      }
    }
    const t1Ms = Math.max(0.01, performance.now() - t1Start);
    playSfx('alert');
    await appendBatch(
      [
        { type: 'warn', text: '[LEVEL 1 | 5-bit, p = 23, g = 5, A = 8] Menjalankan brute-force asli...' },
        {
          type: 'err',
          text: `  [JEBOL SEKETIKA!] Rahasia a = ${found1} ditemukan dalam ${t1Ms.toFixed(2)} ms (${tries1} tebakan). Angka terlalu kecil!`,
        },
      ],
      55,
    );
    if (abortRef.current) return;

    // --- LEVEL 2: 17-bit (p = 104729, g = 11, secret = 58321) ---
    const p2 = 104729;
    const g2 = 11;
    const secret2 = 58321;
    const targetA2 = Number(modPow(g2, secret2, p2));
    await appendBatch(
      [
        { type: 'warn', text: `[LEVEL 2 | 17-bit, p = 104.729, g = 11, A = ${targetA2}] Menjalankan scan real-time di CPU Anda...` },
        { type: 'code', text: `  [SCAN L2] ${makeBar(0)}   0% | 0 / 104.728 tebakan` },
      ],
      40,
    );
    if (abortRef.current) return;

    let cur = 1;
    let found2 = -1;
    const t2Start = performance.now();
    const chunk2 = 6200;
    for (let cand = 1; cand < p2; cand += 1) {
      cur = (cur * g2) % p2;
      if (cur === targetA2) {
        found2 = cand;
        replaceLastLine({
          type: 'code',
          text: `  [SCAN L2] ${makeBar(cand / p2)} ${String(Math.round((cand / p2) * 100)).padStart(3)}% | ${cand.toLocaleString('id-ID')} tebakan [COCOK!]`,
        });
        break;
      }
      if (cand % chunk2 === 0) {
        if (abortRef.current) return;
        const pct = Math.round((cand / p2) * 100);
        replaceLastLine({
          type: 'code',
          text: `  [SCAN L2] ${makeBar(cand / p2)} ${String(pct).padStart(3)}% | ${cand.toLocaleString('id-ID')} tebakan`,
        });
        await new Promise((r) => window.setTimeout(r, 42));
      }
    }
    const t2Sec = Math.max(0.05, (performance.now() - t2Start) / 1000);
    playSfx('alert');
    await appendBatch(
      [
        {
          type: 'err',
          text: `  [JEBOL!] Rahasia a = ${found2.toLocaleString('id-ID')} terbongkar dalam ${t2Sec.toFixed(2).replace('.', ',')} detik (masih terlalu lemah!).`,
        },
      ],
      60,
    );
    if (abortRef.current) return;

    // --- LEVEL 3: 256-bit Real Production Prime (2^255 - 19, X25519) - Bounded 2.2s live CPU test ---
    const targetHex = '9f4a8c12e7b03d55... (77 digit angka 256-bit)';
    await appendBatch(
      [
        { type: 'warn', text: `[LEVEL 3 | PRODUKSI 256-bit, p = 2^255 - 19, A = ${targetHex}]` },
        { type: 'muted', text: '  Mengukur kecepatan asli CPU Anda memecahkan pangkat 256-bit (dibatasi 2,2 detik agar tidak hang)...' },
        { type: 'code', text: `  [SCAN L3] ${makeBar(0)} 0,00000000000000000000% | 0 tebakan | 0,0 dtk` },
      ],
      45,
    );
    if (abortRef.current) return;

    const MAX_MS = 2200;
    const t3Start = performance.now();
    let totalOps = 0;
    let seed = 0x1a2b3c4d5e6f7789n;
    while (performance.now() - t3Start < MAX_MS) {
      if (abortRef.current) return;
      const sliceStart = performance.now();
      while (performance.now() - sliceStart < 45) {
        seed += 1n;
        modPow(9n, seed, PRIME_25519);
        totalOps += 1;
      }
      const elapsedSec = (performance.now() - t3Start) / 1000;
      const opsRate = Math.round(totalOps / Math.max(0.05, elapsedSec));
      replaceLastLine({
        type: 'code',
        text: `  [SCAN L3] ${makeBar(0)} 0,00000000000000000000% | ${totalOps.toLocaleString('id-ID')} tebakan | ~${opsRate.toLocaleString('id-ID')} ops/dtk | ${elapsedSec.toFixed(1).replace('.', ',')} dtk`,
      });
      await new Promise((r) => window.setTimeout(r, 16));
    }

    const totalSec = Math.max(0.5, (performance.now() - t3Start) / 1000);
    const measuredOpsPerSec = Math.max(500, Math.round(totalOps / totalSec));
    const secPerYear = 31557600;
    // Pollard-Rho classical best attack on 256-bit ECDH = 2^128 ops (~3.4028e38)
    // Raw brute-force = 2^255 ops (~5.7896e76)
    const userYearsBestAlgo = 3.4028e38 / (measuredOpsPerSec * secPerYear);
    const userYearsBrute = 5.7896e76 / (measuredOpsPerSec * secPerYear);
    // 100,000 NVIDIA H100 AI Supercluster (~10^15 EC/mod operations per second combined)
    const aiClusterOps = 1e15;
    const aiYearsBestAlgo = 3.4028e38 / (aiClusterOps * secPerYear);
    const aiYearsBrute = 5.7896e76 / (aiClusterOps * secPerYear);

    playSfx('success');
    await appendBatch(
      [
        {
          type: 'ok',
          text: `  [DIBATASI OTOMATIS ${totalSec.toFixed(1).replace('.', ',')} dtk] ${totalOps.toLocaleString('id-ID')} tebakan selesai. Progres TETAP 0,00000000000000000000%!`,
        },
        { type: 'info', text: '--- ESTIMASI WAKTU MEMBOBOL KUNCI 256-BIT (USIA ALAM SEMESTA = 1,38 x 10^10 TAHUN) ---' },
        {
          type: 'code',
          text: `  1. Perangkat Anda (~${measuredOpsPerSec.toLocaleString('id-ID')} ops/dtk):`,
        },
        {
          type: 'code',
          text: `     • Tebak polos (Brute-Force)   : ${formatSciYears(userYearsBrute)}`,
        },
        {
          type: 'code',
          text: `     • Serangan terbaik (Pollard)  : ${formatSciYears(userYearsBestAlgo)}`,
        },
        {
          type: 'warn',
          text: '  2. Superkomputer AI (100.000 GPU NVIDIA H100 @ 10^15 ops/dtk):',
        },
        {
          type: 'warn',
          text: `     • Tebak polos (Brute-Force)   : ${formatSciYears(aiYearsBrute)}`,
        },
        {
          type: 'warn',
          text: `     • Serangan terbaik (Pollard)  : ${formatSciYears(aiYearsBestAlgo)} (> 780.000x usia alam semesta!)`,
        },
        {
          type: 'info',
          text: '  3. Kenapa AI (ChatGPT / Deep Learning) tetap GAGAL menebak Diffie-Hellman?',
        },
        {
          type: 'muted',
          text: '     AI hanya pintar membaca POLA statistik. Operasi pangkat modulo (g^a mod p) mengacak angka merata',
        },
        {
          type: 'muted',
          text: '     tanpa meninggalkan pola sedikit pun, sehingga AI terpaksa menebak buta sama seperti komputer biasa!',
        },
        {
          type: 'ok',
          text: '  [KESIMPULAN] Hanya komputer kuantum masa depan (Algoritma Shor) yang mengancam -> dicegah lewat X25519 + ML-KEM!',
        },
      ],
      42,
    );
  };

  const executeCommand = async (rawCmd) => {
    const trimmed = rawCmd.trim();
    if (!trimmed || busy) return;

    playSfx('click');
    setBusy(true);
    setHistory((prev) => [trimmed, ...prev.slice(0, 24)]);
    setHistIdx(-1);
    setLines((prev) => [...prev.slice(-90), { type: 'prompt', text: `guest@diffie-hellman:~$ ${trimmed}` }]);

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    try {
      if (cmd === 'clear' || cmd === 'cls') {
        abortRef.current = true;
        setLines(INITIAL_LINES);
      } else if (cmd === 'help' || cmd === '?') {
        await appendBatch([
          { type: 'info', text: 'DAFTAR PERINTAH DIFFIE-HELLMAN CLI:' },
          { type: 'warn', text: '  crack / decrypt  -> Simulasi membobol DH (5-bit, 17-bit, hingga 256-bit + batas AI)' },
          { type: 'code', text: '  dh [p g a b]     -> Simulasi DH klasik Anton & Reza (default: 23 5 6 15)' },
          { type: 'code', text: '  mitm             -> Demo serangan aktif Man-in-the-Middle (Eve)' },
          { type: 'code', text: '  crypto [pesan]   -> Jalankan ECDH P-256 + HKDF + AES-256-GCM asli browser' },
          { type: 'code', text: '  bench            -> Benchmark OpenSSL FFDHE-3072 vs ECDH X25519' },
          { type: 'code', text: '  paint            -> Ringkasan analogi pencampuran cat Anton & Reza' },
          { type: 'code', text: '  whoami           -> Info lingkungan aplikasi, cipher, & status keamanan' },
          { type: 'code', text: '  goto <bagian>    -> Lompat ke: cat | jam | simulasi | mitm | ecdh | kuis' },
          { type: 'code', text: '  moderator        -> Jalankan Moderator Suara AI (auto-scroll + pantun)' },
          { type: 'code', text: '  clear            -> Bersihkan layar terminal' },
        ]);
      } else if (cmd === 'crack' || cmd === 'decrypt' || cmd === 'brute') {
        await runCrackSimulation();
      } else if (cmd === 'dh') {
        const p = Math.max(5, Math.min(997, Number(args[0]) || 23));
        const g = Math.max(2, Math.min(p - 2, Number(args[1]) || 5));
        const a = Math.max(2, Math.min(p - 2, Number(args[2]) || 6));
        const b = Math.max(2, Math.min(p - 2, Number(args[3]) || 15));
        const pubA = modPow(g, a, p);
        const pubB = modPow(g, b, p);
        const secA = modPow(pubB, a, p);
        const secB = modPow(pubA, b, p);
        await appendBatch([
          { type: 'info', text: `[1/4] Parameter publik disepakati : p = ${p}, g = ${g}` },
          { type: 'code', text: `[2/4] Anton (privat a=${a}) hitung : A = ${g}^${a} mod ${p} = ${pubA}` },
          { type: 'code', text: `[2/4] Reza  (privat b=${b}) hitung : B = ${g}^${b} mod ${p} = ${pubB}` },
          { type: 'warn', text: `[3/4] Kanal Publik (terlihat Eve) : Anton --(A=${pubA})--> [EVE] <--(B=${pubB})-- Reza` },
          { type: 'code', text: `[4/4] Anton hitung kunci kembar   : Z_A = ${pubB}^${a} mod ${p} = ${secA}` },
          { type: 'code', text: `[4/4] Reza  hitung kunci kembar   : Z_B = ${pubA}^${b} mod ${p} = ${secB}` },
          {
            type: 'ok',
            text: `[SUKSES] Kunci rahasia identik K = ${secA} (Cocok: ${secA === secB ? 'YA' : 'TIDAK'}) tanpa pernah mengirim K lewat jaringan!`,
          },
        ]);
        playSfx('success');
      } else if (cmd === 'mitm') {
        const p = 23;
        const g = 5;
        const pubA = modPow(g, 6, p);
        const pubB = modPow(g, 15, p);
        const e1 = 13;
        const e2 = 7;
        const E1 = modPow(g, e1, p);
        const E2 = modPow(g, e2, p);
        const kAE = modPow(pubA, e2, p);
        const kEB = modPow(pubB, e1, p);
        playSfx('alert');
        await appendBatch([
          { type: 'warn', text: '[ALERT] Memulai simulasi serangan Man-in-the-Middle (DH tanpa tanda tangan)...' },
          { type: 'code', text: `  Anton kirim A=${pubA}  ---> [EVE CEGAT] ---> Eve kirim palsu E1=5^${e1} mod 23 = ${E1} ke Reza` },
          { type: 'code', text: `  Reza  kirim B=${pubB} ---> [EVE CEGAT] ---> Eve kirim palsu E2=5^${e2} mod 23 = ${E2} ke Anton` },
          { type: 'err', text: `  [BOCOR] Kunci Anton-Eve (K_AE) = ${kAE} | Kunci Eve-Reza (K_EB) = ${kEB}` },
          { type: 'err', text: '  [HIJACK] Asli   : "TRANSFER RP 25.000.000 KE REK-ANTON-01"' },
          { type: 'err', text: '  [HIJACK] Diubah : "TRANSFER RP 999.999.999 KE REK-ANTON-999 [DIUBAH EVE!]"' },
          { type: 'ok', text: '[MITIGASI] Wajib pasang autentikasi Sertifikat Digital (X.509 / CA) + tanda tangan Ed25519 / ECDSA!' },
        ]);
      } else if (cmd === 'crypto') {
        const msg = args.join(' ') || 'Rahasia Anton ke Reza lewat Web Crypto API!';
        await appendBatch([{ type: 'info', text: `[RUN] Menjalankan window.crypto.subtle (ECDH P-256 + HKDF-SHA256 + AES-256-GCM)...` }], 20);
        const res = await runRealWebCryptoHandshake(msg);
        await appendBatch([
          { type: 'code', text: `  Anton PubKey (P-256) : ${res.alicePubHex.slice(0, 48)}...` },
          { type: 'code', text: `  Reza  PubKey (P-256) : ${res.bobPubHex.slice(0, 48)}...` },
          { type: 'ok', text: `  Kunci Sesi AES-256   : ${res.hkdfKeyAlice}` },
          { type: 'code', text: `  Ciphertext (Hex)     : ${res.ciphertextHex.slice(0, 56)}...` },
          { type: 'ok', text: `  [VERIFIED] Dekripsi Reza: "${res.decryptedText}" (Kunci Identik: ${res.keysIdentical ? 'YA' : 'TIDAK'})` },
        ]);
        playSfx('success');
      } else if (cmd === 'bench') {
        await appendBatch([
          { type: 'info', text: '=== BENCHMARK OPENSSL (2-PARTY HANDSHAKE, KEAMANAN SETARA 128-BIT) ===' },
          { type: 'code', text: '  Algoritma            | Latensi     | Throughput    | Ukuran Kunci Publik' },
          { type: 'code', text: '  ---------------------+-------------+---------------+--------------------' },
          { type: 'ok', text: '  ECDH X25519 (RFC7748)| 0.1964 ms   | 5,092 ops/dtk |  32 Byte  [TERCEPAT]' },
          { type: 'code', text: '  ECDH P-256  (NIST)   | 0.2089 ms   | 4,786 ops/dtk |  65 Byte' },
          { type: 'code', text: '  FFDHE-2048  (RFC7919)| 1.4104 ms   |   709 ops/dtk | 256 Byte' },
          { type: 'warn', text: '  FFDHE-3072  (RFC7919)| 3.1115 ms   |   321 ops/dtk | 384 Byte  [15.8x lebih lambat]' },
          { type: 'ok', text: '[KESIMPULAN] X25519 ~15.8x lebih cepat & 12x lebih ringkas dari FFDHE-3072!' },
        ]);
        playSfx('success');
      } else if (cmd === 'paint' || cmd === 'parfum') {
        await appendBatch([
          { type: 'info', text: '=== ANALOGI PENCAMPURAN CAT: WARNA AKHIR = KATA SANDI (ANTON & REZA) ===' },
          { type: 'warn', text: '  1. Cat Publik    : [KUNING] (terbuka, boleh diketahui Eve)' },
          { type: 'code', text: '  2. Anton aduk    : [KUNING] + [MERAH rahasia] = [ORANYE] -> kirim ke Reza' },
          { type: 'code', text: '  3. Reza  aduk    : [KUNING] + [BIRU rahasia]  = [HIJAU]  -> kirim ke Anton' },
          { type: 'err', text: '  4. Eve menyadap  : Lihat [ORANYE] & [HIJAU], tapi cat teraduk MUSTAHIL dipisah balik!' },
          { type: 'ok', text: '  5. Kunci Kembar  : Anton([HIJAU]+[MERAH]) == Reza([ORANYE]+[BIRU]) == [COKELAT / KUNCI]!' },
        ]);
      } else if (cmd === 'whoami') {
        await appendBatch([
          { type: 'info', text: '=== PROFIL SISTEM & ARSITEKTUR KEAMANAN ===' },
          { type: 'code', text: '  Aplikasi       : Diffie-Hellman Interactive Cryptography Lab v2.6' },
          { type: 'code', text: '  Cakupan Materi : DHKE Klasik, MITM, ECDH X25519/P-256, HKDF, TLS 1.3' },
          { type: 'code', text: '  Engine Kripto  : Browser Native Web Crypto API (100% Client-Side)' },
          { type: 'ok', text: '  Keamanan Web   : HTTPS TLS 1.3 | CSP Strict | X-Frame-Options: DENY | COOP' },
        ]);
      } else if (cmd === 'moderator') {
        startModerator(0);
        await appendBatch([{ type: 'ok', text: '[MOD] Moderator Suara AI diaktifkan! Nikmati tur otomatis + animasi sinkron + pantun.' }]);
      } else if (cmd === 'goto') {
        const targetMap = {
          konsep: 'kenalan-awam',
          cat: 'analogi-awam',
          jam: 'kenapa-pangkat-mod',
          simulasi: 'mesin-dhke',
          mitm: 'simulasi-mitm',
          ecdh: 'kurva-eliptik',
          kamus: 'kamus-istilah',
          kuis: 'kuis-interaktif',
        };
        const key = (args[0] || '').toLowerCase();
        const id = targetMap[key];
        if (id && document.getElementById(id)) {
          const el = document.getElementById(id);
          window.scrollTo({ top: Math.max(0, window.scrollY + el.getBoundingClientRect().top - 88), behavior: 'smooth' });
          await appendBatch([{ type: 'ok', text: `[NAV] Meluncur ke bagian #${id}...` }]);
        } else {
          await appendBatch([{ type: 'warn', text: 'Target tidak ditemukan. Coba: goto cat | jam | simulasi | mitm | ecdh | kamus | kuis' }]);
        }
      } else {
        await appendBatch([
          { type: 'err', text: `bash: ${cmd}: command not found. Ketik "help" untuk daftar perintah.` },
        ]);
      }
    } catch (e) {
      await appendBatch([{ type: 'err', text: `[ERROR] ${e?.message || 'Gagal menjalankan perintah'}` }]);
    } finally {
      setBusy(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = input;
      setInput('');
      executeCommand(val);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const low = input.trim().toLowerCase();
      if (!low) return;
      const match = COMMAND_LIST.find((c) => c.startsWith(low));
      if (match) setInput(match);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      const next = Math.min(history.length - 1, histIdx + 1);
      setHistIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        const next = histIdx - 1;
        setHistIdx(next);
        setInput(history[next]);
      }
    }
  };

  const lineClass = (type) => {
    switch (type) {
      case 'prompt':
        return 'text-[#38BDF8] font-bold';
      case 'ok':
        return 'text-[#34D399] font-semibold';
      case 'warn':
        return 'text-[#FBBF24]';
      case 'err':
        return 'text-[#F87171] font-semibold';
      case 'info':
        return 'text-[#93C5FD] font-bold';
      case 'sys':
        return 'text-[#E2E8F0] font-bold';
      case 'muted':
        return 'text-[#94A3B8]';
      default:
        return 'text-[#D1D5DB]';
    }
  };

  return (
    <motion.section
      id="cli-terminal"
      data-aos="fade-up"
      className="terminal-shell overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0B1120] shadow-xl"
    >
      {/* Authentic Terminal Window Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E293B] bg-[#0F172A] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
          </span>
          <Terminal className="ml-2 h-3.5 w-3.5 text-[#34D399]" />
          <span className="font-mono text-[11px] font-bold text-[#E2E8F0]">
            guest@diffie-hellman:~
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
          <span className="rounded-md border border-[#10B981]/30 bg-[#10B981]/10 px-2 py-0.5 font-bold text-[#34D399]">
            TLS 1.3 READY
          </span>
          <span className="hidden rounded-md border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-2 py-0.5 font-bold text-[#38BDF8] sm:inline">
            CSP STRICT
          </span>
          <button
            type="button"
            onClick={() => {
              abortRef.current = true;
              setBusy(false);
              setLines(INITIAL_LINES);
            }}
            className="inline-flex items-center gap-1 rounded-md border border-[#334155] bg-[#1E293B] px-2 py-0.5 text-[#CBD5E1] transition hover:border-[#38BDF8] hover:text-white cursor-pointer"
            title="Reset tampilan terminal"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      </div>

      {/* 1-Click Quick Command Chips (Zero typing required for laypersons/mobile!) */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[#1E293B] bg-[#0D1526] px-4 py-2">
        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#94A3B8]">
          <Sparkles className="h-3 w-3 text-[#FBBF24]" /> Perintah Cepat:
        </span>
        {QUICK_CHIPS.map((c) => (
          <button
            key={c.cmd}
            type="button"
            disabled={busy}
            data-tip={c.tip}
            onMouseEnter={() => playSfx('hover')}
            onClick={() => executeCommand(c.cmd)}
            className={`rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition disabled:opacity-50 cursor-pointer ${
              c.accent
                ? 'border-[#F59E0B]/60 bg-[#F59E0B]/15 text-[#FDE68A] hover:border-[#FBBF24] hover:bg-[#F59E0B]/25 hover:text-white'
                : 'border-[#334155] bg-[#162033] text-[#E2E8F0] hover:border-[#34D399] hover:bg-[#10B981]/15 hover:text-[#34D399]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Live Scrollable Terminal Output */}
      <div
        ref={outputRef}
        onClick={() => inputRef.current?.focus()}
        className="terminal-scanlines max-h-80 min-h-48 space-y-1 overflow-y-auto px-4 py-3 font-mono text-xs leading-relaxed cursor-text"
      >
        {lines.map((ln, idx) => (
          <div key={`${idx}-${ln.text.slice(0, 14)}`} className={`break-words whitespace-pre-wrap ${lineClass(ln.type)}`}>
            {ln.text}
          </div>
        ))}
      </div>

      {/* Interactive Command Prompt Input Line */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const val = input;
          setInput('');
          executeCommand(val);
        }}
        className="flex items-center gap-2 border-t border-[#1E293B] bg-[#0F172A] px-4 py-2.5 font-mono text-xs"
      >
        <label htmlFor="dh-cli-input" className="shrink-0 font-bold text-[#34D399]">
          guest@diffie-hellman:~$
        </label>
        <input
          id="dh-cli-input"
          ref={inputRef}
          name="cliCommand"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="ketik perintah (cth: crack, dh, mitm, crypto, bench, moderator, help)..."
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent text-[#F8FAFC] placeholder-[#64748B] focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label="Jalankan perintah terminal"
          className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#10B981] px-2.5 py-1 text-[11px] font-bold text-[#052E16] transition hover:bg-[#34D399] disabled:opacity-40 cursor-pointer"
        >
          <Play className="h-3 w-3" /> Run
        </button>
      </form>
    </motion.section>
  );
}
