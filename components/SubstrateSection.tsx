'use client';

import React, { useRef, useState } from 'react';
import {
  Layers,
  Cpu,
  Terminal,
  Database,
  Binary,
  Network,
  Code2,
  BrainCircuit,
  ListTree,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PlyArtifact, type PlyArtifactHandle } from './PlyArtifact';
import { SubstrateStoryCanvas } from './SubstrateStoryCanvas';
import { useMinWidth } from '@/lib/useMinWidth';

interface SubstrateItem {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  layer: number;
}

const SUBSTRATE_MODULES: SubstrateItem[] = [
  { id: 'os', name: 'Operating System', icon: Layers, layer: 2 },
  { id: 'coa', name: 'COA', icon: Cpu, layer: 0 },
  { id: 'dbms', name: 'DBMS', icon: Database, layer: 3 },
  { id: 'toc', name: 'Theory of Computation', icon: Binary, layer: 4 },
  { id: 'c', name: 'C', icon: Code2, layer: 1 },
  { id: 'ds', name: 'Data Structures', icon: ListTree, layer: 3 },
  { id: 'algo', name: 'Algorithms', icon: BrainCircuit, layer: 3 },
  { id: 'cn', name: 'Computer Networks', icon: Network, layer: 2 },
  { id: 'cd', name: 'Compiler Design', icon: Terminal, layer: 4 },
];

export default function SubstrateSection() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const cubeRef = useRef<PlyArtifactHandle>(null);
  const isWide = useMinWidth(960);
  const activeLayer = hoveredId
    ? (SUBSTRATE_MODULES.find((m) => m.id === hoveredId)?.layer ?? null)
    : null;

  return (
    <section
      id="substrate"
      className="py-16 sm:py-24 lg:py-28 border-t border-zinc-200/50 dark:border-zinc-800/60"
    >
      <div
        className={
          isWide
            ? 'grid grid-cols-[1.2fr_1fr] gap-8 lg:gap-12 items-center'
            : 'flex flex-col gap-8'
        }
      >
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500">
              <span className="size-1.5 rounded-full bg-[#4668A8] dark:bg-[#527ED1]" />
              <span>03 / Substrate</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-medium tracking-tight text-zinc-950 dark:text-zinc-50 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>
                Core{' '}
                <span className="font-serif italic font-normal text-zinc-500 dark:text-zinc-400">
                  fundamentals
                </span>
                .
              </span>
              {!isWide && (
                <PlyArtifact
                  ref={cubeRef}
                  artifact="substrate"
                  size={[76, 76]}
                  scale={2}
                  autoSpin={0.22}
                  defaultYaw={0.55}
                  label="5-layer CS fundamentals voxel cube separating hardware, C, OS, DBMS, and compilers"
                  className="inline-flex shrink-0 -my-2"
                  canvasClassName="h-[48px] sm:h-[60px] w-auto"
                />
              )}
            </h2>
          </div>

          <p className="pl-4 border-l-2 border-[#B8525C]/60 dark:border-[#C94D59]/60 font-mono text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-[60ch]">
            Qualified GATE (Graduate Aptitude Test in Engineering) in Computer Science &amp; Information Technology in 2024 (IISc Bangalore) and 2025 (IIT Roorkee).
          </p>

          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 gap-x-5 sm:gap-x-6 gap-y-0.5 border-t border-zinc-200/60 dark:border-zinc-800/60 pt-1">
            {SUBSTRATE_MODULES.map((mod) => {
              const Icon = mod.icon;
              const isActive = hoveredId === mod.id;
              return (
                <div
                  key={mod.id}
                  onMouseEnter={() => {
                    setHoveredId(mod.id);
                    cubeRef.current?.explode(0.65);
                  }}
                  onMouseLeave={() => setHoveredId(null)}
                  className={cn(
                    'py-3.5 border-b transition-colors cursor-default flex items-center gap-3',
                    isActive
                      ? 'border-[#4668A8] dark:border-[#527ED1] text-zinc-950 dark:text-zinc-50'
                      : 'border-zinc-200/60 dark:border-zinc-800/60 text-zinc-700 dark:text-zinc-300'
                  )}
                >
                  <Icon
                    className={cn(
                      'size-4 shrink-0 transition-colors',
                      isActive
                        ? 'text-[#4668A8] dark:text-[#527ED1]'
                        : 'text-zinc-400 dark:text-zinc-500'
                    )}
                  />
                  <span className="text-sm font-sans font-medium truncate">{mod.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {isWide && (
          <div className="pointer-events-none flex items-center justify-center">
            <SubstrateStoryCanvas
              activeLayer={activeLayer}
              className="w-full max-w-[440px] h-auto block"
            />
          </div>
        )}
      </div>
    </section>
  );
}
