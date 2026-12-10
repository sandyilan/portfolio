import React from "react";
import BlurFade from "@/components/BlurFade";
import CursorLight from "@/components/CursorLight";
import GithubSection from "@/components/GithubSection";
import HeroBanner from "@/components/HeroBanner";
import PortfolioFooter from "@/components/PortfolioFooter";
import ResumeSections from "@/components/ResumeSections";
import RolePill from "@/components/RolePill";
import SocialAndContact from "@/components/SocialAndContact";
import ThemeToggle from "@/components/ThemeToggle";
import WorkSection from "@/components/WorkSection";
import { PROFILE } from "@/data/portfolio";
import { getLiveGithubData } from "@/lib/github";

export const revalidate = 300;

export default async function HomePage() {
  const githubData = await getLiveGithubData();

  const liveRepoCommits: Record<string, number> = {};
  for (const r of githubData.repos) {
    liveRepoCommits[r.repo] = r.commits;
  }

  return (
    <div className="relative w-full">
      <CursorLight />
      <HeroBanner />

      <div className="relative z-20 pt-[20vh]">
        <div className="sm:max-w-xl w-full mx-auto px-4 pb-16">
          <BlurFade duration={1.2} delay={0.2}>
            <section id="about">
              <div className="flex items-center justify-between gap-2.5 flex-wrap">
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <h1 className="font-[family-name:var(--font-name)] text-[28px] text-foreground text-balance">
                    {PROFILE.name}
                  </h1>
                  <span className="text-[11px] text-foreground/45 tracking-[0.05em]">
                    {PROFILE.phonetic}
                  </span>
                </div>
                <ThemeToggle />
              </div>

              <div className="-mt-1.5">
                <RolePill />
              </div>

              <div className="mt-3 text-sm leading-snug space-y-3 text-pretty">
                <p>{PROFILE.bio[0]}</p>
                <p className="text-foreground/60">{PROFILE.bio[1]}</p>
                <p className="text-foreground/60">{PROFILE.bio[2]}</p>
              </div>

              <SocialAndContact githubProfile={githubData.profile} />
            </section>
          </BlurFade>

          <BlurFade duration={1.2} delay={0.3}>
            <WorkSection
              liveRepoCommits={liveRepoCommits}
              pinnedRepos={githubData.pinnedRepos}
            />
          </BlurFade>

          <BlurFade duration={1.2} delay={0.35}>
            <GithubSection initialData={githubData} />
          </BlurFade>

          <BlurFade duration={1.2} delay={0.4}>
            <ResumeSections />
          </BlurFade>
        </div>
      </div>

      <div className="relative z-20">
        <PortfolioFooter />
      </div>

      <div className="fixed inset-x-0 bottom-0 h-16 bg-gradient-to-t from-background to-transparent pointer-events-none z-50 sm:hidden" />
    </div>
  );
}
