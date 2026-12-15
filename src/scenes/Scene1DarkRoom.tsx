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
const BASE_CORD_LENGTH = 118;

export function Scene1DarkRoom({ isLit, onLampLit, onEnterRoom }: Scene1DarkRoomProps) {
  const [phase, setPhase] = useState<'dark' | 'flickering' | 'lit'>(isLit ? 'lit' : 'dark');
  const [flickerStep, setFlickerStep] = useState(0);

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

  useEffect(() => {
    let rafId = 0;

    const step = () => {
      if (!isDraggingRef.current) {
        const forceY = -0.22 * pullYRef.current;
        velYRef.current = (velYRef.current + forceY) * 0.76;
        pullYRef.current += velYRef.current;
        if (Math.abs(pullYRef.current) < 0.2 && Math.abs(velYRef.current) < 0.2) {
          pullYRef.current = 0;
          velYRef.current = 0;
        }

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
        particleCount: 80,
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
          : 'bg-[#040406] text-white'
      }`}
    >
      {/* Volumetric Downward Light Cone & Subtle Floor Pool in the Darkness */}
      <div
        aria-hidden="true"
        style={{
          opacity: isIlluminated
            ? 0
            : showWarmGlow
            ? 0.96
            : 0.42 + pullProgress * 0.4,
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
      >
        {/* Warm tungsten cone beneath lampshade */}
        <div
          style={{
            clipPath: 'polygon(43% 14%, 57% 14%, 82% 96%, 18% 96%)',
            background:
              'linear-gradient(180deg, rgba(255,219,145,0.28) 0%, rgba(255,196,105,0.12) 45%, rgba(255,180,90,0.02) 85%, transparent 100%)',
          }}
          className="absolute inset-0 blur-md"
        />
        {/* Soft circular light pool on the dark floor */}
        <div
          className="absolute bottom-8 left-1/2 h-24 w-80 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,212,135,0.22)_0%,rgba(255,188,95,0.07)_52%,transparent_76%)] sm:w-[440px]"
        />
      </div>

      {/* Illuminated Birthday Decorations */}
      {isIlluminated && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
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
                <circle cx={cx} cy={i % 2 === 0 ? 52 : 42} r="14" fill="#FDE047" opacity="0.32" />
                <circle
                  cx={cx}
                  cy={i % 2 === 0 ? 52 : 42}
                  r="7.5"
                  fill={i % 3 === 0 ? '#FBBF24' : i % 3 === 1 ? '#F472B6' : '#C4B5FD'}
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

      {/* Realistic Hanging Pendant Lamp + Physical Pull Chain */}
      <div className="relative z-20 flex flex-col items-center">
        {/* Ceiling canopy & braided suspension cable */}
        <div
          className={`h-2.5 w-16 rounded-b-xl shadow-md ${
            isIlluminated
              ? 'bg-gradient-to-r from-[#92400E] via-[#F59E0B] to-[#92400E]'
              : 'bg-gradient-to-r from-[#2A2013] via-[#856531] to-[#2A2013]'
          }`}
        />
        <div
          className={`h-9 w-[3px] sm:h-12 ${
            isIlluminated ? 'bg-[#78350F]/70' : 'bg-[#3B3022]'
          }`}
        />

        {/* Realistic Pleated Linen & Brushed Brass Pendant Lamp */}
        <div
          style={{
            transform: `rotate(${(swingDeg * 0.24).toFixed(2)}deg)`,
            transformOrigin: 'top center',
          }}
          className="relative flex flex-col items-center transition-transform duration-75"
        >
          <svg
            viewBox="0 0 220 130"
            className="h-28 w-44 drop-shadow-[0_18px_36px_rgba(0,0,0,0.8)] sm:h-32 sm:w-52"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="brassCap" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor={showWarmGlow ? '#92400E' : '#3E2D16'} />
                <stop offset="35%" stopColor={showWarmGlow ? '#FCD34D' : '#A67C3E'} />
                <stop offset="65%" stopColor={showWarmGlow ? '#F59E0B' : '#6B4E23'} />
                <stop offset="100%" stopColor={showWarmGlow ? '#78350F' : '#2C1F0E'} />
              </linearGradient>

              <linearGradient id="linenShadeDark" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#1B1510" />
                <stop offset="28%" stopColor="#3B2E20" />
                <stop offset="50%" stopColor="#58432C" />
                <stop offset="75%" stopColor="#322619" />
                <stop offset="100%" stopColor="#17120E" />
              </linearGradient>

              <linearGradient id="linenShadeLit" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#F7D59C" />
                <stop offset="30%" stopColor="#FFF5DC" />
                <stop offset="50%" stopColor="#FFFFFF" />
                <stop offset="72%" stopColor="#FFE8BE" />
                <stop offset="100%" stopColor="#ECC182" />
              </linearGradient>

              <radialGradient id="bulbGlow" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="40%" stopColor="#FDE68A" />
                <stop offset="85%" stopColor="#F59E0B" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Turned brass socket neck */}
            <rect x="97" y="2" width="26" height="16" rx="4" fill="url(#brassCap)" />
            <ellipse cx="110" cy="20" rx="18" ry="5" fill="url(#brassCap)" />

            {/* Bell-shaped pleated shade */}
            <path
              d="M72 22 C88 18, 132 18, 148 22 L196 102 C198 107, 178 112, 110 112 C42 112, 22 107, 24 102 Z"
              fill={showWarmGlow ? 'url(#linenShadeLit)' : 'url(#linenShadeDark)'}
              stroke={showWarmGlow ? '#FBBF24' : '#57432B'}
              strokeWidth="1.5"
            />

            {/* Subtle vertical fabric pleats for realism */}
            {[48, 68, 90, 110, 130, 152, 172].map((x, idx) => (
              <line
                key={x}
                x1={80 + idx * 10}
                y1="22"
                x2={x}
                y2="109"
                stroke={showWarmGlow ? 'rgba(180, 120, 40, 0.18)' : 'rgba(255, 220, 160, 0.08)'}
                strokeWidth="1.5"
              />
            ))}

            {/* Brass bottom trim rim */}
            <path
              d="M24 102 C46 111, 174 111, 196 102"
              fill="none"
              stroke="url(#brassCap)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Warm underside cavity & Edison bulb */}
            <ellipse
              cx="110"
              cy="104"
              rx="82"
              ry="9"
              fill={showWarmGlow ? '#FFF7D6' : '#2E2114'}
            />
            <circle
              cx="110"
              cy="104"
              r={showWarmGlow ? '22' : '12'}
              fill="url(#bulbGlow)"
              opacity={showWarmGlow ? '1' : '0.68'}
            />
            <ellipse
              cx="110"
              cy="106"
              rx="8"
              ry="10"
              fill={showWarmGlow ? '#FFFFFF' : '#FCD34D'}
              opacity={showWarmGlow ? '0.98' : '0.62'}
            />
          </svg>
        </div>

        {/* Realistic Beaded Brass Pull Chain & Turned Acorn Fob */}
        {!isIlluminated && (
          <div
            style={{
              transform: `rotate(${swingDeg.toFixed(2)}deg)`,
              transformOrigin: 'top center',
            }}
            className="-mt-4 relative flex flex-col items-center"
          >
            {/* Beaded ball-chain texture */}
            <div
              style={{
                height: `${cordLength}px`,
                backgroundImage:
                  'radial-gradient(circle, #FCD34D 1.6px, transparent 1.8px)',
                backgroundSize: '4px 6px',
                backgroundPosition: 'center top',
              }}
              className="w-2 opacity-90 drop-shadow-[0_0_6px_rgba(251,191,36,0.45)]"
            />

            {/* Draggable Brass Ring + Acorn Tassel Handle */}
            <button
              type="button"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ touchAction: 'none' }}
              aria-label="Drag downward to pull the lamp cord and turn on the light"
              className={`group relative -mt-1 flex h-16 w-16 cursor-grab flex-col items-center justify-center rounded-full active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 ${
                isDragging ? 'scale-110' : 'hover:scale-105'
              } transition-transform`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-1.5 rounded-full bg-amber-300/12 ring-1 ring-amber-200/35"
              />
              {/* Turned brass ring & acorn drop */}
              <span className="relative flex flex-col items-center">
                <span className="h-5 w-5 rounded-full border-[2.5px] border-amber-300 bg-[#18120B] shadow-[0_0_16px_rgba(251,191,36,0.5)]" />
                <span className="-mt-0.5 h-4 w-3 rounded-b-full bg-gradient-to-b from-[#FDE68A] via-[#D97706] to-[#78350F] shadow-md" />
              </span>
            </button>

            <p className="mt-1 select-none text-[11px] font-medium tracking-[0.2em] text-amber-200/85 uppercase">
              {isDragging
                ? pullProgress >= 0.85
                  ? 'Release to switch on!'
                  : 'Keep pulling down...'
                : 'Pull the chain down'}
            </p>
          </div>
        )}
      </div>

      {/* Revealed Illumination Content */}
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
              The room is glowing and your birthday adventure awaits inside.
            </p>

            <button
              type="button"
              onClick={() => {
                audioEngine.playSceneTransition();
                onEnterRoom();
              }}
              className="mt-7 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-8 py-4 text-sm font-semibold text-white shadow-[0_14px_34px_-8px_rgba(236,72,153,0.48)] transition-transform duration-200 hover:scale-[1.04] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DB2777]"
            >
              <span>Enter the Birthday Room</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </div>

      {/* Accessible Alternative Button in Darkness */}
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
