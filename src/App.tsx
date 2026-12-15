import { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Scene1DarkRoom } from './scenes/Scene1DarkRoom';
import { SceneHUD } from './components/SceneHUD';
import { SCENES, SceneId, pathToSceneId } from './types/scenes';
import { audioEngine } from './utils/audioEngine';

// Lazy-load Scenes 2–7 so the opening dark room starts instantaneously
const Scene2BirthdayRoom = lazy(() =>
  import('./scenes/Scene2BirthdayRoom').then((m) => ({
    default: m.Scene2BirthdayRoom,
  }))
);
const Scene3InteractiveGift = lazy(() =>
  import('./scenes/Scene3InteractiveGift').then((m) => ({
    default: m.Scene3InteractiveGift,
  }))
);
const Scene4MemoryGallery = lazy(() =>
  import('./scenes/Scene4MemoryGallery').then((m) => ({
    default: m.Scene4MemoryGallery,
  }))
);
const Scene5WishesUniverse = lazy(() =>
  import('./scenes/Scene5WishesUniverse').then((m) => ({
    default: m.Scene5WishesUniverse,
  }))
);
const Scene6BirthdayCake = lazy(() =>
  import('./scenes/Scene6BirthdayCake').then((m) => ({
    default: m.Scene6BirthdayCake,
  }))
);
const Scene7FinalSurprise = lazy(() =>
  import('./scenes/Scene7FinalSurprise').then((m) => ({
    default: m.Scene7FinalSurprise,
  }))
);

function SceneLoader() {
  return (
    <div className="flex h-[100dvh] w-screen items-center justify-center bg-[#FFFDF9] text-[#BE185D]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#FBCFE8] border-t-[#EC4899]" />
        <p className="font-storybook text-sm italic text-[#7B4B6A]">
          Opening next surprise...
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [scene, setScene] = useState<SceneId>(() =>
    pathToSceneId(window.location.pathname)
  );
  const [lampLit, setLampLit] = useState<boolean>(() => scene !== 'intro');
  const [replayNonce, setReplayNonce] = useState(0);

  const [audioState, setAudioState] = useState(() => audioEngine.getState());

  useEffect(() => {
    return audioEngine.subscribe(setAudioState);
  }, []);

  // Keep browser Back/Forward history in sync with active scene
  useEffect(() => {
    const onPopState = () => {
      const next = pathToSceneId(window.location.pathname);
      setScene(next);
      if (next !== 'intro') setLampLit(true);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (nextScene: SceneId) => {
    const meta = SCENES.find((s) => s.id === nextScene);
    if (meta && window.location.pathname !== meta.path) {
      window.history.pushState({}, '', meta.path);
    }
    if (nextScene !== 'intro') {
      setLampLit(true);
    }
    setScene(nextScene);
  };

  const handleBack = () => {
    const idx = SCENES.findIndex((s) => s.id === scene);
    if (idx > 0) {
      audioEngine.playSceneTransition();
      navigateTo(SCENES[idx - 1].id);
    }
  };

  const handleReplay = () => {
    audioEngine.pauseMusic(true);
    setLampLit(false);
    setReplayNonce((n) => n + 1);
    navigateTo('intro');
  };

  const handleTogglePlay = () => {
    if (audioState.isPlaying) {
      audioEngine.pauseMusic(true);
    } else {
      void audioEngine.startMusic(true);
    }
  };

  const handleToggleMute = () => {
    audioEngine.setMuted(!audioState.isMuted);
  };

  const handleVolumeChange = (val: number) => {
    audioEngine.setVolume(val);
    if (val > 0 && audioState.isMuted) {
      audioEngine.setMuted(false);
    }
  };

  const showHUD = scene !== 'intro' || lampLit;

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden">
      {showHUD && (
        <SceneHUD
          currentScene={scene}
          onNavigateScene={(id) => {
            audioEngine.playSceneTransition();
            navigateTo(id);
          }}
          onBack={handleBack}
          audioState={audioState}
          onTogglePlay={handleTogglePlay}
          onToggleMute={handleToggleMute}
          onVolumeChange={handleVolumeChange}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={`${scene}-${replayNonce}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeInOut' }}
          className="h-full w-full"
        >
          {scene === 'intro' && (
            <Scene1DarkRoom
              isLit={lampLit}
              onLampLit={() => setLampLit(true)}
              onEnterRoom={() => navigateTo('birthday-room')}
            />
          )}

          {scene !== 'intro' && (
            <Suspense fallback={<SceneLoader />}>
              {scene === 'birthday-room' && (
                <Scene2BirthdayRoom
                  onOpenGiftScene={() => navigateTo('gift')}
                  onJumpToCake={() => navigateTo('cake')}
                />
              )}

              {scene === 'gift' && (
                <Scene3InteractiveGift
                  onContinueToMemories={() => navigateTo('memories')}
                />
              )}

              {scene === 'memories' && (
                <Scene4MemoryGallery
                  onContinueToWishes={() => navigateTo('wishes')}
                />
              )}

              {scene === 'wishes' && (
                <Scene5WishesUniverse
                  onContinueToCake={() => navigateTo('cake')}
                />
              )}

              {scene === 'cake' && (
                <Scene6BirthdayCake
                  onContinueToFinale={() => navigateTo('finale')}
                />
              )}

              {scene === 'finale' && (
                <Scene7FinalSurprise onReplay={handleReplay} />
              )}
            </Suspense>
          )}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
