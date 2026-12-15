import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Shield, CheckCircle2, Award, RotateCcw, Layers } from 'lucide-react';
import LottiePlayer from './LottiePlayer';
import quantumLatticeLottie from '../assets/lottie/quantumLatticeLottie.json';
import { playSfx } from '../lib/soundEngine';

const SHIELD_LAYERS_3D = [
  {
    id: 'l1',
    num: 'LAPISAN 1',
    title: 'Paspor Digital (Sertifikat CA) & Segel Lilin',
    role: 'Mencegah Penipu Menyamar (MITM)',
    color: '#0F766E',
    softBg: '#F0FDFA',
    border: '#99F6E4',
    detail:
      'Sebelum kunci dibuat, HP memeriksa stempel resmi Kantor Imigrasi Digital (CA) milik server bank atau teman. Begitu ada penipu menyamar di tengah, segelnya langsung pecah dan koneksi diblokir.',
  },
  {
    id: 'l2',
    num: 'LAPISAN 2',
    title: 'Diffie-Hellman (X25519 + Kisi ML-KEM)',
    role: 'Mencetak Kunci Kembar Tanpa Mengirim Kunci',
    color: '#1D4ED8',
    softBg: '#EFF6FF',
    border: '#BFDBFE',
    detail:
      'HP dan server meracik satu kunci rahasia kembar dalam 0,19 milidetik (1.500× lebih cepat dari kedipan mata), lalu dipadukan kisi pasca-kuantum ML-KEM agar tetap aman di era komputer kuantum.',
  },
  {
    id: 'l3',
    num: 'LAPISAN 3',
    title: 'Amplop AEAD (AES-256-GCM) + Zeroize',
    role: 'Mengunci Isi Pesan & Menghapus Jejak',
    color: '#15803D',
    softBg: '#F0FDF4',
    border: '#BBF7D0',
    detail:
      'Kunci kembar dipakai mengacak pesan dengan 2²⁵⁶ kombinasi plus segel anti-ubah. Begitu sesi selesai, kunci sementara di RAM langsung ditimpa nol (zeroize) agar rekaman lama mustahil dibuka.',
  },
];

const REAL_SYSTEMS = [
  {
    name: 'TLS 1.3 (HTTPS / RFC 8446)',
    proto: 'Kunci Sementara ECDHE (X25519) + Pemurni HKDF',
    pfs: 'Kunci sekali pakai lalu dibuang (PFS)',
    desc: 'Jika versi lama (TLS 1.2) butuh 2 kali kirim-balas, TLS 1.3 cukup 1 kali bolak-balik (1-RTT): browser langsung mengirim keping kunci X25519 di pesan pertama, lalu server membalas keping lawannya beserta KTP Digital (Sertifikat).',
  },
  {
    name: 'Signal & WhatsApp (X3DH)',
    proto: 'Stok Kunci Cadangan (X3DH) + Putar Kunci (Double Ratchet)',
    pfs: 'Tetap aman walau HP teman sedang offline',
    desc: 'HP teman menitipkan stok gembok publik cadangan di server sebelum offline. Setelah chat berjalan, Double Ratchet bekerja seperti kunci pas bergigi satu arah yang terus mencetak kunci baru di setiap balasan dan memusnahkan kunci lama.',
  },
  {
    name: 'VPN WireGuard',
    proto: 'Curve25519 Waktu-Konstan + Ganti Kunci Otomatis',
    pfs: 'Kunci diganti baru tiap 2 menit',
    desc: 'Membangun terowongan baja rahasia anti-intip saat memakai Wi-Fi kafe atau kampus, dengan durasi prosesor tetap agar kebal penyadapan waktu (side-channel).',
  },
];

const SECURITY_CONTROLS = [
  'Pelindung Anti-Sisipan (CSP & Security Headers): memblokir skrip asing, mencegah pemalsuan bingkai halaman, dan menjaga keamanan aset.',
  'Validasi Angka Ketat & Anti-Injeksi (perhitungan bilangan besar BigInt & standar NIST): seluruh angka simulasi diperiksa batas amannya (1 < Y < p-1) tanpa memakai fungsi berisiko eval().',
  'Enkripsi 100% di Perangkat Anda (Web Crypto API): kunci rahasia 256-bit dibuat langsung di browser Anda tanpa pernah mengirim rahasia ke server luar.',
];

const QUIZ_DATA = [
  {
    q: '1. Mengapa dalam Diffie–Hellman pihak ketiga (Eve) sulit menemukan rahasia bersama Z walau mengetahui p, g, A, dan B?',
    opts: [
      'Karena p, g, A, dan B dienkripsi terlebih dahulu dengan kata sandi admin.',
      'Karena mencari pangkat (eksponen) rahasia a dari A = gᵃ mod p menuntut pemecahan Masalah Logaritma Diskret (DLP).',
      'Karena Anton mengirimkan angka rahasia a lewat pesan terpisah.',
    ],
    ans: 1,
    exp: 'Tepat! Operasi pangkat modular (gᵃ mod p) cepat dilakukan, tetapi membalikannya untuk mencari eksponen rahasia a (DLP) secara komputasi tidak layak untuk modulus aman modern.',
  },
  {
    q: '2. Apa kelemahan paling fatal dari Diffie–Hellman murni (1976) bila tidak digabung tanda tangan digital/sertifikat?',
    opts: [
      'Ukuran kuncinya selalu 1 bit.',
      'Rentan serangan aktif Man-in-the-Middle (MITM) karena pengirim tidak terautentikasi.',
      'Hanya dapat berjalan di browser Chrome.',
    ],
    ans: 1,
    exp: 'Benar! Tanpa autentikasi Sertifikat Digital (CA/X.509) atau tanda tangan digital, penyerang aktif seperti Eve bisa menyamar di tengah dan memecah sesi (K_AE ≠ K_EB).',
  },
  {
    q: '3. Mengapa WhatsApp dan browser modern (TLS 1.3) memilih kurva eliptik X25519 dibanding metode pangkat bilangan raksasa lama (FFDHE-3072)?',
    opts: [
      'X25519 berukuran 12× lebih ringkas (32 Byte) dan ~15,8× lebih cepat dengan keamanan setara serta tahan penyadapan waktu.',
      'X25519 tidak memerlukan kunci publik sama sekali.',
      'Metode lama sudah tidak bisa dipakai untuk bilangan bulat.',
    ],
    ans: 0,
    exp: 'Benar! Berdasarkan hasil uji OpenSSL di Bab 4 laporan, X25519 hanya butuh 0,1964 ms (32 B) dibanding FFDHE-3072 yang butuh 3,1115 ms (384 B).',
  },
  {
    q: '4. Bagaimana keamanan internet bersiap menghadapi komputer kuantum supercepat di masa depan (algoritma Shor)?',
    opts: [
      'Menghapus seluruh enkripsi dari internet.',
      'Menggabungkan X25519 dengan algoritma kisi tahan kuantum ML-KEM-768 (mode hibrida).',
      'Mengganti bilangan prima p menjadi angka genap.',
    ],
    ans: 1,
    exp: 'Tepat! Skema hibrida menggabungkan kurva eliptik klasik dengan matematika kisi tahan kuantum (ML-KEM) sehingga data yang direkam hari ini tetap aman di masa depan.',
  },
];

const RECAP_STEPS = [
  { n: '1', title: 'Masalahnya', desc: 'Chat WhatsApp lewat server di tengah; mengirim kunci langsung pasti ketahuan.' },
  { n: '2', title: 'Trik Cat', desc: 'Aduk cat umum + rahasia, tukar campuran, lalu aduk lagi hingga jadi 1 warna kunci yang sama.' },
  { n: '3', title: 'Pangkat & mod', desc: 'Tambah/kali gampang dibalik; pangkat + jam dinding mod menyembunyikan jumlah putaran.' },
  { n: '4', title: 'Anti-Penipu', desc: 'Pasangkan Sertifikat Digital (KTP resmi CA) agar Eve tidak bisa menyamar di tengah.' },
  { n: '5', title: 'Versi Cepat', desc: 'Kurva Eliptik (meja biliar X25519) 15× lebih cepat & 12× lebih ringan di HP.' },
  { n: '6', title: 'Siap Kuantum', desc: 'Kunci sekali pakai dibakar (PFS) + kisi tahan kuantum (ML-KEM) melindungi masa depan.' },
];

export default function TlsAndQuizSection() {
  const [activeLayer, setActiveLayer] = useState(1);
  const [answers, setAnswers] = useState({});
  const answeredCount = Object.keys(answers).length;
  const score = Object.entries(answers).filter(([idx, pick]) => QUIZ_DATA[idx].ans === pick).length;
  const allDone = answeredCount === QUIZ_DATA.length;

  const pickAnswer = (qIdx, oIdx, isRight) => {
    playSfx(isRight ? 'success' : 'alert');
    setAnswers((prev) => {
      const next = { ...prev, [qIdx]: oIdx };
      const nextScore = Object.entries(next).filter(([i, p]) => QUIZ_DATA[i].ans === p).length;
      if (Object.keys(next).length === QUIZ_DATA.length && nextScore === QUIZ_DATA.length) {
        try {
          confetti({ particleCount: 55, spread: 70, origin: { y: 0.72 } });
        } catch {
          // Ignore confetti errors
        }
      }
      return next;
    });
  };

  return (
    <div className="space-y-12">
      {/* Open-Canvas Real-World Deployments (breaks monotonous boxed card rhythm!) */}
      <section id="penerapan-nyata" data-aos="fade-up" className="space-y-5">
        <div>
          <span className="font-mono text-[11px] font-bold tracking-wider text-[#111318] uppercase">
            06 / Penerapan Produksi &amp; Arsitektur Web
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#111318]">
            Diffie-Hellman di Dunia Nyata &amp; Proteksi Keamanan Web
          </h2>
        </div>

        {/* Interactive 3D Three-Layer Shield Stack + Custom Quantum Lattice Lottie */}
        <div className="min-w-0 rounded-2xl border border-[#E5E3DC] bg-white p-4 shadow-xs sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE6] pb-3.5">
            <div className="flex items-center gap-2 text-xs font-extrabold tracking-wide text-[#111318] uppercase">
              <Layers className="h-4 w-4 text-[#1D4ED8]" />
              <span>Visualisasi 3D: Bagaimana 3 Lapisan Keamanan Bekerja Bersama</span>
            </div>
            <span className="font-mono text-[10px] font-bold text-[#6B7280]">Klik tiap lapisan 3D untuk membedah</span>
          </div>

          <div className="grid items-center gap-6 lg:grid-cols-12">
            {/* 3D Perspective Interactive Layer Stack */}
            <div className="perspective-1000 space-y-2.5 lg:col-span-7">
              {SHIELD_LAYERS_3D.map((layer, idx) => {
                const isSelected = activeLayer === idx;
                return (
                  <motion.button
                    key={layer.id}
                    type="button"
                    data-tip-title={layer.num}
                    data-tip={`Klik pelat 3D ini untuk melihat cara kerja ${layer.title}.`}
                    onMouseEnter={() => playSfx('hover')}
                    onClick={() => {
                      playSfx('flip');
                      setActiveLayer(idx);
                    }}
                    animate={{
                      rotateX: isSelected ? 0 : 7,
                      rotateY: isSelected ? 0 : -4,
                      scale: isSelected ? 1.015 : 0.985,
                      x: isSelected ? 6 : 0,
                    }}
                    whileHover={{ rotateX: 0, rotateY: 0, x: 8, scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    style={{
                      borderColor: isSelected ? layer.color : '#E5E3DC',
                      backgroundColor: isSelected ? layer.softBg : '#FAF9F5',
                    }}
                    className="w-full rounded-xl border-2 p-3.5 text-left shadow-2xs transition-colors cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span
                        className="rounded-md px-2 py-0.5 font-mono text-[10px] font-extrabold text-white"
                        style={{ backgroundColor: layer.color }}
                      >
                        {layer.num}
                      </span>
                      <span className="text-[11px] font-bold text-[#4B5563]">{layer.role}</span>
                    </div>
                    <div className="mt-1.5 text-sm font-extrabold text-[#111318]">{layer.title}</div>
                  </motion.button>
                );
              })}
            </div>

            {/* Live Quantum Lattice Lottie + Active Layer Story */}
            <div
              data-tip-title="Kisi Pasca-Kuantum (ML-KEM)"
              data-tip="Animasi jaringan kisi berdimensi tinggi yang melindungi kunci internet dari komputer kuantum masa depan."
              className="flex flex-col items-center rounded-2xl border border-[#E5E3DC] bg-[#FAF9F5] p-4 text-center lg:col-span-5"
            >
              <div className="h-36 w-36">
                <LottiePlayer animationData={quantumLatticeLottie} loop className="h-full w-full" />
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={SHIELD_LAYERS_3D[activeLayer].id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="mt-2"
                >
                  <div
                    className="font-mono text-[11px] font-extrabold uppercase"
                    style={{ color: SHIELD_LAYERS_3D[activeLayer].color }}
                  >
                    {SHIELD_LAYERS_3D[activeLayer].num} • {SHIELD_LAYERS_3D[activeLayer].role}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#374151]">
                    {SHIELD_LAYERS_3D[activeLayer].detail}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {REAL_SYSTEMS.map((sys) => (
            <div key={sys.name} className="flex flex-col justify-between rounded-2xl border border-[#E5E3DC] bg-white p-5 shadow-2xs">
              <div>
                <div className="text-sm font-extrabold text-[#111318]">{sys.name}</div>
                <div className="mt-1 font-mono text-[11px] font-semibold text-[#1D4ED8]">{sys.proto}</div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#4B5563]">{sys.desc}</p>
              </div>
              <div className="mt-4 border-t border-[#EFECE6] pt-2.5 font-mono text-[10px] font-bold text-[#166534]">
                {sys.pfs}
              </div>
            </div>
          ))}
        </div>

        {/* Security Self-Hardening Strip */}
        <div className="rounded-2xl border border-[#E2DFD7] bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-extrabold tracking-wide text-[#111318] uppercase">
            <Shield className="h-4 w-4 text-[#0F766E]" />
            <span>Penerapan Keamanan Langsung pada Aplikasi Web React Ini</span>
          </div>
          <ul className="mt-3 grid gap-2.5 text-xs text-[#334155] md:grid-cols-3">
            {SECURITY_CONTROLS.map((item) => (
              <li key={item} className="flex items-start gap-2 rounded-xl bg-[#FAF9F5] p-3 border border-[#EFECE6]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 1-Minute Full Story Visual Recap (locks in comprehension before the Quiz!) */}
      <section data-aos="fade-up" className="space-y-4">
        <div>
          <span className="font-mono text-[11px] font-bold tracking-wider text-[#1D4ED8] uppercase">
            Ringkasan 1 Menit • Peta Alur Utuh
          </span>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#111318]">
            Enam Ide Inti Diffie-Hellman yang Baru Anda Pelajari
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RECAP_STEPS.map((st) => (
            <div key={st.n} className="rounded-xl border border-[#E5E3DC] bg-white p-4 shadow-2xs">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#111318] font-mono text-[11px] font-bold text-white">
                  {st.n}
                </span>
                <h3 className="text-xs font-extrabold text-[#111318]">{st.title}</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">{st.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Quick Comprehension Quiz */}
      <section
        id="kuis-interaktif"
        data-aos="fade-up"
        className="min-w-0 rounded-2xl border border-[#E5E3DC] bg-white p-4 shadow-xs sm:p-8"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#EFECE6] pb-5">
          <div>
            <span className="font-mono text-[11px] font-bold tracking-wider text-[#1D4ED8] uppercase">
              07 / Uji Pemahaman
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#111318]">
              Evaluasi Singkat Pemahaman Diffie-Hellman
            </h2>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-[#E5E3DC] bg-[#FAF9F5] px-4 py-2 font-mono text-sm font-bold text-[#111318]">
            <Award className="h-4 w-4 text-[#B45309]" />
            <span>
              Skor: {score} / {QUIZ_DATA.length}
            </span>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {QUIZ_DATA.map((item, qIdx) => {
            const picked = answers[qIdx];
            const answered = picked !== undefined;
            return (
              <div key={qIdx} className="rounded-2xl border border-[#E5E3DC] bg-[#FAF9F5] p-5">
                <p className="text-xs font-extrabold leading-relaxed text-[#111318]">{item.q}</p>
                <div className="mt-3 space-y-2">
                  {item.opts.map((opt, oIdx) => {
                    const isPicked = picked === oIdx;
                    const isCorrect = item.ans === oIdx;
                    let cls = 'border-[#E5E3DC] bg-white text-[#111318] hover:bg-[#EFEDE6]';
                    if (answered) {
                      if (isCorrect) cls = 'border-[#15803D] bg-[#F0FDF4] text-[#166534] font-semibold';
                      else if (isPicked) cls = 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]';
                      else cls = 'border-[#E5E3DC] bg-white/70 text-[#6B7280]';
                    }
                    return (
                      <motion.button
                        key={oIdx}
                        type="button"
                        whileHover={{ scale: 1.01, x: 2 }}
                        whileTap={{ scale: 0.98 }}
                        onMouseEnter={() => playSfx('hover')}
                        onClick={() => pickAnswer(qIdx, oIdx, oIdx === item.ans)}
                        className={`w-full rounded-xl border px-3 py-2 text-left text-xs transition cursor-pointer ${cls}`}
                      >
                        {opt}
                      </motion.button>
                    );
                  })}
                </div>
                {answered && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`mt-3 rounded-xl p-2.5 text-[11px] leading-relaxed ${
                      picked === item.ans ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#FEE2E2] text-[#991B1B]'
                    }`}
                  >
                    {item.exp}
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

        {/* Rewarding Game-Like Quiz Finale Banner */}
        {allDone && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 ${
              score === QUIZ_DATA.length
                ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
                : 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1E3A8A]'
            }`}
          >
            <div>
              <div className="text-sm font-extrabold">
                {score === QUIZ_DATA.length
                  ? 'Sempurna (4/4)! Anda Sudah Menguasai Inti Diffie-Hellman!'
                  : `Selesai! Skor Anda ${score}/${QUIZ_DATA.length}. Baca kembali kotak penjelasan hijau di atas untuk melengkapi pemahaman.`}
              </div>
              <p className="mt-0.5 text-xs opacity-90">
                {score === QUIZ_DATA.length
                  ? 'Anda baru saja menuntaskan alur utuh: dari teka-teki chat WhatsApp, jam dinding modulo, ancaman penipu MITM, meja biliar kurva eliptik, hingga kesiapan era kuantum.'
                  : 'Anda bisa mengulangi kuis kapan saja untuk menguji ingatan.'}
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onMouseEnter={() => playSfx('hover')}
              onClick={() => {
                playSfx('click');
                setAnswers({});
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#111318] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Ulangi Kuis
            </motion.button>
          </motion.div>
        )}
      </section>
    </div>
  );
}
