"use client";

import React from "react";
import { EDUCATION, SKILLS } from "@/data/portfolio";

export default function ResumeSections() {
  return (
    <>
      {/* Education */}
      <section
        id="education"
        aria-labelledby="education-heading"
        className="mt-10"
      >
        <h2
          id="education-heading"
          className="text-[15px] font-medium text-foreground/80 mb-3"
        >
          Education
        </h2>
        <div className="divide-y divide-foreground/[0.06]">
          {EDUCATION.map((edu) => (
            <div key={edu.id} className="py-3 first:pt-1 last:pb-1">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-[14px] font-medium text-foreground leading-tight">
                  {edu.institution}
                </h3>
                <span className="text-[12px] text-foreground/35 tabular-nums flex-shrink-0">
                  {edu.period}
                </span>
              </div>
              <div className="mt-0.5 flex items-baseline justify-between gap-3">
                <p className="text-[13px] text-foreground/55">{edu.degree}</p>
                <span className="text-[11px] text-foreground/30 flex-shrink-0">
                  {edu.location}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Technical Skills */}
      <section id="skills" aria-labelledby="skills-heading" className="mt-10">
        <h2
          id="skills-heading"
          className="text-[15px] font-medium text-foreground/80 mb-3"
        >
          Technical Skills
        </h2>
        <div className="space-y-2.5">
          {SKILLS.map((group) => (
            <div
              key={group.category}
              className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4"
            >
              <span className="text-[12px] font-medium text-foreground/45 sm:w-28 flex-shrink-0">
                {group.category}
              </span>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 text-[12px] text-foreground/70"
                  >
                    <span
                      aria-hidden="true"
                      className="h-[3px] w-[3px] rounded-full bg-foreground/25"
                    />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
