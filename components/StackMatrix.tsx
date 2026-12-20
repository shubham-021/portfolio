'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface TechItem {
  name: string;
  iconUrl?: string;
}

const TECH_STACK: TechItem[] = [
  { name: 'HTML', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg' },
  { name: 'CSS', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg' },
  { name: 'JS', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg' },
  { name: 'NodeJS', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg' },
  { name: 'ExpressJS', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg' },
  { name: 'Hono', iconUrl: 'https://raw.githubusercontent.com/honojs/hono/main/docs/images/hono-logo.png' },
  { name: 'ReactJS', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
  { name: 'NextJS', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg' },
  { name: 'C/ C++', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg' },
  { name: 'Rust', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/rust/rust-original.svg' },
  { name: 'TailwindCSS', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg' },
  { name: 'Linux', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linux/linux-original.svg' },
  { name: 'Docker', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg' },
  { name: 'Git', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg' },
];

function TechEntry({ item, index }: { item: TechItem; index: number }) {
  const [hasError, setHasError] = useState(false);
  const firstLetter = item.name.charAt(0).toUpperCase();
  const isMonochromeInvert =
    item.name === 'NextJS' || item.name === 'ExpressJS' || item.name === 'Rust';

  return (
    <div className="group flex items-center justify-between gap-3 py-3.5 border-b border-zinc-200/70 dark:border-zinc-800/70 transition-colors hover:border-zinc-400 dark:hover:border-zinc-600">
      <div className="flex items-center gap-3 min-w-0">
        <div className="size-6 shrink-0 flex items-center justify-center">
          {!hasError && item.iconUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.iconUrl}
              alt={item.name}
              className={cn(
                'size-5 object-contain opacity-85 group-hover:opacity-100 transition-all duration-200 group-hover:scale-110',
                isMonochromeInvert && 'dark:invert'
              )}
              onError={() => setHasError(true)}
              loading="lazy"
            />
          ) : (
            <span className="font-mono text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              {firstLetter}
            </span>
          )}
        </div>
        <span className="text-sm font-sans font-medium text-zinc-800 dark:text-zinc-200 truncate transition-transform duration-200 group-hover:translate-x-0.5">
          {item.name}
        </span>
      </div>

      <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-600 shrink-0">
        {String(index + 1).padStart(2, '0')}
      </span>
    </div>
  );
}

export default function StackMatrix() {
  return (
    <section
      id="stack"
      className="py-10 sm:py-14 lg:py-16 border-t border-zinc-200/50 dark:border-zinc-800/60"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[0.75fr_1.45fr] gap-10 lg:gap-16 items-start">
        <div className="lg:sticky lg:top-24 flex flex-col gap-3">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500">
            <span className="size-1.5 rounded-full bg-[#4668A8] dark:bg-[#527ED1]" />
            <span>01 / Technologies</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-sans font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
            Tech{' '}
            <span className="font-serif italic font-normal text-zinc-500 dark:text-zinc-400">
              stack
            </span>
            .
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 font-light max-w-[30ch] leading-relaxed">
            Languages and tools I use day to day.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 sm:gap-x-8 lg:gap-x-10 gap-y-0.5">
          {TECH_STACK.map((item, idx) => (
            <TechEntry key={item.name} item={item} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
