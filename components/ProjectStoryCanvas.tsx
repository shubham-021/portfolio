'use client';

import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { createStage, makeLight } from 'ply2d';
import { createFxBuffer } from 'ply2d/fx';
import { PROJECT_STORIES, type ProjectStoryId } from '@/lib/stories';

const emptySubscribe = () => () => {};

interface ProjectStoryCanvasProps {
  projectId: ProjectStoryId;
  label?: string;
  className?: string;
}

export function ProjectStoryCanvas({
  projectId,
  label,
  className = '',
}: ProjectStoryCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isDark = mounted ? resolvedTheme === 'dark' : true;
  const isDarkRef = useRef(isDark);

  // Preserve current elapsed playback time so theme switches re-render cleanly in place
  const elapsedRef = useRef(0);
  const completedRef = useRef(false);
  const inViewRef = useRef(false);
  const renderFrameRef = useRef<((t: number) => void) | null>(null);

  useEffect(() => {
    isDarkRef.current = isDark;
    if (renderFrameRef.current) {
      renderFrameRef.current(elapsedRef.current);
    }
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const story = PROJECT_STORIES[projectId];
    canvas.width = story.width;
    canvas.height = story.height;

    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const stage = createStage(story.width, story.height);
    const fx = createFxBuffer(story.width, story.height);
    const light = makeLight([-0.36, 0.52, 0.78], 0.64, {
      ambient: 0.58,
      emissiveBoost: 1.25,
    });
    const imageData = ctx2d.createImageData(story.width, story.height);

    const drawFrame = (t: number) => {
      const clampedT = Math.max(0, Math.min(story.duration, t));
      story.render(clampedT, {
        stage,
        fx,
        light,
        isDark: isDarkRef.current,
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
    completedRef.current = false;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      elapsedRef.current = story.duration;
      completedRef.current = true;
      drawFrame(story.duration);
      return () => {
        renderFrameRef.current = null;
      };
    }

    // Draw opening frame immediately so AnimatePresence transitions never flash empty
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
      if (disposed || completedRef.current || !inViewRef.current) return;

      const dt = lastMs === 0 ? 1 / 60 : Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
      lastMs = nowMs;
      elapsedRef.current = Math.min(story.duration, elapsedRef.current + dt);

      drawFrame(elapsedRef.current);

      if (elapsedRef.current >= story.duration) {
        completedRef.current = true;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoopIfReady = () => {
      if (disposed || completedRef.current || !inViewRef.current || rafId) return;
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
            { threshold: 0.15 }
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
  }, [projectId]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label ?? `Animated pixel diorama story for ${projectId}`}
      style={{ imageRendering: 'pixelated' }}
      className={className}
    />
  );
}
