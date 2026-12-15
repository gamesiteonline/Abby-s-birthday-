import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Film, Gift, Sparkles, X } from 'lucide-react';
import { BIRTHDAY_VIDEO_SRC } from '../data/memories';
import { DelicateBlossom, PastelBalloon, TwinkleStar } from '../components/PastelDecorations';
import { audioEngine } from '../utils/audioEngine';

interface Scene2BirthdayRoomProps {
  onOpenGiftScene: () => void;
  onJumpToCake: () => void;
}

const BALLOONS = [
  { id: 'b1', color: '#F472B6', highlight: '#FCE7F3', left: '6%', top: '20%' },
  { id: 'b2', color: '#FBBF24', highlight: '#FEF9C3', left: '14%', top: '34%' },
  { id: 'b3', color: '#C4B5FD', highlight: '#F5F3FF', right: '6%', top: '22%' },
  { id: 'b4', color: '#FB923C', highlight: '#FFEDD5', right: '14%', top: '36%' },
];

const INTERACTIVE_STARS = [
  { id: 's1', left: '22%', top: '18%', color: '#F59E0B' },
  { id: 's2', right: '24%', top: '17%', color: '#EC4899' },
  { id: 's3', left: '30%', top: '44%', color: '#8B5CF6' },
];

export function Scene2BirthdayRoom({
  onOpenGiftScene,
  onJumpToCake,
}: Scene2BirthdayRoomProps) {
  const [lightsBright, setLightsBright] = useState(false);
  const [bouncedBalloons, setBouncedBalloons] = useState<Record<string, number>>({});
  const [sparkledStars, setSparkledStars] = useState<Record<string, number>>({});
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [roomHint, setRoomHint] = useState('Tap balloons, stars, lights, or open the gift on the table!');

  const handleToggleLights = () => {
    setLightsBright((prev) => !prev);
    audioEngine.playStarSparkle();
    setRoomHint('Fairy lights glowing! Tap the gift box to unwrap your surprise.');
  };

  const handleBounceBalloon = (id: string) => {
    audioEngine.playBalloonBounce();
    setBouncedBalloons((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    setRoomHint('Pop! Balloons love to float higher.');
  };

  const handleSparkleStar = (id: string) => {
    audioEngine.playStarSparkle();
    setSparkledStars((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    setRoomHint('Starlight sparkle! Discover Abby’s birthday video or tap the gift.');
  };

  const openVideoPlayer = () => {
    setVideoModalOpen(true);
    audioEngine.duckMusic(true);
  };

  const closeVideoPlayer = () => {
    setVideoModalOpen(false);
    audioEngine.duckMusic(false);
  };

  return (
    <section
      aria-label="The Magical Birthday Room"
      className="safe-pt safe-pb relative flex h-[100dvh] w-screen flex-col justify-between overflow-hidden bg-gradient-to-b from-[#FFFDF9] via-[#FFF0F6] to-[#FFEDD5]"
    >
      {/* Room Wall & Ambient Glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          lightsBright
            ? 'bg-[radial-gradient(circle_at_50%_20%,rgba(253,224,71,0.34),transparent_60%)]'
            : 'bg-[radial-gradient(circle_at_50%_25%,rgba(251,207,232,0.28),transparent_60%)]'
        }`}
      />

      {/* Interactive Hanging Fairy Lights + Abby's Name Banner */}
      <div className="relative z-10 flex flex-col items-center pt-14 sm:pt-16">
        <button
          type="button"
          onClick={handleToggleLights}
          aria-label="Toggle fairy lights glow"
          className="group relative w-full max-w-4xl px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB2777]"
        >
          <svg viewBox="0 0 900 72" className="h-14 w-full sm:h-16" preserveAspectRatio="none">
            <path
              d="M10 10 Q 225 65, 450 22 T 890 10"
              fill="none"
              stroke="#E9D5FF"
              strokeWidth="2.5"
            />
            {[90, 195, 310, 450, 590, 705, 810].map((cx, i) => {
              const colors = ['#F472B6', '#FBBF24', '#A78BFA', '#FB923C'];
              const c = colors[i % colors.length];
              const cy = i === 3 ? 23 : i % 2 === 0 ? 34 : 38;
              return (
                <g key={cx}>
                  {lightsBright && (
                    <circle cx={cx} cy={cy} r="18" fill="#FDE047" opacity="0.42" />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={lightsBright ? '9' : '7'}
                    fill={c}
                    className="transition-all duration-300"
                  />
                </g>
              );
            })}
          </svg>
        </button>

        {/* Abby's Bunting Banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mt-1 text-center px-4"
        >
          <p className="text-[11px] font-semibold tracking-[0.22em] text-[#BE185D] uppercase">
            Welcome Inside
          </p>
          <h1 className="font-storybook mt-1 text-3xl font-bold tracking-tight text-[#2D1B2E] sm:text-5xl">
            Abby’s Birthday Room
          </h1>
          <p className="mx-auto mt-1.5 max-w-md text-xs font-medium text-[#7B4B6A] sm:text-sm">
            {roomHint}
          </p>
        </motion.div>
      </div>

      {/* Interactive Floating Balloons & Stars Layer */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {BALLOONS.map((b) => {
          const bounceCount = bouncedBalloons[b.id] || 0;
          return (
            <motion.button
              key={b.id}
              type="button"
              onClick={() => handleBounceBalloon(b.id)}
              aria-label="Bounce birthday balloon"
              style={{ left: b.left, right: b.right, top: b.top }}
              animate={
                bounceCount > 0
                  ? { y: [0, -34, -8, -18, 0], rotate: [0, -8, 6, -3, 0] }
                  : { y: [0, -10, 0] }
              }
              transition={
                bounceCount > 0
                  ? { duration: 0.85, ease: 'easeOut' }
                  : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
              }
              className="pointer-events-auto absolute cursor-pointer p-1 focus-visible:outline-2 focus-visible:outline-[#DB2777]"
            >
              <PastelBalloon
                color={b.color}
                highlight={b.highlight}
                className="h-24 w-16 drop-shadow-md sm:h-32 sm:w-22"
              />
            </motion.button>
          );
        })}

        {INTERACTIVE_STARS.map((s) => {
          const hits = sparkledStars[s.id] || 0;
          return (
            <motion.button
              key={s.id}
              type="button"
              onClick={() => handleSparkleStar(s.id)}
              aria-label="Touch twinkling star"
              style={{ left: s.left, right: s.right, top: s.top }}
              animate={
                hits > 0
                  ? { scale: [1, 1.65, 1], rotate: [0, 180, 360] }
                  : { scale: [0.95, 1.1, 0.95] }
              }
              transition={
                hits > 0
                  ? { duration: 0.65 }
                  : { duration: 3, repeat: Infinity, ease: 'easeInOut' }
              }
              className="pointer-events-auto absolute cursor-pointer p-2 focus-visible:outline-2 focus-visible:outline-[#DB2777]"
            >
              <TwinkleStar color={s.color} className="h-7 w-7 drop-shadow-sm sm:h-9 sm:w-9" />
            </motion.button>
          );
        })}

        <DelicateBlossom
          petalColor="#FBCFE8"
          centerColor="#FBBF24"
          className="animate-float-gentle absolute bottom-[32%] left-[8%] hidden h-10 w-10 sm:block"
        />
        <DelicateBlossom
          petalColor="#DDD6FE"
          centerColor="#FBBF24"
          className="animate-float-slow absolute right-[8%] bottom-[32%] hidden h-10 w-10 sm:block"
        />
      </div>

      {/* 3D Perspective Party Table with Interactive Objects */}
      <div className="relative z-20 mx-auto flex w-full max-w-4xl flex-col items-center px-4 pb-16 sm:pb-10">
        <div className="grid w-full max-w-3xl grid-cols-3 items-end gap-3 sm:gap-6">
          {/* Object 1: Abby's Original Birthday Video Keepsake Tablet */}
          <motion.button
            type="button"
            whileHover={{ y: -6, scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={openVideoPlayer}
            aria-label="Watch Abby's birthday prayer video"
            className="group flex flex-col items-center rounded-2xl border-2 border-white bg-white/95 p-2 shadow-[0_14px_30px_-10px_rgba(123,75,106,0.28)] sm:p-3 focus-visible:outline-2 focus-visible:outline-[#DB2777]"
          >
            <div className="relative flex aspect-[4/5] w-full max-w-[96px] items-center justify-center overflow-hidden rounded-xl bg-[#FFF0F6] sm:max-w-[118px]">
              <video
                src={BIRTHDAY_VIDEO_SRC}
                muted
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-[#2D1B2E]/25 text-white transition-colors group-hover:bg-[#2D1B2E]/15">
                <Film className="h-6 w-6 drop-shadow" />
              </span>
            </div>
            <span className="mt-2 text-[11px] font-semibold text-[#2D1B2E] sm:text-xs">
              Abby’s Video
            </span>
          </motion.button>

          {/* Object 2 (Hero Interactive Object): Glowing Gift Box -> Scene 3 */}
          <motion.button
            type="button"
            onClick={() => {
              audioEngine.playSceneTransition();
              onOpenGiftScene();
            }}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.96 }}
            aria-label="Open the birthday gift"
            className="group relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DB2777]"
          >
            <span
              aria-hidden="true"
              className="absolute -inset-3 rounded-full bg-[#FBBF24]/25 blur-xl transition-opacity group-hover:opacity-100"
            />
            {/* Bow */}
            <div className="relative z-10 -mb-2 flex items-center justify-center">
              <span className="h-4 w-5 -rotate-12 rounded-full border-2 border-[#FBBF24] bg-[#FDE68A]" />
              <span className="h-4 w-5 rotate-12 rounded-full border-2 border-[#FBBF24] bg-[#FDE68A]" />
            </div>
            {/* Gift Lid */}
            <div className="relative z-10 h-5 w-28 rounded-lg border-2 border-white bg-gradient-to-r from-[#EC4899] to-[#F472B6] shadow-md sm:h-6 sm:w-36" />
            {/* Gift Box Body */}
            <div className="relative z-10 flex h-20 w-24 items-center justify-center rounded-b-xl border-x-2 border-b-2 border-white bg-gradient-to-b from-[#F472B6] to-[#DB2777] shadow-[0_18px_36px_-8px_rgba(219,39,119,0.45)] sm:h-24 sm:w-32">
              <div className="h-full w-4 bg-[#FDE68A]" />
              <Gift className="absolute h-6 w-6 text-white drop-shadow" />
            </div>

            <span className="relative z-10 mt-2.5 inline-flex items-center gap-1 rounded-full bg-[#DB2777] px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-md sm:text-xs">
              <span>Open Gift</span>
              <ArrowRight className="h-3 w-3" />
            </span>
          </motion.button>

          {/* Object 3: Mini Birthday Cake Preview -> Quick Jump or Sparkle */}
          <motion.button
            type="button"
            whileHover={{ y: -6, scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              audioEngine.playCandleLight();
              onJumpToCake();
            }}
            aria-label="Go to the birthday cake"
            className="flex flex-col items-center rounded-2xl border-2 border-white bg-white/90 p-3 shadow-[0_14px_30px_-10px_rgba(245,158,11,0.28)] focus-visible:outline-2 focus-visible:outline-[#DB2777]"
          >
            {/* Mini 3-candle preview */}
            <div className="flex items-end gap-1.5 pb-0.5">
              {['#F472B6', '#FBBF24', '#A78BFA'].map((c, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <span className="animate-flame h-2.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_#FBBF24]" />
                  <span style={{ backgroundColor: c }} className="h-4 w-1.5 rounded-t-sm" />
                </div>
              ))}
            </div>
            <div className="h-7 w-16 rounded-t-xl bg-gradient-to-b from-[#FFFDF9] to-[#FBCFE8] border border-white shadow-inner sm:w-20" />
            <div className="h-5 w-20 rounded-b-lg bg-[#FDE68A] shadow sm:w-24" />
            <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] sm:text-xs">
              <Sparkles className="h-3 w-3 text-[#F59E0B]" />
              <span>Cake</span>
            </span>
          </motion.button>
        </div>

        {/* 3D Perspective Tabletop Surface */}
        <div
          aria-hidden="true"
          className="-mt-2 h-8 w-[108%] rounded-t-[3rem] border-t-2 border-white bg-gradient-to-b from-[#FFF8F0] to-[#FCE7F3] shadow-[0_-12px_30px_-12px_rgba(219,39,119,0.22)]"
        />
      </div>

      {/* Fullscreen Video Modal for Abby's Birthday Prayer */}
      {videoModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Abby's Birthday Video"
          onClick={closeVideoPlayer}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1B2E]/90 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90dvh] w-full max-w-sm flex-col overflow-hidden rounded-3xl border-4 border-white bg-[#FFFDF9] p-3 shadow-2xl"
          >
            <button
              type="button"
              onClick={closeVideoPlayer}
              aria-label="Close video"
              className="absolute top-5 right-5 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#2D1B2E] shadow-md hover:text-[#DB2777]"
            >
              <X className="h-5 w-5" />
            </button>
            <video
              src={BIRTHDAY_VIDEO_SRC}
              controls
              autoPlay
              playsInline
              className="max-h-[72dvh] w-full rounded-2xl bg-black object-contain"
            />
            <p className="font-storybook pt-3 pb-1 text-center text-sm italic text-[#5C435D]">
              Abby’s Birthday Prayer at Her Cake
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
