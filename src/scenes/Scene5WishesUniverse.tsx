import { FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Loader2,
  Plus,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import {
  FAMILY_WISHES,
  FEATURED_FAMILY_MESSAGE,
  FamilyWish,
} from '../data/memories';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { audioEngine } from '../utils/audioEngine';

interface Scene5WishesUniverseProps {
  onContinueToCake: () => void;
}

interface StarNode extends FamilyWish {
  xPct: number;
  yPct: number;
  size: 'lg' | 'md';
  isFeatured?: boolean;
  createdAtLabel?: string;
}

// Carefully positioned constellation coordinates inside safe mobile & desktop bounds
const PRESET_COORDS: Array<{ xPct: number; yPct: number }> = [
  { xPct: 21, yPct: 23 }, // Dad
  { xPct: 77, yPct: 22 }, // Fahad & Family
  { xPct: 16, yPct: 50 }, // Uncle
  { xPct: 83, yPct: 49 }, // Auntie
  { xPct: 26, yPct: 77 }, // Brothers and Sisters
  { xPct: 74, yPct: 77 }, // The Entire Family
];

// Dedicated orbit slots for visitor wishes so they don't cover preset stars
const VISITOR_ORBIT_COORDS: Array<{ xPct: number; yPct: number }> = [
  { xPct: 50, yPct: 21 },
  { xPct: 33, yPct: 36 },
  { xPct: 67, yPct: 36 },
  { xPct: 34, yPct: 63 },
  { xPct: 66, yPct: 63 },
  { xPct: 50, yPct: 80 },
  { xPct: 15, yPct: 36 },
  { xPct: 85, yPct: 35 },
];

function formatWishDate(ts: unknown): string | undefined {
  if (ts instanceof Timestamp) {
    return ts.toDate().toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  }
  return undefined;
}

export function Scene5WishesUniverse({
  onContinueToCake,
}: Scene5WishesUniverseProps) {
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [sharedWishes, setSharedWishes] = useState<
    Array<FamilyWish & { createdAtLabel?: string }>
  >([]);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [selectedStar, setSelectedStar] = useState<StarNode | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [wishbookOpen, setWishbookOpen] = useState(false);

  const [fromName, setFromName] = useState('');
  const [roleLabel, setRoleLabel] = useState('');
  const [wishText, setWishText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Real-time permanent Firestore subscription for visitor wishes
  useEffect(() => {
    const wishesQuery = query(
      collection(db, 'wishes'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      wishesQuery,
      (snapshot) => {
        const loaded = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            from: typeof data.from === 'string' ? data.from : 'Family Friend',
            role: typeof data.role === 'string' ? data.role : 'Family & Friend',
            message: typeof data.message === 'string' ? data.message : '',
            accentBg: 'bg-[#F3EEFE]',
            isUserAdded: true,
            createdAtLabel: formatWishDate(data.createdAt),
          };
        });
        setSharedWishes(loaded);
        setSyncError(null);
      },
      (error) => {
        setSyncError('Could not refresh shared wish stars right now.');
        try {
          handleFirestoreError(error, OperationType.LIST, 'wishes');
        } catch {
          // Structured error logged in handleFirestoreError; keep sky interactive
        }
      }
    );

    return () => unsubscribe();
  }, []);

  // Lightweight twinkling Canvas starfield background
  useEffect(() => {
    const canvas = skyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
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
        const alpha = prefersReduced
          ? 0.6
          : 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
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

  // Up to 8 newest visitor stars appear directly in the sky constellation;
  // all saved wishes are always readable in the Sky Wishbook drawer.
  const visibleVisitorStars = sharedWishes.slice(0, VISITOR_ORBIT_COORDS.length);

  const skyStars: StarNode[] = [
    {
      id: 'featured-wish',
      from: 'Big Cousin & Family',
      role: 'Featured Wish Star',
      message: FEATURED_FAMILY_MESSAGE,
      accentBg: 'bg-[#FFF0F6]',
      xPct: 50,
      yPct: 49,
      size: 'lg',
      isFeatured: true,
    },
    ...FAMILY_WISHES.map((w, idx) => ({
      ...w,
      xPct: PRESET_COORDS[idx]?.xPct ?? 50,
      yPct: PRESET_COORDS[idx]?.yPct ?? 50,
      size: 'md' as const,
    })),
    ...visibleVisitorStars.map((w, idx) => ({
      ...w,
      xPct: VISITOR_ORBIT_COORDS[idx]?.xPct ?? 50,
      yPct: VISITOR_ORBIT_COORDS[idx]?.yPct ?? 34,
      size: 'md' as const,
    })),
  ];

  const handleCreateWish = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = fromName.trim().slice(0, 40);
    const cleanRole = (roleLabel.trim() || 'Family & Friend').slice(0, 40);
    const cleanMsg = wishText.trim().slice(0, 280);

    if (!cleanName || !cleanMsg || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(null);

    // Valid alphanumeric/dash/underscore ID matching firestore.rules
    const randomSuffix = Math.random().toString(36).slice(2, 8);
    const wishId = `wish_${Date.now()}_${randomSuffix}`;

    try {
      await setDoc(doc(db, 'wishes', wishId), {
        from: cleanName,
        role: cleanRole,
        message: cleanMsg,
        createdAt: serverTimestamp(),
      });

      audioEngine.playStarSparkle();
      setFromName('');
      setRoleLabel('');
      setWishText('');
      setComposerOpen(false);
    } catch (error) {
      setSubmitError(
        'Unable to save your wish right now. Please try again in a moment.'
      );
      try {
        handleFirestoreError(error, OperationType.CREATE, `wishes/${wishId}`);
      } catch {
        // Logged via handleFirestoreError; inline message informs user
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalWishesCount = 1 + FAMILY_WISHES.length + sharedWishes.length;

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
          Every wish added here stays in Abby’s sky forever for everyone to read.
        </p>
        {syncError && (
          <p className="mt-1 text-[11px] font-medium text-amber-200">
            {syncError}
          </p>
        )}
      </div>

      {/* Constellation of Interactive Wish Stars */}
      <div className="relative z-10 mx-auto my-2 w-full max-w-5xl flex-1">
        {skyStars.map((star) => {
          const isFeatured = Boolean(star.isFeatured);
          const isFahad = star.id === 'fahad-family';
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
                    : isFahad
                    ? 'h-11 w-11 bg-gradient-to-br from-[#FEF08A] to-[#F9A8D4] text-[#2D1B2E] shadow-[0_0_26px_rgba(253,224,71,0.7)] sm:h-12 sm:w-12'
                    : star.isUserAdded
                    ? 'h-10 w-10 bg-gradient-to-br from-[#DDD6FE] to-[#F472B6] text-[#2D1B2E] shadow-[0_0_22px_rgba(221,214,254,0.68)]'
                    : 'h-10 w-10 bg-white/95 text-[#DB2777] shadow-[0_0_22px_rgba(251,207,232,0.65)] sm:h-11 sm:w-11'
                }`}
              >
                <Star
                  className={
                    isFeatured ? 'h-7 w-7 fill-current' : 'h-4 w-4 fill-current'
                  }
                />
              </span>

              <span className="mt-1.5 max-w-[130px] truncate whitespace-nowrap rounded-full bg-[#1B1330]/85 px-2.5 py-0.5 text-[11px] font-semibold text-pink-100 shadow">
                {star.from}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Bottom Universe Actions */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-wrap items-center justify-center gap-2.5 px-4 pb-16 sm:pb-8">
        <button
          type="button"
          onClick={() => {
            setSubmitError(null);
            setComposerOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:px-5 sm:py-3"
        >
          <Plus className="h-4 w-4 text-[#FDE68A]" />
          <span>Add a Wish Star</span>
        </button>

        <button
          type="button"
          onClick={() => setWishbookOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-pink-100 transition-colors hover:bg-white/18 sm:px-5 sm:py-3"
        >
          <BookOpen className="h-4 w-4 text-[#FBCFE8]" />
          <span>All Wishes ({totalWishesCount})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            audioEngine.playSceneTransition();
            onContinueToCake();
          }}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-6 py-2.5 text-xs font-semibold text-white shadow-[0_12px_28px_-8px_rgba(236,72,153,0.55)] transition-transform hover:scale-[1.03] sm:px-7 sm:py-3 sm:text-sm"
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
                <p className="mt-5 border-t border-[#FCE7F3] pt-3 text-[11px] font-medium text-[#7B4B6A]">
                  Saved permanently in Abby’s birthday sky
                  {selectedStar.createdAtLabel
                    ? ` • ${selectedStar.createdAtLabel}`
                    : ''}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* All Permanent Wishes Guestbook Modal */}
      <AnimatePresence>
        {wishbookOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWishbookOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="All birthday wishes for Abby"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0A1E]/85 p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[82dvh] w-full max-w-xl flex-col rounded-[2rem] border-2 border-[#FBCFE8] bg-[#FFFDF9] p-6 text-[#2D1B2E] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setWishbookOpen(false)}
                aria-label="Close wishbook"
                className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF0F6] text-[#2D1B2E] hover:text-[#DB2777]"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#BE185D] uppercase">
                Abby’s Permanent Sky Wishbook
              </p>
              <h2 className="font-storybook mt-1 text-2xl font-bold text-[#2D1B2E]">
                Every Birthday Wish ({totalWishesCount})
              </h2>

              <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
                {[
                  {
                    id: 'featured-wish-book',
                    from: 'Big Cousin & Family',
                    role: 'Featured Wish Star',
                    message: FEATURED_FAMILY_MESSAGE,
                    accentBg: 'bg-[#FFF0F6]',
                  },
                  ...FAMILY_WISHES,
                  ...sharedWishes,
                ].map((item) => (
                  <article
                    key={item.id}
                    className={`rounded-2xl border border-[#FBCFE8]/70 ${item.accentBg} p-4`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-storybook text-base font-bold text-[#2D1B2E]">
                        {item.from}
                      </h3>
                      <span className="text-[11px] font-semibold tracking-wider text-[#BE185D] uppercase">
                        {item.role}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#432C44]">
                      “{item.message}”
                    </p>
                  </article>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Permanent Wish Star Modal */}
      {composerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add a birthday wish star"
          onClick={() => !isSubmitting && setComposerOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0A1E]/85 p-5"
        >
          <form
            onSubmit={handleCreateWish}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border-2 border-[#FBCFE8] bg-[#FFFDF9] p-6 text-[#2D1B2E] shadow-2xl"
          >
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setComposerOpen(false)}
              aria-label="Close wish form"
              className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF0F6] text-[#2D1B2E] disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-storybook text-2xl font-bold">
              Add a Wish Star
            </h2>
            <p className="mt-1 text-xs text-[#5C435D]">
              Your wish is saved permanently in Abby’s birthday sky so everyone
              visiting can see it.
            </p>

            {submitError && (
              <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {submitError}
              </p>
            )}

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="star-name"
                  className="block text-xs font-semibold"
                >
                  Your Name
                </label>
                <input
                  id="star-name"
                  type="text"
                  required
                  maxLength={40}
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  placeholder="e.g. Cousin Leo"
                  className="mt-1 w-full rounded-xl border border-[#FBCFE8] bg-white px-3.5 py-2 text-sm focus:border-[#DB2777] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="star-role"
                  className="block text-xs font-semibold"
                >
                  Relationship
                </label>
                <input
                  id="star-role"
                  type="text"
                  maxLength={40}
                  value={roleLabel}
                  onChange={(e) => setRoleLabel(e.target.value)}
                  placeholder="e.g. Cousin, Friend, Family"
                  className="mt-1 w-full rounded-xl border border-[#FBCFE8] bg-white px-3.5 py-2 text-sm focus:border-[#DB2777] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="star-msg"
                  className="block text-xs font-semibold"
                >
                  Birthday Wish
                </label>
                <textarea
                  id="star-msg"
                  required
                  rows={3}
                  maxLength={280}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Write your birthday wish for Abby..."
                  className="mt-1 w-full resize-none rounded-xl border border-[#FBCFE8] bg-white px-3.5 py-2 text-sm focus:border-[#DB2777] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-5 py-3 text-xs font-semibold text-white shadow-md disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving Star Forever...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Place Star in Sky</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
