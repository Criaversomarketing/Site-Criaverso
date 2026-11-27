import { useMemo, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";

interface StarDot {
  id: number;
  size: number;
  left: string;
  top: string;
  duration: string;
  delay: string;
  peak: string;
}

export function Starfield() {
  const [bgLogoError, setBgLogoError] = useState(false);
  const { scrollYProgress } = useScroll();

  const logoOpacity = useTransform(
    scrollYProgress,
    [0, 0.12, 0.35, 0.75, 1],
    [0, 0.11, 0.19, 0.22, 0.2]
  );
  const logoScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.92, 1, 1.05]);
  const logoY = useTransform(scrollYProgress, [0, 1], [24, -18]);
  const auraOpacity = useTransform(
    scrollYProgress,
    [0, 0.18, 0.6, 1],
    [0, 0.45, 0.85, 0.75]
  );

  const stars = useMemo<StarDot[]>(() => {
    const count = 82;
    const generated: StarDot[] = [];
    for (let i = 0; i < count; i += 1) {
      const seedA = ((i * 73 + 19) % 100) / 100;
      const seedB = ((i * 41 + 53) % 100) / 100;
      const seedC = ((i * 29 + 11) % 100) / 100;
      generated.push({
        id: i,
        size: Number((seedA * 1.8 + 1).toFixed(1)),
        left: `${(seedB * 98 + 1).toFixed(2)}%`,
        top: `${(((i * 61 + 37) % 1000) / 10).toFixed(2)}%`,
        duration: `${(seedC * 3.5 + 3.5).toFixed(1)}s`,
        delay: `${(seedA * 4).toFixed(1)}s`,
        peak: (seedB * 0.45 + 0.35).toFixed(2),
      });
    }
    return generated;
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      {/* Atmospheric cosmic radial nebula matching the Criaverso logo palette */}
      <div className="absolute -top-32 right-[-10%] h-[700px] w-[700px] rounded-full bg-[radial-gradient(circle,rgba(0,180,255,0.15)_0%,rgba(124,58,237,0.10)_45%,transparent_74%)] blur-2xl" />
      <div className="absolute bottom-[-16%] left-[-8%] h-[660px] w-[660px] rounded-full bg-[radial-gradient(circle,rgba(232,28,255,0.11)_0%,rgba(124,58,237,0.08)_48%,transparent_74%)] blur-2xl" />

      {/* Main Criaverso logo revealed progressively in the fixed background on scroll */}
      <motion.div
        style={{ opacity: auraOpacity }}
        className="absolute left-1/2 top-1/2 h-[min(92vw,720px)] w-[min(92vw,720px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(0,180,255,0.16)_0%,rgba(124,58,237,0.11)_45%,transparent_72%)] blur-3xl"
      />

      {!bgLogoError && (
        <motion.div
          style={{ opacity: logoOpacity, scale: logoScale, y: logoY }}
          className="absolute inset-0 flex items-center justify-center p-6"
        >
          <img
            src="/assets/aistudio/file_00000000559c820e89c1b3c1b70504d0_3ca20a7a.png"
            alt=""
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setBgLogoError(true)}
            className="w-[min(86vw,780px)] max-w-none h-auto object-contain select-none drop-shadow-[0_0_60px_rgba(0,180,255,0.22)]"
          />
        </motion.div>
      )}

      {stars.map((star) => (
        <span
          key={star.id}
          className="star-particle absolute rounded-full bg-slate-100/80"
          style={
            {
              width: `${star.size}px`,
              height: `${star.size}px`,
              left: star.left,
              top: star.top,
              animationDelay: star.delay,
              "--dur": star.duration,
              "--peak": star.peak,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
