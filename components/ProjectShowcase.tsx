'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExternalLink, Github } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PlyArtifactId } from '@/lib/plyArtifacts';
import { PlyArtifact } from './PlyArtifact';
import { useMinWidth } from '@/lib/useMinWidth';

interface ProjectData {
  id: PlyArtifactId & ('once' | 'relay' | 'gloo' | 'dailylog');
  number: string;
  title: string;
  tagline: string;
  sourceUrl: string;
  stack: string[];
  description: string[];
}

const PROJECTS: ProjectData[] = [
  {
    id: 'once',
    number: '01',
    title: 'Once',
    tagline: 'AI-powered RPG-style story writing app',
    sourceUrl: 'https://github.com/shubham-021/once',
    stack: ['Next.js', 'TypeScript', 'Hono', 'Neo4j', 'Qdrant', 'Better-Auth', 'Drizzle', 'Bun'],
    description: [
      'Once is a co-writer for long-form stories. You bring the plot, world, and protagonist, and it tracks character location, health, energy, traits, and inventory as you write.',
      'Story state lives in Neo4j for entity relationships and Qdrant for semantic scene recall, so long stories keep their continuity.',
      'Each scene is saved as a draft in a modular editor where you can edit manually, request AI revisions, or both.',
    ],
  },
  {
    id: 'relay',
    number: '02',
    title: 'Relay',
    tagline: 'Private media streaming hub with a local companion daemon',
    sourceUrl: 'https://github.com/shubham-021/relay',
    stack: ['Next.js', 'React 19', 'TypeScript', 'Bun', 'SQLite', 'Tailwind', 'Zustand', 'MPV'],
    description: [
      'Relay combines multiple TorBox debrid accounts into one media catalog. It parses scene release names, pulls metadata from TMDB, and checks cloud cache availability across 10+ torrent indexers.',
      'Uses a small local companion daemon (relay-aemond) to skip browser codec limits and stream straight to native players like MPV or VLC with hardware-accelerated 4K HDR playback and watch progress sync.',
      'Includes a built-in search aggregator across those indexers with one-click cloud caching and playback.',
    ],
  },
  {
    id: 'gloo',
    number: '03',
    title: 'Gloo',
    tagline: 'Terminal AI assistant for developers',
    sourceUrl: 'https://github.com/shubham-021/gloo',
    stack: ['Node.js', 'TypeScript', 'Ink', 'Commander', 'Zod'],
    description: [
      'Gloo runs an AI assistant right in your terminal. Ask questions, get code help, read files, and search the web without leaving the command line.',
      'Works with multiple AI providers, remembers past conversations, and switches between chat, plan, and build modes.',
      'Built with Ink, with saved session history and local file context.',
    ],
  },
  {
    id: 'dailylog',
    number: '04',
    title: 'DailyLog',
    tagline: 'News aggregator with date search and AI summaries',
    sourceUrl: 'https://github.com/shubham-021/dailyLog-v2',
    stack: ['Next.js', 'TypeScript', 'Hono', 'Vercel AI SDK', 'Drizzle', 'Bun'],
    description: [
      'DailyLog collects news articles from different sources by date, so you can browse what was published on a specific day or date range without opening a dozen tabs.',
      'Articles are organized by provider and categories. When you don\'t feel like reading the full thing, you can get an AI summary or chat with AI over any article.',
    ],
  },
];

export default function ProjectShowcase() {
  const [selectedProjectId, setSelectedProjectId] = useState<ProjectData['id']>('relay');
  const isWide = useMinWidth(960);

  const activeProject = PROJECTS.find((p) => p.id === selectedProjectId) ?? PROJECTS[0];

  return (
    <section
      id="work"
      className="py-16 sm:py-24 lg:py-28 border-t border-zinc-200/50 dark:border-zinc-800/60"
    >
      <div className="flex flex-col gap-3 mb-9 sm:mb-12 lg:mb-16">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500">
          <span className="size-1.5 rounded-full bg-[#B8525C] dark:bg-[#C94D59]" />
          <span>02 / Work</span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
          Selected{' '}
          <span className="font-serif italic font-normal text-zinc-500 dark:text-zinc-400">
            projects
          </span>
          .
        </h2>
      </div>

      <div
        className={
          isWide
            ? 'grid grid-cols-[0.82fr_1.38fr] gap-12 lg:gap-16 items-start'
            : 'flex flex-col gap-8'
        }
      >
        <div className="flex flex-col gap-10 min-w-0">
          <div
            className={cn(
              isWide
                ? 'flex flex-col border-t border-zinc-200/70 dark:border-zinc-800/70'
                : 'flex flex-row flex-nowrap items-stretch gap-5 sm:gap-7 overflow-x-auto border-b border-zinc-200/70 dark:border-zinc-800/70 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
            )}
          >
            {PROJECTS.map((p) => {
              const isSelected = p.id === selectedProjectId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedProjectId(p.id)}
                  className={cn(
                    'group relative text-left cursor-pointer transition-colors',
                    isWide
                      ? 'py-4 px-2 border-b border-zinc-200/70 dark:border-zinc-800/70 flex items-baseline justify-between gap-4'
                      : 'shrink-0 whitespace-nowrap pb-3 pt-1 px-0.5 flex items-baseline gap-2',
                    isSelected
                      ? 'text-zinc-950 dark:text-zinc-50'
                      : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="activeProjectAccent"
                      className={cn(
                        'absolute left-0 bottom-[-1px] h-[2px] bg-[#4668A8] dark:bg-[#527ED1]',
                        isWide ? 'w-16' : 'right-0'
                      )}
                      transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                    />
                  )}
                  <div className="flex items-baseline gap-2.5 sm:gap-3 min-w-0">
                    <span className="font-mono text-[11px] opacity-60">{p.number}</span>
                    <span
                      className={cn(
                        'text-xl sm:text-2xl lg:text-[26px] tracking-tight transition-all',
                        isSelected ? 'font-serif italic' : 'font-sans font-medium'
                      )}
                    >
                      {p.title}
                    </span>
                  </div>
                  {isWide && (
                    <span className="font-mono text-[10px] opacity-50 truncate max-w-[140px]">
                      {p.stack[0]} · {p.stack[1]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {isWide && (
            <div className="flex items-center justify-center min-h-[225px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProject.id}
                  initial={{ opacity: 0, scale: 0.94, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -6 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                >
                  <PlyArtifact
                    artifact={activeProject.id}
                    size={[38, 36]}
                    scale={6}
                    autoSpin={0.32}
                    defaultYaw={0.7}
                    label={`Interactive 2.5D voxel model for ${activeProject.title}`}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          <motion.article
            key={activeProject.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'flex flex-col gap-6 sm:gap-7',
              isWide ? 'lg:pt-2 max-w-[58ch]' : 'w-full'
            )}
          >
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-zinc-200/70 dark:border-zinc-800/70">
              <div>
                <span className="font-mono text-[11px] text-[#9E3F48] dark:text-[#C94D59] block mb-1.5">
                  Project {activeProject.number}
                </span>
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-medium tracking-tight text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
                  <span>{activeProject.title}</span>
                  {!isWide && (
                    <PlyArtifact
                      artifact={activeProject.id}
                      size={[38, 36]}
                      scale={2}
                      autoSpin={0.32}
                      defaultYaw={0.7}
                      label={`Interactive 2.5D voxel model for ${activeProject.title}`}
                      className="inline-flex shrink-0 -my-2"
                      canvasClassName="h-[46px] sm:h-[56px] w-auto"
                    />
                  )}
                </h3>
                <p className="text-xs sm:text-sm font-mono text-zinc-500 mt-1.5">
                  {activeProject.tagline}
                </p>
              </div>

              <a
                href={activeProject.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-zinc-300/80 dark:border-zinc-700 font-mono text-xs text-zinc-700 dark:text-zinc-300 hover:border-zinc-900 dark:hover:border-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
              >
                <Github className="size-3.5" />
                <span>Source</span>
                <ExternalLink className="size-3 opacity-60" />
              </a>
            </div>

            <div className="space-y-4 font-sans text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed font-light">
              {activeProject.description.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            <div className="pt-5 border-t border-zinc-200/50 dark:border-zinc-800/50 flex flex-wrap gap-x-2.5 gap-y-1.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {activeProject.stack.map((tech, i) => (
                <span key={tech}>
                  {tech}
                  {i < activeProject.stack.length - 1 && (
                    <span className="ml-2.5 text-zinc-300 dark:text-zinc-700">·</span>
                  )}
                </span>
              ))}
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </section>
  );
}
