import { motion } from 'framer-motion';

/**
 * Animated SVG character component with expressive states for Anton, Reza, and Eve.
 * Clean flex-flow badge placement (zero overlap with label text) + compact sizing option.
 */
export default function CharacterAvatar({ role = 'alice', state = 'idle', badge, compact = false, showName = true }) {
  const palette = {
    alice: {
      name: 'Anton',
      sub: 'Pengirim',
      tip: 'Anton menyimpan angka rahasianya sendiri di HP dan tidak pernah mengirimkannya ke internet.',
      accent: '#1D4ED8',
      soft: '#DBEAFE',
      hair: '#1E293B',
      shirt: '#2563EB',
    },
    bob: {
      name: 'Reza',
      sub: 'Penerima',
      tip: 'Reza meracik kunci kembar yang 100% sama dengan Anton tanpa pernah bertemu langsung.',
      accent: '#0F766E',
      soft: '#CCFBF1',
      hair: '#292524',
      shirt: '#0D9488',
    },
    eve: {
      name: 'Eve',
      sub: 'Penyadap',
      tip: 'Eve mengintip semua angka terbuka di Wi-Fi publik, namun buntu menebak kunci rahasia Anton & Reza!',
      accent: '#B91C1C',
      soft: '#FEE2E2',
      hair: '#18181B',
      shirt: '#991B1B',
    },
  }[role];

  const isAlert = state === 'intercepted' || state === 'snooping';
  const isSuccess = state === 'locked' || state === 'happy';
  const isBlocked = state === 'blocked';

  const boxSize = compact ? 'h-16 w-16 rounded-xl' : 'h-20 w-20 rounded-2xl';
  const svgSize = compact ? 'h-14 w-14' : 'h-17 w-17';

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      data-tip-title={`${palette.name} (${palette.sub})`}
      data-tip={palette.tip}
      className="flex flex-col items-center select-none"
    >
      <motion.div
        animate={
          isSuccess
            ? { y: [0, -3, 0] }
            : isAlert
              ? { x: [-1.5, 1.5, -1.5, 0] }
              : { y: [0, -2, 0] }
        }
        transition={{
          duration: isAlert ? 0.65 : 3.0,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className={`relative flex shrink-0 items-center justify-center border bg-white ${boxSize}`}
        style={{
          borderColor: isAlert ? '#DC2626' : isSuccess ? '#15803D' : '#E5E3DC',
          boxShadow: isSuccess
            ? '0 6px 18px -6px rgba(21, 128, 61, 0.22)'
            : isAlert
              ? '0 6px 18px -6px rgba(185, 28, 28, 0.22)'
              : '0 2px 8px -2px rgba(17, 19, 24, 0.06)',
        }}
      >
        <svg viewBox="0 0 96 96" className={svgSize} aria-label={`${palette.name} (${palette.sub})`}>
          <circle cx="48" cy="48" r="40" fill={palette.soft} />
          <path d="M20 84 C20 67, 32 61, 48 61 C64 61, 76 67, 76 84 Z" fill={palette.shirt} />

          {role === 'eve' ? (
            <path d="M25 50 C25 27, 71 27, 71 50 L74 68 L22 68 Z" fill="#27272A" opacity="0.92" />
          ) : (
            <path d="M40 61 L48 70 L56 61 Z" fill="#FFFFFF" opacity="0.88" />
          )}

          <circle cx="48" cy="43" r="16" fill="#FDE2C8" stroke="#1E293B" strokeWidth="1.5" />

          {role === 'alice' && (
            <path d="M31 40 C31 24, 57 22, 65 38 C59 32, 41 31, 31 40 Z" fill={palette.hair} />
          )}
          {role === 'bob' && (
            <path d="M31 39 C31 24, 65 24, 65 39 C58 32, 38 32, 31 39 Z" fill={palette.hair} />
          )}
          {role === 'eve' && (
            <>
              <rect x="35" y="39" width="11" height="6" rx="2" fill="#18181B" />
              <rect x="50" y="39" width="11" height="6" rx="2" fill="#18181B" />
              <line x1="46" y1="42" x2="50" y2="42" stroke="#18181B" strokeWidth="2" />
            </>
          )}

          {role !== 'eve' && (
            <motion.g
              animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
              transition={{ duration: 4, repeat: Infinity, times: [0, 0.9, 0.93, 0.96, 1] }}
              style={{ transformOrigin: '48px 42px' }}
            >
              <circle cx="42" cy="42" r="2.1" fill="#111318" />
              <circle cx="54" cy="42" r="2.1" fill="#111318" />
            </motion.g>
          )}

          {isSuccess && (
            <path d="M42 49 Q48 55 54 49" fill="none" stroke="#111318" strokeWidth="2" strokeLinecap="round" />
          )}
          {isBlocked && (
            <path d="M43 52 Q48 47 53 52" fill="none" stroke="#B91C1C" strokeWidth="2" strokeLinecap="round" />
          )}
          {!isSuccess && !isBlocked && (
            <line x1="44" y1="50" x2="52" y2="50" stroke="#111318" strokeWidth="1.8" strokeLinecap="round" />
          )}

          {role === 'eve' && !isBlocked && (
            <motion.g
              animate={{ rotate: [-6, 8, -6] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '72px 68px' }}
            >
              <circle cx="72" cy="66" r="7" fill="#FFFFFF" stroke="#B91C1C" strokeWidth="2.2" />
              <line x1="77" y1="71" x2="83" y2="78" stroke="#7F1D1D" strokeWidth="2.6" strokeLinecap="round" />
            </motion.g>
          )}
          {isSuccess && role !== 'eve' && (
            <motion.g
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
            >
              <circle cx="75" cy="22" r="10" fill="#15803D" />
              <path
                d="M70.5 22 L73.8 25.2 L79.8 18.8"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.g>
          )}
          {isBlocked && role === 'eve' && (
            <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }}>
              <circle cx="74" cy="22" r="10" fill="#DC2626" />
              <path d="M70 18 L78 26 M78 18 L70 26" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
            </motion.g>
          )}
        </svg>
      </motion.div>

      {/* Clean non-overlapping normal-flow label & status tag */}
      {showName && (
        <span className="mt-2 text-center text-xs font-bold leading-tight text-[#111318]">
          {palette.name}
          {!compact && <span className="ml-1 font-normal text-[#6B7280]">({palette.sub})</span>}
        </span>
      )}
      {badge && (
        <span
          className="mt-1 inline-block max-w-full truncate rounded-md border bg-white px-2 py-0.5 font-mono text-[10px] font-semibold"
          style={{ borderColor: `${palette.accent}55`, color: palette.accent }}
        >
          {badge}
        </span>
      )}
    </motion.div>
  );
}
