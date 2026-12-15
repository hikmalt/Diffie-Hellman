import { useEffect, useRef } from 'react';
import lottie from 'lottie-web/build/player/lottie_light';

// Strict-CSP safe Lottie SVG player (uses lottie_light with zero eval() expression engine)
export default function LottiePlayer({ animationData, loop = true, className = '' }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !animationData) return undefined;

    const anim = lottie.loadAnimation({
      container: el,
      renderer: 'svg',
      loop,
      autoplay: true,
      animationData,
    });

    return () => {
      anim.destroy();
    };
  }, [animationData, loop]);

  return <div ref={containerRef} className={className} aria-hidden="true" />;
}
