import { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ShieldCheck, EyeOff, MessageSquareLock, LockOpen } from 'lucide-react';
import CharacterAvatar from './CharacterAvatar';
import LottiePlayer from './LottiePlayer';
import shieldRadarLottie from '../assets/lottie/shieldRadarLottie.json';
import { playSfx } from '../lib/soundEngine';

const MODES = {
  passive: {
    id: 'passive',
    label: '1. Jalur Normal (Eve Pasif)',
    short: 'Eve hanya mengintip A=8 dan B=19. Kunci sama K=2; pesan terenkripsi aman.',
    aliceKey: 2,
    bobKey: 2,
    eveAliceKey: null,
    eveBobKey: null,
    breached: false,
    blocked: false,
  },
  mitm: {
    id: 'mitm',
    label: '2. Serangan Aktif MITM (Tanpa Autentikasi)',
    short: 'Eve menyusup ke tengah, mengganti A & B dengan E₁=21 dan E₂=17! Anton pakai K_AE=12, Reza pakai K_EB=7, sehingga Eve bisa baca & ubah semua pesan!',
    aliceKey: 12,
    bobKey: 7,
    eveAliceKey: 12,
    eveBobKey: 7,
    breached: true,
    blocked: false,
  },
  pki: {
    id: 'pki',
    label: '3. Dilindungi Sertifikat Digital (KTP Resmi CA)',
    short: 'Setiap kunci publik ditandatangani secara resmi (Sertifikat TLS). Kunci palsu Eve langsung ditolak otomatis sebelum pertukaran selesai!',
    aliceKey: 2,
    bobKey: 2,
    eveAliceKey: null,
    eveBobKey: null,
    breached: false,
    blocked: true,
  },
};

const MODE_ORDER = ['passive', 'mitm', 'pki'];

export default function MitmAttackArena() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { amount: 0.3, once: false });

  const [modeKey, setModeKey] = useState('passive');
  const [autoCycle, setAutoCycle] = useState(true);
  const [modControlled, setModControlled] = useState(false);
  const [secretMsg, setSecretMsg] = useState('TRANSFER RP 25.000.000 KE REK-ANTON-01');
  const mode = MODES[modeKey];

  useEffect(() => {
    const onMod = (e) => {
      const d = e?.detail || {};
      if (!d.active) {
        setModControlled(false);
        return;
      }
      if (d.stepId === 'mitm' && d.mitmMode) {
        setModControlled(true);
        setModeKey(d.mitmMode);
      } else {
        setModControlled(false);
      }
    };
    window.addEventListener('dh-moderator-cue', onMod);
    return () => window.removeEventListener('dh-moderator-cue', onMod);
  }, []);

  const activelyCycling = autoCycle && isInView && !modControlled;
  useEffect(() => {
    if (!activelyCycling) return undefined;
    const timer = window.setInterval(() => {
      setModeKey((cur) => {
        const idx = MODE_ORDER.indexOf(cur);
        return MODE_ORDER[(idx + 1) % MODE_ORDER.length];
      });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [activelyCycling]);

  const forgedMsg = secretMsg.replace(/\d+/g, '999') + ' [DIUBAH EVE!]';

  return (
    <section
      ref={sectionRef}
      id="simulasi-mitm"
      data-aos="fade-up"
      className="min-w-0 rounded-2xl border border-[#E5E3DC] bg-white p-4 shadow-xs sm:p-8"
    >
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#EFECE6] pb-5 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2.5 font-mono text-[11px] font-bold tracking-wider text-[#B91C1C] uppercase">
            <span>04 / Kelemahan &amp; Mitigasi</span>
            <span className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium normal-case text-[#6B7280]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${activelyCycling ? 'animate-pulse bg-[#16A34A]' : 'bg-[#CBD5E1]'}`}
              />
              {activelyCycling ? 'Berganti otomatis' : 'Manual'}
            </span>
          </div>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#111318]">
            Serangan Man-in-the-Middle (MITM) &amp; Perlindungan Sertifikat Digital
          </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#4B5563]">
              Diffie-Hellman murni ibarat telepon rahasia tanpa melihat wajah lawan bicara: penipu (Eve) bisa menyamar di
              tengah! Solusinya disebut <strong>Sertifikat Digital (X.509 / CA)</strong> dan <strong>Tanda Tangan Digital</strong>,
              ibarat <strong>paspor resmi plus segel lilin unik</strong>: ubah satu angka saja, segelnya langsung pecah dan
              HP otomatis memblokir penipu.
            </p>
          </div>
          <div
            data-tip-title="Radar Perisai Sertifikat"
            data-tip="Memeriksa keaslian paspor digital & segel lilin server secara otomatis sebelum pertukaran kunci dimulai."
            className="flex shrink-0 items-center gap-2.5 self-start rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4]/80 px-3 py-1.5 md:self-end"
          >
            <div className="h-12 w-12 shrink-0">
              <LottiePlayer animationData={shieldRadarLottie} loop className="h-full w-full" />
            </div>
            <div className="text-[11px] leading-tight">
              <div className="font-bold text-[#14532D]">Radar Perisai Sertifikat</div>
              <div className="text-[#15803D]">Cek paspor &amp; segel otomatis</div>
            </div>
          </div>
        </div>

      {/* Scenario Switcher */}
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        {Object.values(MODES).map((m) => {
          const active = modeKey === m.id;
          return (
            <motion.button
              key={m.id}
              type="button"
              data-tip-title="Ubah Skenario Keamanan"
              data-tip="Klik untuk menguji perbedaan jalur normal, saat Eve menyamar di tengah, dan saat diblokir Sertifikat Digital."
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onMouseEnter={() => playSfx('hover')}
              onClick={() => {
                playSfx(m.breached ? 'alert' : m.blocked ? 'success' : 'click');
                setAutoCycle(false);
                setModeKey(m.id);
              }}
              className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                active
                  ? m.breached
                    ? 'border-[#DC2626] bg-[#FEF2F2] shadow-xs'
                    : m.blocked
                      ? 'border-[#15803D] bg-[#F0FDF4] shadow-xs'
                      : 'border-[#1D4ED8] bg-[#EFF6FF] shadow-xs'
                  : 'border-[#E5E3DC] bg-[#FAF9F5] hover:bg-[#EFEDE6]'
              }`}
            >
              <div className="text-xs font-extrabold text-[#111318]">{m.label}</div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#4B5563]">{m.short}</p>
            </motion.button>
          );
        })}
      </div>

      {/* Live Payload Input */}
      <div className="mb-6 rounded-2xl border border-[#E5E3DC] bg-[#FAF9F5] p-4">
        <label htmlFor="mitm-secret-msg" className="block text-xs font-bold text-[#111318]">
          Pesan Rahasia Anton kepada Reza (Ubah teks untuk uji langsung):
        </label>
        <input
          id="mitm-secret-msg"
          name="mitmSecretMsg"
          type="text"
          maxLength={80}
          value={secretMsg}
          onChange={(e) => setSecretMsg(e.target.value)}
          className="mt-2 w-full rounded-xl border border-[#D6D3CB] bg-white px-3.5 py-2.5 font-mono text-xs text-[#111318] focus:border-[#1D4ED8] focus:outline-none"
        />
      </div>

      {/* Live Plain-Indonesian Mode Narrator */}
      <motion.div
        key={mode.id}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className={`mb-5 rounded-xl border px-4 py-2.5 text-xs font-medium ${
          mode.breached
            ? 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]'
            : mode.blocked
              ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
              : 'border-[#DBEAFE] bg-[#EFF6FF]/60 text-[#1E3A8A]'
        }`}
      >
        {mode.breached
          ? 'Sedang Diserang (MITM): Eve berpura-pura jadi Reza di hadapan Anton, dan jadi Anton di hadapan Reza. Pesan transfer langsung terbaca dan diubah nominalnya!'
          : mode.blocked
            ? 'Aman dengan KTP Digital (CA/TLS): Sebelum percaya kunci yang datang, HP mengecek tanda tangan resmi Sertifikat TLS. Kunci palsu Eve langsung ditolak!'
            : 'Jalur Normal: Eve hanya mengintip di kabel tanpa menyamar. Semua pesan terkunci rapat dengan kunci kembar K = 2.'}
      </motion.div>

      {/* Attack Visualization (roomy xl:grid-cols-11 + centered balanced cards) */}
      <div className="grid items-stretch gap-5 xl:grid-cols-11">
        {/* Anton */}
        <div className="flex flex-col justify-center rounded-2xl border border-[#DBEAFE] bg-[#F8FAFC] p-4 xl:col-span-3">
          <div className="flex flex-col items-center text-center">
            <CharacterAvatar
              role="alice"
              compact
              state={mode.breached ? 'idle' : 'locked'}
              badge={`Kunci K = ${mode.aliceKey}`}
            />
            <div className="mt-3 w-full rounded-xl border border-[#E5E3DC] bg-white p-2.5 text-left font-mono text-[11px]">
              <div className="text-[#6B7280]">Dikirim Anton:</div>
              <div className="font-bold text-[#1D4ED8]">A = 5⁶ mod 23 = 8</div>
              <div className="mt-1 text-[#6B7280]">Diterima Anton:</div>
              <div className="font-bold text-[#111318]">
                {mode.breached ? 'E₂ = 17 (Palsu dari Eve!)' : 'B = 19 (Asli Reza)'}
              </div>
              <div className="mt-1 text-[#6B7280]">Kunci Sesi Anton:</div>
              <div className={`font-bold ${mode.breached ? 'text-[#B91C1C]' : 'text-[#15803D]'}`}>
                {mode.breached ? 'Kunci Anton–Eve (K_AE) = 17⁶ mod 23 = 12' : 'Kunci Kembar (K) = 19⁶ mod 23 = 2'}
              </div>
            </div>
          </div>
        </div>

        {/* Center MITM / Certificate Shield */}
        <div
          className={`flex flex-col items-center justify-center rounded-2xl border p-5 xl:col-span-5 ${
            mode.breached
              ? 'border-[#FCA5A5] bg-[#FEF2F2]/70'
              : mode.blocked
                ? 'border-[#86EFAC] bg-[#F0FDF4]/80'
                : 'border-[#E5E3DC] bg-[#FAF9F5]'
          }`}
        >
          <CharacterAvatar
            role="eve"
            compact
            state={mode.breached ? 'intercepted' : mode.blocked ? 'blocked' : 'snooping'}
            badge={
              mode.breached
                ? 'MITM Sukses'
                : mode.blocked
                  ? 'Ditolak CA'
                  : 'Pengintai Pasif'
            }
          />

          <motion.div
            key={mode.id + secretMsg}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 w-full space-y-2.5"
          >
            {mode.breached ? (
              <>
                <div className="flex items-center gap-2 rounded-xl bg-[#DC2626] px-3 py-2 text-xs font-bold text-white">
                  <LockOpen className="h-4 w-4 shrink-0" />
                  <span>Pesan Terbaca &amp; Dimanipulasi oleh Eve!</span>
                </div>
                <div className="rounded-xl border border-[#FCA5A5] bg-white p-3 font-mono text-[11px] text-[#7F1D1D]">
                  <div>• Eve menyuntikkan e₁=13 (E₁=5¹³ mod 23=21) &amp; e₂=7 (E₂=5⁷ mod 23=17)</div>
                  <div>• Eve membuka pesan Anton memakai kunci palsu Anton–Eve (K_AE = 12):</div>
                  <div className="my-1 rounded bg-[#FEF2F2] p-1.5 font-bold text-[#111318] break-all">
                    &quot;{secretMsg}&quot;
                  </div>
                  <div>• Eve mengubah &amp; mengunci ulang memakai kunci Eve–Reza (K_EB = 7) ke Reza:</div>
                  <div className="mt-1 rounded bg-[#FEE2E2] p-1.5 font-bold text-[#991B1B] break-all">
                    &quot;{forgedMsg}&quot;
                  </div>
                </div>
              </>
            ) : mode.blocked ? (
              <>
                <div className="flex items-center gap-2 rounded-xl bg-[#15803D] px-3 py-2 text-xs font-bold text-white">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>MITM Digagalkan Otomatis oleh Sertifikat &amp; Tanda Tangan Digital</span>
                </div>
                <div className="rounded-xl border border-[#BBF7D0] bg-white p-3 font-mono text-[11px] text-[#14532D]">
                  <div>[Cek Paspor Digital / Rantai Kepercayaan CA] Stempel resmi Reza → VALID</div>
                  <div>[Diblokir] Kunci palsu Eve (E₁=21) tidak punya stempel resmi CA!</div>
                  <div className="mt-1 font-bold">Koneksi aman berlanjut langsung dengan kunci kembar K = 2.</div>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 rounded-xl bg-[#1E293B] px-3 py-2 text-xs font-bold text-white">
                  <EyeOff className="h-4 w-4 shrink-0" />
                  <span>Eve Hanya Melihat Teks Acak Terkunci (Ciphertext)</span>
                </div>
                <div className="rounded-xl border border-[#E5E3DC] bg-white p-3 font-mono text-[11px] text-[#4B5563]">
                  <div>• Eve melihat publik p=23, g=5, A=8, B=19</div>
                  <div>• Tanpa kunci privat a=6 atau b=15, pesan terenkripsi:</div>
                  <div className="mt-1 rounded bg-[#F3F4F6] p-1.5 font-bold text-[#111318]">
                    Pesan Terkunci (AES-256): 0x9f84a21c7e09b3... [Tidak Terbaca]
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </div>

        {/* Reza */}
        <div className="flex flex-col justify-center rounded-2xl border border-[#CCFBF1] bg-[#F8FAFC] p-4 xl:col-span-3">
          <div className="flex flex-col items-center text-center">
            <CharacterAvatar
              role="bob"
              compact
              state={mode.breached ? 'idle' : 'locked'}
              badge={`Kunci K = ${mode.bobKey}`}
            />
            <div className="mt-3 w-full rounded-xl border border-[#E5E3DC] bg-white p-2.5 text-left font-mono text-[11px]">
              <div className="text-[#6B7280]">Dikirim Reza:</div>
              <div className="font-bold text-[#0F766E]">B = 5¹⁵ mod 23 = 19</div>
              <div className="mt-1 text-[#6B7280]">Diterima Reza:</div>
              <div className="font-bold text-[#111318]">
                {mode.breached ? 'E₁ = 21 (Palsu dari Eve!)' : 'A = 8 (Asli Anton)'}
              </div>
              <div className="mt-1 text-[#6B7280]">Pesan Terbaca Reza:</div>
              <div
                className={`mt-1 flex items-start gap-1 rounded p-1.5 font-bold break-words ${
                  mode.breached ? 'bg-[#FEE2E2] text-[#991B1B]' : 'bg-[#F0FDF4] text-[#166534]'
                }`}
              >
                <MessageSquareLock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{mode.breached ? forgedMsg : secretMsg}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
