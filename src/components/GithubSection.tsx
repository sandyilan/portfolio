"use client";

import React, { useState } from "react";
import { GITHUB_ACTIVITY, type ContributionDay } from "@/data/portfolio";
import type { LiveGithubData } from "@/lib/github";
import { playSound } from "@/lib/sound";
import { ArrowUpRightIcon, GitHubIcon } from "./Icons";
import { useTheme } from "./ThemeProvider";

function getCellClass(level: ContributionDay["level"], isLight: boolean) {
  if (isLight) {
    switch (level) {
      case 4:
        return "bg-[#216e39] border-[#216e39]/60";
      case 3:
        return "bg-[#30a14e] border-[#30a14e]/50";
      case 2:
        return "bg-[#40c463] border-[#40c463]/50";
      case 1:
        return "bg-[#9be9a8] border-[#9be9a8]/60";
      default:
        return "bg-foreground/[0.06] border-foreground/[0.06]";
    }
  }
  switch (level) {
    case 4:
      return "bg-[#39d353] border-[#39d353]/50";
    case 3:
      return "bg-[#26a641] border-[#26a641]/40";
    case 2:
      return "bg-[#006d32] border-[#006d32]/40";
    case 1:
      return "bg-[#0e4429] border-[#0e4429]/50";
    default:
      return "bg-foreground/[0.04] border-foreground/[0.04]";
  }
}

export default function GithubSection({
  initialData,
}: {
  initialData: LiveGithubData;
}) {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [data, setData] = useState<LiveGithubData>(initialData);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [cardSpot, setCardSpot] = useState<{
    x: number;
    y: number;
    active: boolean;
  }>({
    x: 0,
    y: 0,
    active: false,
  });

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCardSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const maxCommits = Math.max(1, ...data.repos.map((r) => r.commits));
  const summaryText = `Created ${data.totalRecentCommits} commit${
    data.totalRecentCommits === 1 ? "" : "s"
  } in ${data.activeRepoCount} repositor${
    data.activeRepoCount === 1 ? "y" : "ies"
  }`;

  const handleSync = async () => {
    if (syncing) return;
    playSound("click");
    setSyncing(true);
    try {
      const res = await fetch("/api/github?fresh=1", { cache: "no-store" });
      if (res.ok) {
        const fresh = (await res.json()) as LiveGithubData;
        setData(fresh);
        playSound("success");
      }
    } catch {
      // Keep current data on error
    } finally {
      setSyncing(false);
    }
  };

  return (
    <section
      id="contributions"
      aria-labelledby="contributions-heading"
      className="mt-10"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <h2
            id="contributions-heading"
            className="text-[15px] font-medium text-foreground/80"
          >
            GitHub
          </h2>
          <span className="text-[11px] text-foreground/35">
            {data.totalContributions} contributions{" "}
            {GITHUB_ACTIVITY.periodLabel}
          </span>
          <button
            type="button"
            onClick={() => void handleSync()}
            disabled={syncing}
            title="Sync latest commits & contributions from GitHub"
            className="inline-flex items-center gap-1 rounded-[4px] border border-foreground/[0.08] bg-foreground/[0.03] px-1.5 py-0.5 text-[10px] text-foreground/40 hover:text-foreground/70 hover:border-foreground/[0.14] transition-colors"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                data.isLive ? "bg-[#39d353]" : "bg-foreground/30"
              } ${syncing ? "animate-pulse" : ""}`}
            />
            {syncing ? "Syncing…" : "Live"}
          </button>
        </div>
        <a
          href={GITHUB_ACTIVITY.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 text-[11px] text-foreground/45 hover:text-foreground transition-colors"
        >
          <GitHubIcon size={11} />
          <span>@{GITHUB_ACTIVITY.username}</span>
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-[3px] border border-foreground/[0.08] bg-foreground/[0.03] transition-colors group-hover:border-foreground/[0.12] group-hover:bg-foreground/[0.05]">
            <ArrowUpRightIcon
              size={8}
              strokeWidth={2}
              className="text-foreground/35 group-hover:text-foreground/50"
            />
          </span>
        </a>
      </div>

      {/* Contribution Heatmap Card */}
      <div
        onMouseMove={handleCardMove}
        onMouseLeave={() => setCardSpot((prev) => ({ ...prev, active: false }))}
        className="relative rounded-lg border border-foreground/[0.07] bg-foreground/[0.02] p-3 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: cardSpot.active ? 1 : 0,
            background: isLight
              ? `radial-gradient(260px circle at ${cardSpot.x}px ${cardSpot.y}px, rgba(255, 255, 255, 0.65), rgba(0, 0, 0, 0.03) 60%, transparent 82%)`
              : `radial-gradient(260px circle at ${cardSpot.x}px ${cardSpot.y}px, rgba(0, 0, 0, 0.42), rgba(0, 0, 0, 0.16) 55%, transparent 82%)`,
          }}
        />
        <div className="w-full relative z-10">
          {/* Month labels */}
          <div className="flex justify-between text-[10px] text-foreground/30 mb-1.5 pl-7 pr-1">
            {data.monthLabels.map((m, idx) => (
              <span key={`${m}-${idx}`}>{m}</span>
            ))}
          </div>

          <div className="flex gap-1.5 items-stretch">
            {/* Day labels */}
            <div className="grid grid-rows-7 text-[9px] text-foreground/25 pr-1 select-none items-center leading-none">
              <span />
              <span>Mon</span>
              <span />
              <span>Wed</span>
              <span />
              <span>Fri</span>
              <span />
            </div>

            {/* Dynamic-week responsive grid */}
            <div
              className="grid gap-[2px] flex-1"
              style={{
                gridTemplateColumns: `repeat(${data.weeks.length}, minmax(0, 1fr))`,
              }}
            >
              {data.weeks.map((week, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-[2px]">
                  {week.map((day) => (
                    <div
                      key={day.date}
                      onMouseEnter={() => setHoveredDay(day)}
                      onMouseLeave={() => setHoveredDay(null)}
                      title={`${day.count} contribution${
                        day.count === 1 ? "" : "s"
                      } on ${day.date}`}
                      className={`aspect-square w-full rounded-[1.5px] border transition-transform duration-150 hover:scale-125 ${getCellClass(
                        day.level,
                        isLight
                      )}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer legend + hover status */}
        <div className="relative z-10 mt-2 pt-2 border-t border-foreground/[0.05] flex items-center justify-between text-[10px] text-foreground/35">
          <span className="truncate font-[family-name:var(--font-mono)] text-[10px]">
            {hoveredDay
              ? `${hoveredDay.count} contribution${
                  hoveredDay.count === 1 ? "" : "s"
                } · ${hoveredDay.date}`
              : `${data.recentMonth} · ${summaryText}`}
          </span>
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="text-[9px] text-foreground/25 mr-0.5">Less</span>
            {([0, 1, 2, 3, 4] as const).map((lvl) => (
              <span
                key={lvl}
                className={`w-[7.5px] h-[7.5px] rounded-[2px] border ${getCellClass(
                  lvl,
                  isLight
                )}`}
              />
            ))}
            <span className="text-[9px] text-foreground/25 ml-0.5">More</span>
          </div>
        </div>
      </div>

      {/* Recent Month Commit Activity */}
      <div className="mt-3 space-y-1">
        {data.repos.map((item) => {
          const pct = Math.round((item.commits / maxCommits) * 100);
          return (
            <a
              key={item.repo}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group/repo relative -mx-2 flex items-center gap-3 px-2 py-1.5 rounded-[4px] transition-colors hover:bg-[var(--row-hover)]"
            >
              <span className="text-[12px] text-foreground/65 group-hover/repo:text-foreground transition-colors truncate flex-1 font-[family-name:var(--font-mono)]">
                {item.repo}
              </span>
              <span className="text-[11px] text-foreground/30 tabular-nums flex-shrink-0">
                {item.commits} commit{item.commits === 1 ? "" : "s"}
              </span>
              <div className="w-16 h-1.5 rounded-full bg-foreground/[0.06] overflow-hidden flex-shrink-0">
                <div
                  className={`h-full rounded-full transition-colors ${
                    isLight
                      ? "bg-[#2da44e]/85 group-hover/repo:bg-[#2da44e]"
                      : "bg-[#39d353]/80 group-hover/repo:bg-[#39d353]"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </a>
          );
        })}
        {data.otherRepoCount > 0 && (
          <p className="pt-1 text-[11px] text-foreground/30">
            + {data.otherCommits} commit{data.otherCommits === 1 ? "" : "s"}{" "}
            across {data.otherRepoCount} other repositor
            {data.otherRepoCount === 1 ? "y" : "ies"} in {data.recentMonth}
          </p>
        )}
      </div>
    </section>
  );
}
