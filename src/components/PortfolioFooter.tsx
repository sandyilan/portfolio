"use client";

import React from "react";
import DitheredFooter, {
  type FooterColumn,
  type FooterSocial,
} from "@/components/ui/dithered-footer";
import { PROFILE } from "@/data/portfolio";
import { playSound } from "@/lib/sound";
import { GitHubIcon, LinkedInIcon, XIcon } from "./Icons";
import { useTheme } from "./ThemeProvider";

const COLUMNS: FooterColumn[] = [
  {
    title: "Navigate",
    links: [
      { label: "About", href: "#about" },
      { label: "Projects", href: "#work" },
      { label: "GitHub", href: "#contributions" },
      { label: "Education", href: "#education" },
      { label: "Skills", href: "#skills" },
    ],
  },
  {
    title: "Projects",
    links: [
      {
        label: "DataBridge",
        href: "https://github.com/sandyilan/databridge-ai-onboarding",
      },
      {
        label: "ResolveAI",
        href: "https://github.com/sandyilan/resolveai-agentic-ops",
      },
      {
        label: "DocSure",
        href: "https://github.com/sandyilan/docsure-regulated-document-ai",
      },
      {
        label: "sabuHFT",
        href: "https://github.com/sandyilan/sabuhft",
      },
    ],
  },
  {
    title: "Connect",
    links: [
      { label: "GitHub", href: PROFILE.socials.github.href },
      { label: "LinkedIn", href: PROFILE.socials.linkedin.href },
      { label: "X / Twitter", href: PROFILE.socials.x.href },
      {
        label: "Email",
        href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
          PROFILE.email
        )}`,
      },
    ],
  },
];

const SOCIALS: FooterSocial[] = [
  {
    label: "X",
    href: PROFILE.socials.x.href,
    icon: <XIcon size={15} />,
  },
  {
    label: "GitHub",
    href: PROFILE.socials.github.href,
    icon: <GitHubIcon size={15} />,
  },
  {
    label: "LinkedIn",
    href: PROFILE.socials.linkedin.href,
    icon: <LinkedInIcon size={15} />,
  },
];

export default function PortfolioFooter() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const handleSubscribe = async (subscriberEmail: string) => {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: `Updates subscription from ${subscriberEmail}`,
        email: subscriberEmail,
      }),
    });
    if (!res.ok) throw new Error("Failed");
    const data = (await res.json()) as { ok: boolean; delivered?: boolean };
    if (!data.delivered) {
      const subject = encodeURIComponent("Portfolio updates subscription");
      const body = encodeURIComponent(
        `Please add my email to updates:\n\n${subscriberEmail}`
      );
      window.open(
        `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
          PROFILE.email
        )}&su=${subject}&body=${body}`,
        "_blank",
        "noopener,noreferrer"
      );
    }
    playSound("success");
  };

  return (
    <DitheredFooter
      brand={PROFILE.handle}
      brandHref="#about"
      tagline="AI systems, agentic workflows, and production infrastructure. Built in the open by Sabarish Sandilyan."
      columns={COLUMNS}
      socials={SOCIALS}
      legal={[
        { label: "CV", href: "/cv.pdf" },
        {
          label: "Email",
          href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
            PROFILE.email
          )}`,
        },
      ]}
      copyright={`© ${new Date().getFullYear()} ${PROFILE.name}`}
      status={{ label: "Open to roles", href: "#about" }}
      accent={isLight ? "#e63912" : "#ff3003"}
      onSubscribe={handleSubscribe}
    />
  );
}
