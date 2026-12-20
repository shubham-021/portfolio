'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { X, RotateCcw } from 'lucide-react';
import {
  PIXEL_SIZE,
  RocketGameEngine,
  type HudSnapshot,
} from './sidebar-game/engine';
import { playSound } from '@/lib/sound';

const BEST_SCORE_STORAGE_KEY = 'portfolio-rocket-best-v1';
const emptySubscribe = () => () => {};

const INITIAL_HUD: HudSnapshot = {
  phase: 'idle',
  score: 0,
  bestScore: 0,
  hull: 3,
  maxHull: 3,
  combo: 0,
  comboMult: 1,
  cleared: 0,
  maxCombo: 0,
  newBestReached: false,
};

function readStoredBest(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeStoredBest(value: number) {
  try {
    window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(Math.max(0, Math.floor(value))));
  } catch {
    // Ignore storage quota/privacy failures.
  }
}

function formatScore(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(5, '0');
}

export default function SidebarRocketGame() {
  const { resolvedTheme } = useTheme();
  const isMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isDark = isMounted ? resolvedTheme === 'dark' : true;

  const panelRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<RocketGameEngine | null>(null);
  const hasPlayedCutsceneRef = useRef(false);
  const isExpandedRef = useRef(false);
  const keysRef = useRef({ left: false, right: false });
  const lastSavedBestRef = useRef(0);
  const prevOverflowRef = useRef<string | null>(null);

  const [isExpanded, setIsExpanded] = useState(false);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [hasSteered, setHasSteered] = useState(false);
  const [showControlsHint, setShowControlsHint] = useState(false);

  useEffect(() => {
    isExpandedRef.current = isExpanded;
    if (isExpanded) {
      document.body.dataset.gameExpanded = 'true';
      if (prevOverflowRef.current === null) {
        prevOverflowRef.current = document.body.style.overflow;
      }
      document.body.style.overflow = 'hidden';
    } else {
      delete document.body.dataset.gameExpanded;
      if (prevOverflowRef.current !== null) {
        document.body.style.overflow = prevOverflowRef.current;
        prevOverflowRef.current = null;
      }
    }
  }, [isExpanded]);

  useEffect(() => {
    return () => {
      delete document.body.dataset.gameExpanded;
      if (prevOverflowRef.current !== null) {
        document.body.style.overflow = prevOverflowRef.current;
        prevOverflowRef.current = null;
      }
    };
  }, []);

  const syncCanvasSize = useCallback(() => {
    const panel = panelRef.current;
    const canvas = canvasRef.current;
    const engine = engineRef.current;
    if (!panel || !canvas || !engine) return;

    const rect = panel.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    engine.setViewport(rect.width, rect.height);
    const { width, height } = engine.getSize();
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width * PIXEL_SIZE}px`;
      canvas.style.height = `${height * PIXEL_SIZE}px`;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.imageSmoothingEnabled = false;
      engine.render();
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const panel = panelRef.current;
    if (!canvas || !panel) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const storedBest = readStoredBest();
    lastSavedBestRef.current = storedBest;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const engine = new RocketGameEngine(ctx, {
      isDark: document.documentElement.classList.contains('dark'),
      initialBestScore: storedBest,
      reducedMotion: reducedMotionQuery.matches,
      onHudChange: (snapshot) => {
        setHud(snapshot);
        if (snapshot.bestScore > lastSavedBestRef.current) {
          lastSavedBestRef.current = snapshot.bestScore;
          writeStoredBest(snapshot.bestScore);
        }
      },
      onShoot: () => playSound('shoot'),
      onExplode: (tier) => playSound('explode', tier === 3 ? 1.25 : tier === 2 ? 1 : 0.78),
    });
    engineRef.current = engine;

    const handleReducedChange = (e: MediaQueryListEvent) => {
      engine.setReducedMotion(e.matches);
    };
    reducedMotionQuery.addEventListener('change', handleReducedChange);

    syncCanvasSize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncCanvasSize())
        : null;
    resizeObserver?.observe(panel);

    let rafId = 0;
    let lastTime = 0;
    let disposed = false;

    const tick = (now: number) => {
      if (disposed) return;
      const dt = lastTime === 0 ? 1 / 60 : Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!document.hidden) {
        engine.update(dt);
        engine.render();
      }
      rafId = requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      if (!document.hidden) lastTime = 0;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      reducedMotionQuery.removeEventListener('change', handleReducedChange);
      engineRef.current = null;
    };
  }, [syncCanvasSize]);

  useEffect(() => {
    engineRef.current?.setTheme(isDark);
  }, [isDark]);

  useEffect(() => {
    engineRef.current?.setExpanded(isExpanded);
  }, [isExpanded]);

  const handleClose = useCallback(() => {
    keysRef.current = { left: false, right: false };
    engineRef.current?.setInput(false, false);
    engineRef.current?.collapseToIdle();
    setIsExpanded(false);
    setShowControlsHint(false);
  }, []);

  const handlePlay = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;

    playSound('play');

    const shouldSkipCutscene = hasPlayedCutsceneRef.current;
    hasPlayedCutsceneRef.current = true;
    keysRef.current = { left: false, right: false };
    engine.setInput(false, false);
    setHasSteered(false);
    setShowControlsHint(true);
    setIsExpanded(true);

    engine.start({ skipCutscene: shouldSkipCutscene });
    syncCanvasSize();
  }, [syncCanvasSize]);

  const handlePlayAgain = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;

    playSound('play');

    hasPlayedCutsceneRef.current = true;
    keysRef.current = { left: false, right: false };
    engine.setInput(false, false);
    engine.start({ skipCutscene: true });
    syncCanvasSize();
  }, [syncCanvasSize]);

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => {
      if (!e.matches && isExpandedRef.current) {
        handleClose();
      }
    };
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [handleClose]);

  useEffect(() => {
    if (hud.phase !== 'playing' || !showControlsHint) return;
    if (hasSteered) {
      const timer = setTimeout(() => setShowControlsHint(false), 600);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setShowControlsHint(false), 4200);
    return () => clearTimeout(timer);
  }, [hud.phase, showControlsHint, hasSteered]);

  useEffect(() => {
    if (!isExpanded) return;

    const updateEngineInput = () => {
      engineRef.current?.setInput(keysRef.current.left, keysRef.current.right);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }

      const phase = engineRef.current?.getPhase();

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        keysRef.current.left = true;
        setHasSteered(true);
        updateEngineInput();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        keysRef.current.right = true;
        setHasSteered(true);
        updateEngineInput();
      } else if (e.key === ' ' || e.key === 'Enter') {
        if (phase === 'cutscene') {
          e.preventDefault();
          engineRef.current?.skipCutscene();
        } else if (phase === 'gameover') {
          e.preventDefault();
          handlePlayAgain();
        } else if (phase === 'playing' && e.key === ' ') {
          e.preventDefault();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = false;
        updateEngineInput();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = false;
        updateEngineInput();
      }
    };

    const onBlur = () => {
      keysRef.current = { left: false, right: false };
      updateEngineInput();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [isExpanded, handleClose, handlePlayAgain]);

  const panelClasses = isExpanded
    ? 'border border-white/12 shadow-[0_28px_90px_rgba(0,0,0,0.62)] pointer-events-auto'
    : 'border-0 shadow-none pointer-events-none';

  return (
    <>
      <div
        aria-hidden={!isExpanded}
        onClick={isExpanded ? handleClose : undefined}
        className={`hidden lg:block fixed inset-0 z-[90] bg-[#09090b]/55 dark:bg-black/70 backdrop-blur-[3px] transition-opacity duration-300 ${
          isExpanded ? 'opacity-100 pointer-events-auto cursor-pointer' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        ref={panelRef}
        aria-label={isExpanded ? 'Rocket Arcade' : 'Sidebar rocket scene'}
        className={`sidebar-rocket-panel hidden lg:flex fixed z-[100] flex-col overflow-hidden select-none ${panelClasses}`}
        data-expanded={isExpanded ? 'true' : 'false'}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ imageRendering: 'pixelated' }}
          className="absolute left-1/2 bottom-0 -translate-x-1/2 block pointer-events-none"
        />

        {isExpanded && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 90% 80% at 50% 45%, transparent 55%, rgba(0,0,0,0.3) 100%)',
            }}
          />
        )}

        {!isExpanded && (
          <div className="relative z-10 h-full pl-4 pr-12">
            <button
              type="button"
              data-sound="custom"
              onClick={handlePlay}
              aria-label={
                hud.bestScore > 0
                  ? `Click to beat your best score of ${hud.bestScore}`
                  : 'Click to play and set a high score'
              }
              className="pointer-events-auto group absolute bottom-[198px] left-2 right-10 flex flex-col items-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#527ED1] rounded-sm"
            >
              <span className="font-hand text-[20px] leading-[1.06] text-[#f6f0dc]/75 group-hover:text-[#f6f0dc] -rotate-6 inline-block transition-colors whitespace-nowrap">
                {hud.bestScore > 0 ? (
                  <>
                    bet you can&apos;t
                    <br />
                    beat {formatScore(hud.bestScore)}
                  </>
                ) : (
                  <>
                    bet you can&apos;t
                    <br />
                    set a high score
                  </>
                )}
              </span>
              <svg
                width="26"
                height="28"
                viewBox="0 0 26 28"
                fill="none"
                aria-hidden="true"
                className="mt-1 ml-6 text-[#f6f0dc]/60 group-hover:text-[#f6f0dc] group-hover:translate-y-0.5 transition-all duration-150 shrink-0"
              >
                <path
                  d="M6 2 C 16 6, 20 14, 15 24"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M11 20 L 14.8 25 L 20.2 22"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <button
              type="button"
              data-sound="custom"
              onClick={handlePlay}
              aria-label="Click rocket to launch"
              className="pointer-events-auto absolute bottom-[102px] left-1/2 -translate-x-[calc(50%+16px)] w-14 h-[76px] cursor-pointer bg-transparent focus-visible:outline-none"
            />
          </div>
        )}

        {isExpanded && (
          <div className="relative z-10 flex flex-col justify-between h-full pointer-events-none">
            <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3 font-mono text-[#f6f0dc] dark:text-[#e4e4e7]">
              <div className="flex items-center gap-3.5 min-w-[140px]">
                {hud.phase !== 'cutscene' && (
                  <>
                    <div
                      className="flex items-center gap-1.5"
                      role="status"
                      aria-label={`Hull integrity ${hud.hull} of ${hud.maxHull}`}
                    >
                      {Array.from({ length: hud.maxHull }).map((_, idx) => {
                        const active = idx < hud.hull;
                        const critical = active && hud.hull === 1;
                        return (
                          <span
                            key={idx}
                            className={`inline-block size-2.5 border transition-all duration-150 ${
                              active
                                ? critical
                                  ? 'bg-[#df6c77] border-[#f6f0dc]/80 animate-pulse'
                                  : 'bg-[#C94D59] border-[#f6f0dc]/55'
                                : 'bg-transparent border-[#f6f0dc]/28'
                            }`}
                          />
                        );
                      })}
                    </div>

                    {hud.comboMult > 1 && (
                      <span
                        className={`px-1.5 py-0.5 text-[10px] tracking-wider border ${
                          hud.comboMult >= 4
                            ? 'border-[#ecca7e]/70 text-[#ecca7e] bg-[#ecca7e]/10'
                            : hud.comboMult >= 3
                              ? 'border-[#85a9ec]/70 text-[#85a9ec] bg-[#527ED1]/15'
                              : 'border-[#f6f0dc]/30 text-[#f6f0dc]/90 bg-white/5'
                        }`}
                      >
                        ×{hud.comboMult}
                      </span>
                    )}
                  </>
                )}
              </div>

              {hud.phase !== 'cutscene' ? (
                <div className="flex flex-col items-center leading-none">
                  <span className="text-lg sm:text-xl tabular-nums tracking-[0.14em] font-medium">
                    {formatScore(hud.score)}
                  </span>
                  {hud.newBestReached && hud.phase === 'playing' && (
                    <span className="mt-1 text-[9px] tracking-[0.22em] text-[#ecca7e]">
                      NEW BEST
                    </span>
                  )}
                </div>
              ) : (
                <div />
              )}

              <div className="flex items-center justify-end gap-3.5 min-w-[140px]">
                {hud.phase !== 'cutscene' && (
                  <div className="hidden sm:flex items-baseline gap-1.5 text-[11px] text-[#f6f0dc]/60">
                    <span className="tracking-[0.18em]">BEST</span>
                    <span className="tabular-nums text-[#f6f0dc]/90">
                      {formatScore(hud.bestScore)}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close game"
                  title="Close (Esc)"
                  className="pointer-events-auto inline-flex items-center justify-center size-7 rounded-sm border border-[#f6f0dc]/20 bg-[#09090b]/45 text-[#f6f0dc]/75 hover:text-[#f6f0dc] hover:border-[#f6f0dc]/45 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#527ED1]"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-end justify-between px-5 pb-4 font-mono text-[10px] tracking-[0.2em] uppercase text-[#f6f0dc]/55">
              {hud.phase === 'playing' ? (
                <span
                  className={`transition-opacity duration-500 ${
                    showControlsHint ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  ← → / A D TO STEER · AUTO-FIRE
                </span>
              ) : hud.phase === 'cutscene' ? (
                <span className="ml-auto">SPACE TO SKIP</span>
              ) : (
                <span />
              )}
              {hud.phase === 'playing' && (
                <span className="hidden sm:inline opacity-65">ESC</span>
              )}
            </div>

            {hud.phase === 'gameover' && (
              <div className="pointer-events-auto absolute inset-0 flex items-center justify-center p-6 bg-[#09090b]/45 backdrop-blur-[1.5px]">
                <div className="w-full max-w-sm border border-[#f6f0dc]/18 bg-[#0b0d14]/92 dark:bg-[#09090b]/92 px-7 py-6 font-mono text-[#f6f0dc] shadow-2xl">
                  <div className="flex items-center justify-between mb-5">
                    <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#f6f0dc]/75">
                      <span className="size-1.5 rounded-full bg-[#C94D59]" />
                      Hull Breached
                    </span>
                    {hud.newBestReached && (
                      <span className="text-[10px] uppercase tracking-[0.18em] text-[#ecca7e]">
                        New Best
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-x-6 gap-y-4 mb-6 py-4 border-y border-[#f6f0dc]/12">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#f6f0dc]/50">
                        Score
                      </span>
                      <span className="text-xl tabular-nums font-medium tracking-wider">
                        {formatScore(hud.score)}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#f6f0dc]/50">
                        Best
                      </span>
                      <span className="text-xl tabular-nums font-medium tracking-wider text-[#ecca7e]">
                        {formatScore(hud.bestScore)}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#f6f0dc]/50">
                        Cleared
                      </span>
                      <span className="text-sm tabular-nums text-[#f6f0dc]/85">
                        {hud.cleared}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#f6f0dc]/50">
                        Max Combo
                      </span>
                      <span className="text-sm tabular-nums text-[#85a9ec]">
                        {hud.maxCombo}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      data-sound="custom"
                      onClick={handlePlayAgain}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#f6f0dc] text-[#161f31] dark:bg-[#e4e4e7] dark:text-[#09090b] text-[11px] font-medium uppercase tracking-[0.2em] hover:opacity-90 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#527ED1]"
                    >
                      <RotateCcw className="size-3.5" />
                      <span>Play Again</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-4 py-2.5 border border-[#f6f0dc]/20 text-[11px] uppercase tracking-[0.2em] text-[#f6f0dc]/70 hover:text-[#f6f0dc] hover:border-[#f6f0dc]/45 transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </aside>
    </>
  );
}
