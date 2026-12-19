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
import { cn } from '@/lib/utils';

export default function UpstreamSection() {
  const [filter, setFilter] = useState<'all' | 'merged' | 'open' | 'closed'>('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const filteredContributions = contributions.filter((c) => {
    if (filter === 'all') return true;
    return c.status === filter;
  });

  const mergedCount = contributions.filter((c) => c.status === 'merged').length;
  const openCount = contributions.filter((c) => c.status === 'open').length;

  return (
    <section
      id="upstream"
      className="py-16 sm:py-24 lg:py-28 border-t border-zinc-200/50 dark:border-zinc-800/60"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500">
            <span className="size-1.5 rounded-full bg-[#B8525C] dark:bg-[#C94D59]" />
            <span>04 / Upstream &amp; Activity</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
            Open source{' '}
            <span className="font-serif italic font-normal text-zinc-500 dark:text-zinc-400">
              contributions
            </span>
            .
          </h2>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono text-zinc-500">
          <span className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
            <span className="size-1.5 rounded-full bg-[#4668A8] dark:bg-[#527ED1]" />
            {mergedCount} Merged
          </span>
          <span className="text-zinc-300 dark:text-zinc-700">·</span>
          <span className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
            <span className="size-1.5 rounded-full bg-[#B8525C] dark:bg-[#C94D59]" />
            {openCount} In Review
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-12">
        <div className="p-4 sm:p-6 rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/45 dark:bg-zinc-950/45 backdrop-blur-md flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800/60 pb-3">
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

        <div className="flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200/70 dark:border-zinc-800/70 pb-3">
            <div>
              <h3 className="text-lg font-sans font-medium text-zinc-900 dark:text-zinc-100">
                Pull Requests &amp; Patches
              </h3>
              <p className="text-xs font-mono text-zinc-400 dark:text-zinc-500 mt-0.5">
                Bugfixes and features upstreamed to Vercel AI SDK and Mem0
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs">
              {(['all', 'merged', 'open', 'closed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilter(status)}
                  className={cn(
                    'relative pb-1 capitalize transition-colors cursor-pointer',
                    filter === status
                      ? 'text-zinc-950 dark:text-zinc-50 font-medium'
                      : 'text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                  )}
                >
                  {status}
                  {filter === status && (
                    <motion.span
                      layoutId="prFilterUnderline"
                      className="absolute inset-x-0 -bottom-0.5 sm:-bottom-[13px] h-[2px] bg-[#9E3F48] dark:bg-[#C94D59]"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col">
            {filteredContributions.map((pr) => {
              const isExpanded = expandedId === pr.id;
              return (
                <div
                  key={pr.id}
                  className="border-b border-zinc-200/60 dark:border-zinc-800/60"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : pr.id)}
                    aria-expanded={isExpanded}
                    className="w-full text-left py-4 flex items-start justify-between gap-4 cursor-pointer group"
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
                        <div className="pl-7 pb-5 pr-2 flex flex-col gap-3 max-w-[68ch]">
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
