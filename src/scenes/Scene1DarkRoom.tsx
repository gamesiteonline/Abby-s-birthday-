import { useEffect, useRef, useState, PointerEvent } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { DelicateBlossom, PastelBalloon, TwinkleStar } from '../components/PastelDecorations';
import { audioEngine } from '../utils/audioEngine';

interface Scene1DarkRoomProps {
  isLit: boolean;
  onLampLit: () => void;
  onEnterRoom: () => void;
}

const PULL_THRESHOLD = 72;
const MAX_PULL = 135;
const BASE_CORD_LENGTH = 132;

export function Scene1DarkRoom({ isLit, onLampLit, onEnterRoom }: Scene1DarkRoomProps) {
  const [phase, setPhase] = useState<'dark' | 'flickering' | 'lit'>(isLit ? 'lit' : 'dark');
  const [flickerStep, setFlickerStep] = useState(0);

  // Spring physics state for the hanging cord
  const [pullY, setPullY] = useState(0);
  const [swingDeg, setSwingDeg] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const pullYRef = useRef(0);
  const velYRef = useRef(0);
  const swingRef = useRef(0);
  const swingVelRef = useRef(0);
  const isDraggingRef = useRef(false);
  const triggeredRef = useRef(isLit);

  // Smooth spring-damper physics loop when cord is released or gently swaying
  useEffect(() => {
    let rafId = 0;

    const step = () => {
      if (!isDraggingRef.current) {
        // Spring return on vertical stretch
        const forceY = -0.22 * pullYRef.current;
        velYRef.current = (velYRef.current + forceY) * 0.78;
        pullYRef.current += velYRef.current;
        if (Math.abs(pullYRef.current) < 0.2 && Math.abs(velYRef.current) < 0.2) {
          pullYRef.current = 0;
          velYRef.current = 0;
        }

        // Pendulum return on horizontal swing
        const forceSwing = -0.09 * swingRef.current;
        swingVelRef.current = (swingVelRef.current + forceSwing) * 0.88;
        swingRef.current += swingVelRef.current;
        if (Math.abs(swingRef.current) < 0.05 && Math.abs(swingVelRef.current) < 0.05) {
          swingRef.current = 0;
          swingVelRef.current = 0;
        }

        setPullY(pullYRef.current);
        setSwingDeg(swingRef.current);
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const triggerLampSequence = () => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;

    audioEngine.playSwitchClick();
    setPhase('flickering');

    // Realistic filament flicker steps
    const steps = [1, 0, 1, 0, 1];
    steps.forEach((val, idx) => {
      window.setTimeout(() => {
        setFlickerStep(val);
      }, idx * 95);
    });

    window.setTimeout(() => {
      setPhase('lit');
      onLampLit();
      void audioEngine.startMusic(true);

      confetti({
        particleCount: 75,
        spread: 85,
        origin: { y: 0.45 },
        colors: ['#F472B6', '#FBBF24', '#C4B5FD', '#FB923C', '#FFFFFF'],
        disableForReducedMotion: true,
      });
    }, 540);
  };

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (phase !== 'dark') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    isDraggingRef.current = true;
    setIsDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!isDraggingRef.current || !dragStartRef.current || phase !== 'dark') return;
    const rawDy = Math.max(0, e.clientY - dragStartRef.current.y);
    const dx = e.clientX - dragStartRef.current.x;

    // Elastic resistance as user pulls downward
    const dampedY = Math.min(MAX_PULL, rawDy * 0.82);
    const clampedSwing = Math.max(-18, Math.min(18, dx * 0.18));

    pullYRef.current = dampedY;
    swingRef.current = clampedSwing;
    setPullY(dampedY);
    setSwingDeg(clampedSwing);

    if (dampedY >= PULL_THRESHOLD) {
      isDraggingRef.current = false;
      setIsDragging(false);
      dragStartRef.current = null;
      triggerLampSequence();
    }
  };

  const handlePointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (!isDraggingRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture already released
    }
    isDraggingRef.current = false;
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const pullProgress = Math.min(1, pullY / PULL_THRESHOLD);
  const cordLength = BASE_CORD_LENGTH + pullY;

  const isIlluminated = phase === 'lit';
  const showWarmGlow = phase === 'lit' || (phase === 'flickering' && flickerStep === 1);

  return (
    <section
      aria-label="The Dark Room"
      className={`relative flex h-[100dvh] w-screen flex-col items-center justify-between overflow-hidden transition-colors duration-1000 ${
        isIlluminated
          ? 'bg-gradient-to-b from-[#FFFDF9] via-[#FFF0F6] to-[#FEF3C7] text-[#2D1B2E]'
          : 'bg-[#050507] text-white'
      }`}
    >
      {/* Subtle warm circular light pool directly underneath the lamp in the dark */}
      <div
        aria-hidden="true"
        style={{
          opacity: isIlluminated
            ? 0
            : showWarmGlow
            ? 0.92
            : 0.28 + pullProgress * 0.35,
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-200 bg-[radial-gradient(circle_at_50%_34%,rgba(255,214,140,0.28)_0%,rgba(255,190,110,0.08)_26%,rgba(5,5,7,0.98)_58%)]"
      />

      {/* Birthday Decorations that illuminate after the lamp clicks on */}
      {isIlluminated && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {/* Hanging Fairy Lights Garland */}
          <svg
            viewBox="0 0 1200 110"
            className="absolute inset-x-0 top-0 h-24 w-full"
            preserveAspectRatio="none"
          >
            <path
              d="M0 18 Q 300 95, 600 26 T 1200 18"
              fill="none"
              stroke="#E9D5FF"
              strokeWidth="2.5"
            />
            {[120, 260, 410, 560, 720, 880, 1040].map((cx, i) => (
              <g key={cx}>
                <circle
                  cx={cx}
                  cy={i % 2 === 0 ? 52 : 42}
                  r="8"
                  fill={i % 3 === 0 ? '#FBBF24' : i % 3 === 1 ? '#F472B6' : '#C4B5FD'}
                  opacity="0.88"
                />
              </g>
            ))}
          </svg>

          <PastelBalloon
            color="#F9A8D4"
            highlight="#FFFFFF"
            className="animate-float-gentle absolute top-16 left-[5%] h-28 w-20 opacity-90 sm:h-36 sm:w-24"
          />
          <PastelBalloon
            color="#FDE68A"
            highlight="#FFFFFF"
            className="animate-float-slow absolute top-14 right-[6%] h-28 w-20 opacity-90 sm:h-36 sm:w-24"
          />
          <PastelBalloon
            color="#DDD6FE"
            highlight="#FFFFFF"
            className="animate-float-slow absolute bottom-12 left-[9%] hidden h-28 w-20 opacity-85 sm:block"
          />
          <PastelBalloon
            color="#FDBA74"
            highlight="#FFFFFF"
            className="animate-float-gentle absolute right-[9%] bottom-14 hidden h-28 w-20 opacity-85 sm:block"
          />
          <DelicateBlossom
            petalColor="#FBCFE8"
            centerColor="#FBBF24"
            className="animate-float-gentle absolute top-[30%] left-[16%] h-10 w-10"
          />
          <DelicateBlossom
            petalColor="#DDD6FE"
            centerColor="#FBBF24"
            className="animate-float-slow absolute top-[34%] right-[16%] h-11 w-11"
          />
          <TwinkleStar
            color="#FBBF24"
            className="animate-twinkle absolute bottom-[28%] left-[18%] h-6 w-6"
          />
          <TwinkleStar
            color="#F472B6"
            className="animate-twinkle absolute bottom-[26%] right-[18%] h-6 w-6"
          />
        </div>
      )}

      {/* Hanging Pendant Lamp + Interactive Physical Pull Cord */}
      <div className="relative z-20 flex flex-col items-center">
        {/* Ceiling stem */}
        <div
          className={`h-10 w-1 sm:h-14 ${
            isIlluminated ? 'bg-[#D97706]/50' : 'bg-amber-200/35'
          }`}
        />

        {/* Brass & Pleated Linen Lamp Shade */}
        <div
          style={{
            transform: `rotate(${(swingDeg * 0.22).toFixed(2)}deg)`,
          }}
          className="relative flex flex-col items-center transition-transform duration-75"
        >
          {/* Brass cap */}
          <div className="h-3 w-7 rounded-t-full bg-gradient-to-r from-[#B45309] via-[#FCD34D] to-[#B45309]" />
          {/* Shade */}
          <div
            className={`relative flex h-16 w-28 items-end justify-center overflow-hidden rounded-t-[2rem] rounded-b-lg border transition-all duration-200 sm:h-20 sm:w-32 ${
              showWarmGlow
                ? 'border-[#FDE68A] bg-gradient-to-b from-[#FEF3C7] to-[#FDE68A] shadow-[0_12px_55px_rgba(251,191,36,0.95)]'
                : 'border-amber-200/20 bg-gradient-to-b from-[#292218] to-[#1A150F] shadow-[0_14px_35px_rgba(255,210,120,0.18)]'
            }`}
          >
            {/* Inner filament glow */}
            <div
              className={`mb-1 h-4 w-8 rounded-full blur-[2px] transition-opacity ${
                showWarmGlow ? 'bg-white opacity-95' : 'bg-amber-300/60 opacity-70'
              }`}
            />
          </div>
        </div>

        {/* Interactive Hanging Pull Cord (only active before room lights up) */}
        {!isIlluminated && (
          <div
            style={{
              transform: `rotate(${swingDeg.toFixed(2)}deg)`,
              transformOrigin: 'top center',
            }}
            className="relative flex flex-col items-center"
          >
            {/* Braided cord line */}
            <div
              style={{ height: `${cordLength}px` }}
              className="w-[2.5px] bg-gradient-to-b from-amber-200/70 via-amber-100/80 to-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.35)]"
            />

            {/* Touch/Mouse Draggable Ring Handle */}
            <button
              type="button"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ touchAction: 'none' }}
              aria-label="Drag downward to pull the lamp cord and turn on the light"
              className={`group relative -mt-0.5 flex h-14 w-14 cursor-grab items-center justify-center rounded-full active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 ${
                isDragging ? 'scale-110' : 'hover:scale-105'
              } transition-transform`}
            >
              {/* Soft golden pulse ring around handle */}
              <span
                aria-hidden="true"
                className="absolute inset-1 rounded-full bg-amber-300/15 ring-1 ring-amber-200/40"
              />
              {/* Brass ring loop */}
              <span className="relative flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-amber-300 bg-[#1A140C] shadow-[0_0_18px_rgba(251,191,36,0.45)]">
                <span className="h-2 w-2 rounded-full bg-amber-200" />
              </span>
            </button>

            <p className="mt-2 select-none text-xs font-medium tracking-[0.18em] text-amber-200/80 uppercase">
              {isDragging
                ? pullProgress >= 0.85
                  ? 'Almost there...'
                  : 'Keep pulling down'
                : 'Pull the cord down'}
            </p>
          </div>
        )}
      </div>

      {/* Center Content Area */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
        {isIlluminated && (
          <motion.div
            initial={{ opacity: 0, y: 22, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="max-w-xl"
          >
            <p className="text-xs font-bold tracking-[0.26em] text-[#BE185D] uppercase sm:text-sm">
              IT&apos;S YOUR SPECIAL DAY!
            </p>

            <h1 className="font-storybook mt-3 text-4xl font-bold leading-tight tracking-tight text-[#2D1B2E] sm:text-6xl">
              HAPPY 9TH BIRTHDAY,{' '}
              <span className="italic text-[#DB2777]">ABBY!</span>
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#5C435D] sm:text-base">
              The lights are on and a whole birthday world is waiting for you inside.
            </p>

            <button
              type="button"
              onClick={() => {
                audioEngine.playSceneTransition();
                onEnterRoom();
              }}
              className="mt-8 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-8 py-4 text-sm font-semibold text-white shadow-[0_14px_34px_-8px_rgba(236,72,153,0.48)] transition-transform duration-200 hover:scale-[1.04] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DB2777]"
            >
              <span>Enter the Birthday Room</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </div>

      {/* Accessible Alternative Button in Dark Mode (no header, quiet bottom anchor) */}
      <div className="safe-pb relative z-20 pb-7">
        {!isIlluminated && (
          <button
            type="button"
            onClick={triggerLampSequence}
            className="inline-flex items-center gap-2 rounded-full border border-amber-200/25 bg-white/5 px-5 py-2.5 text-xs font-medium text-amber-100/85 transition-colors hover:border-amber-200/50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
            <span>Tap to Turn On the Lamp</span>
          </button>
        )}
      </div>
    </section>
  );
}
