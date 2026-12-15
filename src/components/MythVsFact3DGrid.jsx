import { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCw, CheckCircle2 } from 'lucide-react';
import { playSfx } from '../lib/soundEngine';

const CARDS = [
  {
    id: 'mitos-1',
    num: '01',
    frontTitle: 'Apakah Diffie-Hellman dipakai langsung untuk mengacak teks pesan?',
    backTitle: 'Bukan, ia hanya membuat kunci kembar',
    backText:
      'Diffie-Hellman tidak menyentuh isi teks Anda. Tugasnya menyepakati satu kunci rahasia bersama, lalu algoritma seperti AES-256 yang mengacak pesan.',
    accent: '#1D4ED8',
  },
  {
    id: 'mitos-2',
    num: '02',
    frontTitle: 'Jika penyadap melihat semua angka yang lewat Wi-Fi, apakah kuncinya bocor?',
    backTitle: 'Tidak, terkunci Masalah Logaritma Diskret',
    backText:
      'Menghitung campuran publik sangat cepat, tetapi menebak balik rahasia aslinya pada angka raksasa 600 digit (2048-bit) butuh ribuan tahun meski memakai superkomputer.',
    accent: '#0F766E',
  },
  {
    id: 'mitos-3',
    num: '03',
    frontTitle: 'Apakah Diffie-Hellman klasik (1976) sudah kebal dari segala jenis serangan?',
    backTitle: 'Masih perlu autentikasi sertifikat digital',
    backText:
      'Versi murni tidak mengecek identitas pengirim sehingga rentan penyusup di tengah (MITM). Di dunia nyata, ia selalu dipasangkan dengan Sertifikat Digital TLS (X.509).',
    accent: '#B91C1C',
  },
];

function FlipCard({ card }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="perspective-1000 h-64 w-full sm:h-60">
      <motion.button
        type="button"
        data-tip-title="Kartu Flip 3D"
        data-tip={flipped ? 'Klik lagi untuk kembali ke pertanyaan.' : 'Klik atau sentuh untuk membalik kartu dan melihat fakta aslinya!'}
        onMouseEnter={() => playSfx('hover')}
        onClick={() => {
          playSfx('flip');
          setFlipped((prev) => !prev);
        }}
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.98 }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.5, type: 'spring', stiffness: 175, damping: 18 }}
        className="preserve-3d relative h-full w-full cursor-pointer text-left focus:outline-none"
        aria-pressed={flipped}
      >
        {/* Front Side */}
        <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#E5E3DC] bg-white p-5 shadow-2xs hover:border-[#1D4ED8]/45">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold" style={{ color: card.accent }}>
              PERTANYAAN {card.num}
            </span>
            <RotateCw className="h-3.5 w-3.5 text-[#9CA3AF]" />
          </div>
          <h3 className="text-[15px] font-bold leading-snug text-[#111318]">{card.frontTitle}</h3>
          <span className="text-[11px] font-semibold text-[#6B7280]">Klik kartu untuk melihat jawaban</span>
        </div>

        {/* Back Side */}
        <div
          className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs"
          style={{ borderColor: card.accent }}
        >
          <span
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase"
            style={{ color: card.accent }}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Jawaban
          </span>
          <div>
            <h4 className="text-sm font-extrabold text-[#111318]">{card.backTitle}</h4>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">{card.backText}</p>
          </div>
          <span className="text-[11px] font-semibold text-[#6B7280]">Klik lagi untuk membalik</span>
        </div>
      </motion.button>
    </div>
  );
}

export default function MythVsFact3DGrid() {
  return (
    <section id="cek-fakta" data-aos="fade-up" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] font-bold tracking-wider text-[#0F766E] uppercase">
            Cek Cepat • Kartu Flip 3D
          </span>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#111318]">
            Tiga Kesalahpahaman yang Paling Sering Muncul
          </h2>
        </div>
        <span className="text-xs text-[#6B7280]">Klik kartu untuk membalik</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {CARDS.map((card) => (
          <FlipCard key={card.id} card={card} />
        ))}
      </div>
    </section>
  );
}
