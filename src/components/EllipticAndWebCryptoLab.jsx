import { useState, useMemo, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Cpu, ShieldCheck, KeyRound, Lock } from 'lucide-react';
import {
  getAllCurvePoints,
  ecScalarMul,
  EC_GENERATOR,
  runRealWebCryptoHandshake,
} from '../lib/dhCrypto';
import { playSfx } from '../lib/soundEngine';

const BENCHMARK_CARDS = [
  {
    era: 'Generasi Lama: FFDHE-3072',
    latency: '3,1115 ms',
    pubKey: '384 Byte',
    security: '128-bit Klasik (Pangkat Angka Raksasa)',
    badge: 'Lebih Lambat / Kunci Besar',
    highlight: false,
  },
  {
    era: 'Generasi Sekarang: ECDH X25519',
    latency: '0,1964 ms (1.500× lebih cepat dari kedipan mata!)',
    pubKey: '32 Byte (cuma sepanjang 32 huruf!)',
    security: '128-bit Klasik + Tahan Sadap Waktu',
    badge: 'Standar WhatsApp & HTTPS',
    highlight: true,
  },
  {
    era: 'Generasi Masa Depan: X25519 + ML-KEM',
    latency: '~0,35 ms (+~1,1 KB)',
    pubKey: '32 + 1.184 Byte',
    security: 'Klasik + Kisi Tahan Komputer Kuantum',
    badge: 'Anti-Komputer Kuantum',
    highlight: false,
  },
];

export default function EllipticAndWebCryptoLab() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { amount: 0.3, once: false });

  const [scalarK, setScalarK] = useState(17);
  const [autoCurve, setAutoCurve] = useState(true);
  const [modControlled, setModControlled] = useState(false);
  const [browserMsg, setBrowserMsg] = useState('Rahasia terenkripsi End-to-End di browser!');
  const [cryptoRes, setCryptoRes] = useState(null);
  const [cryptoErr, setCryptoErr] = useState('');
  const [running, setRunning] = useState(false);

  const curvePoints = useMemo(() => getAllCurvePoints(), []);
  const scalarTrace = useMemo(() => ecScalarMul(scalarK, EC_GENERATOR), [scalarK]);
  const currentPoint = scalarTrace.point;

  useEffect(() => {
    const onMod = (e) => {
      const d = e?.detail || {};
      if (!d.active) {
        setModControlled(false);
        return;
      }
      if (d.stepId === 'ecdh') {
        setModControlled(true);
        if (typeof d.scalarK === 'number') setScalarK(d.scalarK);
        if (d.runWebCrypto) {
          setRunning(true);
          runRealWebCryptoHandshake('Rahasia Anton ke Reza (Live Moderator Demo!)')
            .then((res) => {
              setBrowserMsg('Rahasia Anton ke Reza (Live Moderator Demo!)');
              setCryptoRes(res);
              playSfx('success');
            })
            .catch(() => {})
            .finally(() => setRunning(false));
        }
      } else {
        setModControlled(false);
      }
    };
    window.addEventListener('dh-moderator-cue', onMod);
    return () => window.removeEventListener('dh-moderator-cue', onMod);
  }, []);

  // Gently animate scalar jumps on E(F_23) while in viewport until user or Moderator interacts
  useEffect(() => {
    if (!isInView || !autoCurve || modControlled) return undefined;
    const t = window.setInterval(() => {
      setScalarK((k) => (k >= 27 ? 1 : k + 1));
    }, 1150);
    return () => window.clearInterval(t);
  }, [isInView, autoCurve, modControlled]);

  // Auto-populate 1 live Web Crypto handshake on mount so right card is balanced with zero empty void
  useEffect(() => {
    let active = true;
    runRealWebCryptoHandshake('Rahasia terenkripsi End-to-End di browser!')
      .then((res) => {
        if (active) setCryptoRes(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleRealHandshake = async () => {
    playSfx('whoosh');
    setRunning(true);
    setCryptoErr('');
    try {
      const res = await runRealWebCryptoHandshake(browserMsg);
      setCryptoRes(res);
      playSfx('success');
    } catch (e) {
      playSfx('alert');
      setCryptoErr(e.message || 'Gagal menjalankan Web Crypto API');
    } finally {
      setRunning(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="kurva-eliptik"
      data-aos="fade-up"
      className="min-w-0 overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white p-4 shadow-xs sm:p-8"
    >
      <div className="mb-6 border-b border-[#EFECE6] pb-5">
        <span className="font-mono text-[11px] font-bold tracking-wider text-[#92400E] uppercase">
          05 / Evolusi Modern (ECDH &amp; Web Crypto)
        </span>
        <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#111318]">
          Kurva Eliptik E(F₂₃) &amp; Uji Nyata Web Crypto API
        </h2>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-[#4B5563]">
          Memangkatkan angka raksasa 600 digit (384 Byte) terlalu berat bagi HP, smartwatch, dan sensor berbaterai kecil.
          Karena itu, WhatsApp &amp; browser modern memakai jalur pintas cerdas bernama <strong>Kurva Eliptik (ECDH)</strong>:
          alih-alih pangkat besar, komputer melompat di atas peta titik lengkung. Hasilnya <strong>15× lebih cepat</strong>{' '}
          dan kuncinya <strong>12× lebih ringan (32 Byte)</strong>! Di sebelah kanan, browser Anda menjalankan enkripsi nyata.
        </p>

        {/* Plain-Language Bridge: Why ECDH, HKDF, and AES appear together in real life */}
        <div className="mt-4 rounded-xl border border-[#BFDBFE] bg-[#F8FAFF] p-3.5 text-xs leading-relaxed text-[#1E3A8A]">
          <div className="font-extrabold text-[#1D4ED8]">
            Kenapa di sini ada ECDH, HKDF, dan AES? Apa hubungannya dengan Diffie-Hellman?
          </div>
          <p className="mt-1 text-[#374151]">
            Ingat satu aturan emas: <strong>Diffie-Hellman tidak mengunci isi chat secara langsung</strong>. Di dunia nyata
            (WhatsApp, M-Banking, dan HTTPS), Diffie-Hellman bekerja sebagai tim 3 langkah berurutan:
          </p>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
            <div className="rounded-lg border border-[#DBEAFE] bg-white px-2.5 py-2">
              <div className="font-mono text-[10px] font-bold text-[#1D4ED8]">1. ECDH (Diffie-Hellman Modern)</div>
              <p className="mt-0.5 text-[11px] text-[#374151]">
                Meracik <strong>bahan mentah anak kunci kembar</strong> secara rahasia lewat jalur publik, jauh lebih ringan
                dari DH klasik 1976.
              </p>
            </div>
            <div className="rounded-lg border border-[#FDE68A] bg-white px-2.5 py-2">
              <div className="font-mono text-[10px] font-bold text-[#92400E]">2. HKDF-SHA256 (Perapi Kunci)</div>
              <p className="mt-0.5 text-[11px] text-[#374151]">
                Menyaring &amp; memotong bahan mentah kunci dari ECDH menjadi <strong>kunci sesi 256-bit</strong> yang acak
                sempurna dan siap pakai.
              </p>
            </div>
            <div className="rounded-lg border border-[#A7F3D0] bg-white px-2.5 py-2">
              <div className="font-mono text-[10px] font-bold text-[#047857]">3. AES-256-GCM (Gembok Pesan)</div>
              <p className="mt-0.5 text-[11px] text-[#374151]">
                Memakai kunci 256-bit tersebut untuk <strong>mengunci teks chat</strong> menjadi kode acak sekaligus memberi
                segel anti-ubah.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Tilt Benchmark Comparison Cards (from Tabel 4.2 Laporan) */}
      <div className="perspective-1000 mb-8 grid gap-4 md:grid-cols-3">
        {BENCHMARK_CARDS.map((card) => (
          <motion.div
            key={card.era}
            data-tip-title={card.era}
            data-tip="Hasil pengukuran nyata OpenSSL (Tabel 4.2 laporan) pada tingkat keamanan setara 128-bit."
            whileHover={{ rotateX: 4, rotateY: -4, y: -4 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className={`rounded-2xl border p-5 transition-shadow ${
              card.highlight
                ? 'border-[#1D4ED8] bg-[#EFF6FF]/60 shadow-sm'
                : 'border-[#E5E3DC] bg-[#FAF9F5]'
            }`}
          >
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                card.highlight ? 'bg-[#1D4ED8] text-white' : 'bg-[#E5E3DC] text-[#374151]'
              }`}
            >
              {card.badge}
            </span>
            <h3 className="mt-2.5 text-sm font-extrabold text-[#111318]">{card.era}</h3>
            <div className="mt-3 space-y-1 font-mono text-xs text-[#4B5563]">
              <div>
                Kecepatan Proses: <strong className="text-[#111318]">{card.latency}</strong>
              </div>
              <div>
                Ukuran Kunci Dikirim: <strong className="text-[#111318]">{card.pubKey}</strong>
              </div>
              <div>
                Ketahanan: <strong className="text-[#111318]">{card.security}</strong>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Interactive E(F_23) Curve Plot + Real Browser WebCrypto Side-by-Side */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* E(F_23) Interactive SVG Grid */}
        <div className="min-w-0 rounded-2xl border border-[#E5E3DC] bg-[#FAF9F5] p-4 sm:p-5 lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#111318]">
                Analogi Meja Biliar Kurva E(F₂₃): y² ≡ x³ + x + 1 (mod 23)
              </h3>
              <p className="mt-0.5 text-[11px] text-[#6B7280]">
                Tidak perlu menghafal rumusnya: tanda <strong>≡</strong> artinya &ldquo;sama sisanya di jam 23&rdquo;.
                Anggap saja rumus ini adalah bentuk dinding meja biliar melengkung tempat bola memantul.
              </p>
              <p className="mt-1 text-xs text-[#4B5563]">
                Titik Awal Bola G = (0, 1) • <strong>{scalarK} Pantulan = </strong>
                <span className="font-mono font-bold text-[#1D4ED8]">
                  {currentPoint ? `(${currentPoint.x}, ${currentPoint.y})` : 'O (Kembali ke Titik Awal ∞)'}
                </span>
              </p>
            </div>
          </div>

          <div className="mb-3 space-y-2">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-bold text-[#111318]">k = {scalarK}</span>
              <input
                type="range"
                min={1}
                max={28}
                value={scalarK}
                onChange={(e) => {
                  setAutoCurve(false);
                  setScalarK(Number(e.target.value));
                }}
                aria-label="Geser jumlah pantulan bola k dari 1 sampai 28"
                className="lab-slider flex-1"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { k: 5, label: 'Anton: 5 Pantulan (18,3)' },
                { k: 9, label: 'Reza: 9 Pantulan (19,18)' },
                { k: 17, label: 'Kunci Sama: 17G (1,7)' },
              ].map((pr) => (
                <button
                  key={pr.k}
                  type="button"
                  data-tip-title="Lompat ke Titik Bab 2.5"
                  data-tip="Klik untuk langsung melompatkan bola biliar kurva ke koordinat kunci ini!"
                  onMouseEnter={() => playSfx('hover')}
                  onClick={() => {
                    playSfx(pr.k === 17 ? 'success' : 'click');
                    setAutoCurve(false);
                    setScalarK(pr.k);
                  }}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold transition cursor-pointer ${
                    scalarK === pr.k
                      ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                      : 'border-[#D6D3CB] bg-white text-[#4B5563] hover:bg-[#EFEDE6]'
                  }`}
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E5E3DC] bg-white p-2">
            <svg viewBox="-20 -15 260 255" className="h-64 w-full" aria-label="Plot 27 Titik Kurva Eliptik E(F23)">
              {/* Light coordinate grid */}
              {[0, 5, 10, 15, 20].map((v) => (
                <g key={v}>
                  <line x1={v * 10} y1={0} x2={v * 10} y2={225} stroke="rgba(148,163,184,0.24)" strokeWidth="1" />
                  <line x1={0} y1={220 - v * 10} x2={225} y2={220 - v * 10} stroke="rgba(148,163,184,0.24)" strokeWidth="1" />
                  <text x={v * 10} y={235} fontSize="7" textAnchor="middle" fill="#64748B" fontFamily="JetBrains Mono">
                    {v}
                  </text>
                  <text x={-8} y={223 - v * 10} fontSize="7" textAnchor="end" fill="#64748B" fontFamily="JetBrains Mono">
                    {v}
                  </text>
                </g>
              ))}
              {/* Axes */}
              <line x1="0" y1="220" x2="228" y2="220" stroke="#94A3B8" strokeWidth="1.2" />
              <line x1="0" y1="0" x2="0" y2="220" stroke="#94A3B8" strokeWidth="1.2" />

              {/* Scalar Trail Lines */}
              {scalarTrace.trail.slice(0, -1).map((item, idx) => {
                const nxt = scalarTrace.trail[idx + 1];
                if (!item.point || item.point.x === '∞' || !nxt.point || nxt.point.x === '∞') return null;
                return (
                  <line
                    key={idx}
                    x1={item.point.x * 10}
                    y1={220 - item.point.y * 10}
                    x2={nxt.point.x * 10}
                    y2={220 - nxt.point.y * 10}
                    stroke="#3B82F6"
                    strokeOpacity="0.32"
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                );
              })}

              {/* All 27 Affine Curve Points */}
              {curvePoints.map((pt) => {
                const isGen = pt.x === EC_GENERATOR.x && pt.y === EC_GENERATOR.y;
                const isCur = currentPoint && pt.x === currentPoint.x && pt.y === currentPoint.y;
                return (
                  <g key={`${pt.x}-${pt.y}`}>
                    {isCur && (
                      <motion.circle
                        cx={pt.x * 10}
                        cy={220 - pt.y * 10}
                        r={5.5}
                        fill="none"
                        stroke="#3B82F6"
                        strokeWidth="1.5"
                        initial={{ r: 5.5, opacity: 0.9 }}
                        animate={{ r: 15, opacity: 0 }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: 'easeOut' }}
                      />
                    )}
                    <circle
                      cx={pt.x * 10}
                      cy={220 - pt.y * 10}
                      r={isCur ? 5.2 : isGen ? 4.2 : 2.9}
                      fill={isCur ? '#3B82F6' : isGen ? '#10B981' : '#64748B'}
                      stroke="rgba(15,23,42,0.35)"
                      strokeWidth="1"
                    />
                    {(isCur || isGen) && (
                      <text
                        x={pt.x >= 13 ? pt.x * 10 - 7 : pt.x * 10 + 7}
                        y={pt.y >= 20 ? 226 - pt.y * 10 : 217 - pt.y * 10}
                        textAnchor={pt.x >= 13 ? 'end' : 'start'}
                        fontSize="7.5"
                        fontWeight="bold"
                        fill={isCur ? '#3B82F6' : '#10B981'}
                        fontFamily="JetBrains Mono"
                      >
                        {isCur ? `${scalarK}G(${pt.x},${pt.y})` : `G(0,1)`}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-[#4B5563]">
            Ibarat <strong>meja biliar melengkung</strong> (analogi Cloudflare): memantulkan bola maju mudah, tapi
            melihat posisi akhir bola tidak membocorkan sudah berapa kali bola dipantulkan! Saat Anton memantulkan 5×
            ke <strong>(18, 3)</strong> dan Reza 9× ke <strong>(19, 18)</strong>, lalu bertukar bola dan memantulkan
            lagi sesuai rahasianya, keduanya mendarat di titik sama <strong>(1, 7)</strong>!
          </p>
        </div>

        {/* Real Browser Web Crypto API Demo */}
        <div className="flex min-w-0 flex-col justify-center rounded-2xl border border-[#DBEAFE] bg-[#F8FAFC] p-4 sm:p-5 lg:col-span-6">
          <div className="min-w-0 w-full">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2 text-sm font-extrabold text-[#111318]">
                <Cpu className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                <span>Uji Kriptografi Asli Browser (Web Crypto API)</span>
              </div>
              <span className="shrink-0 rounded-full bg-[#DBEAFE] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#1D4ED8]">
                ECDH P-256 + AES-256-GCM
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
              Bukan sekadar animasi: browser Anda langsung membuat sepasang kunci kembar asli (<strong>ECDH P-256</strong>),
              memurnikannya lewat <strong>HKDF-SHA256</strong>, lalu mengunci pesan di bawah dengan{' '}
              <strong>AES-256</strong> secara nyata di perangkat Anda sendiri.
            </p>

            <div className="mt-3">
              <input
                id="webcrypto-msg"
                name="webcryptoMsg"
                aria-label="Pesan rahasia untuk uji enkripsi Web Crypto API"
                type="text"
                maxLength={180}
                value={browserMsg}
                onChange={(e) => setBrowserMsg(e.target.value)}
                className="w-full rounded-xl border border-[#D6D3CB] bg-white px-3.5 py-2 font-mono text-xs text-[#111318]"
                placeholder="Ketik pesan rahasia Anda..."
              />
              <motion.button
                type="button"
                disabled={running}
                data-tip-title="Enkripsi Nyata Web Crypto API"
                data-tip="Menjalankan pembuatan kunci ECDH P-256, pemurnian HKDF, dan enkripsi AES-256 asli di browser Anda sekarang!"
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.97 }}
                onMouseEnter={() => playSfx('hover')}
                onClick={handleRealHandshake}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-3.5 py-2.5 text-center text-xs leading-snug font-bold text-white transition hover:bg-[#1E40AF] disabled:opacity-60 cursor-pointer"
              >
                <KeyRound className="h-4 w-4 shrink-0" />
                <span>{running ? 'Membuat Kunci & Mengunci Pesan...' : 'Uji Buat Kunci Kembar & Kunci Pesan (ECDH + AES-256)'}</span>
              </motion.button>
            </div>

            {cryptoErr && (
              <div className="mt-3 rounded-xl bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">{cryptoErr}</div>
            )}

            {cryptoRes && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 w-full min-w-0 space-y-2 overflow-hidden rounded-xl border border-[#E5E3DC] bg-white p-3.5 font-mono text-[11px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-[#15803D] font-bold">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    Kunci Kembar Anton &amp; Reza 100% Sama: {cryptoRes.keysIdentical ? 'YA (256-bit)' : 'TIDAK'}
                  </span>
                  <span className="shrink-0">Waktu: {cryptoRes.elapsedMs} ms</span>
                </div>
                <div className="font-sans text-[10px] text-[#6B7280]">
                  (Kode 0-9 &amp; a-f di bawah disebut heksadesimal: cara ringkas komputer menulis angka raksasa)
                </div>
                <div className="w-full text-[#4B5563]" title={cryptoRes.alicePubHex}>
                  <span className="block font-semibold text-[#1D4ED8] sm:inline">Campuran Terbuka Anton: </span>
                  <span className="block truncate sm:inline">{cryptoRes.alicePubHex}</span>
                </div>
                <div className="w-full text-[#4B5563]" title={cryptoRes.bobPubHex}>
                  <span className="block font-semibold text-[#0F766E] sm:inline">Campuran Terbuka Reza: </span>
                  <span className="block truncate sm:inline">{cryptoRes.bobPubHex}</span>
                </div>
                <div className="w-full text-[#111318]" title={cryptoRes.hkdfKeyAlice}>
                  <span className="block font-semibold text-[#B45309] sm:inline">Kunci Kembar 256-bit (Tak Dikirim): </span>
                  <span className="block truncate sm:inline">{cryptoRes.hkdfKeyAlice}</span>
                </div>
                <div className="w-full text-[#4B5563]" title={cryptoRes.ciphertextHex}>
                  <span className="block font-semibold text-[#B91C1C] sm:inline">Pesan Teracak di Internet: </span>
                  <span className="block truncate sm:inline">{cryptoRes.ciphertextHex}</span>
                </div>
                <div className="flex items-start gap-1.5 rounded-lg bg-[#F0FDF4] p-2 text-[#166534]">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span className="min-w-0 break-words font-sans text-xs font-semibold">
                    Pesan Terbuka Utuh di HP Reza: &quot;{cryptoRes.decryptedText}&quot;
                  </span>
                </div>
                <div className="rounded-lg bg-[#EFF6FF]/70 px-2.5 py-1.5 font-sans text-[11px] leading-snug text-[#1E3A8A]">
                  <strong>Seberapa kuat kunci 256-bit (256 sakelar 0/1)?</strong> Ada 2<sup>256</sup> (~1,15 × 10<sup>77</sup>)
                  kemungkinan kombinasi, mendekati jumlah seluruh atom di alam semesta teramati!
                </div>
              </motion.div>
            )}
          </div>

          {!cryptoRes && (
            <div className="mt-4 rounded-xl border border-dashed border-[#CBD5E1] bg-white/70 p-4 text-center text-xs text-[#64748B]">
              Klik tombol biru di atas untuk menyaksikan kunci sesi 256-bit asli dibuat seketika oleh Web Crypto Engine.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
