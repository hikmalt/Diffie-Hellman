import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { playSfx } from '../lib/soundEngine';

const TERMS = [
  {
    id: 'mod',
    term: 'Modulo (mod)',
    short: 'Aritmetika Jam Dinding',
    analogy:
      'Sama seperti jam dinding 12 jam: pukul 10 ditambah 5 jam bukan pukul 15, melainkan kembali ke pukul 3 (15 mod 12 = 3). Komputer memakai mod sebagai "pencacah informasi" agar angka hasil selalu melingkar dan menyembunyikan berapa kali jarum telah berputar.',
  },
  {
    id: 'generator',
    term: 'Generator / Akar Primitif (g)',
    short: 'Roda Pemutar Merata',
    analogy:
      'Jika angka dasar g dipilih sembarangan (misal angka 2 pada jam 12), hasilnya cepat terjebak di putaran kecil (4, 8, 4, 8) sehingga mudah ditebak. Generator yang baik mampu mengunjungi seluruh posisi jam dinding secara acak merata.',
  },
  {
    id: 'dlp',
    term: 'Logaritma Diskret (DLP)',
    short: 'Pintu Jebakan Satu Arah',
    analogy:
      'Menghitung 5⁶ mod 23 = 8 sangat cepat (sepersekian mikrodetik), tetapi menebak balik "5 pangkat berapa di jam 23 yang menghasilkan 8?" memaksa penyadap mencoba satu per satu. Pada bilangan 600 digit, butuh waktu miliaran tahun.',
  },
  {
    id: 'sqmul',
    term: 'Square-and-Multiply',
    short: 'Jalan Pintas Pangkat Supercepat',
    analogy:
      'Bayangkan mengangkat beban 13 kg: cara lambat adalah mengangkat 1 kg sebanyak 13 kali, sedangkan cara cerdas memakai pelat kelipatan dua (8 + 4 + 1 kg). Komputer memecah pangkat rahasia ke angka biner (0 = kuadrat saja, 1 = kuadrat lalu kali) sehingga pangkat 600 digit selesai dalam 1 milidetik.',
  },
  {
    id: 'hkdf',
    term: 'HKDF-SHA256',
    short: 'Kilang Pemurni & Pencetak Kunci',
    analogy:
      'Angka mentah Z hasil Diffie-Hellman ibarat bahan baku yang masih punya struktur matematis. HKDF memprosesnya dalam dua tahap: (1) Extract (Pemurnian) melebur Z menjadi benih acak murni, lalu (2) Expand (Pencetakan) membagi benih itu menjadi beberapa kunci 256-bit terpisah untuk enkripsi pesan dan cek keutuhan data.',
  },
  {
    id: 'aead',
    term: 'AES-256-GCM (AEAD)',
    short: 'Amplop Terkunci + Segel Anti-Rusak',
    analogy:
      'Setelah Diffie-Hellman dan HKDF selesai membuat kunci bersama, AES mengacak isi pesan agar tidak terbaca, sedangkan mode GCM (AEAD) menempelkan segel keamanan anti-rusak. Jika peretas mengubah 1 huruf saja di tengah jalan, segelnya langsung pecah dan HP penerima otomatis menolak pesan palsu itu.',
  },
  {
    id: 'pfs',
    term: 'Perfect Forward Secrecy (PFS)',
    short: 'Kunci Sekali Pakai Lalu Ditimpa Nol (Zeroize)',
    analogy:
      'Setiap kali Anda membuka chat atau situs web, dibuat kunci sementara khusus sesi itu saja lalu memori RAM tempat menyimpannya langsung ditimpa nol (zeroize), ibarat membakar kertas coretan selesai rapat. Jika kunci utama server dicuri tahun depan, rekaman data lama tetap terkunci selamanya.',
  },
  {
    id: 'mitm-pki',
    term: 'MITM, Tanda Tangan & Sertifikat Digital',
    short: 'Penyamar vs Paspor & Segel Lilin Digital',
    analogy:
      'Serangan Man-in-the-Middle (MITM) terjadi saat penyusup menyamar di tengah obrolan. Tanda Tangan Digital (Ed25519/RSA) bekerja seperti segel lilin unik pada sidik jari data (ubah 1 angka saja, segelnya pecah), sedangkan Sertifikat Digital (X.509) ibarat paspor berstempel Kantor Imigrasi tepercaya (Root CA) di browser Anda.',
  },
  {
    id: 'ecdh',
    term: 'Kurva Eliptik (ECDH / X25519)',
    short: 'Analogi Meja Biliar 15× Lebih Cepat',
    analogy:
      'Bayangkan bola biliar yang memantul di meja melengkung: memantulkan bola 1.000 kali mudah, tapi melihat posisi akhir bola tidak membocorkan jumlah pantulannya. Jalur pintas ini 15× lebih cepat dan kuncinya 12× lebih kecil dibanding pangkat angka 600 digit.',
  },
  {
    id: 'sidechannel',
    term: 'Side-Channel & Waktu-Konstan',
    short: 'Stopwatch Pembobol Brankas vs Irama Tetap',
    analogy:
      'Ibarat pembobol brankas yang membawa stopwatch untuk mengukur selisih sepersekian detik antara tebakan benar dan salah, peretas bisa menebak bit kunci dari jeda waktu CPU. Algoritma waktu-konstan (Montgomery Ladder) membuat durasi kerja prosesor selalu sama persis di setiap bit sehingga stopwatch peretas tidak berguna.',
  },
  {
    id: 'logjam',
    term: 'Serangan Logjam',
    short: 'Kamus Contekan Raksasa',
    analogy:
      'Jika ribuan server memakai bilangan prima lemah (512-1024 bit) yang sama persis, penyerang cukup menyusun satu "kamus contekan" raksasa (pra-komputasi) sekali di awal lalu membongkar banyak koneksi dalam hitungan detik. Solusinya: wajib memakai ECDH atau prima aman minimal 2048-3072 bit.',
  },
  {
    id: 'dheat',
    term: 'Serangan D(HE)at (DoS)',
    short: 'Jebakan Soal Palsu di Loket Server',
    analogy:
      'Ibarat penjahat yang melempar ribuan kertas berisi angka acak palsu ke petugas loket tiket sehingga petugas kewalahan menghitung sendiri hingga pingsan. Penyerang membanjiri server dengan kunci palsu tanpa beban hitung, memaksa CPU server macet 100% dan gagal melayani pengguna asli. Solusinya: beralih ke kurva ringan X25519.',
  },
  {
    id: 'pohlig',
    term: 'Pohlig-Hellman & Prima Aman',
    short: 'Analogi Odometer Roda Kecil',
    analogy:
      'Jika ukuran jam modulo p-1 tersusun dari perkalian angka kecil (seperti roda odometer mobil yang terpisah 2, 3, 5, 7), peretas bisa membongkar tiap roda kecil itu dalam milidetik lalu menggabungkan hasilnya. Prima aman (p = 2q + 1) menjaga roda tetap raksasa dan utuh.',
  },
  {
    id: 'x3dh',
    term: 'X3DH & Double Ratchet',
    short: 'Kunci Pas Satu Arah untuk Chat Offline',
    analogy:
      'Agar chat WhatsApp tetap aman walau HP teman sedang mati, HP teman sebelumnya menitipkan stok "gembok sekali pakai" di server (X3DH). Saat chat berlangsung, Double Ratchet bekerja seperti kunci pas bergigi satu arah: setiap balasan pesan langsung memutar kunci maju ke kunci baru dan menghancurkan kunci lama sehingga tidak bisa diputar mundur.',
  },
  {
    id: 'pqc',
    term: 'Hibrida Pasca-Kuantum (ML-KEM)',
    short: 'Hutan Kisi Berdimensi Tinggi Tahan Kuantum',
    analogy:
      'Komputer kuantum adalah komputer masa depan berbasis fisika partikel kecil yang kelak mampu memecahkan rumus lama lebih cepat. Karena peretas bisa merekam data hari ini untuk dibuka nanti (Harvest Now, Decrypt Later), ML-KEM menyembunyikan kunci ibarat menaruh harta di hutan pohon pinus ratusan dimensi yang sengaja digeser sedikit oleh koordinat acak (noise/LWE), sehingga komputer biasa maupun kuantum tersesat saat mencarinya.',
  },
];

export default function PlainGlossaryStrip() {
  const [activeId, setActiveId] = useState(TERMS[0].id);
  const current = TERMS.find((t) => t.id === activeId) || TERMS[0];

  return (
    <section
      id="kamus-istilah"
      data-aos="fade-up"
      className="min-w-0 rounded-2xl border border-[#E5E3DC] bg-white p-4 shadow-xs sm:p-8"
    >
      <div className="mb-5 border-b border-[#EFECE6] pb-4">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-[#0F766E] uppercase">
          <BookOpen className="h-3.5 w-3.5" />
          Kamus Cepat • Bahasa Sehari-hari &amp; Akademik
        </span>
        <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-[#111318] sm:text-2xl">
          Masih Ada Istilah Asing? Klik Istilah di Bawah untuk Penjelasan Singkat
        </h2>
      </div>

      {/* Clickable Term Chips */}
      <div className="flex flex-wrap gap-2">
        {TERMS.map((item) => {
          const active = item.id === activeId;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onMouseEnter={() => playSfx('hover')}
              onClick={() => {
                playSfx('click');
                setActiveId(item.id);
              }}
              className={`rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                active
                  ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white shadow-2xs'
                  : 'border-[#E5E3DC] bg-[#FAF9F5] text-[#111318] hover:bg-[#EFEDE6]'
              }`}
            >
              {item.term}
            </motion.button>
          );
        })}
      </div>

      {/* Clean Explanation Display */}
      <div className="mt-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="rounded-xl border border-[#DBEAFE] bg-[#F8FAFC] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-[#111318]">{current.term}</h3>
              <span className="rounded-md bg-[#DBEAFE] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#1E40AF]">
                {current.short}
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#374151]">{current.analogy}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
