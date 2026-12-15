import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Heart, RotateCcw } from 'lucide-react';
import { FINAL_PORTRAIT_SRC } from '../data/memories';
import { DelicateBlossom, PastelBalloon, TwinkleStar } from '../components/PastelDecorations';

interface Scene7FinalSurpriseProps {
  onReplay: () => void;
}

export function Scene7FinalSurprise({ onReplay }: Scene7FinalSurpriseProps) {
  const sparkleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  // Gentle floating golden & pink light particles
  useEffect(() => {
    const canvas = sparkleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    window.addEventListener('resize', resize);

    const motes = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 2 + Math.random() * 3.5,
      vy: 0.25 + Math.random() * 0.45,
      color: i % 2 === 0 ? 'rgba(244, 114, 182, 0.35)' : 'rgba(251, 191, 36, 0.38)',
    }));

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (const m of motes) {
        m.y -= m.vy;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section
      aria-label="The Final Surprise"
      className="safe-pt safe-pb relative flex h-[100dvh] w-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#FFFDF9] via-[#FFF0F6] to-[#F3EEFE] px-5 pt-16 pb-16 text-center"
    >
      <canvas
        ref={sparkleCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Floating Decorative Elements */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <PastelBalloon
          color="#F9A8D4"
          highlight="#FFFFFF"
          className="animate-float-gentle absolute top-16 left-[5%] h-24 w-16 opacity-85 sm:h-32 sm:w-22"
        />
        <PastelBalloon
          color="#FDE68A"
          highlight="#FFFFFF"
          className="animate-float-slow absolute top-16 right-[6%] h-24 w-16 opacity-85 sm:h-32 sm:w-22"
        />
        <DelicateBlossom
          petalColor="#FBCFE8"
          centerColor="#FBBF24"
          className="animate-float-gentle absolute bottom-16 left-[12%] h-10 w-10"
        />
        <DelicateBlossom
          petalColor="#DDD6FE"
          centerColor="#FBBF24"
          className="animate-float-slow absolute right-[12%] bottom-16 h-10 w-10"
        />
        <TwinkleStar
          color="#F59E0B"
          className="animate-twinkle absolute top-[26%] left-[18%] h-6 w-6"
        />
        <TwinkleStar
          color="#EC4899"
          className="animate-twinkle absolute top-[28%] right-[18%] h-5 w-5"
        />
      </div>

      {/* Centered Portrait + Closing Tribute */}
      <div className="relative z-10 flex max-w-xl flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="relative rounded-[2rem] border-4 border-white bg-white p-2.5 shadow-[0_24px_65px_-16px_rgba(219,39,119,0.28)]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.5rem] bg-[radial-gradient(circle,rgba(253,224,71,0.4),rgba(244,114,182,0.22)_60%,transparent_75%)] blur-lg"
          />

          <div className="flex max-h-[42dvh] items-center justify-center overflow-hidden rounded-[1.45rem] bg-[#FFF5F9] sm:max-h-[48dvh]">
            {!imgFailed ? (
              <img
                src={FINAL_PORTRAIT_SRC}
                alt="Abby smiling in her white bow dress and pink polka-dot party hat behind her 9th birthday cake"
                onError={() => setImgFailed(true)}
                className="max-h-[42dvh] w-auto max-w-full rounded-2xl object-contain sm:max-h-[48dvh]"
              />
            ) : (
              <div className="flex h-56 w-56 items-center justify-center p-4">
                <span className="font-storybook text-2xl font-bold text-[#DB2777]">
                  Happy 9th Birthday, Abby!
                </span>
              </div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.15 }}
          className="mt-5 space-y-2.5"
        >
          <h1 className="font-storybook text-xl font-bold leading-snug text-[#2D1B2E] sm:text-3xl">
            Abby, never stop smiling, dreaming, exploring and being wonderfully you.
          </h1>

          <p className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-[#BE185D] sm:text-base">
            <Heart className="h-4 w-4 fill-current" />
            <span>With lots of love, your big cousin and family.</span>
          </p>
        </motion.div>

        <button
          type="button"
          onClick={onReplay}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-7 py-3.5 text-xs font-semibold text-white shadow-[0_14px_30px_-8px_rgba(236,72,153,0.45)] transition-transform duration-150 hover:scale-[1.04] sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DB2777]"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Replay Birthday Adventure</span>
        </button>
      </div>
    </section>
  );
}
