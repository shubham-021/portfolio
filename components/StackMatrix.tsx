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

function TechPill({
  item,
  index,
  accent,
  duplicate = false,
}: {
  item: TechItem;
  index: number;
  accent: 'blue' | 'red';
  duplicate?: boolean;
}) {
  const [hasError, setHasError] = useState(false);
  const firstLetter = item.name.charAt(0).toUpperCase();
  const isMonochromeInvert =
    item.name === 'NextJS' || item.name === 'ExpressJS' || item.name === 'Rust';

  return (
    <div
      aria-hidden={duplicate || undefined}
      data-accent={accent}
      style={{ animationDelay: `${(index % 5) * -0.65}s` }}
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
      <div className="size-4 shrink-0 flex items-center justify-center">
        {!hasError && item.iconUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.iconUrl}
            alt={duplicate ? '' : item.name}
            className={cn(
              'size-4 object-contain opacity-90 transition-transform duration-150 group-hover:scale-110 group-hover:opacity-100',
              isMonochromeInvert && 'dark:invert'
            )}
            onError={() => setHasError(true)}
            loading="lazy"
          />
        ) : (
          <span className="font-mono text-[10px] font-semibold text-zinc-600 dark:text-zinc-400">
            {firstLetter}
          </span>
        )}
      </div>
      <span className="font-mono text-xs font-medium tracking-wide whitespace-nowrap">
        {item.name}
      </span>
    </div>
  );
}

const STACK_ROW_ONE = TECH_STACK.slice(0, 7);
const STACK_ROW_TWO = TECH_STACK.slice(7);

export default function StackMatrix() {
  return (
    <section
      id="stack"
      className="py-[22px] sm:py-[26px] lg:py-[30px]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[0.75fr_1.45fr] gap-3.5 sm:gap-4 lg:gap-8 items-center">
        <div className="flex flex-col gap-2">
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

        <div className="flex flex-col gap-2 min-w-0 w-full -mx-2 sm:mx-0">
          <div className="pixel-marquee-mask py-1">
            <div className="pixel-marquee-track pixel-marquee-left gap-4 pr-4">
              {STACK_ROW_ONE.map((item, idx) => (
                <TechPill
                  key={`r1-a-${item.name}`}
                  item={item}
                  index={idx}
                  accent={idx % 2 === 0 ? 'blue' : 'red'}
                />
              ))}
              {STACK_ROW_ONE.map((item, idx) => (
                <TechPill
                  key={`r1-b-${item.name}`}
                  item={item}
                  index={idx}
                  accent={idx % 2 === 0 ? 'blue' : 'red'}
                  duplicate
                />
              ))}
            </div>
          </div>

          <div className="pixel-marquee-mask py-1">
            <div className="pixel-marquee-track pixel-marquee-right gap-4 pr-4">
              {STACK_ROW_TWO.map((item, idx) => (
                <TechPill
                  key={`r2-a-${item.name}`}
                  item={item}
                  index={idx + 2}
                  accent={idx % 2 === 0 ? 'red' : 'blue'}
                />
              ))}
              {STACK_ROW_TWO.map((item, idx) => (
                <TechPill
                  key={`r2-b-${item.name}`}
                  item={item}
                  index={idx + 2}
                  accent={idx % 2 === 0 ? 'red' : 'blue'}
                  duplicate
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
