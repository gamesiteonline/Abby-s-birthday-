import { ArrowLeft, Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { SCENES, SceneId } from '../types/scenes';

interface SceneHUDProps {
  currentScene: SceneId;
  onNavigateScene: (sceneId: SceneId) => void;
  onBack: () => void;
  audioState: {
    isPlaying: boolean;
    isMuted: boolean;
    volume: number;
    hasError: boolean;
  };
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onVolumeChange: (val: number) => void;
}

export function SceneHUD({
  currentScene,
  onNavigateScene,
  onBack,
  audioState,
  onTogglePlay,
  onToggleMute,
  onVolumeChange,
}: SceneHUDProps) {
  const isNightScene = currentScene === 'wishes';

  return (
    <>
      {/* Top Floating Scene Navigation HUD */}
      <header className="safe-pt pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-2 px-3 pt-3 sm:px-6 sm:pt-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back to previous scene"
          className={`pointer-events-auto inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold shadow-sm transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB2777] ${
            isNightScene
              ? 'border-white/20 bg-[#1B1330]/90 text-white hover:bg-[#2A1E47]'
              : 'border-[#FBCFE8] bg-white/95 text-[#2D1B2E] hover:bg-[#FFF0F6]'
          }`}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </button>

        {/* Compact Scene Progress Dots */}
        <nav
          aria-label="Birthday Adventure Progress"
          className={`pointer-events-auto flex items-center gap-1.5 rounded-full border px-3 py-2 shadow-sm ${
            isNightScene
              ? 'border-white/15 bg-[#1B1330]/90'
              : 'border-[#FBCFE8] bg-white/95'
          }`}
        >
          {SCENES.map((scene) => {
            const active = scene.id === currentScene;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => onNavigateScene(scene.id)}
                aria-label={`Jump to ${scene.label}`}
                aria-current={active ? 'step' : undefined}
                title={scene.label}
                className={`h-2.5 rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB2777] ${
                  active
                    ? 'w-6 bg-[#EC4899]'
                    : isNightScene
                    ? 'w-2.5 bg-white/30 hover:bg-white/60'
                    : 'w-2.5 bg-[#FBCFE8] hover:bg-[#F472B6]'
                }`}
              />
            );
          })}
        </nav>
      </header>

      {/* Bottom Floating Uploaded Music Controller */}
      <aside
        aria-label="Background music controls"
        className="safe-pb pointer-events-none fixed right-3 bottom-3 z-40 sm:right-6 sm:bottom-5"
      >
        <div
          className={`pointer-events-auto flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 shadow-lg sm:gap-2.5 sm:px-3.5 ${
            isNightScene
              ? 'border-white/20 bg-[#1B1330]/92 text-white'
              : 'border-[#FBCFE8] bg-white/95 text-[#2D1B2E]'
          }`}
        >
          {audioState.hasError ? (
            <span className="px-2 text-[11px] font-medium text-rose-500">
              Music file unavailable
            </span>
          ) : (
            <>
              <span className="hidden items-center gap-1 text-[11px] font-semibold sm:inline-flex">
                <Music className="h-3.5 w-3.5 text-[#EC4899]" />
                <span>Abby’s Song</span>
              </span>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={audioState.isPlaying ? 'Pause music' : 'Play music'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FCE7F3] text-[#BE185D] transition-colors hover:bg-[#FBCFE8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB2777]"
              >
                {audioState.isPlaying ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5 translate-x-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-label={audioState.isMuted ? 'Unmute audio' : 'Mute audio'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FEF3C7] text-[#B45309] transition-colors hover:bg-[#FDE68A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB2777]"
              >
                {audioState.isMuted || audioState.volume === 0 ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>

              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={audioState.isMuted ? 0 : audioState.volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                aria-label="Music volume"
                className="h-1.5 w-14 cursor-pointer accent-[#EC4899] sm:w-20"
              />
            </>
          )}
        </div>
      </aside>
    </>
  );
}
