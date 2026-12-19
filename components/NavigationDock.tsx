'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { id: 'overview', index: '00', label: 'Overview' },
  { id: 'stack', index: '01', label: 'Stack' },
  { id: 'work', index: '02', label: 'Work' },
  { id: 'substrate', index: '03', label: 'Substrate' },
  { id: 'upstream', index: '04', label: 'Upstream' },
  { id: 'contact', index: '05', label: 'Connect' },
];

export default function NavigationDock() {
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    const handleScroll = () => {
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        setActiveSection(NAV_LINKS[NAV_LINKS.length - 1].id);
        return;
      }

      const scrollPosition = window.scrollY + window.innerHeight * 0.35;
      for (let i = NAV_LINKS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_LINKS[i].id);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(NAV_LINKS[i].id);
          break;
        }
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-52 xl:w-56 z-40 flex-col p-7 xl:p-8 border-r border-zinc-200/50 dark:border-zinc-800/50 bg-background/30 backdrop-blur-[2px]">
      <nav
        className="absolute top-1/2 -translate-y-1/2 left-7 right-7 xl:left-8 xl:right-8 flex flex-col gap-1"
        aria-label="Sections"
      >
        {NAV_LINKS.map((link) => {
          const isActive = activeSection === link.id;
          return (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollToSection(link.id)}
              className={cn(
                'relative flex items-center gap-3 py-1.5 pl-3 text-left text-xs font-mono transition-colors cursor-pointer',
                isActive
                  ? 'text-zinc-950 dark:text-zinc-50 font-medium'
                  : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="railActiveBar"
                  className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-full bg-[#9E3F48] dark:bg-[#C94D59]"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                />
              )}
              <span className="text-[10px] opacity-60">{link.index}</span>
              <span>{link.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
