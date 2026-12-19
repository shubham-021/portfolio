'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Github, Twitter, Mail, ArrowDown } from 'lucide-react';
import { PlyArtifact } from './PlyArtifact';
import { useMinWidth } from '@/lib/useMinWidth';

export default function HeroEditorial() {
  const isWide = useMinWidth(960);

  return (
    <section
      id="overview"
      className="relative min-h-0 min-[960px]:min-h-[88vh] flex flex-col justify-start min-[960px]:justify-center pt-20 pb-12 sm:pt-24 sm:pb-16 min-[960px]:py-24"
    >
      <div
        className={
          isWide
            ? 'grid grid-cols-[1.3fr_0.95fr] gap-12 lg:gap-16 items-center'
            : 'flex flex-col gap-7'
        }
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-7"
        >
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-zinc-500">
            <span className="inline-flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-[#B8525C] dark:bg-[#C94D59]" />
              Shubham Singh
            </span>
            <span className="text-zinc-300 dark:text-zinc-700">/</span>
            <span>BTech CSE &apos;25</span>
            <span className="text-zinc-300 dark:text-zinc-700">/</span>
            <span>India</span>
          </div>

          <h1 className="text-[32px] sm:text-5xl xl:text-[64px] font-sans font-medium tracking-tight text-zinc-950 dark:text-zinc-50 leading-[1.06]">
            Systems, interfaces, and everything{' '}
            <span className="font-serif italic font-normal text-zinc-500 dark:text-zinc-300">
              in{' '}
              <span className="whitespace-nowrap">
                between<span className="font-sans not-italic font-medium text-zinc-950 dark:text-zinc-50">.</span>
                {!isWide && (
                  <PlyArtifact
                    artifact="hero"
                    size={[84, 80]}
                    scale={2}
                    autoSpin={0.26}
                    defaultYaw={0.62}
                    label="Interactive 2.5D workstation with hidden PCB circuit layer inside"
                    className="inline-flex align-middle ml-2 -mt-1.5"
                    canvasClassName="h-[52px] sm:h-[68px] w-auto"
                  />
                )}
              </span>
            </span>
          </h1>

          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 font-light leading-relaxed max-w-[52ch]">
            Fullstack engineer building web interfaces, native daemons, and AI tools.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a
              href="#work"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-mono text-xs font-medium hover:opacity-90 transition-opacity"
            >
              <span>View Work</span>
              <ArrowDown className="size-3.5" />
            </a>

            <div className="flex items-center gap-1.5">
              <a
                href="https://github.com/shubham-021"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="size-9 rounded-full border border-zinc-300/70 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:border-zinc-500 transition-colors"
              >
                <Github className="size-4" />
              </a>
              <a
                href="https://x.com/ShubhamArka"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X / Twitter"
                className="size-9 rounded-full border border-zinc-300/70 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:border-zinc-500 transition-colors"
              >
                <Twitter className="size-4" />
              </a>
              <a
                href="mailto:shubham.arka@gmail.com"
                aria-label="Email"
                className="size-9 rounded-full border border-zinc-300/70 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:border-zinc-500 transition-colors"
              >
                <Mail className="size-4" />
              </a>
            </div>
          </div>

          <p className="mt-4 pl-4 border-l-2 border-[#4668A8]/60 dark:border-[#527ED1]/60 font-mono text-xs text-zinc-500 dark:text-zinc-400 max-w-md leading-relaxed">
            I like knowing how things work underneath the abstraction.
          </p>
        </motion.div>

        {isWide && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-center lg:pt-4"
          >
            <PlyArtifact
              artifact="hero"
              size={[84, 80]}
              scale={7}
              autoSpin={0.26}
              defaultYaw={0.62}
              label="Interactive 2.5D workstation with hidden PCB circuit layer inside"
              className="min-h-[260px] lg:min-h-[290px]"
              canvasClassName="w-[294px] max-w-full h-auto"
            />
          </motion.div>
        )}
      </div>
    </section>
  );
}
