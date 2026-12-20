'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  isSoundMuted,
  playSound,
  preloadSounds,
  subscribeSoundMuted,
  toggleSoundMuted,
} from '@/lib/sound';

const emptySubscribe = () => () => {};

export function SoundToggle() {
  const isMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const muted = useSyncExternalStore(subscribeSoundMuted, isSoundMuted, () => false);

  useEffect(() => {
    preloadSounds();

    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const interactive = target.closest('button, a, [role="button"], [role="tab"]');
      if (!interactive) return;
      if (
        interactive.matches(':disabled') ||
        interactive.getAttribute('aria-disabled') === 'true'
      ) {
        return;
      }
      if (interactive.closest('[data-sound]')) return;
      playSound('general_click');
    };

    document.addEventListener('click', handleGlobalClick, true);
    return () => {
      document.removeEventListener('click', handleGlobalClick, true);
    };
  }, []);

  if (!isMounted) return null;

  return (
    <button
      type="button"
      data-sound="custom"
      onClick={toggleSoundMuted}
      aria-label={muted ? 'Unmute site sounds' : 'Mute site sounds'}
      aria-pressed={muted}
      title={muted ? 'Sound off' : 'Sound on'}
      className="fixed bottom-5 right-5 z-[110] size-9 rounded-full border border-zinc-300/75 dark:border-zinc-800 bg-background/80 backdrop-blur-[4px] flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:border-zinc-500 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#527ED1]"
    >
      {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
    </button>
  );
}
