'use client';

import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { createStage, makeLight } from 'ply2d';
import { createFxBuffer } from 'ply2d/fx';
import {
  SUBSTRATE_STORY_DURATION,
  SUBSTRATE_STORY_H,
  SUBSTRATE_STORY_W,
  renderSubstrateStory,
} from '@/lib/stories/substrate';

const emptySubscribe = () => () => {};

interface SubstrateStoryCanvasProps {
  activeLayer?: number | null;
  label?: string;
  className?: string;
}

export function SubstrateStoryCanvas({
  activeLayer = null,
  label = 'Looping pixel diorama of a developer inspecting, exploding, dropping, and restacking the 5-layer CS fundamentals cube',
  className = '',
}: SubstrateStoryCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isDark = mounted ? resolvedTheme === 'dark' : true;
  const isDarkRef = useRef(isDark);
  const activeLayerRef = useRef<number | null>(activeLayer);

  const elapsedRef = useRef(0);
  const inViewRef = useRef(false);
  const renderFrameRef = useRef<((t: number) => void) | null>(null);

  useEffect(() => {
    isDarkRef.current = isDark;
    if (renderFrameRef.current) {
      renderFrameRef.current(elapsedRef.current);
    }
  }, [isDark]);

  useEffect(() => {
    activeLayerRef.current = activeLayer;
    if (renderFrameRef.current) {
      renderFrameRef.current(elapsedRef.current);
    }
  }, [activeLayer]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = SUBSTRATE_STORY_W;
    canvas.height = SUBSTRATE_STORY_H;

    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const stage = createStage(SUBSTRATE_STORY_W, SUBSTRATE_STORY_H);
    const fx = createFxBuffer(SUBSTRATE_STORY_W, SUBSTRATE_STORY_H);
    const light = makeLight([-0.36, 0.52, 0.78], 0.64, {
      ambient: 0.58,
      emissiveBoost: 1.25,
    });
    const imageData = ctx2d.createImageData(SUBSTRATE_STORY_W, SUBSTRATE_STORY_H);

    const drawFrame = (t: number) => {
      renderSubstrateStory(t, {
        stage,
        fx,
        light,
        isDark: isDarkRef.current,
        activeLayer: activeLayerRef.current,
      });
      const bytes = new Uint8ClampedArray(
        stage.buf32.buffer,
        stage.buf32.byteOffset,
        stage.buf32.byteLength
      );
      imageData.data.set(bytes);
      ctx2d.putImageData(imageData, 0, 0);
    };

    renderFrameRef.current = drawFrame;
    elapsedRef.current = 0;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      elapsedRef.current = 0.4;
      drawFrame(0.4);
      return () => {
        renderFrameRef.current = null;
      };
    }

    drawFrame(0);

    let rafId = 0;
    let lastMs = 0;
    let disposed = false;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastMs = 0;
    };

    const tick = (nowMs: number) => {
      rafId = 0;
      if (disposed || !inViewRef.current) return;

      const dt =
        lastMs === 0 ? 1 / 60 : Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
      lastMs = nowMs;
      elapsedRef.current = (elapsedRef.current + dt) % SUBSTRATE_STORY_DURATION;

      drawFrame(elapsedRef.current);
      rafId = requestAnimationFrame(tick);
    };

    const startLoopIfReady = () => {
      if (disposed || !inViewRef.current || rafId) return;
      lastMs = 0;
      rafId = requestAnimationFrame(tick);
    };

    const rect = canvas.getBoundingClientRect();
    const currentlyVisible =
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > 0 &&
      rect.top < (window.innerHeight || document.documentElement.clientHeight);
    inViewRef.current = currentlyVisible;
    if (currentlyVisible) {
      startLoopIfReady();
    }

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              inViewRef.current = entry.isIntersecting;
              if (entry.isIntersecting) {
                startLoopIfReady();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.1 }
          )
        : null;

    if (observer) {
      observer.observe(canvas);
    } else {
      inViewRef.current = true;
      startLoopIfReady();
    }

    return () => {
      disposed = true;
      stopLoop();
      observer?.disconnect();
      renderFrameRef.current = null;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      style={{ imageRendering: 'pixelated' }}
      className={className}
    />
  );
}
