'use client';

import { forwardRef, useImperativeHandle, useMemo, useRef, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { SpriteStack, type SpriteStackHandle } from 'ply2d/react';
import 'ply2d/style.css';
import { getPlyArtifactVolume, type PlyArtifactId } from '@/lib/plyArtifacts';

const emptySubscribe = () => () => {};

export interface PlyArtifactHandle {
  explode: (strength?: number) => void;
  reset: () => void;
}

interface PlyArtifactProps {
  artifact: PlyArtifactId;
  scale?: number;
  size?: [number, number] | number;
  autoSpin?: boolean | number;
  defaultYaw?: number;
  squash?: number;
  className?: string;
  canvasClassName?: string;
  label?: string;
  onExplode?: () => void;
}

export const PlyArtifact = forwardRef<PlyArtifactHandle, PlyArtifactProps>(
  function PlyArtifact(
    {
      artifact,
      scale = 5,
      size,
      autoSpin = 0.28,
      defaultYaw = 0.62,
      squash = 0.66,
      className = '',
      canvasClassName = 'max-w-full h-auto',
      label,
      onExplode,
    },
    ref
  ) {
    const stackRef = useRef<SpriteStackHandle>(null);
    const { resolvedTheme } = useTheme();
    const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
    const isDark = mounted ? resolvedTheme === 'dark' : true;

    const volume = useMemo(() => getPlyArtifactVolume(artifact), [artifact]);

    useImperativeHandle(ref, () => ({
      explode: (strength = 1.0) => stackRef.current?.explode(strength),
      reset: () => stackRef.current?.reset(),
    }));

    const outlineConfig = useMemo(
      () =>
        isDark
          ? { color: '#09090b', crease: [18, 18, 22, 191] as [number, number, number, number] }
          : { color: '#27272a', crease: [39, 39, 42, 115] as [number, number, number, number] },
      [isDark]
    );

    const shadowConfig = useMemo(
      () =>
        isDark
          ? {
              near: [0, 0, 0, 118] as [number, number, number, number],
              far: [0, 0, 0, 31] as [number, number, number, number],
              dither: true,
            }
          : {
              near: [24, 24, 27, 56] as [number, number, number, number],
              far: [24, 24, 27, 10] as [number, number, number, number],
              dither: true,
            },
      [isDark]
    );

    return (
      <div
        className={`relative ${className.includes('inline-flex') ? '' : 'flex '}items-center justify-center ${className}`}
        onClick={() => onExplode?.()}
      >
        <SpriteStack
          ref={stackRef}
          src={volume}
          scale={scale}
          size={size}
          squash={squash}
          autoSpin={autoSpin}
          defaultYaw={defaultYaw}
          outline={outlineConfig}
          shadow={shadowConfig}
          interactive={{
            drag: true,
            tilt: true,
            light: true,
            shatter: true,
            keyboard: true,
          }}
          aria-label={label ?? `Interactive 2.5D voxel ${artifact} sculpture`}
          className={canvasClassName}
        />
      </div>
    );
  }
);
