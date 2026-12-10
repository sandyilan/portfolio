"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { PROJECTS, type ProjectItem } from "@/data/portfolio";
import type { PinnedRepo } from "@/lib/github";
import { playSound } from "@/lib/sound";
import { ArrowUpRightIcon, ListViewIcon, MenuIcon } from "./Icons";

const DitherWave = dynamic(() => import("./DitherWave"), { ssr: false });

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const EASE_EXIT = [0.32, 0.72, 0, 1] as const;

const ACCORDION_ANIM = {
  initial: { opacity: 0, height: 0 },
  animate: {
    opacity: 1,
    height: "auto",
    transition: {
      height: { duration: 0.34, ease: EASE_OUT },
      opacity: { duration: 0.24, delay: 0.08, ease: EASE_OUT },
    },
  },
  exit: {
    opacity: 0,
    height: 0,
    transition: {
      height: { duration: 0.32, ease: EASE_EXIT },
      opacity: { duration: 0.18, ease: [0.4, 0, 0.2, 1] as const },
    },
  },
};

function hexToRgba(hex: string, alpha: number) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function ProjectBadge({
  children,
  tone = "neutral",
  color,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "accent" | "project";
  color?: string;
}) {
  const base =
    "inline-flex flex-shrink-0 items-center whitespace-nowrap rounded-[3px] border px-1 pt-[3px] pb-[2px] text-[7px] leading-none font-medium tracking-[0.08em] uppercase";
  if (tone === "accent") {
    return (
      <span
        className={`${base} border-accent/20 bg-accent/10 text-accent/85`}
      >
        {children}
      </span>
    );
  }
  if (tone === "project" && color) {
    return (
      <span
        className={base}
        style={{
          color: hexToRgba(color, 0.75),
          backgroundColor: hexToRgba(color, 0.08),
          borderColor: hexToRgba(color, 0.18),
        }}
      >
        {children}
      </span>
    );
  }
  return (
    <span
      className={`${base} border-foreground/[0.08] bg-foreground/[0.04] text-foreground/40`}
    >
      {children}
    </span>
  );
}

function TagDot({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex flex-shrink-0 items-center gap-1 whitespace-nowrap text-[10px] text-foreground/30">
      <span
        aria-hidden="true"
        className="h-[3px] w-[3px] flex-shrink-0 rounded-full bg-foreground/20"
      />
      <span>{children}</span>
    </span>
  );
}

function ExternalArrowChip() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-[3px] border border-foreground/[0.08] bg-foreground/[0.03] transition-colors group-hover:border-foreground/[0.12] group-hover:bg-foreground/[0.05]"
    >
      <ArrowUpRightIcon
        size={8}
        strokeWidth={2}
        className="text-foreground/35 transition-colors group-hover:text-foreground/50"
      />
    </span>
  );
}

function ProjectDetails({
  project,
  variant,
}: {
  project: ProjectItem;
  variant: "grid" | "list";
}) {
  const styles =
    variant === "grid"
      ? {
          wrap: "pb-4 pl-[68px] space-y-3",
          detail: "text-[12px]",
          tagGap: "gap-1.5",
          link: "text-[12px]",
        }
      : {
          wrap: "pb-2.5 pl-[54px] space-y-2",
          detail: "text-[11px]",
          tagGap: "gap-1",
          link: "text-[11px]",
        };

  return (
    <div className={styles.wrap}>
      <ul className="space-y-1">
        {project.details.split("\n").map((line) => (
          <li
            key={line}
            className={`${styles.detail} max-w-[62ch] text-foreground/40 leading-snug text-pretty`}
          >
            {line}
          </li>
        ))}
      </ul>
      <div className={`flex flex-wrap items-center ${styles.tagGap}`}>
        {project.tags.map((tag) => (
          <TagDot key={tag}>{tag}</TagDot>
        ))}
      </div>
      {(project.link || project.codeLink) && (
        <div className={`flex items-center gap-3 ${styles.link}`}>
          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 text-foreground/50 transition-colors hover:text-foreground/70"
            >
              <span>Live</span>
              <ExternalArrowChip />
            </a>
          )}
          {project.codeLink && (
            <a
              href={project.codeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 text-foreground/50 transition-colors hover:text-foreground/70"
            >
              <span>Code</span>
              <ExternalArrowChip />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function ProjectGridRow({
  project,
  expanded,
  onToggle,
}: {
  project: ProjectItem;
  expanded: boolean;
  onToggle: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      layout="position"
      className="group/row relative -mx-2 [&:first-child>.divider-line]:hidden"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4, transition: { duration: 0.22, ease: EASE_EXIT } }}
      transition={{ duration: 0.22, ease: EASE_OUT }}
    >
      <div className="divider-line absolute inset-x-2 top-0 h-px bg-foreground/[0.06] group-hover/row:opacity-0 transition-opacity duration-200" />
      <button
        type="button"
        onClick={onToggle}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative w-full flex items-start gap-3 py-3 px-2 cursor-pointer group text-left"
      >
        <div className="absolute inset-y-0 left-1/2 -ml-[50vw] w-screen bg-[var(--row-hover)] opacity-0 transition-opacity duration-200 group-hover/row:opacity-100" />
        <div className="w-12 h-12 rounded flex-shrink-0 overflow-hidden relative border border-foreground/[0.12] p-0.5">
          <div className="rounded-[3px] h-full flex items-center justify-center relative overflow-hidden">
            <div
              className="absolute inset-0 bg-[#0d0604]"
              style={{
                backgroundImage: "url(/dither-tile.png)",
                backgroundSize: "100% 100%",
              }}
            />
            {hovered && (
              <div className="absolute inset-0">
                <DitherWave
                  waveColor={hexToRgbTuple(project.color)}
                  disableAnimation={false}
                  enableMouseInteraction={false}
                  mouseRadius={0}
                  colorNum={10}
                  pixelSize={1}
                  waveAmplitude={0.4}
                  waveFrequency={1}
                  waveSpeed={0.05}
                  disableEdgeFade={true}
                />
              </div>
            )}
            <img
              src={project.image}
              alt={project.title}
              width={24}
              height={24}
              className={`${project.imageClass ?? "w-6 h-6"} object-contain rounded-[3px] block relative z-10`}
            />
          </div>
        </div>
        <div className="relative flex-1 min-w-0">
          <h3 className="text-[14px] font-medium text-foreground leading-tight flex flex-wrap items-center gap-1.5">
            {project.title}
            {project.badge && (
              <ProjectBadge tone="project" color={project.color}>
                {project.badge}
              </ProjectBadge>
            )}
          </h3>
          <p className="mt-0.5 text-[13px] text-foreground/55 truncate">
            {project.description}
          </p>
        </div>
        <span className="relative text-[12px] text-foreground/30 group-hover:text-foreground/50 transition-colors flex-shrink-0">
          {project.date}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div {...ACCORDION_ANIM} className="overflow-hidden">
            <ProjectDetails project={project} variant="grid" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function ProjectListRow({
  project,
  index,
  expanded,
  onToggle,
}: {
  project: ProjectItem;
  index: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  const parts = project.date.split(" ");
  const year = parts[1] ?? project.date;
  const monthNum = parts[0]
    ? String(new Date(`${parts[0]} 1, 2000`).getMonth() + 1).padStart(2, "0")
    : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.2, ease: EASE_OUT, delay: 0.02 * index }}
      className="group/row relative [&:first-child>.divider-line]:hidden"
    >
      <div
        className={`divider-line absolute inset-x-1.5 top-0 h-px bg-foreground/[0.06] transition-opacity duration-200 ${
          hovered ? "opacity-0" : "opacity-100"
        }`}
      />
      <button
        type="button"
        onClick={onToggle}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="w-full flex items-center gap-3 py-1.5 px-1.5 text-left cursor-pointer rounded-[4px] relative"
      >
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="absolute inset-y-0 left-1/2 -ml-[50vw] w-screen bg-[var(--row-hover)]"
            />
          )}
        </AnimatePresence>
        <span
          className={`relative z-10 text-[12px] tabular-nums w-9 flex-shrink-0 transition-colors duration-200 ${
            hovered ? "text-foreground/40" : "text-foreground/20"
          }`}
        >
          {year}
        </span>
        <span className="relative z-10 flex-1 text-[13px] font-medium text-foreground leading-tight truncate flex items-center gap-1.5">
          {project.title}
          {project.badge && (
            <ProjectBadge tone="project" color={project.color}>
              {project.badge}
            </ProjectBadge>
          )}
        </span>
        <span
          className={`relative z-10 text-[12px] tabular-nums flex-shrink-0 transition-colors duration-200 ${
            hovered ? "text-foreground/40" : "text-foreground/20"
          }`}
        >
          {monthNum}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div {...ACCORDION_ANIM} className="overflow-hidden">
            <ProjectDetails project={project} variant="list" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function WorkSection({
  liveRepoCommits,
  pinnedRepos,
}: {
  liveRepoCommits?: Record<string, number>;
  pinnedRepos?: PinnedRepo[];
}) {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const curatedBySlug = new Map<string, ProjectItem>();
  for (const p of PROJECTS) {
    if (p.codeLink) {
      curatedBySlug.set(p.codeLink.replace("https://github.com/", ""), p);
    }
  }

  let mergedProjects: ProjectItem[] = PROJECTS;
  if (pinnedRepos && pinnedRepos.length > 0) {
    const pinnedSet = new Set(pinnedRepos.map((r) => r.fullName));
    const orderedCurated = PROJECTS.filter(
      (p) => !p.codeLink || pinnedSet.has(p.codeLink.replace("https://github.com/", ""))
    );
    const extraPinned: ProjectItem[] = pinnedRepos
      .filter((pin) => !curatedBySlug.has(pin.fullName))
      .map((pin) => ({
        id: pin.name.toLowerCase(),
        title: pin.name,
        description: pin.description || "Pinned GitHub repository.",
        details: pin.description || `Open-source repository ${pin.fullName} on GitHub.`,
        tags: pin.language ? [pin.language, "GitHub"] : ["GitHub"],
        image: "/logo-repo.svg",
        imageClass: "w-6 h-6",
        color: "#e05a33",
        codeLink: pin.url,
        date: "Pinned",
      }));
    mergedProjects = [...orderedCurated, ...extraPinned];
  }

  const projects = mergedProjects.map((project) => {
    if (!liveRepoCommits || !project.codeLink) return project;
    const repoSlug = project.codeLink.replace("https://github.com/", "");
    const liveCount = liveRepoCommits[repoSlug];
    if (typeof liveCount === "number" && liveCount > 0) {
      return {
        ...project,
        badge: `${liveCount} commit${liveCount === 1 ? "" : "s"}`,
      };
    }
    return project;
  });

  const visibleProjects = showAll ? projects : projects.slice(0, 3);

  const toggleShowAll = () => {
    playSound("shuffle");
    if (
      showAll &&
      expandedId &&
      !projects.slice(0, 3).some((p) => p.id === expandedId)
    ) {
      setExpandedId(null);
    }
    setShowAll((prev) => !prev);
  };

  return (
    <section id="work" aria-labelledby="work-heading" className="mt-10">
      <div className="flex items-center justify-between mb-3">
        <h2
          id="work-heading"
          className="text-[15px] font-medium text-foreground/80"
        >
          Projects
        </h2>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => {
              playSound("click");
              setView("list");
            }}
            aria-label="List view"
            className={`relative p-1.5 rounded-[5px] active:scale-[0.96] transition-[color,scale] duration-200 ease-out cursor-pointer ${
              view === "list"
                ? "text-foreground/70"
                : "text-foreground/25 hover:text-foreground/45"
            }`}
          >
            {view === "list" && (
              <motion.div
                layoutId="work-view-pill"
                className="absolute inset-0 bg-foreground/[0.06] rounded-[5px]"
                transition={{ type: "spring", duration: 0.25, bounce: 0.1 }}
              />
            )}
            <MenuIcon size={13} className="relative z-10" />
          </button>
          <button
            type="button"
            onClick={() => {
              playSound("click");
              setView("grid");
            }}
            aria-label="Grid view"
            className={`relative p-1.5 rounded-[5px] active:scale-[0.96] transition-[color,scale] duration-200 ease-out cursor-pointer ${
              view === "grid"
                ? "text-foreground/70"
                : "text-foreground/25 hover:text-foreground/45"
            }`}
          >
            {view === "grid" && (
              <motion.div
                layoutId="work-view-pill"
                className="absolute inset-0 bg-foreground/[0.06] rounded-[5px]"
                transition={{ type: "spring", duration: 0.25, bounce: 0.1 }}
              />
            )}
            <ListViewIcon size={13} className="relative z-10" />
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {view === "grid" ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -4, filter: "blur(4px)" }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
          >
            <div className="[&>div:hover+div>.divider-line]:opacity-0">
              <AnimatePresence initial={false} mode="popLayout">
                {visibleProjects.map((project) => (
                  <ProjectGridRow
                    key={project.id}
                    project={project}
                    expanded={expandedId === project.id}
                    onToggle={() => {
                      playSound("tick");
                      setExpandedId((prev) =>
                        prev === project.id ? null : project.id
                      );
                    }}
                  />
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -4, filter: "blur(4px)" }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
          >
            <div className="mt-0.5 [&>div:hover+div>.divider-line]:opacity-0">
              <AnimatePresence initial={false}>
                {visibleProjects.map((project, index) => (
                  <ProjectListRow
                    key={project.id}
                    project={project}
                    index={index}
                    expanded={expandedId === project.id}
                    onToggle={() => {
                      playSound("tick");
                      setExpandedId((prev) =>
                        prev === project.id ? null : project.id
                      );
                    }}
                  />
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {projects.length > 3 && (
        <div className="flex justify-center mt-2">
          <AnimatePresence mode="wait" initial={false}>
            <motion.button
              key={showAll ? "less" : "more"}
              type="button"
              onClick={toggleShowAll}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="text-[11px] text-foreground/30 hover:text-foreground/50 transition-colors cursor-pointer"
            >
              {showAll ? "Show less" : "Show more"}
            </motion.button>
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
