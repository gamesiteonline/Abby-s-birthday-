import { FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Plus, Sparkles, Star, Trash2, X } from 'lucide-react';
import {
  FAMILY_WISHES,
  FEATURED_FAMILY_MESSAGE,
  FamilyWish,
} from '../data/memories';
import { audioEngine } from '../utils/audioEngine';

interface Scene5WishesUniverseProps {
  onContinueToCake: () => void;
}

interface StarNode extends FamilyWish {
  xPct: number;
  yPct: number;
  size: 'lg' | 'md';
  isFeatured?: boolean;
}

const WISH_STORAGE_KEY = 'abby_world_wishes_v1';

// Carefully positioned constellation coordinates inside safe mobile & desktop bounds
const PRESET_COORDS: Array<{ xPct: number; yPct: number }> = [
  { xPct: 22, yPct: 26 }, // Dad
  { xPct: 76, yPct: 25 }, // Big Cousin
  { xPct: 18, yPct: 55 }, // Uncle
  { xPct: 80, yPct: 54 }, // Auntie
  { xPct: 30, yPct: 76 }, // Brothers and Sisters
  { xPct: 70, yPct: 76 }, // The Entire Family
];

export function Scene5WishesUniverse({
  onContinueToCake,
}: Scene5WishesUniverseProps) {
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [userWishes, setUserWishes] = useState<FamilyWish[]>(() => {
    try {
      const raw = localStorage.getItem(WISH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as FamilyWish[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  const [selectedStar, setSelectedStar] = useState<StarNode | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);

  const [fromName, setFromName] = useState('');
  const [roleLabel, setRoleLabel] = useState('');
  const [wishText, setWishText] = useState('');

  // Lightweight twinkling Canvas starfield background
  useEffect(() => {
    const canvas = skyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

    const stars = Array.from({ length: 85 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 1.4,
    }));

    let rafId = 0;
    let t = 0;

    const draw = () => {
      t += 0.02;
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        const alpha = prefersReduced ? 0.6 : 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = `rgba(255, 240, 250, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const allStars: StarNode[] = [
    {
      id: 'featured-wish',
      from: 'Big Cousin & Family',
      role: 'Featured Wish Star',
      message: FEATURED_FAMILY_MESSAGE,
      accentBg: 'bg-[#FFF0F6]',
      xPct: 50,
      yPct: 48,
      size: 'lg',
      isFeatured: true,
    },
    ...FAMILY_WISHES.map((w, idx) => ({
      ...w,
      xPct: PRESET_COORDS[idx]?.xPct ?? 50,
      yPct: PRESET_COORDS[idx]?.yPct ?? 50,
      size: 'md' as const,
    })),
    ...userWishes.map((w, idx) => ({
      ...w,
      xPct: 16 + ((idx * 23) % 68),
      yPct: 36 + ((idx * 17) % 34),
      size: 'md' as const,
    })),
  ];

  const saveUserWishes = (next: FamilyWish[]) => {
    setUserWishes(next);
    try {
      localStorage.setItem(WISH_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleCreateWish = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = fromName.trim();
    const cleanMsg = wishText.trim();
    if (!cleanName || !cleanMsg) return;

    const entry: FamilyWish = {
      id: `user-star-${Date.now()}`,
      from: cleanName,
      role: roleLabel.trim() || 'Family & Friend',
      message: cleanMsg,
      accentBg: 'bg-[#F3EEFE]',
      isUserAdded: true,
    };

    saveUserWishes([entry, ...userWishes]);
    audioEngine.playStarSparkle();
    setFromName('');
    setRoleLabel('');
    setWishText('');
    setComposerOpen(false);
  };

  const handleDeleteUserStar = (id: string) => {
    saveUserWishes(userWishes.filter((w) => w.id !== id));
    setSelectedStar(null);
  };

  return (
    <section
      aria-label="The Wishes Universe"
      className="safe-pt safe-pb relative flex h-[100dvh] w-screen flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_top,#2D1B4E_0%,#1A1130_55%,#0F0A1E_100%)] text-white"
    >
      {/* Twinkling Starfield Canvas */}
      <canvas
        ref={skyCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Header */}
      <div className="relative z-10 px-4 pt-16 text-center sm:pt-18">
        <p className="text-[11px] font-semibold tracking-[0.22em] text-[#FDE68A] uppercase">
          The Wishes Universe
        </p>
        <h1 className="font-storybook mt-1 text-2xl font-bold text-white sm:text-4xl">
          Touch Any Glowing Star
        </h1>
        <p className="mt-1 text-xs text-purple-200/85 sm:text-sm">
          Every star holds a birthday wish shining just for Abby.
        </p>
      </div>

      {/* Constellation of Interactive Wish Stars */}
      <div className="relative z-10 mx-auto my-2 w-full max-w-5xl flex-1">
        {allStars.map((star) => {
          const isFeatured = Boolean(star.isFeatured);
          return (
            <motion.button
              key={star.id}
              type="button"
              onClick={() => {
                audioEngine.playStarSparkle();
                setSelectedStar(star);
              }}
              style={{
                left: `${star.xPct}%`,
                top: `${star.yPct}%`,
              }}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.94 }}
              aria-label={`Open wish star from ${star.from}`}
              className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FDE68A]"
            >
              <span
                aria-hidden="true"
                className={`animate-twinkle flex items-center justify-center rounded-full shadow-lg ${
                  isFeatured
                    ? 'h-14 w-14 bg-gradient-to-br from-[#FDE68A] to-[#F472B6] text-[#2D1B2E] shadow-[0_0_32px_rgba(253,224,71,0.75)] sm:h-16 sm:w-16'
                    : star.isUserAdded
                    ? 'h-10 w-10 bg-gradient-to-br from-[#DDD6FE] to-[#F472B6] text-[#2D1B2E] shadow-[0_0_20px_rgba(221,214,254,0.6)]'
                    : 'h-10 w-10 bg-white/95 text-[#DB2777] shadow-[0_0_22px_rgba(251,207,232,0.65)] sm:h-11 sm:w-11'
                }`}
              >
                <Star className={isFeatured ? 'h-7 w-7 fill-current' : 'h-4 w-4 fill-current'} />
              </span>

              <span className="mt-1.5 whitespace-nowrap rounded-full bg-[#1B1330]/85 px-2.5 py-0.5 text-[11px] font-semibold text-pink-100 shadow">
                {star.from}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Bottom Universe Actions */}
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-wrap items-center justify-center gap-3 px-4 pb-16 sm:pb-8">
        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/20"
        >
          <Plus className="h-4 w-4 text-[#FDE68A]" />
          <span>Add a Wish Star</span>
        </button>

        <button
          type="button"
          onClick={() => {
            audioEngine.playSceneTransition();
            onContinueToCake();
          }}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-7 py-3 text-xs font-semibold text-white shadow-[0_12px_28px_-8px_rgba(236,72,153,0.55)] transition-transform hover:scale-[1.03] sm:text-sm"
        >
          <span>Continue to Birthday Cake</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Expanded Wish Star Modal */}
      <AnimatePresence>
        {selectedStar && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedStar(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`Birthday wish from ${selectedStar.from}`}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0A1E]/80 p-5"
          >
            <motion.div
              initial={{ scale: 0.9, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-[2rem] border-2 border-[#FBCFE8] bg-[#FFFDF9] p-7 text-center text-[#2D1B2E] shadow-2xl sm:p-9"
            >
              <button
                type="button"
                onClick={() => setSelectedStar(null)}
                aria-label="Close wish card"
                className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF0F6] text-[#2D1B2E] hover:text-[#DB2777]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#FDE68A] to-[#F472B6] text-[#2D1B2E] shadow">
                <Sparkles className="h-5 w-5" />
              </div>

              <p className="mt-4 text-xs font-semibold tracking-[0.2em] text-[#BE185D] uppercase">
                {selectedStar.role}
              </p>
              <h2 className="font-storybook mt-1 text-2xl font-bold text-[#2D1B2E] sm:text-3xl">
                From {selectedStar.from}
              </h2>

              <p className="font-storybook mt-5 text-base leading-relaxed italic text-[#432C44] sm:text-lg">
                “{selectedStar.message}”
              </p>

              {selectedStar.isUserAdded && (
                <div className="mt-5 flex flex-col items-center gap-2 border-t border-[#FCE7F3] pt-4">
                  <p className="text-[11px] font-medium text-[#7B4B6A]">
                    Saved locally on this device (not shared online with other visitors).
                  </p>
                  <button
                    type="button"
                    onClick={() => handleDeleteUserStar(selectedStar.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove Wish</span>
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Local Wish Star Modal */}
      {composerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add a birthday wish star"
          onClick={() => setComposerOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0A1E]/85 p-5"
        >
          <form
            onSubmit={handleCreateWish}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border-2 border-[#FBCFE8] bg-[#FFFDF9] p-6 text-[#2D1B2E] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              aria-label="Close wish form"
              className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF0F6] text-[#2D1B2E]"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-storybook text-2xl font-bold">Add a Wish Star</h2>
            <p className="mt-1 text-xs text-[#5C435D]">
              Your star is saved locally on this device’s sky (not synced online to other devices).
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="star-name" className="block text-xs font-semibold">
                  Your Name
                </label>
                <input
                  id="star-name"
                  type="text"
                  required
                  maxLength={32}
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  placeholder="e.g. Cousin Leo"
                  className="mt-1 w-full rounded-xl border border-[#FBCFE8] bg-white px-3.5 py-2 text-sm focus:border-[#DB2777] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="star-role" className="block text-xs font-semibold">
                  Relationship
                </label>
                <input
                  id="star-role"
                  type="text"
                  maxLength={32}
                  value={roleLabel}
                  onChange={(e) => setRoleLabel(e.target.value)}
                  placeholder="e.g. Cousin, Friend"
                  className="mt-1 w-full rounded-xl border border-[#FBCFE8] bg-white px-3.5 py-2 text-sm focus:border-[#DB2777] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="star-msg" className="block text-xs font-semibold">
                  Birthday Wish
                </label>
                <textarea
                  id="star-msg"
                  required
                  rows={3}
                  maxLength={220}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Write your birthday wish for Abby..."
                  className="mt-1 w-full resize-none rounded-xl border border-[#FBCFE8] bg-white px-3.5 py-2 text-sm focus:border-[#DB2777] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-5 py-3 text-xs font-semibold text-white shadow-md"
            >
              <Sparkles className="h-4 w-4" />
              <span>Place Star in Sky</span>
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
