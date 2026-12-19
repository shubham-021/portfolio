'use client';

import { useRef, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';

const emptySubscribe = () => () => {};

function hash1d(n: number): number {
  let h = Math.imul(n + 37, 374761393);
  h = (h ^ (h >>> 13)) >>> 0;
  h = Math.imul(h, 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithVT = Document & {
  startViewTransition?: (cb: () => void) => ViewTransitionLike;
};

function buildPixelWavePolygon(
  width: number,
  height: number,
  ox: number,
  oy: number,
  radius: number,
  step: number,
  seed: number,
  allowJitter: boolean
): string {
  const rows = Math.ceil(height / step);
  const pts: string[] = [`${width}px 0px`];

  for (let i = 0; i < rows; i++) {
    const y0 = i * step;
    const y1 = Math.min(height, y0 + step);
    const ym = (y0 + y1) * 0.5;
    const dy = ym - oy;

    let xi = width;
    if (radius > Math.abs(dy)) {
      const dx = Math.sqrt(radius * radius - dy * dy);
      const jitter = allowJitter
        ? Math.round((hash1d(i * 19 + seed) - 0.5) * 4) * step
        : 0;
      const rawX = ox - dx + jitter;
      xi = Math.max(0, Math.min(width, Math.round(rawX / step) * step));
    }

    pts.push(`${xi}px ${y0}px`, `${xi}px ${y1}px`);
  }

  pts.push(`${width}px ${height}px`);
  return `polygon(${pts.join(', ')})`;
}

export function PixelThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const busyRef = useRef(false);

  const isDark = isMounted ? resolvedTheme === 'dark' : true;

  const triggerPixelTransition = () => {
    if (busyRef.current) return;

    const nextTheme = isDark ? 'light' : 'dark';
    const nextDark = nextTheme === 'dark';

    const doc = document as DocumentWithVT;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !doc.startViewTransition) {
      setTheme(nextTheme);
      return;
    }

    busyRef.current = true;

    const rect = btnRef.current?.getBoundingClientRect();
    const ox = rect ? rect.left + rect.width / 2 : window.innerWidth - 36;
    const oy = rect ? rect.top + rect.height / 2 : 36;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const step = 20;
    const maxDist = Math.hypot(ox, height - oy) + step * 5;
    const durationMs = 1650;
    const frameCount = 44;

    const keyframes: string[] = [];
    for (let f = 0; f <= frameCount; f++) {
      const t = f / frameCount;
      const radius = easeInOutQuad(t) * maxDist;
      const allowJitter = f > 0 && f < frameCount;
      keyframes.push(buildPixelWavePolygon(width, height, ox, oy, radius, step, f * 7, allowJitter));
    }

    document.documentElement.classList.add('pixel-vt');

    const transition = doc.startViewTransition(() => {
      document.documentElement.classList.toggle('dark', nextDark);
      document.documentElement.style.colorScheme = nextTheme;
      flushSync(() => {
        setTheme(nextTheme);
      });
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: keyframes },
          {
            duration: durationMs,
            easing: `steps(${frameCount}, end)`,
            fill: 'forwards',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {});

    transition.finished
      .catch(() => {})
      .finally(() => {
        document.documentElement.classList.remove('pixel-vt');
        busyRef.current = false;
      });
  };

  if (!isMounted) return null;

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={triggerPixelTransition}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="pixel-theme-btn fixed top-4 right-4 sm:top-5 sm:right-5 lg:top-6 lg:right-6 z-50 size-9 rounded-full border border-zinc-300/80 dark:border-zinc-700/80 bg-background/75 backdrop-blur-md flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 hover:border-zinc-500 dark:hover:border-zinc-500 shadow-xs transition-transform active:scale-90 hover:scale-105 cursor-pointer"
    >
      {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}
