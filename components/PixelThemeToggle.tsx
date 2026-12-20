'use client';

import { useMemo, useRef, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { useTheme } from 'next-themes';
import { playSound } from '@/lib/sound';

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

const GRID = 12;

function buildCornerRiftPolygon(
  cells: number,
  radiusCells: number,
  seed: number,
  jitterStrength: number
): string {
  const pts: string[] = ['100% 0%'];
  let lastRowEndPct = 0;

  for (let r = 0; r < cells; r++) {
    const ym = r + 0.5;
    if (ym >= radiusCells) break;

    const dx = Math.sqrt(radiusCells * radiusCells - ym * ym);
    const rawJitter = (hash1d(r * 23 + seed * 13 + 7) - 0.5) * 2 * jitterStrength;
    const reach = dx + rawJitter;
    if (reach <= 0.35) break;

    const col = Math.max(0, Math.min(cells, Math.round(cells - reach)));
    const xPct = (col / cells) * 100;
    const y0Pct = (r / cells) * 100;
    const y1Pct = ((r + 1) / cells) * 100;
    pts.push(`${xPct.toFixed(2)}% ${y0Pct.toFixed(2)}%`, `${xPct.toFixed(2)}% ${y1Pct.toFixed(2)}%`);
    lastRowEndPct = y1Pct;
  }

  pts.push(`100% ${lastRowEndPct.toFixed(2)}%`);
  return `polygon(${pts.join(', ')})`;
}

interface GlitchFleck {
  col: number;
  row: number;
  sizeCells: number;
  opacity: number;
  tint: number;
}

function buildGlitchFlecks(seed: number, radiusCells: number): GlitchFleck[] {
  const flecks: GlitchFleck[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (hash1d(seed * 31 + i * 17 + 3) * 0.88 + 0.06) * (Math.PI * 0.5);
    const dist = radiusCells + 0.4 + hash1d(seed * 19 + i * 29 + 11) * 1.9;
    const col = Math.max(0, Math.min(GRID - 1, Math.floor(GRID - Math.cos(angle) * dist)));
    const row = Math.max(0, Math.min(GRID - 1, Math.floor(Math.sin(angle) * dist)));
    const visible = hash1d(seed * 11 + i * 41 + 5) > 0.25;
    if (!visible) continue;
    flecks.push({
      col,
      row,
      sizeCells: hash1d(seed * 7 + i * 13) > 0.65 ? 1 : 0.72,
      opacity: 0.45 + hash1d(seed * 23 + i * 37) * 0.5,
      tint: Math.floor(hash1d(seed * 43 + i * 11) * 3),
    });
  }
  return flecks;
}

const NIGHT_STARS: Array<{ right: string; top: string; size: number; color: string }> = [
  { right: '20%', top: '16%', size: 3, color: '#ffffff' },
  { right: '38%', top: '10%', size: 2, color: '#bfdbfe' },
  { right: '14%', top: '34%', size: 2, color: '#fef08a' },
];

export function PixelThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const busyRef = useRef(false);

  const isDark = isMounted ? resolvedTheme === 'dark' : true;

  const baseRadius = 7.1;
  const mainClip = useMemo(
    () => buildCornerRiftPolygon(GRID, baseRadius, 2, 1.05),
    []
  );
  const fringeClip = useMemo(
    () => buildCornerRiftPolygon(GRID, baseRadius + 1.1, 21, 1.25),
    []
  );
  const flecks = useMemo(
    () => buildGlitchFlecks(2, baseRadius),
    []
  );

  const triggerPixelTransition = () => {
    if (busyRef.current) return;

    playSound('click');

    const nextTheme = isDark ? 'light' : 'dark';
    const nextDark = nextTheme === 'dark';

    const doc = document as DocumentWithVT;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !doc.startViewTransition) {
      setTheme(nextTheme);
      return;
    }

    busyRef.current = true;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const ox = width;
    const oy = 0;
    const step = 20;
    const maxDist = Math.hypot(width, height) + step * 5;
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

  const mainGradient = isDark
    ? 'radial-gradient(circle at 100% 0%, #ffffff 0%, #fef9c3 22%, #fde047 46%, #facc15 66%, #f59e0b 84%, #ea580c 100%)'
    : 'radial-gradient(circle at 100% 0%, #09090b 0%, #0f172a 32%, #1e1b4b 58%, #2e4a87 82%, #527ED1 100%)';

  const auraGradient = isDark
    ? 'radial-gradient(circle at 100% 0%, rgba(250, 204, 21, 0.34) 0%, rgba(250, 204, 21, 0.1) 44%, transparent 72%)'
    : 'radial-gradient(circle at 100% 0%, rgba(15, 23, 42, 0.22) 0%, rgba(82, 126, 209, 0.12) 44%, transparent 72%)';

  const fleckColors = isDark
    ? ['#ffffff', '#fef08a', '#facc15']
    : ['#09090b', '#1e293b', '#527ED1'];

  const cellPct = 100 / GRID;

  return (
    <button
      ref={btnRef}
      type="button"
      data-sound="custom"
      onClick={triggerPixelTransition}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="pixel-theme-btn group fixed top-0 right-0 z-50 w-[76px] h-[76px] sm:w-[92px] sm:h-[92px] origin-top-right cursor-pointer bg-transparent p-0 border-0 outline-none transition-[transform,filter] duration-150 ease-out hover:scale-[1.08] hover:brightness-110 active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#527ED1] dark:focus-visible:ring-[#fef08a]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-[124px] h-[124px] sm:w-[148px] sm:h-[148px] opacity-70 transition-opacity duration-200 group-hover:opacity-100"
        style={{
          background: auraGradient,
        }}
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: mainGradient,
          clipPath: fringeClip,
          opacity: isDark ? 0.36 : 0.28,
        }}
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: mainGradient,
          clipPath: mainClip,
        }}
      />

      {!isDark &&
        NIGHT_STARS.map((star, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{
              right: star.right,
              top: star.top,
              width: star.size,
              height: star.size,
              backgroundColor: star.color,
              opacity: 0.9,
            }}
          />
        ))}

      {flecks.map((f, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            left: `${f.col * cellPct}%`,
            top: `${f.row * cellPct}%`,
            width: `${f.sizeCells * cellPct}%`,
            height: `${f.sizeCells * cellPct}%`,
            backgroundColor: fleckColors[f.tint],
            opacity: f.opacity,
          }}
        />
      ))}
    </button>
  );
}
