import { useRef, useState, PointerEvent } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { ArrowRight, Gift, Sparkles } from 'lucide-react';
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
  const [boxTilt, setBoxTilt] = useState({ x: 0, y: 0 });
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
    const dist = Math.min(110, Math.hypot(dx, dy));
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
    setRibbonDrag(120);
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
    setLidLift(Math.min(80, upDelta));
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
      particleCount: 95,
      spread: 85,
      origin: { y: 0.56 },
      colors: ['#F472B6', '#FBBF24', '#C4B5FD', '#FB923C', '#FFFFFF'],
      disableForReducedMotion: true,
    });
  };

  const handleBoxPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (stage === 'opened') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    setBoxTilt({ x: rx, y: ry });
  };

  return (
    <section
      aria-label="The Interactive Gift"
      className="safe-pt safe-pb relative flex h-[100dvh] w-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#FFFDF9] via-[#FFE9F2] to-[#FFEDD5] px-5 text-center"
    >
      {/* Subtle floating blossoms & stars */}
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
          {stage === 'inspected' && 'Drag the Golden Ribbon to Untie'}
          {stage === 'untied' && 'Swipe Up or Tap Lid to Open!'}
          {stage === 'opened' && 'Abby, today is all about YOU!'}
        </h1>

        {/* Interactive 3D Gift Box Stage */}
        <div
          onPointerMove={handleBoxPointerMove}
          onPointerLeave={() => setBoxTilt({ x: 0, y: 0 })}
          style={{
            perspective: '1000px',
          }}
          className="relative mt-8 flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72"
        >
          {/* Glowing aura when opened */}
          {stage === 'opened' && (
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1.2, opacity: 1 }}
              transition={{ duration: 0.7 }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.7),rgba(244,114,182,0.28)_55%,transparent_75%)] blur-md"
            />
          )}

          <div
            style={{
              transform: `rotateX(${boxTilt.x.toFixed(1)}deg) rotateY(${boxTilt.y.toFixed(1)}deg)`,
            }}
            className="relative flex flex-col items-center transition-transform duration-150"
          >
            {/* Interactive Ribbon Bow (Draggable in 'inspected' stage) */}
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
                  transform: `translate3d(${ribbonDrag * 0.45}px, ${ribbonDrag * 0.25}px, 0) rotate(${ribbonDrag * 0.2}deg)`,
                  opacity: Math.max(0.25, 1 - ribbonDrag / 130),
                }}
                aria-label={
                  stage === 'wrapped'
                    ? 'Inspect gift box'
                    : 'Drag ribbon to untie the gift'
                }
                className="relative z-30 -mb-3 flex cursor-grab items-center justify-center p-2 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-[#DB2777]"
              >
                <span className="h-8 w-10 -rotate-15 rounded-full border-4 border-[#F59E0B] bg-[#FDE68A] shadow-md" />
                <span className="-mx-2 z-10 h-6 w-6 rounded-full border-2 border-white bg-[#F59E0B] shadow" />
                <span className="h-8 w-10 rotate-15 rounded-full border-4 border-[#F59E0B] bg-[#FDE68A] shadow-md" />
              </motion.button>
            )}

            {/* Gift Lid (Lifts open in 'opened' stage) */}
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
                  ? { y: -64, rotate: -14, x: -24, opacity: 0.2 }
                  : { y: -lidLift * 0.6, rotate: -lidLift * 0.15 }
              }
              transition={{ duration: 0.55, ease: 'easeOut' }}
              style={{ touchAction: stage === 'untied' ? 'none' : 'auto' }}
              aria-label={stage === 'untied' ? 'Open gift lid' : 'Gift box lid'}
              className="relative z-20 flex h-12 w-52 items-center justify-center rounded-2xl border-2 border-white bg-gradient-to-r from-[#EC4899] via-[#F472B6] to-[#EC4899] shadow-lg sm:w-56"
            >
              {(stage === 'wrapped' || stage === 'inspected') && (
                <div className="h-full w-8 bg-[#FDE68A]" />
              )}
            </motion.button>

            {/* Gift Base */}
            <motion.button
              type="button"
              onClick={
                stage === 'wrapped'
                  ? handleInspectBox
                  : stage === 'untied'
                  ? openGiftNow
                  : undefined
              }
              whileTap={stage !== 'opened' ? { scale: 0.97 } : undefined}
              aria-label="Gift box base"
              className="relative z-10 -mt-1 flex h-36 w-48 flex-col items-center justify-center overflow-hidden rounded-b-3xl border-x-2 border-b-2 border-white bg-gradient-to-b from-[#F472B6] to-[#DB2777] shadow-[0_24px_50px_-14px_rgba(219,39,119,0.45)] sm:h-40 sm:w-52"
            >
              {(stage === 'wrapped' || stage === 'inspected') && (
                <>
                  <div className="absolute inset-y-0 w-8 bg-[#FDE68A]" />
                  <div className="absolute inset-x-0 h-7 bg-[#FDE68A]/90" />
                </>
              )}

              {stage === 'opened' ? (
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center px-3 text-white"
                >
                  <Sparkles className="h-9 w-9 text-[#FEF08A]" />
                  <span className="font-storybook mt-1 text-base font-bold">
                    Happy 9th!
                  </span>
                </motion.div>
              ) : (
                <Gift className="relative z-10 h-9 w-9 text-white drop-shadow" />
              )}
            </motion.button>
          </div>
        </div>

        {/* Contextual Action Controls & Revealed Message */}
        <div className="mt-5 min-h-[116px] flex flex-col items-center justify-center">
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
                Grab the golden bow above and drag it aside—or tap below:
              </p>
              <button
                type="button"
                onClick={completeUntieRibbon}
                className="rounded-full bg-[#FEF3C7] px-6 py-3 text-xs font-semibold text-[#92400E] shadow-sm transition-transform hover:scale-105"
              >
                Untie the Ribbon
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
