'use client';

import React, { useState, useCallback } from 'react';
import { Github, Twitter, Mail, Copy, Check, ArrowUp, ArrowUpRight } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function FooterEditorial() {
  const [copied, setCopied] = useState(false);

  const copyEmail = useCallback(() => {
    navigator.clipboard.writeText('shubham.arka@gmail.com');
    setCopied(true);
    confetti({
      particleCount: 30,
      spread: 55,
      origin: { y: 0.88 },
      colors: ['#B8525C', '#4668A8', '#a1a1aa'],
    });
    setTimeout(() => setCopied(false), 2000);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="contact"
      className="pt-16 pb-10 sm:pt-24 sm:pb-14 border-t border-zinc-200/50 dark:border-zinc-800/60"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.7fr] gap-8 sm:gap-10 lg:gap-16 items-end pb-10 sm:pb-14">
        <div className="flex flex-col gap-3 max-w-xl">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500">
            <span className="size-1.5 rounded-full bg-[#4668A8] dark:bg-[#527ED1]" />
            <span>05 / Connect</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-medium tracking-tight text-zinc-950 dark:text-zinc-50 leading-tight">
            Get in{' '}
            <span className="font-serif italic font-normal text-zinc-500 dark:text-zinc-400">
              touch
            </span>
            .
          </h2>
          <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 font-light leading-relaxed mt-1">
            Open to engineering roles, interesting problems, and open source work.
          </p>
        </div>

        <div className="flex flex-wrap lg:justify-end gap-3">
          <button
            type="button"
            onClick={copyEmail}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950 font-mono text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="size-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5" />
                <span>Copy Email</span>
              </>
            )}
          </button>

          <a
            href="mailto:shubham.arka@gmail.com"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-zinc-300 dark:border-zinc-700 font-mono text-xs text-zinc-800 dark:text-zinc-200 hover:border-zinc-500 transition-colors"
          >
            <Mail className="size-3.5 text-zinc-400" />
            <span>Direct Mail</span>
          </a>
        </div>
      </div>

      <div className="pt-6 border-t border-zinc-200/50 dark:border-zinc-800/50 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-zinc-500">
        <div className="hidden md:block text-[11px] text-zinc-400 dark:text-zinc-500">
          Set in Instrument Serif &amp; Geist · 2.5D sprites by ply2d
        </div>

        <div className="flex items-center gap-2">
          <a
            href="https://github.com/shubham-021"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="p-2 rounded-full border border-zinc-200/80 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
          >
            <Github className="size-4" />
          </a>
          <a
            href="https://x.com/ShubhamArka"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Twitter / X"
            className="p-2 rounded-full border border-zinc-200/80 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
          >
            <Twitter className="size-4" />
          </a>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-200/80 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
          >
            <span>Top</span>
            <ArrowUp className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="hidden min-[701px]:flex items-center justify-center gap-1.5 mt-6 pt-5 border-t border-zinc-200/40 dark:border-zinc-800/40 font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
        <span>Found a bug or inconsistency? Report it on</span>
        <a
          href="https://github.com/shubham-021/portfolio/issues"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 text-zinc-600 dark:text-zinc-300 underline underline-offset-4 decoration-zinc-300 dark:decoration-zinc-700 hover:text-[#4668A8] dark:hover:text-[#527ED1] hover:decoration-[#4668A8] dark:hover:decoration-[#527ED1] transition-colors"
        >
          <span>GitHub Issues</span>
          <ArrowUpRight className="size-3" />
        </a>
      </div>
    </footer>
  );
}
