import { useEffect, useRef, useState, PointerEvent } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Flame,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Wind,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

interface Scene6BirthdayCakeProps {
  onContinueToFinale: () => void;
}

const CANDLES = [
  { body: '#F472B6', stripe: '#FCE7F3' },
  { body: '#FBBF24', stripe: '#FEF3C7' },
  { body: '#A78BFA', stripe: '#EDE9FE' },
  { body: '#FB923C', stripe: '#FFEDD5' },
  { body: '#EC4899', stripe: '#FBCFE8' },
  { body: '#34D399', stripe: '#D1FAE5' },
  { body: '#F472B6', stripe: '#FCE7F3' },
  { body: '#FBBF24', stripe: '#FEF3C7' },
  { body: '#A78BFA', stripe: '#EDE9FE' },
];

export function Scene6BirthdayCake({
  onContinueToFinale,
}: Scene6BirthdayCakeProps) {
  const [candlesLit, setCandlesLit] = useState<boolean[]>(() => Array(9).fill(true));
  const [smokeOn, setSmokeOn] = useState<boolean[]>(() => Array(9).fill(false));
  const [wishMode, setWishMode] = useState(false);
  const [celebrated, setCelebrated] = useState(false);

  // Interactive 3D inspection angle & zoom
  const [cakeYaw, setCakeYaw] = useState(0);
  const [cakeZoom, setCakeZoom] = useState(1);
  const dragStartRef = useRef<{ x: number; startYaw: number } | null>(null);

  // Optional microphone blow detection
  const [micActive, setMicActive] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number>(0);

  const litCount = candlesLit.filter(Boolean).length;
  const allOut = litCount === 0;

  const stopMic = () => {
    cancelAnimationFrame(micRafRef.current);
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (micCtxRef.current) {
      void micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
    setMicActive(false);
    setMicLevel(0);
  };

  useEffect(() => {
    return () => stopMic();
  }, []);

  const fireConfetti = () => {
    const colors = ['#F472B6', '#FBBF24', '#C4B5FD', '#FB923C', '#34D399', '#FFFFFF'];
    confetti({
      particleCount: 115,
      spread: 90,
      origin: { y: 0.56 },
      colors,
      disableForReducedMotion: true,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 65,
        angle: 60,
        spread: 65,
        origin: { x: 0.12, y: 0.68 },
        colors,
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 65,
        angle: 120,
        spread: 65,
        origin: { x: 0.88, y: 0.68 },
        colors,
        disableForReducedMotion: true,
      });
    }, 220);
  };

  const triggerSmoke = (idx: number) => {
    setSmokeOn((prev) => prev.map((v, i) => (i === idx ? true : v)));
    window.setTimeout(() => {
      setSmokeOn((prev) => prev.map((v, i) => (i === idx ? false : v)));
    }, 1450);
  };

  const celebrateNow = () => {
    setCelebrated(true);
    setWishMode(false);
    stopMic();
    audioEngine.playBlowOutCelebration();
    fireConfetti();
  };

  const toggleCandle = (idx: number) => {
    const currentlyLit = candlesLit[idx];
    const next = candlesLit.map((v, i) => (i === idx ? !v : v));
    setCandlesLit(next);

    if (currentlyLit) {
      triggerSmoke(idx);
      if (next.every((v) => !v)) {
        celebrateNow();
      } else {
        audioEngine.playRibbonUntie();
      }
    } else {
      setCelebrated(false);
      audioEngine.playCandleLight();
    }
  };

  const handleMakeWish = () => {
    if (allOut) {
      setCandlesLit(Array(9).fill(true));
      setCelebrated(false);
    }
    setWishMode(true);
    audioEngine.playCandleLight();
  };

  const handleBlowOutAll = () => {
    if (allOut) return;
    candlesLit.forEach((lit, idx) => {
      if (!lit) return;
      window.setTimeout(() => {
        setCandlesLit((prev) => prev.map((v, i) => (i === idx ? false : v)));
        triggerSmoke(idx);
      }, idx * 50);
    });

    window.setTimeout(() => {
      celebrateNow();
    }, 9 * 50 + 60);
  };

  const handleRelightAll = () => {
    setCandlesLit(Array(9).fill(true));
    setSmokeOn(Array(9).fill(false));
    setCelebrated(false);
    audioEngine.playCandleLight();
  };

  const handleStartMicBlow = async () => {
    if (micActive) {
      stopMic();
      return;
    }
    setMicError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Microphone is not supported on this browser. Tap Blow Out Candles!');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      micCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);

      let blowFrames = 0;

      const monitor = () => {
        analyser.getByteFrequencyData(data);
        // Breath wind energy sits heavily in lower frequencies (bins 1..24)
        let sum = 0;
        for (let i = 1; i < 24; i++) {
          sum += data[i];
        }
        const avg = sum / 23 / 255;
        setMicLevel(Math.min(1, avg * 1.9));

        if (avg > 0.24) {
          blowFrames += 1;
        } else {
          blowFrames = Math.max(0, blowFrames - 1);
        }

        if (blowFrames >= 6) {
          handleBlowOutAll();
          return;
        }

        micRafRef.current = requestAnimationFrame(monitor);
      };

      micRafRef.current = requestAnimationFrame(monitor);
    } catch {
      setMicError('Microphone permission declined — tap Blow Out Candles below!');
      stopMic();
    }
  };

  // Drag horizontally on the cake stage to inspect/rotate the cake
  const onStagePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartRef.current = { x: e.clientX, startYaw: cakeYaw };
  };

  const onStagePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    setCakeYaw(Math.max(-28, Math.min(28, dragStartRef.current.startYaw + dx * 0.2)));
  };

  const onStagePointerUp = () => {
    dragStartRef.current = null;
  };

  return (
    <section
      aria-label="The Birthday Cake Experience"
      className={`safe-pt safe-pb relative flex h-[100dvh] w-screen flex-col justify-between overflow-hidden px-4 pt-16 pb-16 transition-colors duration-700 sm:px-6 sm:pt-18 sm:pb-8 ${
        wishMode
          ? 'bg-gradient-to-b from-[#2B172F] via-[#3E1D3F] to-[#231227] text-white'
          : 'bg-gradient-to-b from-[#FFFDF9] via-[#FFF0F6] to-[#FEF3C7] text-[#2D1B2E]'
      }`}
    >
      {/* Header */}
      <div className="mx-auto max-w-xl text-center">
        <p
          className={`text-[11px] font-semibold tracking-[0.22em] uppercase ${
            wishMode ? 'text-[#FDE68A]' : 'text-[#BE185D]'
          }`}
        >
          Nine Candles For Abby
        </p>
        <h1 className="font-storybook mt-1 text-2xl font-bold sm:text-4xl">
          {celebrated && allOut
            ? 'HAPPY 9TH BIRTHDAY, ABBY!'
            : wishMode
            ? 'Close Your Eyes & Make a Wish...'
            : 'Make a Wish & Blow Out the Candles'}
        </h1>
        <p
          className={`mt-1 text-xs sm:text-sm ${
            wishMode ? 'text-pink-100/85' : 'text-[#5C435D]'
          }`}
        >
          {celebrated && allOut
            ? 'May all your dreams come true!'
            : 'Drag across the cake to inspect, tap candles, or blow them all out!'}
        </p>
      </div>

      {/* Interactive 3D-Perspective Cake Stage */}
      <div
        onPointerDown={onStagePointerDown}
        onPointerMove={onStagePointerMove}
        onPointerUp={onStagePointerUp}
        onPointerCancel={onStagePointerUp}
        style={{ perspective: '1100px', touchAction: 'pan-y' }}
        className="relative mx-auto flex w-full max-w-2xl flex-1 cursor-grab items-center justify-center active:cursor-grabbing"
      >
        <div
          style={{
            transform: `rotateY(${cakeYaw.toFixed(1)}deg) rotateX(6deg) scale(${cakeZoom.toFixed(2)})`,
          }}
          className="relative flex flex-col items-center transition-transform duration-150 ease-out"
        >
          {/* Ambient golden glow around the 9 candles */}
          {litCount > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-4 h-32 w-64 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.42),rgba(244,114,182,0.16)_55%,transparent_75%)] blur-md"
            />
          )}

          {/* NINE VISIBLE STRIPED CANDLES */}
          <div
            role="group"
            aria-label="Nine birthday candles"
            className="relative z-10 flex items-end justify-center gap-1.5 sm:gap-3"
          >
            {CANDLES.map((c, idx) => {
              const lit = candlesLit[idx];
              const smoke = smokeOn[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleCandle(idx)}
                  aria-label={`Candle ${idx + 1}: ${lit ? 'Lit' : 'Extinguished'}`}
                  aria-pressed={lit}
                  className="group relative flex flex-col items-center pt-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB2777]"
                >
                  {smoke && (
                    <span
                      aria-hidden="true"
                      className="animate-smoke pointer-events-none absolute top-0 h-6 w-3.5 rounded-full bg-slate-200/80 blur-[2px]"
                    />
                  )}

                  <div className="flex h-8 items-end justify-center">
                    {lit && (
                      <div className="animate-flame relative flex items-end justify-center">
                        <span
                          aria-hidden="true"
                          className="absolute -inset-1.5 rounded-full bg-amber-300/45 blur-sm"
                        />
                        <svg viewBox="0 0 24 34" className="relative h-7 w-4 sm:h-8 sm:w-5" aria-hidden="true">
                          <path
                            d="M12 2 C18 11, 21 18, 21 23 C21 28.5, 17 32, 12 32 C7 32, 3 28.5, 3 23 C3 18, 6 11, 12 2 Z"
                            fill="#F97316"
                          />
                          <path
                            d="M12 8 C16 14, 18 19, 18 23.5 C18 27, 15.3 29.5, 12 29.5 C8.7 29.5, 6 27, 6 23.5 C6 19, 8 14, 12 8 Z"
                            fill="#FACC15"
                          />
                          <ellipse cx="12" cy="24.5" rx="2.4" ry="3.8" fill="#FFFBEB" />
                        </svg>
                      </div>
                    )}
                  </div>

                  <span className="h-1.5 w-0.5 rounded-full bg-[#4B364C]" />

                  <div
                    style={{
                      backgroundImage: `repeating-linear-gradient(135deg, ${c.body}, ${c.body} 5px, ${c.stripe} 5px, ${c.stripe} 10px)`,
                    }}
                    className="h-12 w-3 rounded-t-md border border-white/85 shadow-sm transition-transform group-hover:-translate-y-0.5 sm:h-14 sm:w-3.5"
                  />
                </button>
              );
            })}
          </div>

          {/* Multi-Tier Pastel Cake */}
          <div className="relative z-10 -mt-0.5 flex flex-col items-center">
            <div className="relative h-16 w-56 overflow-hidden rounded-t-3xl border-2 border-white bg-gradient-to-b from-[#FFFDF9] to-[#FCE7F3] shadow-inner sm:h-20 sm:w-72">
              <div aria-hidden="true" className="flex justify-around px-5 pt-2">
                <span className="h-1.5 w-2.5 rotate-12 rounded-full bg-[#F472B6]" />
                <span className="h-1.5 w-2.5 -rotate-45 rounded-full bg-[#FBBF24]" />
                <span className="h-1.5 w-2.5 rotate-30 rounded-full bg-[#A78BFA]" />
                <span className="h-1.5 w-2.5 -rotate-12 rounded-full bg-[#34D399]" />
                <span className="h-1.5 w-2.5 rotate-45 rounded-full bg-[#FB923C]" />
              </div>
              <div aria-hidden="true" className="mt-1.5 flex justify-between px-2">
                {Array.from({ length: 9 }).map((_, i) => (
                  <span key={i} className="h-3.5 w-5 rounded-b-full bg-[#FBCFE8]" />
                ))}
              </div>
            </div>

            <div className="flex h-20 w-68 items-center justify-center rounded-t-2xl rounded-b-xl border-x-2 border-b-2 border-[#FBCFE8] bg-gradient-to-b from-[#FFF5F9] via-[#FFE4EC] to-[#FBCFE8] shadow-lg sm:h-24 sm:w-88">
              <div className="rounded-full border border-[#F9A8D4] bg-white/95 px-5 py-1.5 shadow-sm">
                <span className="font-storybook text-sm font-bold italic text-[#BE185D] sm:text-base">
                  Abby · Turning 9
                </span>
              </div>
            </div>

            <div className="h-3 w-76 rounded-full bg-gradient-to-r from-[#F3E8FF] via-white to-[#FEF3C7] shadow-lg sm:w-96" />
            <div className="h-3.5 w-20 rounded-b-xl bg-[#FDE7F3]" />
            <div className="h-2 w-32 rounded-full bg-[#FBCFE8]" />
          </div>
        </div>

        {/* Floating Zoom Controls on Desktop/Mobile */}
        <div className="absolute right-1 bottom-1 flex items-center gap-1.5 rounded-full border border-[#FBCFE8] bg-white/90 p-1 text-[#2D1B2E] shadow-sm">
          <button
            type="button"
            onClick={() => setCakeZoom((z) => Math.max(0.85, z - 0.12))}
            aria-label="Zoom out cake"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#FFF0F6]"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setCakeZoom(1);
              setCakeYaw(0);
            }}
            aria-label="Reset cake view"
            className="px-2 text-[11px] font-semibold text-[#7B4B6A] hover:text-[#DB2777]"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => setCakeZoom((z) => Math.min(1.25, z + 0.12))}
            aria-label="Zoom in cake"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#FFF0F6]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Interactive Controls */}
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center gap-3">
        {micActive && (
          <div className="flex items-center gap-3 rounded-full bg-white/90 px-4 py-1.5 text-xs font-medium text-[#2D1B2E] shadow">
            <span>Listening for breath...</span>
            <div className="h-2 w-24 overflow-hidden rounded-full bg-[#FCE7F3]">
              <div
                style={{ width: `${Math.round(micLevel * 100)}%` }}
                className="h-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] transition-all duration-75"
              />
            </div>
          </div>
        )}

        {micError && (
          <p className="text-xs font-medium text-rose-500">{micError}</p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {!celebrated && (
            <button
              type="button"
              onClick={handleMakeWish}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A] bg-[#FEF3C7] px-4 py-3 text-xs font-semibold text-[#92400E] shadow-sm transition-transform hover:scale-105"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Make a Wish</span>
            </button>
          )}

          {litCount > 0 ? (
            <>
              <button
                type="button"
                onClick={handleBlowOutAll}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-6 py-3 text-xs font-semibold text-white shadow-[0_12px_28px_-8px_rgba(236,72,153,0.5)] transition-transform hover:scale-105 sm:text-sm"
              >
                <Wind className="h-4 w-4" />
                <span>Blow Out Candles ({litCount})</span>
              </button>

              <button
                type="button"
                onClick={handleStartMicBlow}
                aria-label={micActive ? 'Stop microphone blowing' : 'Blow candles using microphone'}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-3 text-xs font-semibold shadow-sm transition-colors ${
                  micActive
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-[#FBCFE8] bg-white text-[#2D1B2E] hover:bg-[#FFF0F6]'
                }`}
              >
                {micActive ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5 text-[#DB2777]" />}
                <span>{micActive ? 'Mic Active' : 'Use Mic'}</span>
              </button>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap items-center justify-center gap-2.5"
            >
              <button
                type="button"
                onClick={handleRelightAll}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FBCFE8] bg-white px-5 py-3 text-xs font-semibold text-[#2D1B2E] shadow-sm hover:bg-[#FFF0F6]"
              >
                <Flame className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>Relight Candles</span>
              </button>

              <button
                type="button"
                onClick={fireConfetti}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-5 py-3 text-xs font-semibold text-[#92400E] shadow-sm hover:bg-[#FDE68A]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>More Confetti</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playSceneTransition();
                  onContinueToFinale();
                }}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-7 py-3 text-xs font-semibold text-white shadow-[0_12px_28px_-8px_rgba(236,72,153,0.5)] transition-transform hover:scale-105 sm:text-sm"
              >
                <span>Open Final Surprise</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          )}

          {litCount > 0 && litCount < 9 && (
            <button
              type="button"
              onClick={handleRelightAll}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FBCFE8] bg-white px-4 py-3 text-xs font-semibold text-[#5C435D]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Relight</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
