"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { PROFILE } from "@/data/portfolio";
import type { LiveGithubProfile } from "@/lib/github";
import { playSound } from "@/lib/sound";
import { useTheme } from "./ThemeProvider";
import {
  ArrowUpIcon,
  CancelIcon,
  DownloadIcon,
  ExternalIcon,
  FileIcon,
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
  TickIcon,
  XIcon,
} from "./Icons";

const EASE = [0.23, 1, 0.32, 1] as const;
const CV_PATH = "/cv.pdf";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return isMobile;
}

function CvModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [pdfSupported, setPdfSupported] = useState(true);
  const isMobile = useIsMobile();
  const dragControls = useDragControls();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    setLoaded(false);
    setPdfSupported(navigator.pdfViewerEnabled !== false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!mounted) return null;

  const btnClass =
    "inline-flex items-center gap-1.5 rounded-[6px] px-2 py-1.5 text-[11px] text-foreground/45 transition-[color,background-color,scale] duration-200 ease-out hover:bg-foreground/[0.06] hover:text-foreground active:scale-[0.96] sm:px-1.5 sm:py-1";

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="cv-viewer"
          role="dialog"
          aria-modal="true"
          aria-label="CV"
          className="fixed inset-0 z-[100] flex cursor-pointer items-end justify-center sm:items-center sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          onClick={onClose}
          style={{
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            background: "hsl(var(--background) / 0.72)",
          }}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92dvh] w-full cursor-default flex-col overflow-hidden rounded-t-[14px] border border-b-0 border-foreground/[0.08] bg-[var(--card-surface)] pb-[env(safe-area-inset-bottom)] shadow-xl shadow-black/40 sm:h-[min(88vh,1000px)] sm:max-h-none sm:w-[min(92vw,820px)] sm:rounded-[10px] sm:border-b sm:pb-0"
            initial={{
              opacity: 0,
              y: isMobile ? 28 : 6,
              scale: isMobile ? 1 : 0.98,
            }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: isMobile ? 28 : 4,
              scale: isMobile ? 1 : 0.98,
            }}
            transition={{ type: "spring", duration: 0.35, bounce: 0 }}
            drag={isMobile ? "y" : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.15, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 100 || info.velocity.y > 500) {
                onClose();
              }
            }}
          >
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="flex touch-none justify-center pb-0.5 pt-2 sm:hidden"
            >
              <span className="h-1 w-9 rounded-full bg-foreground/15" />
            </div>
            <div className="flex items-center gap-1 border-b border-foreground/[0.06] px-2 py-1.5 sm:px-2.5">
              <p className="pl-1 text-[12px] text-foreground/45">
                CV — {PROFILE.name}
              </p>
              <div className="flex-1" />
              <a
                href={CV_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className={btnClass}
              >
                <ExternalIcon size={12} />
                Open
              </a>
              <a
                href={CV_PATH}
                download="Sabarish_Sandilyan_CV.pdf"
                onClick={() => playSound("click")}
                className={btnClass}
              >
                <DownloadIcon size={12} />
                Download
              </a>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close CV"
                className="ml-0.5 inline-flex items-center rounded-[6px] p-2 text-foreground/45 transition-[color,background-color,scale] duration-200 ease-out hover:bg-foreground/[0.06] hover:text-foreground active:scale-[0.96] sm:p-1.5"
              >
                <CancelIcon size={12} />
              </button>
            </div>
            <div className="relative aspect-[612/792] min-h-0 w-full bg-foreground/[0.04] sm:aspect-auto sm:h-auto sm:w-auto sm:flex-1">
              {pdfSupported ? (
                <>
                  <iframe
                    src={`${CV_PATH}#view=FitH&toolbar=0&navpanes=0`}
                    title={`CV — ${PROFILE.name}`}
                    onLoad={() => setLoaded(true)}
                    className="absolute inset-0 h-full w-full border-0"
                  />
                  <AnimatePresence>
                    {!loaded && (
                      <motion.div
                        className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[var(--card-surface)]"
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2, ease: EASE }}
                      >
                        <span className="text-[12px] text-foreground/25">
                          loading cv…
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center">
                  <p className="text-[12px] leading-snug text-foreground/40 text-pretty">
                    This browser can&apos;t preview PDFs inline.
                  </p>
                  <div className="flex items-center gap-2">
                    <a
                      href={CV_PATH}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-2 text-[12px] text-background transition-transform duration-200 ease-out active:scale-[0.96]"
                    >
                      <ExternalIcon size={12} />
                      Open CV
                    </a>
                    <a
                      href={CV_PATH}
                      download="Sabarish_Sandilyan_CV.pdf"
                      className="inline-flex items-center gap-1.5 rounded-md bg-foreground/[0.08] px-3 py-2 text-[12px] text-foreground/60 transition-[color,background-color,scale] duration-200 ease-out hover:text-foreground active:scale-[0.96]"
                    >
                      <DownloadIcon size={12} />
                      Download
                    </a>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

interface SocialEntry {
  icon: React.ComponentType<{ size?: number }>;
  href: string;
  label: string;
  card: {
    name: string;
    handle: string;
    avatar: string;
    bio: string;
    stats?: { label: string; value: string }[];
  };
}

function buildSocials(githubProfile?: LiveGithubProfile): SocialEntry[] {
  return [
    {
      icon: XIcon,
      href: PROFILE.socials.x.href,
      label: PROFILE.socials.x.label,
      card: PROFILE.socials.x,
    },
    {
      icon: GitHubIcon,
      href: PROFILE.socials.github.href,
      label: PROFILE.socials.github.label,
      card: githubProfile
        ? {
            name: githubProfile.name,
            handle: githubProfile.handle,
            avatar: PROFILE.socials.github.avatar,
            bio: githubProfile.bio,
            stats: [
              {
                label: "Repositories",
                value: String(githubProfile.repositories),
              },
              {
                label: "Followers",
                value: String(githubProfile.followers),
              },
            ],
          }
        : PROFILE.socials.github,
    },
    {
      icon: LinkedInIcon,
      href: PROFILE.socials.linkedin.href,
      label: PROFILE.socials.linkedin.label,
      card: PROFILE.socials.linkedin,
    },
  ];
}

function SocialIconButton({
  social,
  hovered,
  onHover,
  onLeave,
}: {
  social: SocialEntry;
  hovered: boolean;
  onHover: () => void;
  onLeave: () => void;
}) {
  const anchorRef = useRef<HTMLAnchorElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const [isTouch, setIsTouch] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsTouch(window.matchMedia("(hover: none)").matches);
  }, []);

  const updatePos = useCallback(() => {
    if (!anchorRef.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    setPos({ top: rect.bottom + 8, left: rect.left });
  }, []);

  const handleEnter = useCallback(() => {
    updatePos();
    onHover();
  }, [updatePos, onHover]);

  const Icon = social.icon;

  return (
    <span className="relative">
      <a
        ref={anchorRef}
        href={social.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={social.label}
        onMouseEnter={handleEnter}
        onMouseLeave={onLeave}
        className="relative flex items-center p-1.5 rounded-[6px] text-foreground/45 hover:text-foreground transition-colors duration-200"
      >
        {hovered && (
          <motion.div
            layoutId="social-hover"
            className="absolute inset-0 bg-foreground/[0.06] rounded-[6px]"
            transition={{ type: "spring", duration: 0.25, bounce: 0.1 }}
          />
        )}
        <span className="relative z-10 flex items-center">
          <Icon size={12} />
        </span>
      </a>
      {mounted &&
        !isTouch &&
        createPortal(
          <AnimatePresence>
            {hovered && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 2 }}
                transition={{ duration: 0.2, ease: EASE }}
                style={{
                  position: "fixed",
                  top: pos.top,
                  left: pos.left,
                  transformOrigin: "top left",
                }}
                className="z-[999] w-[260px] rounded-[5px] border border-foreground/[0.08] bg-[var(--card-surface)] p-2.5 shadow-xl shadow-black/30 pointer-events-none"
              >
                <div className="flex items-center gap-2.5">
                  <img
                    src={social.card.avatar}
                    alt={social.card.name}
                    width={36}
                    height={36}
                    className="w-9 h-9 rounded-[3px] object-cover outline outline-1 -outline-offset-1 outline-foreground/10"
                  />
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-foreground leading-tight">
                      {social.card.name}
                    </p>
                    <p className="text-[11px] text-foreground/30 leading-tight mt-0.5">
                      {social.card.handle}
                    </p>
                  </div>
                </div>
                <p className="text-[12px] text-foreground/40 leading-snug mt-2">
                  {social.card.bio}
                </p>
                {social.card.stats && (
                  <div className="flex items-center gap-3 mt-2">
                    {social.card.stats.map((stat) => (
                      <span
                        key={stat.label}
                        className="text-[11px] text-foreground/30"
                      >
                        <span className="font-medium text-foreground/60">
                          {stat.value}
                        </span>{" "}
                        {stat.label}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </span>
  );
}

export default function SocialAndContact({
  githubProfile,
}: {
  githubProfile?: LiveGithubProfile;
}) {
  const { theme } = useTheme();
  const socials = buildSocials(githubProfile);
  const [hovered, setHovered] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"message" | "email" | "sending" | "done">(
    "message"
  );
  const [copied, setCopied] = useState(false);
  const [cvOpen, setCvOpen] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [cardSpot, setCardSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCardSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    PROFILE.email
  )}`;

  const openGmailWithMessage = (msg: string, replyEmail?: string) => {
    const subject = encodeURIComponent("Hello from your portfolio");
    const body = encodeURIComponent(
      `${msg}${replyEmail ? `\n\nReply to: ${replyEmail}` : ""}`
    );
    window.open(
      `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        PROFILE.email
      )}&su=${subject}&body=${body}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const submitContact = async (replyEmail?: string) => {
    setStep("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          email: replyEmail,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = (await res.json()) as { ok: boolean; delivered?: boolean };
      if (!data.delivered) {
        openGmailWithMessage(message, replyEmail);
      }
      playSound("success");
      setStep("done");
      setTimeout(() => {
        setStep("message");
        setMessage("");
        setEmail("");
      }, 2500);
    } catch {
      openGmailWithMessage(message, replyEmail);
      setStep("message");
    }
  };

  const handleNextStep = () => {
    if (!message.trim()) return;
    setStep("email");
    setTimeout(() => emailRef.current?.focus(), 50);
  };

  const handleSend = () => {
    void submitContact(email.trim() || undefined);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (step === "message") handleNextStep();
      else if (step === "email") handleSend();
    }
  };

  return (
    <>
      <div
        ref={cardRef}
        onMouseMove={handleCardMove}
        onMouseLeave={() => setCardSpot((prev) => ({ ...prev, active: false }))}
        className="relative mt-5 flex flex-col rounded-lg bg-foreground/[0.02] border border-foreground/[0.06] overflow-hidden transition-colors duration-300"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: cardSpot.active ? 1 : 0,
            background:
              theme === "light"
                ? `radial-gradient(240px circle at ${cardSpot.x}px ${cardSpot.y}px, rgba(255, 255, 255, 0.65), rgba(0, 0, 0, 0.03) 60%, transparent 82%)`
                : `radial-gradient(240px circle at ${cardSpot.x}px ${cardSpot.y}px, rgba(0, 0, 0, 0.42), rgba(0, 0, 0, 0.16) 55%, transparent 82%)`,
          }}
        />
        <div className="flex px-2 py-0.5 items-center">
          <div className="flex items-center gap-0.5">
            {socials.map((social) => (
              <SocialIconButton
                key={social.label}
                social={social}
                hovered={hovered === social.label}
                onHover={() => setHovered(social.label)}
                onLeave={() => setHovered(null)}
              />
            ))}
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-1">
            <a
              href={gmailComposeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                void navigator.clipboard.writeText(PROFILE.email);
                playSound("pop");
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="inline-flex items-center gap-1.5 text-[11px] text-foreground/45 hover:text-foreground pl-1 pr-1.5 py-1 active:scale-[0.96] transition-[color,scale] duration-200 ease-out"
            >
              <MailIcon size={12} />
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span
                    key="copied"
                    initial={{ opacity: 0, y: 4, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -4, filter: "blur(4px)" }}
                    transition={{ duration: 0.2, ease: EASE }}
                    className="text-foreground/45"
                  >
                    Copied
                  </motion.span>
                ) : (
                  <motion.span
                    key="email"
                    initial={{ opacity: 0, y: 4, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -4, filter: "blur(4px)" }}
                    transition={{ duration: 0.2, ease: EASE }}
                  >
                    Email
                  </motion.span>
                )}
              </AnimatePresence>
            </a>
            <a
              href={CV_PATH}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                playSound("click");
                setCvOpen(true);
              }}
              className="inline-flex items-center gap-1.5 text-[11px] text-foreground/45 hover:text-foreground pl-1 pr-1.5 py-1 active:scale-[0.96] transition-[color,scale] duration-200 ease-out"
            >
              <FileIcon size={12} />
              CV
            </a>
          </div>
        </div>

        <div className="flex flex-col mx-1 mb-1 px-3 pt-2.5 pb-2 rounded-md bg-foreground/[0.04]">
          <div className="relative h-5">
            <AnimatePresence mode="wait" initial={false}>
              {step === "message" && (
                <motion.div
                  key="message-step"
                  initial={{ opacity: 0, y: 4, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -4, filter: "blur(4px)" }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="absolute inset-0"
                >
                  <div className="relative h-5">
                    <textarea
                      ref={textareaRef}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyDown={handleKeyDown}
                      rows={1}
                      aria-label="Send a message"
                      className="block w-full bg-transparent text-[12px] leading-5 h-5 p-0 m-0 text-foreground outline-none resize-none relative z-10 align-top border-0"
                    />
                    {!message && (
                      <span className="absolute inset-0 text-[12px] leading-5 text-foreground/25 tracking-wide pointer-events-none truncate">
                        A role, a project, an idea, or just a hello. Say what&apos;s on your mind.
                      </span>
                    )}
                  </div>
                </motion.div>
              )}

              {step === "email" && (
                <motion.div
                  key="email-step"
                  initial={{ opacity: 0, y: 4, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -4, filter: "blur(4px)" }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="absolute inset-0"
                >
                  <input
                    ref={emailRef}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="leave your email or I'm just talking to a ghost. I reply to real ones"
                    className="block w-full bg-transparent text-[12px] leading-5 h-5 p-0 m-0 text-foreground placeholder:text-foreground/25 outline-none border-0"
                  />
                </motion.div>
              )}

              {step === "sending" && (
                <motion.div
                  key="sending-step"
                  initial={{ opacity: 0, y: 4, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -4, filter: "blur(4px)" }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="absolute inset-0 text-[12px] leading-5 text-foreground/25"
                >
                  sending...
                </motion.div>
              )}

              {step === "done" && (
                <motion.div
                  key="done-step"
                  initial={{ opacity: 0, y: 4, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -4, filter: "blur(4px)" }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="absolute inset-0 text-[12px] leading-5 text-foreground/40"
                >
                  sent, thanks
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between mt-2">
            <AnimatePresence>
              {step === "email" && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  onClick={() => void submitContact()}
                  className="text-[11px] text-foreground/25 hover:text-foreground/45 transition-colors cursor-pointer"
                >
                  skip
                </motion.button>
              )}
            </AnimatePresence>
            <div className="flex-1" />
            <motion.button
              type="button"
              onClick={step === "message" ? handleNextStep : handleSend}
              disabled={
                (step === "message" && !message.trim()) ||
                step === "sending" ||
                step === "done"
              }
              animate={{
                opacity:
                  (step === "message" && message.trim()) || step === "email"
                    ? 1
                    : 0.15,
              }}
              whileTap={
                (step === "message" && message.trim()) || step === "email"
                  ? { scale: 0.96 }
                  : {}
              }
              transition={{ duration: 0.15, ease: EASE }}
              aria-label="Send message"
              className="w-7 h-7 flex items-center justify-center rounded-md bg-foreground text-background transition-colors duration-200 disabled:cursor-default"
            >
              <AnimatePresence mode="wait" initial={false}>
                {step === "done" ? (
                  <motion.span
                    key="done"
                    initial={{ opacity: 0, y: 4, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -4, filter: "blur(4px)" }}
                    transition={{ duration: 0.2, ease: EASE }}
                    className="flex items-center justify-center"
                  >
                    <TickIcon size={14} strokeWidth={2.5} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="arrow"
                    initial={{ opacity: 0, y: 4, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -4, filter: "blur(4px)" }}
                    transition={{ duration: 0.2, ease: EASE }}
                  >
                    <ArrowUpIcon size={14} strokeWidth={2.5} />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </div>

      <p className="mt-2 px-2 text-center text-[11px] text-foreground/35">
        All queries go straight to my inbox.
      </p>

      <CvModal open={cvOpen} onClose={() => setCvOpen(false)} />
    </>
  );
}
