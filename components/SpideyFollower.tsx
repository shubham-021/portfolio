'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { createSpriteStack, rotZXY, type SpriteStackController, type Volume } from 'ply2d';
import 'ply2d/style.css';
import { getPlyArtifactVolume, SPIDEY_HAND_VOXELS } from '@/lib/plyArtifacts';

const emptySubscribe = () => () => {};
const CURSOR_FOLLOW_ENABLED = false;

const FOLLOW_DISTANCE = 32;
const IDLE_DELAY_MS = 220;
const SHOOT_MS = 340;
const DROP_MS = 520;
const RETURN_MIN_MS = 480;
const RETURN_MAX_MS = 950;
const SPRITE_SIZE: [number, number] = [68, 96];
const SPRITE_SCALE = 1;
const SQUASH = 0.68;
const SPACING = 1;

const PERCH_RIGHT_OFFSET = 104;
const PERCH_HANG_LEN = 46;
const PERCH_HANG_LEN_COMPACT = 30;
const PERCH_DROP_PX = 48;
const PERCH_BOOT_VOXEL: [number, number, number] = [11.5, 11.5, 1.5];

type Phase = 'perched' | 'dropping' | 'idle' | 'shooting' | 'swinging' | 'returning';

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function getThemeStyles(isDark: boolean) {
  return {
    outline: isDark
      ? { color: '#09090b', crease: [18, 18, 22, 180] as [number, number, number, number] }
      : { color: '#27272a', crease: [39, 39, 42, 120] as [number, number, number, number] },
    shadow: isDark
      ? {
          near: [0, 0, 0, 110] as [number, number, number, number],
          far: [0, 0, 0, 26] as [number, number, number, number],
          dither: true,
        }
      : {
          near: [24, 24, 27, 50] as [number, number, number, number],
          far: [24, 24, 27, 10] as [number, number, number, number],
          dither: true,
        },
  };
}

function projectVoxelToScreen(
  vol: Volume,
  voxel: [number, number, number],
  posX: number,
  posY: number,
  yaw: number,
  pitch: number,
  roll: number
): [number, number] {
  const [aw, ah] = SPRITE_SIZE;
  const [px, py, pz] = vol.pivot;
  const dx = voxel[0] - px;
  const dy = voxel[1] - py;
  const dz = voxel[2] - pz;
  const M = rotZXY(yaw, pitch, roll);
  const wx = M[0] * dx + M[1] * dy + M[2] * dz;
  const wy = M[3] * dx + M[4] * dy + M[5] * dz;
  const wz = M[6] * dx + M[7] * dy + M[8] * dz;
  const ox = aw * 0.5;
  const oy = ah * 0.5 + vol.h * SPACING * 0.3;
  const artX = ox + wx;
  const artY = oy + wy * SQUASH - wz * SPACING;
  return [
    posX - (aw * SPRITE_SCALE) / 2 + artX * SPRITE_SCALE,
    posY - (ah * SPRITE_SCALE) / 2 + artY * SPRITE_SCALE,
  ];
}

export function SpideyFollower() {
  const [isFollowing, setIsFollowing] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const webSvgRef = useRef<SVGSVGElement>(null);
  const webGroupRef = useRef<SVGGElement>(null);
  const webOutlineRef = useRef<SVGPathElement>(null);
  const webCoreRef = useRef<SVGPathElement>(null);
  const webDotRef = useRef<SVGCircleElement>(null);
  const ctrlRef = useRef<SpriteStackController | null>(null);
  const phaseRef = useRef<Phase>('perched');
  const activateRef = useRef<(() => void) | null>(null);
  const recallRef = useRef<(() => void) | null>(null);
  const { resolvedTheme } = useTheme();
  const isMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isDark = isMounted ? resolvedTheme === 'dark' : true;
  const isDarkRef = useRef(isDark);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    const webSvg = webSvgRef.current;
    const webGroup = webGroupRef.current;
    const webOutline = webOutlineRef.current;
    const webCore = webCoreRef.current;
    const webDot = webDotRef.current;
    if (!canvas || !wrapper || !webSvg || !webGroup || !webOutline || !webCore || !webDot) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const standVol = getPlyArtifactVolume('spidey');
    const swingVol = getPlyArtifactVolume('spidey-swing');
    const styles = getThemeStyles(isDarkRef.current);

    const ctrl = createSpriteStack(canvas, {
      volume: standVol,
      size: SPRITE_SIZE,
      scale: SPRITE_SCALE,
      squash: SQUASH,
      spacing: SPACING,
      yaw: -0.22,
      pitch: -0.22,
      roll: Math.PI,
      autoSpin: false,
      interactive: false,
      pauseOffscreen: false,
      outline: styles.outline,
      shadow: false,
    });
    ctrlRef.current = ctrl;

    const widthPx = SPRITE_SIZE[0] * SPRITE_SCALE;
    const heightPx = SPRITE_SIZE[1] * SPRITE_SCALE;

    const getPerchAnchorX = () =>
      (wrapper.parentElement?.clientWidth ?? document.documentElement.clientWidth) -
      PERCH_RIGHT_OFFSET;
    const getPerchHangLen = () =>
      window.innerWidth < 460 ? PERCH_HANG_LEN_COMPACT : PERCH_HANG_LEN;

    let perchAnchorX = getPerchAnchorX();
    let perchHangLen = getPerchHangLen();
    let mouseX = perchAnchorX;
    let mouseY = perchHangLen;
    let posX = perchAnchorX;
    let posY = perchHangLen;
    let lastMoveTime = performance.now();

    let phase: Phase = 'perched';
    let phaseStart = 0;
    let startX = posX;
    let startY = posY;
    let anchorX = mouseX;
    let anchorY = mouseY;
    let destX = posX;
    let destY = posY;
    let swingMs = 950;
    let arcSag = 40;
    let facing: 1 | -1 = 1;
    let dropStartRoll = Math.PI;
    let dropStartPitch = -0.22;
    let returnStartYaw = -0.22;
    let returnStartPitch = 0;
    let returnStartRoll = 0;
    let returnMs = RETURN_MIN_MS;

    let curYaw = -0.22;
    let curPitch = -0.22;
    let curRoll = Math.PI;
    let targetYaw = -0.22;
    let lastRenderedYaw = curYaw;
    let lastRenderedPitch = curPitch;
    let lastRenderedRoll = curRoll;

    wrapper.style.opacity = '1';
    wrapper.style.transform = `translate3d(${posX - widthPx / 2}px, ${posY - heightPx / 2}px, 0)`;

    const hideWeb = () => {
      webGroup.style.opacity = '0';
      webDot.style.opacity = '0';
    };

    const drawWeb = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      cx: number,
      cy: number,
      showAnchor: boolean
    ) => {
      const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      webOutline.setAttribute('d', d);
      webCore.setAttribute('d', d);
      webGroup.style.opacity = '1';
      if (showAnchor) {
        webDot.setAttribute('cx', x2.toFixed(1));
        webDot.setAttribute('cy', y2.toFixed(1));
        webDot.style.opacity = '1';
      } else {
        webDot.style.opacity = '0';
      }
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      lastMoveTime = performance.now();
    };

    const onResize = () => {
      perchAnchorX = getPerchAnchorX();
      perchHangLen = getPerchHangLen();
    };

    activateRef.current = () => {
      if (!CURSOR_FOLLOW_ENABLED) return;
      if (phase !== 'perched') return;
      if (!window.matchMedia('(min-width: 1120px)').matches) return;
      posX -= window.scrollX;
      posY -= window.scrollY;
      wrapper.style.position = 'fixed';
      wrapper.style.transform = `translate3d(${posX - widthPx / 2}px, ${posY - heightPx / 2}px, 0)`;
      webSvg.style.position = 'fixed';
      webSvg.style.height = '100%';

      if (prefersReduced) {
        phase = 'idle';
        phaseRef.current = 'idle';
        hideWeb();
        curPitch = 0;
        curRoll = 0;
        const themeStyles = getThemeStyles(isDarkRef.current);
        ctrl.update({
          volume: standVol,
          shadow: themeStyles.shadow,
          yaw: curYaw,
          pitch: 0,
          roll: 0,
        });
        setIsFollowing(true);
        return;
      }

      startX = posX;
      startY = posY;
      dropStartRoll = curRoll;
      dropStartPitch = curPitch;
      phase = 'dropping';
      phaseRef.current = 'dropping';
      phaseStart = performance.now();
      hideWeb();
      setIsFollowing(true);
    };

    recallRef.current = () => {
      if (phase === 'perched' || phase === 'returning') return;

      if (prefersReduced) {
        phase = 'perched';
        phaseRef.current = 'perched';
        posX = perchAnchorX;
        posY = perchHangLen;
        curYaw = -0.22;
        curPitch = -0.22;
        curRoll = Math.PI;
        wrapper.style.position = 'absolute';
        wrapper.style.transform = `translate3d(${posX - widthPx / 2}px, ${posY - heightPx / 2}px, 0)`;
        webSvg.style.position = 'absolute';
        webSvg.style.height = '180px';
        ctrl.update({
          volume: standVol,
          shadow: false,
          yaw: curYaw,
          pitch: curPitch,
          roll: curRoll,
        });
        lastRenderedYaw = curYaw;
        lastRenderedPitch = curPitch;
        lastRenderedRoll = curRoll;
        setIsFollowing(false);
        return;
      }

      startX = posX;
      startY = posY;
      returnStartYaw = curYaw;
      returnStartPitch = curPitch;
      returnStartRoll = curRoll;
      const targetX = perchAnchorX - window.scrollX;
      const targetY = perchHangLen - window.scrollY;
      const travelDist = Math.hypot(targetX - startX, targetY - startY);
      returnMs = clamp(travelDist * 2.4, RETURN_MIN_MS, RETURN_MAX_MS);
      phase = 'returning';
      phaseRef.current = 'returning';
      phaseStart = performance.now();
      ctrl.update({
        volume: swingVol,
        shadow: false,
        yaw: curYaw,
        pitch: curPitch,
        roll: curRoll,
      });
      lastRenderedYaw = curYaw;
      lastRenderedPitch = curPitch;
      lastRenderedRoll = curRoll;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        recallRef.current?.();
      }
    };

    if (CURSOR_FOLLOW_ENABLED) {
      window.addEventListener('mousemove', onMove, { passive: true });
      window.addEventListener('keydown', onKeyDown);
    }
    window.addEventListener('resize', onResize, { passive: true });

    let rafId = 0;

    const tick = (now: number) => {
      if (phase === 'perched') {
        const sway = prefersReduced ? 0 : Math.sin(now * 0.0018) * 0.075;
        posX = perchAnchorX + Math.sin(sway) * 42;
        posY = perchHangLen;
        curYaw = -0.22 + sway * 0.35;
        curPitch = -0.22;
        curRoll = Math.PI + sway;

        const [bootX, bootY] = projectVoxelToScreen(
          standVol,
          PERCH_BOOT_VOXEL,
          posX,
          posY,
          curYaw,
          curPitch,
          curRoll
        );
        const midX = (bootX + perchAnchorX) * 0.5 + Math.sin(sway) * 4;
        const midY = bootY * 0.5;
        drawWeb(bootX, bootY, perchAnchorX, -2, midX, midY, false);
      } else if (phase === 'dropping') {
        const elapsed = now - phaseStart;
        const t = clamp(elapsed / DROP_MS, 0, 1);
        const eased = easeOutCubic(t);

        posX = startX;
        posY = startY + eased * PERCH_DROP_PX;
        curRoll = dropStartRoll * (1 - eased);
        curPitch = dropStartPitch * (1 - eased);
        curYaw = -0.22 * (1 - eased) - 0.15 * eased;

        if (t >= 1) {
          curRoll = 0;
          curPitch = 0;
          phase = 'idle';
          phaseRef.current = 'idle';
          lastMoveTime = now;
          const themeStyles = getThemeStyles(isDarkRef.current);
          ctrl.update({
            volume: standVol,
            shadow: themeStyles.shadow,
            yaw: curYaw,
            pitch: 0,
            roll: 0,
          });
          lastRenderedYaw = curYaw;
          lastRenderedPitch = 0;
          lastRenderedRoll = 0;
        }
      } else if (phase === 'returning') {
        const elapsed = now - phaseStart;
        const t = clamp(elapsed / returnMs, 0, 1);
        const eased = easeInOutSine(t);
        const targetX = perchAnchorX - window.scrollX;
        const targetY = perchHangLen - window.scrollY;
        const ceilY = -window.scrollY - 2;

        posX = startX + (targetX - startX) * eased;
        posY = startY + (targetY - startY) * eased;
        curYaw = returnStartYaw + (-0.22 - returnStartYaw) * eased;
        curPitch = returnStartPitch + (-0.22 - returnStartPitch) * eased;
        curRoll = returnStartRoll + (Math.PI - returnStartRoll) * eased;

        const [handX, handY] = projectVoxelToScreen(
          swingVol,
          SPIDEY_HAND_VOXELS.swing,
          posX,
          posY,
          curYaw,
          curPitch,
          curRoll
        );
        const midX = (handX + targetX) * 0.5;
        const midY = (handY + ceilY) * 0.5;
        drawWeb(handX, handY, targetX, ceilY, midX, midY, false);

        if (t >= 1) {
          phase = 'perched';
          phaseRef.current = 'perched';
          posX = perchAnchorX;
          posY = perchHangLen;
          curYaw = -0.22;
          curPitch = -0.22;
          curRoll = Math.PI;
          wrapper.style.position = 'absolute';
          webSvg.style.position = 'absolute';
          webSvg.style.height = '180px';
          ctrl.update({
            volume: standVol,
            shadow: false,
            yaw: curYaw,
            pitch: curPitch,
            roll: curRoll,
          });
          lastRenderedYaw = curYaw;
          lastRenderedPitch = curPitch;
          lastRenderedRoll = curRoll;
          const [bootX, bootY] = projectVoxelToScreen(
            standVol,
            PERCH_BOOT_VOXEL,
            posX,
            posY,
            curYaw,
            curPitch,
            curRoll
          );
          drawWeb(bootX, bootY, perchAnchorX, -2, (bootX + perchAnchorX) * 0.5, bootY * 0.5, false);
          setIsFollowing(false);
        }
      } else if (phase === 'idle') {
        const dx = mouseX - posX;
        const dy = mouseY - posY;
        const dist = Math.hypot(dx, dy);
        const cursorStopped = now - lastMoveTime >= IDLE_DELAY_MS;

        if (!prefersReduced && cursorStopped && dist > FOLLOW_DISTANCE + 8) {
          anchorX = mouseX;
          anchorY = mouseY;
          startX = posX;
          startY = posY;
          destX = anchorX - (dx / dist) * FOLLOW_DISTANCE;
          destY = anchorY - (dy / dist) * FOLLOW_DISTANCE;

          const travelDist = Math.hypot(destX - startX, destY - startY);
          facing = dx >= 0 ? 1 : -1;
          targetYaw = clamp((-dx / 120) * 0.95, -0.95, 0.95);
          swingMs = clamp(travelDist * 3.0, 950, 1850);
          const rawSag = clamp(travelDist * 0.2, 16, 92);
          const maxY = Math.max(startY, destY);
          arcSag = maxY + rawSag > window.innerHeight - 36 ? -rawSag * 0.7 : rawSag;

          phase = 'shooting';
          phaseRef.current = 'shooting';
          phaseStart = now;
        }
      } else if (phase === 'shooting') {
        const elapsed = now - phaseStart;
        const shootT = clamp(elapsed / SHOOT_MS, 0, 1);
        const eased = easeOutCubic(shootT);

        curYaw += (targetYaw - curYaw) * 0.28;
        curPitch += (0.08 * eased - curPitch) * 0.28;
        curRoll += (-0.1 * facing * eased - curRoll) * 0.28;

        const [handX, handY] = projectVoxelToScreen(
          standVol,
          SPIDEY_HAND_VOXELS.stand,
          posX,
          posY,
          curYaw,
          curPitch,
          curRoll
        );
        const tipX = handX + (anchorX - handX) * eased;
        const tipY = handY + (anchorY - handY) * eased;
        const segDx = tipX - handX;
        const segDy = tipY - handY;
        const segLen = Math.hypot(segDx, segDy);
        const nx = segLen > 0.001 ? -segDy / segLen : 0;
        const ny = segLen > 0.001 ? segDx / segLen : 1;
        const whip =
          Math.sin(shootT * Math.PI * 2.5) * (1 - shootT * 0.72) * Math.min(28, segLen * 0.16);
        const gravSag = Math.min(20, segLen * 0.09) * Math.sin(shootT * Math.PI * 0.85);
        const cx = (handX + tipX) * 0.5 + nx * whip;
        const cy = (handY + tipY) * 0.5 + ny * whip + gravSag;
        drawWeb(handX, handY, tipX, tipY, cx, cy, shootT >= 0.92);

        if (elapsed >= SHOOT_MS) {
          phase = 'swinging';
          phaseRef.current = 'swinging';
          phaseStart = now;
          curYaw = targetYaw;
          curPitch = 0.08;
          curRoll = 0.32 * facing;
          ctrl.update({
            volume: swingVol,
            shadow: false,
            yaw: curYaw,
            pitch: curPitch,
            roll: curRoll,
          });
          lastRenderedYaw = curYaw;
          lastRenderedPitch = curPitch;
          lastRenderedRoll = curRoll;
        }
      } else if (phase === 'swinging') {
        const elapsed = now - phaseStart;
        const t = clamp(elapsed / swingMs, 0, 1);
        const eased = easeInOutSine(t);

        posX = startX + (destX - startX) * eased;
        posY = startY + (destY - startY) * eased + Math.sin(Math.PI * t) * arcSag;

        curYaw = targetYaw;
        curPitch = 0.14 * Math.sin(Math.PI * t);
        curRoll = Math.cos(Math.PI * t) * 0.32 * facing;

        const [handX, handY] = projectVoxelToScreen(
          swingVol,
          SPIDEY_HAND_VOXELS.swing,
          posX,
          posY,
          curYaw,
          curPitch,
          curRoll
        );
        const segDx = anchorX - handX;
        const segDy = anchorY - handY;
        const segLen = Math.hypot(segDx, segDy);
        const nx = segLen > 0.001 ? -segDy / segLen : 0;
        const ny = segLen > 0.001 ? segDx / segLen : 1;
        const horizRatio = segLen > 0.001 ? Math.abs(segDx) / segLen : 0;
        const tension = Math.sin(Math.PI * t);
        const slack = Math.min(54, Math.max(10, segLen * 0.18)) * (1 - 0.55 * tension);
        const twang = Math.sin(t * Math.PI * 5.5) * Math.exp(-t * 3.6) * Math.min(18, segLen * 0.09);
        const sideBow =
          (1 - horizRatio) * Math.min(18, segLen * 0.09) * facing * (1 - tension * 0.45);
        const cx = (handX + anchorX) * 0.5 + nx * twang + sideBow;
        const cy = (handY + anchorY) * 0.5 + ny * twang + slack * (0.45 + 0.55 * horizRatio);
        drawWeb(handX, handY, anchorX, anchorY, cx, cy, true);

        if (t >= 1) {
          posX = destX;
          posY = destY;
          curPitch = 0;
          curRoll = 0;
          hideWeb();
          phase = 'idle';
          phaseRef.current = 'idle';
          lastMoveTime = now;

          const themeStyles = getThemeStyles(isDarkRef.current);
          ctrl.update({
            volume: standVol,
            shadow: themeStyles.shadow,
            yaw: curYaw,
            pitch: 0,
            roll: 0,
          });
          lastRenderedYaw = curYaw;
          lastRenderedPitch = 0;
          lastRenderedRoll = 0;
        }
      }

      wrapper.style.transform = `translate3d(${posX - widthPx / 2}px, ${posY - heightPx / 2}px, 0)`;

      if (
        Math.abs(curYaw - lastRenderedYaw) > 0.0005 ||
        Math.abs(curPitch - lastRenderedPitch) > 0.0005 ||
        Math.abs(curRoll - lastRenderedRoll) > 0.0005
      ) {
        ctrl.setPose({ yaw: curYaw, pitch: curPitch, roll: curRoll });
        lastRenderedYaw = curYaw;
        lastRenderedPitch = curPitch;
        lastRenderedRoll = curRoll;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      activateRef.current = null;
      recallRef.current = null;
      hideWeb();
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, []);

  useEffect(() => {
    isDarkRef.current = isDark;
    if (!ctrlRef.current) return;
    const styles = getThemeStyles(isDark);
    const airborne =
      phaseRef.current === 'perched' ||
      phaseRef.current === 'dropping' ||
      phaseRef.current === 'swinging' ||
      phaseRef.current === 'returning';
    ctrlRef.current.update({
      outline: styles.outline,
      shadow: airborne ? false : styles.shadow,
    });
  }, [isDark]);

  const handleActivate = () => {
    if (!CURSOR_FOLLOW_ENABLED) return;
    activateRef.current?.();
  };

  const handleRecall = () => {
    if (!CURSOR_FOLLOW_ENABLED) return;
    recallRef.current?.();
  };

  return (
    <>
      <svg
        ref={webSvgRef}
        aria-hidden="true"
        className={`spidey-layer ${
          isFollowing ? 'fixed inset-0 h-full' : 'absolute top-0 left-0 h-[180px]'
        } z-[2147483647] w-full pointer-events-none overflow-visible transition-opacity duration-200`}
      >
        <g ref={webGroupRef} style={{ opacity: 0 }}>
          <path
            ref={webOutlineRef}
            fill="none"
            stroke={isDark ? 'rgba(9, 9, 11, 0.55)' : 'rgba(24, 24, 27, 0.35)'}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            ref={webCoreRef}
            fill="none"
            stroke={isDark ? '#F4F4F5' : '#FFFFFF'}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle
            ref={webDotRef}
            r="2.4"
            fill={isDark ? '#F4F4F5' : '#FFFFFF'}
            stroke={isDark ? 'rgba(9, 9, 11, 0.55)' : 'rgba(24, 24, 27, 0.35)'}
            strokeWidth="1"
            style={{ opacity: 0 }}
          />
        </g>
      </svg>

      {CURSOR_FOLLOW_ENABLED && (
        <button
          type="button"
          onClick={isFollowing ? handleRecall : handleActivate}
          aria-label={
            isFollowing
              ? 'Press Escape or click to send Spidey back'
              : 'Click to make Spidey follow your cursor'
          }
          className="spidey-layer hidden min-[1120px]:flex absolute top-[54px] right-[140px] z-[2147483647] items-center gap-1.5 text-right select-none cursor-pointer transition-opacity duration-300 group"
        >
          <span className="font-hand text-[20px] leading-[1.05] text-zinc-600 dark:text-zinc-300 group-hover:text-zinc-950 dark:group-hover:text-zinc-50 -rotate-6 inline-block transition-colors whitespace-nowrap">
            {isFollowing ? (
              <>
                press esc to send
                <br />
                spidey back
              </>
            ) : (
              <>
                click here to make
                <br />
                spidey follow you
              </>
            )}
          </span>
          {!isFollowing && (
            <svg
              width="38"
              height="24"
              viewBox="0 0 38 24"
              fill="none"
              aria-hidden="true"
              className="text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition-colors shrink-0 mt-1"
            >
              <path
                d="M2 8 C 12 4, 24 8, 34 16"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M28 17 L 35 17 L 33 10"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      )}

      {CURSOR_FOLLOW_ENABLED && !isFollowing && (
        <button
          type="button"
          onClick={handleActivate}
          aria-label="Release Spidey to follow your cursor"
          title="Click to make Spidey follow you"
          className="spidey-layer hidden min-[1120px]:block absolute top-[42px] right-[74px] w-[60px] h-[58px] z-[2147483647] cursor-pointer bg-transparent"
        />
      )}

      <div
        ref={wrapperRef}
        aria-hidden="true"
        className={`spidey-layer ${
          isFollowing ? 'fixed' : 'absolute'
        } top-0 left-0 z-[2147483647] pointer-events-none opacity-0 will-change-transform transition-opacity duration-200`}
      >
        <canvas ref={canvasRef} className="ply2d-canvas" />
      </div>
    </>
  );
}
