import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from 'lucide-react';
import { MEMORY_PHOTOS, MemoryPhoto } from '../data/memories';
import { audioEngine } from '../utils/audioEngine';

interface Scene4MemoryGalleryProps {
  onContinueToWishes: () => void;
}

export function Scene4MemoryGallery({
  onContinueToWishes,
}: Scene4MemoryGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewerPhoto, setViewerPhoto] = useState<MemoryPhoto | null>(null);
  const touchStartX = useRef<number | null>(null);

  const current = MEMORY_PHOTOS[activeIndex];

  const selectIndex = (nextIdx: number) => {
    const wrapped = (nextIdx + MEMORY_PHOTOS.length) % MEMORY_PHOTOS.length;
    setActiveIndex(wrapped);
    audioEngine.playStarSparkle();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (viewerPhoto) {
        if (e.key === 'Escape') {
          setViewerPhoto(null);
          return;
        }
        const idx = MEMORY_PHOTOS.findIndex((p) => p.id === viewerPhoto.id);
        if (e.key === 'ArrowRight' && idx !== -1) {
          const next = MEMORY_PHOTOS[(idx + 1) % MEMORY_PHOTOS.length];
          setViewerPhoto(next);
          setActiveIndex((idx + 1) % MEMORY_PHOTOS.length);
        } else if (e.key === 'ArrowLeft' && idx !== -1) {
          const prevIdx = (idx - 1 + MEMORY_PHOTOS.length) % MEMORY_PHOTOS.length;
          setViewerPhoto(MEMORY_PHOTOS[prevIdx]);
          setActiveIndex(prevIdx);
        }
        return;
      }

      if (e.key === 'ArrowRight') selectIndex(activeIndex + 1);
      if (e.key === 'ArrowLeft') selectIndex(activeIndex - 1);
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, viewerPhoto]);

  return (
    <section
      aria-label="The Memory Gallery"
      className="safe-pt safe-pb relative flex h-[100dvh] w-screen flex-col justify-between overflow-hidden bg-gradient-to-b from-[#FFFDF9] via-[#FFF4F8] to-[#FEF3C7]/45 px-4 pt-16 pb-16 sm:px-6 sm:pt-18 sm:pb-8"
    >
      {/* Gallery Header */}
      <div className="mx-auto max-w-xl text-center">
        <p className="text-[11px] font-semibold tracking-[0.22em] text-[#BE185D] uppercase">
          Gallery Room · Memory {current.number} of 07
        </p>
        <h1 className="font-storybook mt-1 text-2xl font-bold text-[#2D1B2E] sm:text-4xl">
          {current.title}
        </h1>
        <p className="font-storybook mt-0.5 line-clamp-2 text-xs italic text-[#5C435D] sm:text-sm">
          “{current.caption}”
        </p>
      </div>

      {/* 3D Floating Photographic Frames Stage */}
      <div
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const delta = e.changedTouches[0].clientX - touchStartX.current;
          if (delta > 40) selectIndex(activeIndex - 1);
          else if (delta < -40) selectIndex(activeIndex + 1);
          touchStartX.current = null;
        }}
        style={{ perspective: '1250px' }}
        className="relative mx-auto my-2 flex w-full max-w-5xl flex-1 items-center justify-center overflow-hidden"
      >
        {MEMORY_PHOTOS.map((photo, idx) => {
          const total = MEMORY_PHOTOS.length;
          let offset = idx - activeIndex;
          if (offset > total / 2) offset -= total;
          if (offset < -total / 2) offset += total;

          const absOffset = Math.abs(offset);
          const isVisible = absOffset <= 2;
          const isCenter = offset === 0;

          const translateX = offset * 215;
          const translateZ = -absOffset * 150;
          const rotateY = offset * -22;
          const scale = isCenter ? 1 : Math.max(0.7, 1 - absOffset * 0.16);
          const opacity = !isVisible ? 0 : isCenter ? 1 : Math.max(0.35, 1 - absOffset * 0.34);

          return (
            <motion.div
              key={photo.id}
              style={{
                transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity,
                zIndex: 20 - absOffset,
                pointerEvents: isVisible ? 'auto' : 'none',
              }}
              className="absolute flex h-[90%] max-h-[420px] w-[72vw] max-w-[340px] flex-col items-center justify-center transition-[transform,opacity] duration-500 ease-out sm:max-h-[460px] sm:w-[340px]"
            >
              <button
                type="button"
                onClick={() => {
                  if (isCenter) setViewerPhoto(photo);
                  else selectIndex(idx);
                }}
                style={{ backgroundColor: photo.frameTint }}
                aria-label={
                  isCenter
                    ? `Open ${photo.title} in full-screen viewer`
                    : `Select ${photo.title}`
                }
                className={`group relative flex h-full w-full flex-col overflow-hidden rounded-[1.75rem] border-4 border-white p-2.5 shadow-[0_24px_50px_-14px_rgba(123,75,106,0.28)] transition-shadow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DB2777] ${
                  isCenter ? 'ring-2 ring-[#F472B6]/45' : ''
                }`}
              >
                <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-2xl bg-white/70">
                  <img
                    src={photo.src}
                    alt={`${photo.title} — ${photo.caption}`}
                    loading="lazy"
                    className="max-h-full max-w-full rounded-xl object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                  />

                  {isCenter && (
                    <span
                      aria-hidden="true"
                      className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#2D1B2E] shadow"
                    >
                      <Maximize2 className="h-3 w-3 text-[#DB2777]" />
                      <span>View</span>
                    </span>
                  )}
                </div>

                <div className="pt-2 pb-0.5 text-center">
                  <p className="font-storybook text-sm font-bold text-[#2D1B2E] sm:text-base">
                    {photo.title}
                  </p>
                </div>
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Controls & Next Scene Navigation */}
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => selectIndex(activeIndex - 1)}
            aria-label="Previous photograph"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#FBCFE8] bg-white text-[#2D1B2E] shadow-sm transition-colors hover:bg-[#FFF0F6] hover:text-[#DB2777]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Select memory">
            {MEMORY_PHOTOS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={p.title}
                onClick={() => selectIndex(idx)}
                className={`h-2.5 rounded-full transition-all duration-200 ${
                  idx === activeIndex
                    ? 'w-7 bg-[#DB2777]'
                    : 'w-2.5 bg-[#FBCFE8] hover:bg-[#F472B6]'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => selectIndex(activeIndex + 1)}
            aria-label="Next photograph"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#FBCFE8] bg-white text-[#2D1B2E] shadow-sm transition-colors hover:bg-[#FFF0F6] hover:text-[#DB2777]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setViewerPhoto(current)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#FBCFE8] bg-white px-4 text-xs font-semibold text-[#DB2777] shadow-sm hover:bg-[#FFF0F6]"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Full Screen</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            audioEngine.playSceneTransition();
            onContinueToWishes();
          }}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F59E0B] px-7 py-3 text-xs font-semibold text-white shadow-[0_12px_26px_-8px_rgba(236,72,153,0.45)] transition-transform hover:scale-[1.03] sm:text-sm"
        >
          <span>Enter Wishes Universe</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Fullscreen Photo Viewer */}
      {viewerPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={viewerPhoto.title}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const delta = e.changedTouches[0].clientX - touchStartX.current;
            const idx = MEMORY_PHOTOS.findIndex((p) => p.id === viewerPhoto.id);
            if (delta > 40 && idx !== -1) {
              const prev = (idx - 1 + MEMORY_PHOTOS.length) % MEMORY_PHOTOS.length;
              setViewerPhoto(MEMORY_PHOTOS[prev]);
              setActiveIndex(prev);
            } else if (delta < -40 && idx !== -1) {
              const next = (idx + 1) % MEMORY_PHOTOS.length;
              setViewerPhoto(MEMORY_PHOTOS[next]);
              setActiveIndex(next);
            }
            touchStartX.current = null;
          }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#1F1221]/95 p-4 text-white sm:p-6"
        >
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setViewerPhoto(null)}
              className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/25"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Gallery</span>
            </button>

            <span className="text-xs font-medium text-pink-200">
              {viewerPhoto.number} / 07
            </span>
          </div>

          <div className="my-3 flex flex-1 items-center justify-center overflow-hidden">
            <img
              src={viewerPhoto.src}
              alt={`${viewerPhoto.title} — ${viewerPhoto.caption}`}
              className="max-h-[70dvh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
          </div>

          <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-3 text-center">
            <div>
              <h2 className="font-storybook text-xl font-bold text-white sm:text-2xl">
                {viewerPhoto.title}
              </h2>
              <p className="font-storybook mt-1 text-xs italic text-pink-100 sm:text-sm">
                “{viewerPhoto.caption}”
              </p>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  const idx = MEMORY_PHOTOS.findIndex((p) => p.id === viewerPhoto.id);
                  const prev = (idx - 1 + MEMORY_PHOTOS.length) % MEMORY_PHOTOS.length;
                  setViewerPhoto(MEMORY_PHOTOS[prev]);
                  setActiveIndex(prev);
                }}
                aria-label="Previous photo"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const idx = MEMORY_PHOTOS.findIndex((p) => p.id === viewerPhoto.id);
                  const next = (idx + 1) % MEMORY_PHOTOS.length;
                  setViewerPhoto(MEMORY_PHOTOS[next]);
                  setActiveIndex(next);
                }}
                aria-label="Next photo"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
