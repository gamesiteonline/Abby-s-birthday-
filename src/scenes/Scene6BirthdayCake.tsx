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
  { body: '#F472B6', stripe: '#FFF1F2', holder: '#FCD34D' },
  { body: '#FBBF24', stripe: '#FFFBEB', holder: '#F59E0B' },
  { body: '#A78BFA', stripe: '#F5F3FF', holder: '#FCD34D' },
  { body: '#FB7185', stripe: '#FFF1F2', holder: '#F59E0B' },
  { body: '#EC4899', stripe: '#FDF2F8', holder: '#FCD34D' },
  { body: '#34D399', stripe: '#ECFDF5', holder: '#F59E0B' },
  { body: '#F472B6', stripe: '#FFF1F2', holder: '#FCD34D' },
  { body: '#FBBF24', stripe: '#FFFBEB', holder: '#F59E0B' },
  { body: '#A78BFA', stripe: '#F5F3FF', holder: '#FCD34D' },
];

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export function Scene6BirthdayCake({
  onContinueToFinale,
}: Scene6BirthdayCakeProps) {
  const [candlesLit, setCandlesLit] = useState<boolean[]>(() => Array(9).fill(true));
  const [wishMode, setWishMode] = useState(false);
  const [celebrated, setCelebrated] = useState(false);

  const [cakeYaw, setCakeYaw] = useState(0);
  const [cakeZoom, setCakeZoom] = useState(1);
  const dragStartRef = useRef<{ x: number; startYaw: number } | null>(null);

  const smokeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const smokeQueueRef = useRef<SmokePuff[]>([]);

  // Optional microphone blow detection
  const [micActive, setMicActive] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number>(0);
  const candlesLitRef = useRef<boolean[]>(candlesLit);
  const celebratingRef = useRef<boolean>(false);

  useEffect(() => {
    candlesLitRef.current = candlesLit;
  }, [candlesLit]);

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

  // Realistic HTML5 Canvas curling smoke wisps above candle tips
  useEffect(() => {
    const canvas = smokeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 360;
    const h = 110;
    canvas.width = w;
    canvas.height = h;

    let rafId = 0;
    let t = 0;

    const tick = () => {
      t += 0.04;
      ctx.clearRect(0, 0, w, h);
      const puffs = smokeQueueRef.current;

      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.life += 1;
        p.x += p.vx + Math.sin(t + i * 0.7) * 0.4;
        p.y += p.vy;
        p.radius += 0.22;

        const progress = p.life / p.maxLife;
        const alpha = Math.max(0, p.alpha * (1 - progress));

        const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.radius);
        g.addColorStop(0, `rgba(226, 232, 240, ${alpha})`);
        g.addColorStop(0.6, `rgba(255, 240, 220, ${alpha * 0.35})`);
        g.addColorStop(1, 'rgba(226, 232, 240, 0)');

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        if (p.life >= p.maxLife) {
          puffs.splice(i, 1);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const spawnSmokeAtCandle = (idx: number) => {
    const startX = 48 + idx * 33;
    for (let k = 0; k < 10; k++) {
      smokeQueueRef.current.push({
        x: startX + (Math.random() - 0.5) * 4,
        y: 94 - Math.random() * 8,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -0.75 - Math.random() * 0.9,
        radius: 3.5 + Math.random() * 4.5,
        alpha: 0.48 + Math.random() * 0.2,
        life: 0,
        maxLife: 55 + Math.random() * 35,
      });
    }
  };

  const fireConfetti = () => {
    const colors = ['#F472B6', '#FBBF24', '#C4B5FD', '#FB923C', '#34D399', '#FFFFFF'];
    confetti({
      particleCount: 120,
      spread: 92,
      origin: { y: 0.55 },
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

  const celebrateNow = () => {
    if (celebratingRef.current) return;
    celebratingRef.current = true;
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
      spawnSmokeAtCandle(idx);
      if (next.every((v) => !v)) {
        celebrateNow();
      } else {
        audioEngine.playRibbonUntie();
      }
    } else {
      celebratingRef.current = false;
      setCelebrated(false);
      audioEngine.playCandleLight();
    }
  };

  const handleMakeWish = () => {
    if (allOut) {
      celebratingRef.current = false;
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
        spawnSmokeAtCandle(idx);
      }, idx * 50);
    });

    window.setTimeout(() => {
      celebrateNow();
    }, 9 * 50 + 60);
  };

  const handleRelightAll = () => {
    smokeQueueRef.current = [];
    celebratingRef.current = false;
    setCandlesLit(Array(9).fill(true));
    setCelebrated(false);
    audioEngine.playCandleLight();
  };

  const extinguishBatchFromMic = () => {
    const current = candlesLitRef.current;
    const litIndices: number[] = [];
    current.forEach((isLit, idx) => {
      if (isLit) litIndices.push(idx);
    });
    if (litIndices.length === 0) return true;

    // Extinguish up to 3 lit candles per gentle puff so a short blow sweeps all 9 quickly
    const batchCount = Math.min(3, litIndices.length);
    const toExtinguish = litIndices.slice(0, batchCount);

    const next = current.map((v, i) => (toExtinguish.includes(i) ? false : v));
    candlesLitRef.current = next;
    setCandlesLit(next);

    toExtinguish.forEach((idx) => spawnSmokeAtCandle(idx));

    if (next.every((v) => !v)) {
      window.setTimeout(() => {
        celebrateNow();
      }, 120);
      return true;
    }

    audioEngine.playRibbonUntie();
    return false;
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
      // Disable noise suppression & echo cancellation so browsers don't filter out breath air!
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      micStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      micCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.45;
      source.connect(analyser);

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const timeData = new Uint8Array(analyser.fftSize);
      setMicActive(true);

      let frameCount = 0;
      let baselineSum = 0;
      let ambientBaseline = 0.05;
      let blowFrames = 0;
      let lastPuffAt = 0;

      const monitor = () => {
        if (!micCtxRef.current || celebratingRef.current) return;

        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);

        // Broadband FFT energy (captures both low breath thump & soft "shhh" air)
        let freqSum = 0;
        const binCount = Math.min(48, freqData.length);
        for (let i = 1; i < binCount; i++) {
          freqSum += freqData[i];
        }
        const freqAvg = freqSum / Math.max(1, binCount - 1) / 255;

        // Time-domain RMS amplitude
        let sqSum = 0;
        for (let i = 0; i < timeData.length; i++) {
          const norm = (timeData[i] - 128) / 128;
          sqSum += norm * norm;
        }
        const rms = Math.sqrt(sqSum / timeData.length);

        const signal = Math.max(rms * 2.1, freqAvg * 1.45);

        // Calibrate quietly for first ~10 frames (~160ms)
        frameCount += 1;
        if (frameCount <= 10) {
          baselineSum += signal;
          ambientBaseline = Math.min(0.12, baselineSum / frameCount);
        }

        const triggerThreshold = Math.min(0.18, Math.max(0.085, ambientBaseline + 0.048));
        const visualLevel = Math.min(1, Math.max(0, (signal - ambientBaseline * 0.7) / 0.22));
        setMicLevel(visualLevel);

        if (signal > triggerThreshold) {
          blowFrames += 1;
        } else {
          blowFrames = Math.max(0, blowFrames - 1);
        }

        const now = performance.now();
        if (blowFrames >= 2 && now - lastPuffAt > 130) {
          lastPuffAt = now;
          blowFrames = 0;
          const allFinished = extinguishBatchFromMic();
          if (allFinished) return;
        }

        micRafRef.current = requestAnimationFrame(monitor);
      };

      micRafRef.current = requestAnimationFrame(monitor);
    } catch {
      setMicError('Microphone permission declined — tap Blow Out Candles below!');
      stopMic();
    }
  };

  const onStagePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartRef.current = { x: e.clientX, startYaw: cakeYaw };
  };

  const onStagePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    setCakeYaw(Math.max(-26, Math.min(26, dragStartRef.current.startYaw + dx * 0.2)));
  };

  const onStagePointerUp = () => {
    dragStartRef.current = null;
  };

  return (
    <section
      aria-label="The Birthday Cake Experience"
      className={`safe-pt safe-pb relative flex h-[100dvh] w-screen flex-col justify-between overflow-hidden px-4 pt-16 pb-16 transition-colors duration-700 sm:px-6 sm:pt-18 sm:pb-8 ${
        wishMode
          ? 'bg-gradient-to-b from-[#231227] via-[#341A39] to-[#1D0F21] text-white'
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

      {/* Realistic 3D-Turntable Artisan Buttercream Cake */}
      <div
        onPointerDown={onStagePointerDown}
        onPointerMove={onStagePointerMove}
        onPointerUp={onStagePointerUp}
        onPointerCancel={onStagePointerUp}
        style={{ perspective: '1150px', touchAction: 'pan-y' }}
        className="relative mx-auto flex w-full max-w-2xl flex-1 cursor-grab items-center justify-center active:cursor-grabbing"
      >
        <div
          style={{
            transform: `rotateY(${cakeYaw.toFixed(1)}deg) rotateX(6deg) scale(${cakeZoom.toFixed(2)})`,
          }}
          className="relative flex flex-col items-center transition-transform duration-150 ease-out"
        >
          {/* Warm candlelight canopy glow */}
          {litCount > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 h-36 w-72 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.48),rgba(244,114,182,0.18)_58%,transparent_78%)] blur-lg"
            />
          )}

          {/* Procedural Smoke Trails Canvas */}
          <canvas
            ref={smokeCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute -top-14 z-30 h-[96px] w-[300px] sm:h-[110px] sm:w-[360px]"
          />

          {/* NINE REALISTIC BEESWAX CANDLES WITH BOBECHE HOLDERS */}
          <div
            role="group"
            aria-label="Nine birthday candles"
            className="relative z-20 -mb-2 flex items-end justify-center gap-1.5 sm:gap-2.5"
          >
            {CANDLES.map((c, idx) => {
              const lit = candlesLit[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleCandle(idx)}
                  aria-label={`Candle ${idx + 1}: ${lit ? 'Lit' : 'Extinguished'}`}
                  aria-pressed={lit}
                  className="group relative flex flex-col items-center pt-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB2777]"
                >
                  {/* Volumetric Multi-Layer Flame */}
                  <div className="flex h-9 items-end justify-center">
                    {lit && (
                      <div
                        style={
                          micActive && micLevel > 0.08
                            ? {
                                transform: `skewX(${(micLevel * 18).toFixed(1)}deg) scaleY(${Math.max(0.75, 1 - micLevel * 0.25).toFixed(2)})`,
                              }
                            : undefined
                        }
                        className="animate-flame relative flex items-end justify-center transition-transform duration-75"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -inset-2 rounded-full bg-amber-300/50 blur-sm"
                        />
                        <svg viewBox="0 0 26 38" className="relative h-8 w-4 sm:h-9 sm:w-5" aria-hidden="true">
                          <path
                            d="M13 2 C20 12, 23 20, 23 26 C23 32, 18.5 36, 13 36 C7.5 36, 3 32, 3 26 C3 20, 6 12, 13 2 Z"
                            fill="#F97316"
                          />
                          <path
                            d="M13 9 C18 16, 20 21.5, 20 26.5 C20 30.5, 17 33.5, 13 33.5 C9 33.5, 6 30.5, 6 26.5 C6 21.5, 8 16, 13 9 Z"
                            fill="#FACC15"
                          />
                          <ellipse cx="13" cy="27" rx="3" ry="4.5" fill="#FFFBEB" />
                          {/* Realistic blue flame base */}
                          <ellipse cx="13" cy="33" rx="2.6" ry="1.6" fill="#38BDF8" opacity="0.7" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Twisted cotton wick */}
                  <span className="h-2 w-[2px] rounded-full bg-[#3E2723]" />

                  {/* Cylindrical shaded beeswax taper */}
                  <div
                    style={{
                      backgroundImage: `linear-gradient(90deg, rgba(255,255,255,0.45) 0%, transparent 40%, rgba(0,0,0,0.18) 100%), repeating-linear-gradient(135deg, ${c.body}, ${c.body} 5px, ${c.stripe} 5px, ${c.stripe} 10px)`,
                    }}
                    className="h-12 w-3 rounded-t-sm shadow-sm transition-transform group-hover:-translate-y-0.5 sm:h-14 sm:w-3.5"
                  />

                  {/* Tiny golden holder collar */}
                  <span
                    style={{ backgroundColor: c.holder }}
                    className="h-1.5 w-4 rounded-full border border-white/70 shadow-sm sm:w-4.5"
                  />
                </button>
              );
            })}
          </div>

          {/* Realistic Sculpted Multi-Tier Buttercream Cake + Glaze Drips + Strawberries */}
          <div className="relative z-10 flex flex-col items-center">
            {/* Upper Buttercream Tier */}
            <div className="relative w-56 sm:w-72">
              {/* Top surface oval with warm candlelight reflection & strawberries */}
              <div
                style={{
                  background:
                    litCount > 0
                      ? 'radial-gradient(ellipse at 50% 40%, #FFFBEB 0%, #FFF5F7 55%, #FCE7F3 100%)'
                      : 'linear-gradient(180deg, #FFFDF9 0%, #FCE7F3 100%)',
                }}
                className="relative z-10 mx-auto h-7 w-full rounded-[50%] border border-white/90 shadow-inner"
              >
                {/* Fresh glazed strawberries on top rim */}
                <span
                  aria-hidden="true"
                  className="absolute top-1 left-6 h-3.5 w-3.5 rounded-b-full rounded-t-md bg-gradient-to-br from-[#FB7185] via-[#E11D48] to-[#9F1239] shadow"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-6 h-3.5 w-3.5 rounded-b-full rounded-t-md bg-gradient-to-br from-[#FB7185] via-[#E11D48] to-[#9F1239] shadow"
                />
              </div>

              {/* Cylindrical Upper Tier Body */}
              <div
                style={{
                  background:
                    'linear-gradient(95deg, #FFFDF9 0%, #FFF5F7 32%, #FCE7F3 72%, #F3D1E2 100%)',
                }}
                className="relative -mt-3.5 h-16 w-full overflow-hidden rounded-b-2xl border-x border-b border-white/75 shadow-md sm:h-20"
              >
                {/* Realistic glossy strawberry cream drips */}
                <svg viewBox="0 0 288 46" className="w-full" preserveAspectRatio="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="strawberryGlaze" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#F9A8D4" />
                      <stop offset="65%" stopColor="#EC4899" />
                      <stop offset="100%" stopColor="#DB2777" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 0 H288 V10 C274 10, 274 28, 265 28 C256 28, 256 12, 244 12 C232 12, 232 36, 222 36 C212 36, 212 14, 198 14 C186 14, 186 24, 176 24 C166 24, 166 11, 152 11 C138 11, 138 40, 128 40 C118 40, 118 13, 102 13 C88 13, 88 29, 78 29 C68 29, 68 12, 54 12 C40 12, 40 34, 30 34 C20 34, 20 12, 0 12 Z"
                    fill="url(#strawberryGlaze)"
                  />
                  {/* Gloss highlights on drips */}
                  <ellipse cx="128" cy="31" rx="1.6" ry="5" fill="#FFFFFF" opacity="0.55" />
                  <ellipse cx="222" cy="27" rx="1.5" ry="4.5" fill="#FFFFFF" opacity="0.55" />
                  <ellipse cx="30" cy="25" rx="1.5" ry="4" fill="#FFFFFF" opacity="0.55" />
                </svg>
              </div>
            </div>

            {/* Piped buttercream pearl seam between tiers */}
            <div aria-hidden="true" className="z-10 -my-1 flex w-60 justify-center gap-1 sm:w-76">
              {Array.from({ length: 18 }).map((_, i) => (
                <span
                  key={i}
                  className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-white via-[#FFF5F7] to-[#FBCFE8] shadow-sm"
                />
              ))}
            </div>

            {/* Lower Buttercream Tier */}
            <div
              style={{
                background:
                  'linear-gradient(95deg, #FFF5F7 0%, #FFE4EC 28%, #FBCFE8 68%, #E9A6C4 100%)',
              }}
              className="relative flex h-20 w-68 items-center justify-center rounded-t-xl rounded-b-2xl border border-white/75 shadow-[0_14px_28px_-8px_rgba(157,23,77,0.3)] sm:h-24 sm:w-88"
            >
              {/* Gold Leaf & Sugar Pearls */}
              <div className="rounded-full border border-[#FDE68A] bg-white/95 px-6 py-1.5 shadow-sm">
                <span className="font-storybook text-sm font-bold italic text-[#BE185D] sm:text-base">
                  Abby · Turning 9
                </span>
              </div>

              {/* Piped base pearl border */}
              <div aria-hidden="true" className="absolute -bottom-1.5 flex w-full justify-around px-2">
                {Array.from({ length: 18 }).map((_, i) => (
                  <span
                    key={i}
                    className="h-3 w-3 rounded-full bg-gradient-to-br from-white to-[#FBCFE8] shadow"
                  />
                ))}
              </div>
            </div>

            {/* Fluted Porcelain Pedestal Cake Stand + Table Shadow */}
            <div
              style={{
                background:
                  'linear-gradient(90deg, #E2D9EC 0%, #FFFFFF 36%, #FFFDF9 60%, #D8CEE3 100%)',
              }}
              className="mt-1 h-4 w-76 rounded-full border border-white shadow-[0_12px_24px_-6px_rgba(75,54,76,0.3)] sm:w-96"
            />
            <div
              style={{
                background:
                  'linear-gradient(90deg, #D8CEE3 0%, #FFFFFF 42%, #E2D9EC 100%)',
              }}
              className="h-5 w-16 rounded-b-lg shadow-inner"
            />
            <div
              style={{
                background:
                  'linear-gradient(90deg, #D8CEE3 0%, #FFFFFF 42%, #E2D9EC 100%)',
              }}
              className="h-2.5 w-32 rounded-full shadow-[0_10px_22px_rgba(75,54,76,0.28)]"
            />
          </div>
        </div>

        {/* Zoom & Reset Cake Inspection */}
        <div className="absolute right-1 bottom-1 flex items-center gap-1 rounded-full border border-[#FBCFE8] bg-white/92 p-1 text-[#2D1B2E] shadow-sm">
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
            onClick={() => setCakeZoom((z) => Math.min(1.24, z + 0.12))}
            aria-label="Zoom in cake"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#FFF0F6]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive Action Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center gap-2.5">
        {micActive && (
          <div className="flex items-center gap-3 rounded-full bg-white/95 px-4 py-1.5 text-xs font-medium text-[#2D1B2E] shadow">
            <span>
              {micLevel > 0.25
                ? 'Nice! Keep blowing...'
                : "Blow gently or say 'shhh' near the mic..."}
            </span>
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
