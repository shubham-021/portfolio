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
      className="py-[22px] sm:py-[26px] lg:py-[30px]"
    >
      <div
        className={
          isWide
            ? 'grid grid-cols-[1.2fr_1fr] gap-6 lg:gap-10 items-center'
            : 'flex flex-col gap-4'
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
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
                  canvasClassName="h-[56px] sm:h-[68px] w-auto"
                />
              )}
            </h2>
          </div>

          <p className="pl-4 border-l-2 border-[#B8525C]/60 dark:border-[#C94D59]/60 font-mono text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-[60ch]">
            Qualified GATE (Graduate Aptitude Test in Engineering) in Computer Science &amp; Information Technology in 2024 (IISc Bangalore) and 2025 (IIT Roorkee).
          </p>

          <div className="min-[960px]:hidden -mx-2 sm:mx-0">
            <div className="pixel-marquee-mask py-2">
              <div
                style={{ animationDuration: '34s' }}
                className="pixel-marquee-track pixel-marquee-left gap-4 pr-4"
              >
                {[false, true].map((duplicate) =>
                  SUBSTRATE_MODULES.map((mod, idx) => {
                    const Icon = mod.icon;
                    const accent = idx % 2 === 0 ? 'blue' : 'red';
                    return (
                      <div
                        key={`${duplicate ? 'dup' : 'main'}-${mod.id}`}
                        aria-hidden={duplicate || undefined}
                        data-accent={accent}
                        style={{ animationDelay: `${(idx % 5) * -0.65}s` }}
                        onMouseEnter={() => {
                          setHoveredId(mod.id);
                          cubeRef.current?.explode(0.65);
                        }}
                        onMouseLeave={() => setHoveredId(null)}
                        className="group pixel-pill pixel-pill-float shrink-0 inline-flex items-center gap-2.5 px-3.5 py-2 bg-[#fdf9ec]/90 dark:bg-zinc-950/90 text-zinc-800 dark:text-zinc-200 select-none cursor-default"
                      >
                        <span
                          className={cn(
                            'size-1.5 shrink-0 transition-transform duration-150 group-hover:scale-125',
                            accent === 'blue'
                              ? 'bg-[#4668A8] dark:bg-[#527ED1]'
                              : 'bg-[#9E3F48] dark:bg-[#C94D59]'
                          )}
                        />
                        <Icon
                          className={cn(
                            'size-3.5 shrink-0 transition-all duration-150 group-hover:scale-110',
                            accent === 'blue'
                              ? 'text-[#4668A8] dark:text-[#527ED1]'
                              : 'text-[#9E3F48] dark:text-[#C94D59]'
                          )}
                        />
                        <span className="font-mono text-xs font-medium tracking-wide whitespace-nowrap">
                          {mod.name}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="hidden min-[960px]:grid grid-cols-3 gap-x-5 sm:gap-x-6 gap-y-0.5">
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
                    'py-2.5 border-b transition-colors cursor-default flex items-center gap-3',
                    isActive
                      ? 'border-[#4668A8] dark:border-[#527ED1] text-zinc-950 dark:text-zinc-50'
                      : 'border-transparent text-zinc-700 dark:text-zinc-300'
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
