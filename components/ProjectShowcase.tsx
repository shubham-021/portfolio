'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { motion, AnimatePresence, animate, useMotionValue, useTransform } from 'motion/react';
import { useTheme } from 'next-themes';
import { ArrowLeft, ArrowRight, ExternalLink, Github } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ProjectStoryId } from '@/lib/stories';
import { playSound } from '@/lib/sound';
import { ProjectStoryCanvas } from './ProjectStoryCanvas';

const emptySubscribe = () => () => {};

type ProjectId = ProjectStoryId;

interface ProjectData {
  id: ProjectId;
  number: string;
  title: string;
  tagline: string;
  domain: string;
  domainTag: string;
  accent: 'blue' | 'red';
  layer: string;
  summary: [string, string];
  sourceUrl: string;
  description: string[];
  stack: string[];
}

const PROJECTS: ProjectData[] = [
  {
    id: 'once',
    number: '01',
    title: 'Once',
    tagline: 'AI story writing app with RPG mechanics',
    domain: 'AI Writer',
    domainTag: 'WEB',
    accent: 'red',
    layer: 'Web / Graph',
    summary: ['Neo4j', 'Qdrant'],
    sourceUrl: 'https://github.com/shubham-021/once',
    description: [
      'Once is a writing partner for long stories. You bring the plot, world, and main character, and it tracks location, health, energy, traits, and inventory as you write.',
      'Story state lives in Neo4j for entity relationships and Qdrant for semantic scene recall, keeping long drafts coherent without manual spreadsheets.',
    ],
    stack: ['Next.js', 'TypeScript', 'Hono', 'Better-Auth', 'Bun', 'Neo4j', 'Qdrant', 'Drizzle'],
  },
  {
    id: 'relay',
    number: '02',
    title: 'Relay',
    tagline: 'Private web media hub with local playback handoff',
    domain: 'Media Hub',
    domainTag: 'WEB',
    accent: 'blue',
    layer: 'Fullstack Web',
    summary: ['TorBox', 'TMDB'],
    sourceUrl: 'https://github.com/shubham-021/relay',
    description: [
      'Relay unifies multiple TorBox accounts into one web catalog, indexing files, parsing release names, and pulling TMDB metadata into a clean library.',
      'A lightweight local companion daemon hands streams straight to native players like MPV or VLC, bypassing browser codec limits with synced watch progress.',
    ],
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'Zustand', 'Bun', 'SQLite', 'MPV'],
  },
  {
    id: 'gloo',
    number: '03',
    title: 'Gloo',
    tagline: 'Terminal AI assistant for developers',
    domain: 'CLI Agent',
    domainTag: 'CLI',
    accent: 'blue',
    layer: 'Terminal UI',
    summary: ['Ink', 'Multi LLM'],
    sourceUrl: 'https://github.com/shubham-021/gloo',
    description: [
      'Gloo runs an AI assistant right inside your command line for code help, file reads, web search, and quick debugging without switching windows.',
      'Supports multiple providers, persistent session history, and dedicated chat, plan, and build modes powered by Ink with tools validated by Zod.',
    ],
    stack: ['Node.js', 'TypeScript', 'Ink', 'Commander', 'Zod'],
  },
  {
    id: 'dailylog',
    number: '04',
    title: 'DailyLog',
    tagline: 'News aggregator with date search and AI summaries',
    domain: 'News Index',
    domainTag: 'WEB',
    accent: 'red',
    layer: 'Fullstack Web',
    summary: ['Date Index', 'AI'],
    sourceUrl: 'https://github.com/shubham-021/dailyLog-v2',
    description: [
      'DailyLog collects news articles from multiple sources by publish date, so browsing a specific day or range never takes a dozen open tabs.',
      'Stories stay organized by provider and category, with instant AI summaries and article chat when you want the core points fast.',
    ],
    stack: ['Next.js', 'TypeScript', 'Hono', 'Bun', 'Drizzle', 'Vercel AI SDK'],
  },
  {
    id: 'devnotes',
    number: '05',
    title: 'DevNotes',
    tagline: 'Personal developer docs and interactive study notes',
    domain: 'Reference',
    domainTag: 'DOCS',
    accent: 'red',
    layer: 'MDX / Canvas',
    summary: ['MDX', 'C Editor'],
    sourceUrl: 'https://github.com/shubham-021/devnotes',
    description: [
      'DevNotes organizes 15 modules and over 180 technical notes covering languages, data structures, web internals, system design, GenAI, and Linux fundamentals.',
      'Highlights include a 16 step C terminal text editor walkthrough with diff toggles, pinned annotations, and configurable canvas reading themes.',
    ],
    stack: ['Next.js', 'TypeScript', 'MDX', 'Tailwind', 'Motion'],
  },
  {
    id: 'racoon',
    number: '06',
    title: 'Racoon',
    tagline: 'macOS utility turning trackpad edges into haptic sliders',
    domain: 'macOS Utility',
    domainTag: 'NATIVE',
    accent: 'blue',
    layer: 'Native / IOKit',
    summary: ['CGEventTap', 'Haptics'],
    sourceUrl: 'https://github.com/shubham-021/racoon',
    description: [
      'Racoon turns all four edges of a MacBook Force Touch trackpad into tactile sliders for brightness, volume, Night Shift warmth, smooth scroll, and zoom.',
      'Built directly on MultitouchSupport, MTActuator, and a dedicated CGEventTap run loop with watchdog recovery, palm filtering, and an Escape panic unlock.',
    ],
    stack: ['Swift', 'C', 'macOS', 'CGEventTap', 'MultitouchSupport', 'IOKit', 'CoreAudio'],
  },
];

interface CellRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function buildSnakePath(from: CellRect, to: CellRect, containerW: number) {
  const fy = from.y <= 1 ? 1 : from.y;
  const ty = to.y <= 1 ? 1 : to.y;
  const fx0 = Math.max(1, from.x);
  const fx1 = Math.min(containerW - 1, from.x + from.w);
  const tx0 = Math.max(1, to.x);
  const tx1 = Math.min(containerW - 1, to.x + to.w);
  const startLen = Math.max(0, fx1 - fx0);
  const endLen = Math.max(0, tx1 - tx0);

  let pts: [number, number][];
  if (Math.abs(fy - ty) < 2) {
    if (Math.abs(fx0 - tx0) < 2) {
      pts = [
        [tx0, ty],
        [tx1, ty],
      ];
    } else if (tx0 >= fx0) {
      pts = [
        [fx0, fy],
        [tx1, ty],
      ];
    } else {
      pts = [
        [fx1, fy],
        [tx0, ty],
      ];
    }
  } else {
    const candidates = [
      { fn: fx0, ff: fx1, tn: tx0, tf: tx1, dist: Math.abs(fx0 - tx0) },
      { fn: fx0, ff: fx1, tn: tx1, tf: tx0, dist: Math.abs(fx0 - tx1) },
      { fn: fx1, ff: fx0, tn: tx0, tf: tx1, dist: Math.abs(fx1 - tx0) },
      { fn: fx1, ff: fx0, tn: tx1, tf: tx0, dist: Math.abs(fx1 - tx1) },
    ];
    candidates.sort((a, b) => {
      if (Math.abs(a.dist - b.dist) > 2) return a.dist - b.dist;
      const aOuter = a.fn <= 2 || a.fn >= containerW - 2 ? 1 : 0;
      const bOuter = b.fn <= 2 || b.fn >= containerW - 2 ? 1 : 0;
      return aOuter - bOuter;
    });
    const best = candidates[0];
    pts = [
      [best.ff, fy],
      [best.fn, fy],
      [best.fn, ty],
    ];
    if (Math.abs(best.tn - best.fn) >= 1) {
      pts.push([best.tn, ty]);
    }
    pts.push([best.tf, ty]);
  }

  let totalLen = 0;
  for (let i = 1; i < pts.length; i++) {
    totalLen += Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
  }
  const d = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
  return { d, totalLen, startLen, endLen };
}

export default function ProjectShowcase() {
  const [selectedProjectId, setSelectedProjectId] = useState<ProjectId>('racoon');
  const [snakeD, setSnakeD] = useState<string | null>(null);
  const [snakeWidth, setSnakeWidth] = useState<number | null>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const prevIndexRef = useRef<number>(PROJECTS.findIndex((p) => p.id === 'racoon'));
  const animsRef = useRef<Array<{ stop: () => void }>>([]);
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isDark = mounted ? resolvedTheme === 'dark' : true;

  const headMV = useMotionValue(0);
  const tailMV = useMotionValue(0);
  const totalLenMV = useMotionValue(1);
  const snakeDashArray = useTransform(
    [headMV, tailMV, totalLenMV],
    (values: number[]) => `${Math.max(0, values[0] - values[1])} ${values[2] + 40}`
  );
  const snakeDashOffset = useTransform(tailMV, (t: number) => -t);

  const activeIndex = Math.max(
    0,
    PROJECTS.findIndex((p) => p.id === selectedProjectId)
  );
  const activeProject = PROJECTS[activeIndex];
  const prevProject = PROJECTS[(activeIndex - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProject = PROJECTS[(activeIndex + 1) % PROJECTS.length];
  const snakeColor =
    activeProject.accent === 'blue'
      ? isDark
        ? '#527ED1'
        : '#4668A8'
      : isDark
        ? '#C94D59'
        : '#9E3F48';

  const updateSnake = useCallback(
    (fromIdx: number, toIdx: number, shouldAnimate: boolean) => {
      const container = tablistRef.current;
      const fromEl = tabRefs.current[fromIdx];
      const toEl = tabRefs.current[toIdx];
      if (!container || !fromEl || !toEl) return;

      animsRef.current.forEach((a) => a.stop());
      animsRef.current = [];

      const fromRect: CellRect = {
        x: fromEl.offsetLeft,
        y: fromEl.offsetTop,
        w: fromEl.offsetWidth,
        h: fromEl.offsetHeight,
      };
      const toRect: CellRect = {
        x: toEl.offsetLeft,
        y: toEl.offsetTop,
        w: toEl.offsetWidth,
        h: toEl.offsetHeight,
      };
      const contentRight = tabRefs.current.reduce(
        (max, el) => (el ? Math.max(max, el.offsetLeft + el.offsetWidth) : max),
        0
      );
      const fullW = Math.max(container.clientWidth, contentRight);
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const geom = buildSnakePath(fromRect, toRect, fullW);
      totalLenMV.set(geom.totalLen);
      setSnakeWidth(fullW);
      setSnakeD(geom.d);

      if (!shouldAnimate || prefersReduced || fromIdx === toIdx) {
        headMV.set(geom.totalLen);
        tailMV.set(Math.max(0, geom.totalLen - geom.endLen));
        return;
      }

      headMV.set(geom.startLen);
      tailMV.set(0);

      const headDuration = Math.min(0.46, Math.max(0.28, geom.totalLen / 1600));
      const tailDuration = headDuration + 0.14;

      const headAnim = animate(headMV, geom.totalLen, {
        duration: headDuration,
        ease: [0.22, 1, 0.36, 1],
      });
      const tailAnim = animate(tailMV, Math.max(0, geom.totalLen - geom.endLen), {
        duration: tailDuration,
        ease: [0.42, 0, 0.2, 1],
      });
      animsRef.current = [headAnim, tailAnim];
    },
    [headMV, tailMV, totalLenMV]
  );

  useLayoutEffect(() => {
    const fromIdx = prevIndexRef.current;
    const isSwitch = fromIdx !== activeIndex;
    updateSnake(fromIdx, activeIndex, isSwitch);
    prevIndexRef.current = activeIndex;

    const container = tablistRef.current;
    const activeEl = tabRefs.current[activeIndex];
    const contentRight = tabRefs.current.reduce(
      (max, el) => (el ? Math.max(max, el.offsetLeft + el.offsetWidth) : max),
      0
    );
    if (container && activeEl && contentRight > container.clientWidth) {
      const maxScroll = contentRight - container.clientWidth;
      const targetLeft = activeEl.offsetLeft - (container.clientWidth - activeEl.offsetWidth) / 2;
      const clampedLeft = Math.max(0, Math.min(maxScroll, targetLeft));
      if (isSwitch) {
        container.scrollTo({ left: clampedLeft, behavior: 'smooth' });
      } else {
        container.scrollLeft = clampedLeft;
      }
    }
  }, [activeIndex, updateSnake]);

  useEffect(() => {
    const container = tablistRef.current;
    if (!container) return;
    const ro = new ResizeObserver(() => {
      updateSnake(prevIndexRef.current, prevIndexRef.current, false);
    });
    ro.observe(container);
    return () => {
      ro.disconnect();
      animsRef.current.forEach((a) => a.stop());
      animsRef.current = [];
    };
  }, [updateSnake]);

  const selectProject = (id: ProjectId) => {
    if (id === selectedProjectId) return;
    playSound('project_click');
    setSelectedProjectId(id);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = PROJECTS[(idx + 1) % PROJECTS.length];
      selectProject(next.id);
      document.getElementById(`tab-${next.id}`)?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
      selectProject(prev.id);
      document.getElementById(`tab-${prev.id}`)?.focus();
    }
  };

  return (
    <section
      id="work"
      className="py-10 sm:py-14 lg:py-16 border-t border-zinc-200/50 dark:border-zinc-800/60"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10 lg:mb-12">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500">
            <span className="size-1.5 rounded-full bg-[#B8525C] dark:bg-[#C94D59]" />
            <span>02 / Work</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
            Things I&apos;ve{' '}
            <span className="font-serif italic font-normal text-zinc-500 dark:text-zinc-400">
              built
            </span>
            .
          </h2>
        </div>

        <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
          <span>{String(PROJECTS.length).padStart(2, '0')} Indexed</span>
          <span className="text-zinc-300 dark:text-zinc-700">/</span>
          <span className="text-zinc-600 dark:text-zinc-300">
            {activeProject.number} Active
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-[#fdf9ec]/55 dark:bg-zinc-950/45 backdrop-blur-md overflow-hidden">
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Projects"
          className="relative flex overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[525px]:grid min-[525px]:grid-cols-2 sm:grid-cols-3 border-b border-zinc-200/80 dark:border-zinc-800/80"
        >
          {snakeD && (
            <svg
              aria-hidden="true"
              style={snakeWidth ? { width: snakeWidth } : undefined}
              className="pointer-events-none absolute top-0 left-0 h-full w-full z-20 overflow-hidden"
            >
              <motion.path
                d={snakeD}
                fill="none"
                strokeWidth="2"
                strokeLinecap="square"
                strokeLinejoin="miter"
                animate={{ stroke: snakeColor }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  strokeDasharray: snakeDashArray,
                  strokeDashoffset: snakeDashOffset,
                }}
              />
            </svg>
          )}

          {PROJECTS.map((p, idx) => {
            const isSelected = p.id === selectedProjectId;
            return (
              <button
                key={p.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                role="tab"
                type="button"
                data-sound="custom"
                aria-selected={isSelected}
                aria-controls={`panel-${p.id}`}
                id={`tab-${p.id}`}
                onClick={() => selectProject(p.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={cn(
                  'group relative flex flex-col gap-2 shrink-0 w-[148px] min-[525px]:w-auto min-[525px]:shrink p-4 sm:px-5 sm:py-4 text-left transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4668A8] dark:focus-visible:ring-[#527ED1] border-zinc-200/70 dark:border-zinc-800/70',
                  idx < PROJECTS.length - 1 ? 'border-r' : 'border-r-0',
                  'border-b-0',
                  idx % 2 === 0 ? 'min-[525px]:border-r' : 'min-[525px]:border-r-0',
                  idx < 4 ? 'min-[525px]:border-b' : 'min-[525px]:border-b-0',
                  idx % 3 === 2 ? 'sm:border-r-0' : 'sm:border-r',
                  idx < 3 ? 'sm:border-b' : 'sm:border-b-0',
                  isSelected
                    ? 'bg-zinc-900/[0.035] dark:bg-white/[0.04]'
                    : 'hover:bg-zinc-900/[0.02] dark:hover:bg-white/[0.02]'
                )}
              >
                {!snakeD && isSelected && (
                  <span
                    className={cn(
                      'absolute inset-x-0 top-0 h-[2px]',
                      p.accent === 'blue'
                        ? 'bg-[#4668A8] dark:bg-[#527ED1]'
                        : 'bg-[#9E3F48] dark:bg-[#C94D59]'
                    )}
                  />
                )}

                <div className="flex items-center justify-between gap-2 w-full font-mono text-[10px] uppercase tracking-wider">
                  <span
                    className={cn(
                      'transition-colors',
                      isSelected
                        ? 'text-zinc-900 dark:text-zinc-100'
                        : 'text-zinc-400 dark:text-zinc-500'
                    )}
                  >
                    {p.number}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-zinc-400 dark:text-zinc-500">
                    <span
                      className={cn(
                        'size-1.5 rounded-full transition-opacity',
                        p.accent === 'blue'
                          ? 'bg-[#4668A8] dark:bg-[#527ED1]'
                          : 'bg-[#9E3F48] dark:bg-[#C94D59]',
                        isSelected ? 'opacity-100' : 'opacity-40 group-hover:opacity-75'
                      )}
                    />
                    <span>{p.domainTag}</span>
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2 w-full min-w-0">
                  <span
                    className={cn(
                      'text-lg sm:text-[21px] leading-tight tracking-tight truncate transition-colors',
                      isSelected
                        ? 'font-serif italic text-zinc-950 dark:text-zinc-50'
                        : 'font-sans font-medium text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200'
                    )}
                  >
                    {p.title}
                  </span>
                </div>

                <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500 truncate w-full">
                  <span>{p.summary[0]}</span>
                  <span className="mx-1.5 text-zinc-300 dark:text-zinc-700">/</span>
                  <span>{p.summary[1]}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`panel-${activeProject.id}`}
          aria-labelledby={`tab-${activeProject.id}`}
        >
          <div className="grid grid-cols-1 min-[960px]:grid-cols-[360px_1fr] lg:grid-cols-1 min-[1180px]:grid-cols-[390px_1fr] xl:grid-cols-[430px_1fr] min-[1400px]:grid-cols-[456px_1fr]">
            <div className="order-2 min-[960px]:order-1 lg:order-2 min-[1180px]:order-1 relative aspect-square max-h-[440px] min-[960px]:aspect-auto min-[960px]:max-h-none min-[960px]:min-h-[420px] lg:aspect-square lg:max-h-[440px] lg:min-h-0 min-[1180px]:aspect-auto min-[1180px]:max-h-none min-[1180px]:min-h-[430px] w-full overflow-hidden bg-zinc-950/20">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProject.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0"
                >
                  <ProjectStoryCanvas
                    projectId={activeProject.id}
                    label={`Animated pixel diorama story for ${activeProject.title}`}
                    className="w-full h-full object-cover object-[50%_58%] block"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="order-1 min-[960px]:order-2 lg:order-1 min-[1180px]:order-2 border-b min-[960px]:border-b-0 min-[960px]:border-l lg:border-b lg:border-l-0 min-[1180px]:border-b-0 min-[1180px]:border-l border-zinc-200/80 dark:border-zinc-800/80 flex flex-col">
              <AnimatePresence mode="wait">
                <motion.article
                  key={activeProject.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col flex-1"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 p-6 sm:p-7 border-b border-zinc-200/70 dark:border-zinc-800/70">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-widest mb-1.5">
                        <span
                          className={cn(
                            activeProject.accent === 'blue'
                              ? 'text-[#4668A8] dark:text-[#527ED1]'
                              : 'text-[#9E3F48] dark:text-[#C94D59]'
                          )}
                        >
                          Spec {activeProject.number}
                        </span>
                        <span className="text-zinc-300 dark:text-zinc-700">/</span>
                        <span className="text-zinc-500 dark:text-zinc-400">
                          {activeProject.domain}
                        </span>
                        <span className="text-zinc-300 dark:text-zinc-700">/</span>
                        <span className="text-zinc-400 dark:text-zinc-500">
                          {activeProject.layer}
                        </span>
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-sans font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
                        {activeProject.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] font-mono text-zinc-500 dark:text-zinc-400 mt-1.5">
                        {activeProject.tagline}
                      </p>
                    </div>

                    <a
                      href={activeProject.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-sound="custom"
                      onClick={() => playSound('project_click')}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-zinc-300/80 dark:border-zinc-700 font-mono text-xs text-zinc-700 dark:text-zinc-300 hover:border-zinc-900 dark:hover:border-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors shrink-0"
                    >
                      <Github className="size-3.5" />
                      <span>Source</span>
                      <ExternalLink className="size-3 opacity-60" />
                    </a>
                  </div>

                  <div className="px-6 sm:px-7 py-6 sm:py-7 flex-1 flex flex-col justify-center space-y-4">
                    <p className="font-sans text-[15px] sm:text-[15.5px] leading-[1.6] font-normal tracking-[-0.005em] text-zinc-900 dark:text-zinc-100 max-w-[58ch]">
                      {activeProject.description[0]}
                    </p>
                    {activeProject.description.slice(1).map((paragraph, i) => (
                      <p
                        key={i}
                        className={cn(
                          'pl-3.5 border-l-2 font-mono text-[11.5px] leading-[1.65] text-zinc-500 dark:text-zinc-400 max-w-[60ch]',
                          activeProject.accent === 'blue'
                            ? 'border-[#4668A8]/55 dark:border-[#527ED1]/55'
                            : 'border-[#9E3F48]/55 dark:border-[#C94D59]/55'
                        )}
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>
          </div>

          <div className="hidden min-[600px]:block @container w-full border-t border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-900/[0.015] dark:bg-white/[0.015]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProject.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-nowrap items-center font-mono px-3 @[660px]:px-4 @[800px]:px-5 @[960px]:px-6 py-3 @[800px]:py-3.5 @[960px]:py-4 gap-1.5 @[660px]:gap-2 @[960px]:gap-2.5"
              >
                {activeProject.stack.map((tech) => (
                  <span
                    key={tech}
                    className="flex-auto inline-flex items-center justify-center rounded-md border border-zinc-200/85 dark:border-zinc-800/90 bg-[#fffcf2]/65 dark:bg-zinc-900/65 text-zinc-700 dark:text-zinc-200 font-medium leading-none whitespace-nowrap px-1.5 @[660px]:px-2.5 @[800px]:px-3.5 @[960px]:px-4 py-1.5 @[660px]:py-2 @[960px]:py-2.5 text-[9.5px] @[660px]:text-[10.5px] @[800px]:text-[11px] @[960px]:text-[11.5px]"
                  >
                    {tech}
                  </span>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-3 border-t border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-900/[0.02] dark:bg-white/[0.02] font-mono text-[11px]">
          <button
            type="button"
            data-sound="custom"
            onClick={() => selectProject(prevProject.id)}
            className="inline-flex items-center gap-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors cursor-pointer"
          >
            <ArrowLeft className="size-3.5" />
            <span className="hidden sm:inline opacity-60">{prevProject.number}</span>
            <span>{prevProject.title}</span>
          </button>

          <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
            {PROJECTS.map((p) => {
              const isPipActive = p.id === selectedProjectId;
              return (
                <motion.button
                  key={p.id}
                  type="button"
                  data-sound="custom"
                  tabIndex={-1}
                  onClick={() => selectProject(p.id)}
                  animate={{
                    width: isPipActive ? 20 : 6,
                    backgroundColor: isPipActive
                      ? snakeColor
                      : isDark
                        ? '#3f3f46'
                        : '#d4d4d8',
                  }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="h-1 rounded-full cursor-pointer"
                />
              );
            })}
          </div>

          <button
            type="button"
            data-sound="custom"
            onClick={() => selectProject(nextProject.id)}
            className="inline-flex items-center gap-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline opacity-60">{nextProject.number}</span>
            <span>{nextProject.title}</span>
            <ArrowRight className="size-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
