'use client';

import React from 'react';
import BackgroundV1 from '@/components/BackgroundV1';
import SidebarRocketGame from '@/components/SidebarRocketGame';
import { PixelThemeToggle } from '@/components/PixelThemeToggle';
import { SpideyFollower } from '@/components/SpideyFollower';
import HeroEditorial from '@/components/HeroEditorial';
import StackMatrix from '@/components/StackMatrix';
import ProjectShowcase from '@/components/ProjectShowcase';
import SubstrateSection from '@/components/SubstrateSection';
import UpstreamSection from '@/components/UpstreamSection';
import FooterEditorial from '@/components/FooterEditorial';

export default function Home() {
  return (
    <div className="relative min-h-screen text-foreground overflow-x-hidden selection:bg-[#4668A8]/20 selection:text-foreground">
      <BackgroundV1 />

      <SidebarRocketGame />

      <PixelThemeToggle />

      <SpideyFollower />

      <main className="relative z-10 lg:pl-52 xl:pl-56">
        <div className="w-full max-w-[1180px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-16 flex flex-col">
          <HeroEditorial />
          <StackMatrix />
          <ProjectShowcase />
          <SubstrateSection />
          <UpstreamSection />
          <FooterEditorial />
        </div>
      </main>
    </div>
  );
}
