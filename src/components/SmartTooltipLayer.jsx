import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

/**
 * Global viewport-clamped interactive hover tooltip layer rendered into document.body
 * via React Portal (z-[9999]) so it always floats cleanly above headings and never glitches on touch.
 */
export default function SmartTooltipLayer() {
  const [tip, setTip] = useState(null);

  useEffect(() => {
    const showForTarget = (el) => {
      const text = el?.getAttribute('data-tip');
      if (!text) return;
      const title = el.getAttribute('data-tip-title') || '';
      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth;

      // Smart vertical flip: show above element unless too close to sticky header
      const placeBelow = rect.top < 118;
      const y = placeBelow ? rect.bottom + 10 : rect.top - 10;

      // Clamp horizontal center inside viewport with 14px margin
      const halfW = Math.min(148, (vw - 28) / 2);
      const rawX = rect.left + rect.width / 2;
      const x = Math.max(14 + halfW, Math.min(vw - 14 - halfW, rawX));

      setTip({ text, title, x, y, placeBelow });
    };

    const findTipEl = (target) => (target instanceof Element ? target.closest('[data-tip]') : null);

    const onPointerOver = (e) => {
      // Only show hover tooltips for real desktop mice/pens so mobile taps never leave ghost overlays
      if (e.pointerType === 'touch') return;
      const el = findTipEl(e.target);
      if (el) showForTarget(el);
    };

    const onPointerOut = (e) => {
      if (e.pointerType === 'touch') return;
      const fromEl = findTipEl(e.target);
      const toEl = findTipEl(e.relatedTarget);
      if (fromEl && fromEl !== toEl) {
        if (toEl) showForTarget(toEl);
        else setTip(null);
      }
    };

    const onDismiss = () => setTip(null);

    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('pointerout', onPointerOut, { passive: true });
    document.addEventListener('pointerdown', onDismiss, { passive: true });
    window.addEventListener('scroll', onDismiss, { passive: true });
    window.addEventListener('resize', onDismiss, { passive: true });

    return () => {
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('pointerdown', onDismiss);
      window.removeEventListener('scroll', onDismiss);
      window.removeEventListener('resize', onDismiss);
    };
  }, []);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {tip && (
        <div
          key={`${tip.title}-${tip.text}`}
          style={{
            left: `${tip.x}px`,
            top: `${tip.y}px`,
            transform: tip.placeBelow ? 'translate(-50%, 0)' : 'translate(-50%, -100%)',
          }}
          className="pointer-events-none fixed z-[9999]"
        >
          <motion.div
            initial={{ opacity: 0, y: tip.placeBelow ? -6 : 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: tip.placeBelow ? -4 : 4, scale: 0.97 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            role="tooltip"
            className="w-max max-w-[296px] rounded-xl border border-[#1D4ED8]/45 bg-[#111318] px-3 py-2 text-left text-[11px] leading-snug text-white shadow-2xl"
          >
            {tip.title && (
              <div className="mb-0.5 flex items-center gap-1 font-mono text-[10px] font-bold text-[#93C5FD] uppercase">
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>{tip.title}</span>
              </div>
            )}
            <div className="font-medium text-white">{tip.text}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
