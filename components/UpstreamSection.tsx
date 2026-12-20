'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  GitPullRequest,
  GitMerge,
  GitPullRequestClosed,
  ExternalLink,
  ChevronDown,
  GitCommit,
} from 'lucide-react';
import contributions from '@/lib/Contributions';
import GitHubContributionChart from './GithubContributionChart';

export default function UpstreamSection() {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  return (
    <section
      id="upstream"
      className="py-[22px] sm:py-[26px] lg:py-[30px]"
    >
      <div className="flex flex-col gap-2 mb-4 sm:mb-5">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
          Open source{' '}
          <span className="font-serif italic font-normal text-zinc-500 dark:text-zinc-400">
            contributions
          </span>
          .
        </h2>
      </div>

      <div className="flex flex-col gap-5 sm:gap-6">
        <div className="p-3.5 sm:p-5 rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-[#fdf9ec]/55 dark:bg-zinc-950/45 backdrop-blur-md flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <GitCommit className="size-4 text-zinc-500 dark:text-zinc-400" />
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                GitHub Activity
              </span>
              <span className="hidden sm:inline text-xs font-mono text-zinc-400 dark:text-zinc-500">
                @shubham-021
              </span>
            </div>
            <a
              href="https://github.com/shubham-021"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 inline-flex items-center gap-1 transition-colors"
            >
              <span>View Profile</span>
              <ExternalLink className="size-3" />
            </a>
          </div>

          <div className="w-full py-1">
            <GitHubContributionChart username="shubham-021" />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-1">
            <h3 className="text-xl sm:text-2xl font-sans font-medium tracking-tight text-zinc-900 dark:text-zinc-100">
              Some of my{' '}
              <span className="font-serif italic font-normal text-zinc-500 dark:text-zinc-400">
                opensource work
              </span>
            </h3>

            <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-400 dark:text-zinc-500 shrink-0">
              {String(contributions.length).padStart(2, '0')} Listed
            </span>
          </div>

          <div className="flex flex-col gap-1">
            {contributions.map((pr) => {
              const isExpanded = expandedId === pr.id;
              return (
                <div key={pr.id}>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : pr.id)}
                    aria-expanded={isExpanded}
                    className="w-full text-left py-2.5 px-2 -mx-2 rounded-lg flex items-start justify-between gap-4 cursor-pointer group hover:bg-zinc-900/[0.025] dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      <span className="mt-1 shrink-0">
                        {pr.status === 'merged' && (
                          <GitMerge className="size-4 text-[#4668A8] dark:text-[#527ED1]" />
                        )}
                        {pr.status === 'open' && (
                          <GitPullRequest className="size-4 text-[#B8525C] dark:text-[#C94D59]" />
                        )}
                        {pr.status === 'closed' && (
                          <GitPullRequestClosed className="size-4 text-zinc-400 dark:text-zinc-500" />
                        )}
                      </span>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] mb-1">
                          <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                            {pr.repo}
                          </span>
                          <span className="text-zinc-400">{pr.issue}</span>
                          <span className="text-zinc-300 dark:text-zinc-700">·</span>
                          <span className="uppercase text-[10px] text-zinc-500">{pr.status}</span>
                        </div>
                        <h4 className="text-sm font-sans font-medium text-zinc-900 dark:text-zinc-100 leading-snug group-hover:text-zinc-950 dark:group-hover:text-white transition-colors">
                          {pr.title.trim()}
                        </h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 text-zinc-400 mt-1">
                      <span className="text-xs font-mono hidden sm:inline">{pr.date}</span>
                      <motion.span
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronDown className="size-4" />
                      </motion.span>
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        key={`content-${pr.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pl-7 pb-3 pr-2 flex flex-col gap-2.5 max-w-[68ch]">
                          <p className="text-xs sm:text-sm font-sans text-zinc-600 dark:text-zinc-300 leading-relaxed font-light">
                            {pr.description}
                          </p>
                          <a
                            href={pr.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-900 dark:text-zinc-100 hover:underline w-fit"
                          >
                            <span>View on GitHub</span>
                            <ExternalLink className="size-3" />
                          </a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
