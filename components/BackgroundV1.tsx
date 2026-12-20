'use client';

import { useEffect, useRef } from 'react';

interface SprayNode {
  x: number;
  y: number;
  rx: number;
  ry: number;
  angle: number;
  intensity: number;
}

interface DripSpec {
  gx: number;
  gy: number;
  len: number;
  tone: 'red' | 'blue';
  alpha: number;
  shadeIdx: number;
}

const WALL_SEED = 42817;

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hashCell(x: number, y: number, seed: number): number {
  let n =
    Math.imul(x + 97, 374761393) +
    Math.imul(y + 53, 668265263) +
    Math.imul(seed + 19, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hashCell(ix, iy, seed);
  const b = hashCell(ix + 1, iy, seed);
  const c = hashCell(ix, iy + 1, seed);
  const d = hashCell(ix + 1, iy + 1, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function buildGraffitiLayout(seed: number): SprayNode[] {
  const rand = createRng(seed);
  const nodes: SprayNode[] = [];

  const clusterCount = 10;

  for (let c = 0; c < clusterCount; c++) {
    const bandRoll = rand();
    let cx: number;
    if (bandRoll < 0.42) {
      cx = 0.03 + rand() * 0.23;
    } else if (bandRoll < 0.84) {
      cx = 0.74 + rand() * 0.23;
    } else {
      cx = 0.25 + rand() * 0.5;
    }
    const cy = 0.06 + rand() * 0.88;

    const strokes = 2 + Math.floor(rand() * 2);
    for (let s = 0; s < strokes; s++) {
      nodes.push({
        x: cx + (rand() - 0.5) * 0.11,
        y: cy + (rand() - 0.5) * 0.13,
        rx: 0.055 + rand() * 0.09,
        ry: 0.035 + rand() * 0.075,
        angle: (rand() - 0.5) * 1.3,
        intensity: 0.65 + rand() * 0.35,
      });
    }
  }

  return nodes;
}

const DARK_REDS = ['#92313B', '#76262E', '#AA404A'];
const DARK_BLUES = ['#2E4D8B', '#233D70', '#3F62A6'];

const LIGHT_REDS = ['#B8525C', '#9E3F48', '#CB6972'];
const LIGHT_BLUES = ['#4668A8', '#36548E', '#5E80C0'];

const GRAFFITI_NODES = buildGraffitiLayout(WALL_SEED);

export default function BackgroundV1() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const seed = WALL_SEED;
    const nodes = GRAFFITI_NODES;

    const drawWall = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      if (width === 0 || height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains('dark');
      const reds = isDark ? DARK_REDS : LIGHT_REDS;
      const blues = isDark ? DARK_BLUES : LIGHT_BLUES;
      const maxAlpha = isDark ? 0.30 : 0.23;
      const hasSidebar = width >= 1024;
      const activeNodes = hasSidebar ? nodes.filter((n) => n.x >= 0.3) : nodes;
      const leftClearPx = width >= 1280 ? 272 : 256;
      const leftFadePx = 96;

      const cell = 6;
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      const drips: DripSpec[] = [];

      for (let gy = 0; gy < rows; gy++) {
        const ny = (gy * cell) / height;

        for (let gx = 0; gx < cols; gx++) {
          const px = gx * cell;
          let leftAttenuation = 1;
          if (hasSidebar) {
            if (px < leftClearPx) continue;
            if (px < leftClearPx + leftFadePx) {
              const t = (px - leftClearPx) / leftFadePx;
              leftAttenuation = t * t * (3 - 2 * t);
            }
          }

          const nx = px / width;

          const distFromCenter = Math.abs(nx - 0.5) / 0.5;
          const centerAttenuation =
            (0.42 + 0.58 * Math.pow(Math.min(1, distFromCenter * 1.2), 1.5)) *
            leftAttenuation;

          let peakScore = 0;

          for (let i = 0; i < activeNodes.length; i++) {
            const n = activeNodes[i];
            const dx = nx - n.x;
            const dy = ny - n.y;
            const cos = Math.cos(n.angle);
            const sin = Math.sin(n.angle);
            const rx = (dx * cos + dy * sin) / n.rx;
            const ry = (-dx * sin + dy * cos) / n.ry;
            const distSq = rx * rx + ry * ry;

            if (distSq > 2.4) continue;
            const falloff = Math.exp(-distSq * 1.45) * n.intensity;
            if (falloff > peakScore) peakScore = falloff;
          }

          const ambientRoll = hashCell(gx, gy, seed + 701);
          let hasPixel = false;
          let strength = 0;

          if (peakScore > 0.04) {
            const macroMask = smoothNoise(gx * 0.22, gy * 0.22, seed + 17);
            const grain = hashCell(gx, gy, seed + 93);
            const survival = peakScore * (0.45 + macroMask * 0.72);

            if (grain < survival) {
              hasPixel = true;
              strength = Math.min(1, survival) * (0.48 + 0.52 * hashCell(gx, gy, seed + 509));

              if (
                peakScore > 0.42 &&
                hashCell(gx, gy, seed + 887) < 0.018 &&
                gy + 12 < rows
              ) {
                const dripTone: 'red' | 'blue' =
                  hashCell(gx, gy, seed + 313) < 0.5 ? 'red' : 'blue';
                drips.push({
                  gx,
                  gy: gy + 1,
                  len: 4 + Math.floor(hashCell(gx, gy, seed + 911) * 10),
                  tone: dripTone,
                  alpha: maxAlpha * strength * centerAttenuation * 0.85,
                  shadeIdx: Math.floor(hashCell(gx, gy, seed + 953) * 3),
                });
              }
            }
          } else if (ambientRoll > 0.9965) {
            hasPixel = true;
            strength = 0.24 + hashCell(gx, gy, seed + 757) * 0.25;
          }

          if (!hasPixel || strength <= 0) continue;

          const tone: 'red' | 'blue' = hashCell(gx, gy, seed + 313) < 0.5 ? 'red' : 'blue';
          const shadeIdx = Math.floor(hashCell(gx, gy, seed + 401) * 3);
          const color = tone === 'red' ? reds[shadeIdx] : blues[shadeIdx];
          const alpha = maxAlpha * strength * centerAttenuation;
          if (alpha < 0.015) continue;

          const pxSize = strength > 0.42 ? 5 : strength > 0.24 ? 4 : 3;
          const offset = (cell - pxSize) * 0.5;

          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          ctx.fillRect(gx * cell + offset, gy * cell + offset, pxSize, pxSize);
        }
      }

      for (let i = 0; i < drips.length; i++) {
        const d = drips[i];
        const color = d.tone === 'red' ? reds[d.shadeIdx] : blues[d.shadeIdx];
        ctx.fillStyle = color;
        for (let step = 0; step < d.len; step++) {
          if (hashCell(d.gx, d.gy + step, seed + 991) < 0.12) continue;
          const fade = 1 - step / d.len;
          ctx.globalAlpha = d.alpha * fade;
          const w = step < d.len * 0.5 ? 4 : 3;
          ctx.fillRect(d.gx * cell + 1, (d.gy + step) * cell, w, 5);
        }
      }

      ctx.globalAlpha = 1;
    };

    drawWall();

    let resizeTimer: ReturnType<typeof setTimeout>;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(drawWall, 120);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    const observer = new MutationObserver(() => {
      drawWall();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none"
    >
      <div
        className="absolute inset-0 lg:hidden"
        style={{
          background:
            'radial-gradient(ellipse 55% 50% at 10% 25%, rgba(146, 49, 59, 0.045) 0%, transparent 70%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 55% 50% at 90% 72%, rgba(46, 77, 139, 0.045) 0%, transparent 70%)',
        }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      <svg
        className="absolute inset-0 w-full h-full opacity-[0.022] dark:opacity-[0.032] pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ mixBlendMode: 'overlay' }}
      >
        <filter id="grain-v1">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.7"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain-v1)" />
      </svg>

      <div
        className="absolute inset-0 hidden dark:block"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 45%, transparent 35%, rgba(0,0,0,0.42) 100%)',
        }}
      />
    </div>
  );
}
