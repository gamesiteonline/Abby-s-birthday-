import { useRef, useState, PointerEvent } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { DelicateBlossom, TwinkleStar } from '../components/PastelDecorations';
import { audioEngine } from '../utils/audioEngine';

interface Scene3InteractiveGiftProps {
  onContinueToMemories: () => void;
}

type GiftStage = 'wrapped' | 'inspected' | 'untied' | 'opened';

export function Scene3InteractiveGift({
  onContinueToMemories,
}: Scene3InteractiveGiftProps) {
  const [stage, setStage] = useState<GiftStage>('wrapped');
  const [boxTilt, setBoxTilt] = useState({ x: -4, y: 0 });
  const [ribbonDrag, setRibbonDrag] = useState(0);
  const [lidLift, setLidLift] = useState(0);

  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleInspectBox = () => {
    if (stage !== 'wrapped') return;
    audioEngine.playStarSparkle();
    setStage('inspected');
  };

  const handleRibbonPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (stage !== 'inspected') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleRibbonPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (stage !== 'inspected' || !dragStartRef.current) return;
    const dx = Math.abs(e.clientX - dragStartRef.current.x);
    const dy = Math.abs(e.clientY - dragStartRef.current.y);
    const dist = Math.min(115, Math.hypot(dx, dy));
    setRibbonDrag(dist);

    if (dist >= 58) {
      dragStartRef.current = null;
      completeUntieRibbon();
    }
  };

  const handleRibbonPointerUp = () => {
    dragStartRef.current = null;
    if (stage === 'inspected') {
      setRibbonDrag(0);
    }
  };

  const completeUntieRibbon = () => {
    if (stage === 'untied' || stage === 'opened') return;
    audioEngine.playRibbonUntie();
    setRibbonDrag(130);
    setStage('untied');
  };

  const handleLidPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (stage !== 'untied') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleLidPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (stage !== 'untied' || !dragStartRef.current) return;
    const upDelta = Math.max(0, dragStartRef.current.y - e.clientY);
    setLidLift(Math.min(82, upDelta));
    if (upDelta >= 44) {
      dragStartRef.current = null;
      openGiftNow();
    }
  };

  const handleLidPointerUp = () => {
    dragStartRef.current = null;
    if (stage === 'untied') setLidLift(0);
  };

  const openGiftNow = () => {
    if (stage === 'opened') return;
    audioEngine.playGiftOpen();
    setStage('opened');

    confetti({
      particleCount: 105,
      spread: 88,
      origin: { y: 0.56 },
      colors: ['#F472B6', '#FBBF24', '#C4B5FD', '#FB923C', '#FFFFFF'],
      disableForReducedMotion: true,
    });
  };

  const handleBoxPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (stage === 'opened') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = -4 + ((e.clientY - rect.top) / rect.height - 0.5) * -12;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 16;
    setBoxTilt({ x: rx, y: ry });
  };

  return (
    <section
      aria-label="The Interactive Gift"
      className="safe-pt safe-pb relative flex h-[100dvh] w-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#FFFDF9] via-[#FFEBF3] to-[#FFEDD5] px-5 text-center"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <DelicateBlossom
          petalColor="#FBCFE8"
          centerColor="#FBBF24"
          className="animate-float-gentle absolute top-20 left-[10%] h-11 w-11 opacity-80"
        />
        <DelicateBlossom
          petalColor="#DDD6FE"
          centerColor="#FBBF24"
          className="animate-float-slow absolute right-[12%] bottom-20 h-12 w-12 opacity-80"
        />
        <TwinkleStar
          color="#F59E0B"
          className="animate-twinkle absolute top-[24%] right-[18%] h-6 w-6"
        />
        <TwinkleStar
          color="#EC4899"
          className="animate-twinkle absolute bottom-[26%] left-[16%] h-5 w-5"
        />
      </div>

      <div className="relative z-10 flex max-w-lg flex-col items-center">
        <p className="text-xs font-semibold tracking-[0.22em] text-[#BE185D] uppercase">
          A Special Surprise For Abby
        </p>

        <h1 className="font-storybook mt-2 text-3xl font-bold text-[#2D1B2E] sm:text-4xl">
          {stage === 'wrapped' && 'Tap the Gift to Inspect It'}
          {stage === 'inspected' && 'Drag the Satin Ribbon to Untie'}
          {stage === 'untied' && 'Swipe Up or Tap Lid to Open!'}
          {stage === 'opened' && 'Abby, today is all about YOU!'}
        </h1>

        {/* Realistic Studio-Lit 3D Gift Box */}
        <div
          onPointerMove={handleBoxPointerMove}
          onPointerLeave={() => setBoxTilt({ x: -4, y: 0 })}
          style={{ perspective: '1100px' }}
          className="relative mt-6 flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80"
        >
          {/* Ambient radiant bloom when box opens */}
          {stage === 'opened' && (
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1.25, opacity: 1 }}
              transition={{ duration: 0.7 }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.8),rgba(244,114,182,0.28)_55%,transparent_76%)] blur-lg"
            />
          )}

          {/* Grounded ambient contact shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 h-8 w-56 rounded-full bg-[#6B2145]/22 blur-lg"
          />

          <div
            style={{
              transform: `rotateX(${boxTilt.x.toFixed(1)}deg) rotateY(${boxTilt.y.toFixed(1)}deg)`,
            }}
            className="relative flex flex-col items-center transition-transform duration-150 ease-out"
          >
            {/* Realistic Layered Silk Bow (Draggable in 'inspected' stage) */}
            {(stage === 'wrapped' || stage === 'inspected') && (
              <motion.button
                type="button"
                onClick={stage === 'wrapped' ? handleInspectBox : completeUntieRibbon}
                onPointerDown={handleRibbonPointerDown}
                onPointerMove={handleRibbonPointerMove}
                onPointerUp={handleRibbonPointerUp}
                onPointerCancel={handleRibbonPointerUp}
                style={{
                  touchAction: 'none',
                  transform: `translate3d(${ribbonDrag * 0.5}px, ${ribbonDrag * 0.25}px, 0) rotate(${ribbonDrag * 0.22}deg)`,
                  opacity: Math.max(0.2, 1 - ribbonDrag / 125),
                }}
                aria-label={
                  stage === 'wrapped'
                    ? 'Inspect gift box'
                    : 'Drag satin ribbon bow to untie'
                }
                className="relative z-30 -mb-5 cursor-grab p-1 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-[#DB2777]"
              >
                <svg viewBox="0 0 180 92" className="h-20 w-40 drop-shadow-[0_8px_12px_rgba(120,53,15,0.28)]" aria-hidden="true">
                  <defs>
                    <linearGradient id="goldSilk" x1="0" x2="1" y1="0" y2="1">
                      <stop offset="0%" stopColor="#FEF08A" />
                      <stop offset="45%" stopColor="#F59E0B" />
                      <stop offset="80%" stopColor="#D97706" />
                      <stop offset="100%" stopColor="#FEF3C7" />
                    </linearGradient>
                    <linearGradient id="goldSilkDark" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#B45309" />
                      <stop offset="100%" stopColor="#F59E0B" />
                    </linearGradient>
                  </defs>
                  {/* Trailing ribbon tails */}
                  <path d="M84 52 C68 68, 52 78, 32 88 L46 90 C62 80, 76 68, 90 56 Z" fill="url(#goldSilk)" />
                  <path d="M96 52 C112 68, 128 78, 148 88 L134 90 C118 80, 104 68, 90 56 Z" fill="url(#goldSilk)" />
                  {/* Back shadow loops */}
                  <path d="M86 44 C54 14, 18 24, 24 46 C28 62, 62 56, 86 48 Z" fill="url(#goldSilkDark)" />
                  <path d="M94 44 C126 14, 162 24, 156 46 C152 62, 118 56, 94 48 Z" fill="url(#goldSilkDark)" />
                  {/* Front sunlit silk loops */}
                  <path d="M87 42 C58 6, 22 18, 30 42 C36 56, 66 52, 87 46 Z" fill="url(#goldSilk)" stroke="#FFFBEB" strokeWidth="1" />
                  <path d="M93 42 C122 6, 158 18, 150 42 C144 56, 114 52, 93 46 Z" fill="url(#goldSilk)" stroke="#FFFBEB" strokeWidth="1" />
                  {/* Center pleated knot */}
                  <rect x="78" y="34" width="24" height="20" rx="8" fill="url(#goldSilk)" stroke="#FFFBEB" strokeWidth="1.2" />
                </svg>
              </motion.button>
            )}

            {/* Realistic Luxury Beveled Lid */}
            <motion.button
              type="button"
              onClick={
                stage === 'wrapped'
                  ? handleInspectBox
                  : stage === 'untied'
                  ? openGiftNow
                  : undefined
              }
              onPointerDown={handleLidPointerDown}
              onPointerMove={handleLidPointerMove}
              onPointerUp={handleLidPointerUp}
              animate={
                stage === 'opened'
                  ? { y: -74, rotate: -14, x: -34, opacity: 0.16 }
                  : { y: -lidLift * 0.65, rotate: -lidLift * 0.16 }
              }
              transition={{ duration: 0.58, ease: 'easeOut' }}
              style={{ touchAction: stage === 'untied' ? 'none' : 'auto' }}
              aria-label={stage === 'untied' ? 'Open gift lid' : 'Gift box lid'}
              className="relative z-20 flex flex-col items-center"
            >
              {/* Top angled bevel surface */}
              <div
                style={{
                  background:
                    'linear-gradient(135deg, #FBCFE8 0%, #F472B6 48%, #DB2777 100%)',
                }}
                className="relative h-5 w-52 skew-x-[-14deg] rounded-t-xl border-t border-l border-white/80 shadow-sm sm:w-60"
              >
                {(stage === 'wrapped' || stage === 'inspected') && (
                  <div className="mx-auto h-full w-9 bg-gradient-to-r from-[#F59E0B] via-[#FEF08A] to-[#D97706]" />
                )}
              </div>
              {/* Front vertical lid lip */}
              <div
                style={{
                  background:
                    'linear-gradient(180deg, #F472B6 0%, #DB2777 75%, #BE185D 100%)',
                }}
                className="relative -mt-0.5 flex h-10 w-56 items-center justify-center rounded-xl border border-white/60 shadow-[0_10px_22px_-6px_rgba(157,23,77,0.45)] sm:w-64"
              >
                {(stage === 'wrapped' || stage === 'inspected') && (
                  <div className="h-full w-9 border-x border-[#FFFBEB]/60 bg-gradient-to-r from-[#D97706] via-[#FDE68A] to-[#B45309]" />
                )}
              </div>
            </motion.button>

            {/* Realistic Luxury Gift Box Body with Crinkled Tissue Interior */}
            <motion.button
              type="button"
              onClick={
                stage === 'wrapped'
                  ? handleInspectBox
                  : stage === 'untied'
                  ? openGiftNow
                  : undefined
              }
              whileTap={stage !== 'opened' ? { scale: 0.98 } : undefined}
              aria-label="Gift box base"
              className="relative z-10 -mt-1.5 flex h-36 w-52 flex-col items-center justify-center overflow-hidden rounded-b-2xl border-x border-b border-white/70 shadow-[0_24px_48px_-14px_rgba(157,23,77,0.42)] sm:h-40 sm:w-60"
              style={{
                background:
                  'linear-gradient(100deg, #F9A8D4 0%, #EC4899 35%, #DB2777 72%, #9D174D 100%)',
              }}
            >
              {/* Subtle vertical paper fold shadow on side */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#831843]/40 to-transparent"
              />
              {/* Soft specular edge highlight on left */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-white/25 to-transparent"
              />

              {/* Satin Ribbon Cross Bands */}
              {(stage === 'wrapped' || stage === 'inspected') && (
                <>
                  <div className="absolute inset-y-0 w-9 border-x border-[#FFFBEB]/50 bg-gradient-to-r from-[#D97706] via-[#FDE68A] to-[#B45309] shadow-sm" />
                  <div className="absolute inset-x-0 top-1/2 h-7 -translate-y-1/2 border-y border-[#FFFBEB]/40 bg-gradient-to-b from-[#FDE68A] via-[#F59E0B] to-[#B45309] opacity-90" />
                </>
              )}

              {/* Crinkled Tissue Paper & Warm Glow when Opened */}
              {stage === 'opened' && (
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="relative z-10 flex h-full w-full flex-col items-center justify-center bg-gradient-to-t from-[#BE185D] via-[#FFF0F6]/30 to-[#FEF9C3]/85 px-4 text-[#2D1B2E]"
                >
                  {/* Scalloped tissue folds */}
                  <div className="absolute inset-x-0 top-0 flex justify-around">
                    <span className="h-6 w-12 -translate-y-2 rotate-6 rounded-b-full bg-white/90 shadow-sm" />
                    <span className="h-7 w-14 -translate-y-2 -rotate-6 rounded-b-full bg-[#FEF9C3]/95 shadow-sm" />
                    <span className="h-6 w-12 -translate-y-2 rotate-12 rounded-b-full bg-white/90 shadow-sm" />
                  </div>
                  <Sparkles className="mt-3 h-8 w-8 text-[#F59E0B]" />
                  <span className="font-storybook mt-1 text-lg font-bold text-white drop-shadow">
                    Happy 9th, Abby!
                  </span>
                </motion.div>
              )}
            </motion.button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="mt-4 min-h-[110px] flex flex-col items-center justify-center">
          {stage === 'wrapped' && (
            <button
              type="button"
              onClick={handleInspectBox}
              className="rounded-full border border-[#FBCFE8] bg-white px-6 py-3 text-xs font-semibold text-[#DB2777] shadow-sm transition-transform hover:scale-105"
            >
              Tap to Inspect Gift
            </button>
          )}

          {stage === 'inspected' && (
            <div className="space-y-3">
              <p className="text-xs text-[#5C435D]">
                Drag the silk gold bow aside—or tap below:
              </p>
              <button
                type="button"
                onClick={completeUntieRibbon}
                className="rounded-full bg-[#FEF3C7] px-6 py-3 text-xs font-semibold text-[#92400E] shadow-sm transition-transform hover:scale-105"
              >
                Untie the Silk Ribbon
              </button>
            </div>
          )}

          {stage === 'untied' && (
            <button
              type="button"
              onClick={openGiftNow}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105"
            >
              <Sparkles className="h-4 w-4" />
              <span>Open Gift Box</span>
            </button>
          )}

          {stage === 'opened' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="space-y-4"
            >
              <p className="font-storybook text-lg italic text-[#5C435D] sm:text-xl">
                Ready to discover your special memories?
              </p>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSceneTransition();
                  onContinueToMemories();
                }}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-8 py-4 text-sm font-semibold text-white shadow-[0_14px_32px_-8px_rgba(236,72,153,0.45)] transition-transform hover:scale-105"
              >
                <span>Continue to Memories</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
