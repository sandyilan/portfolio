"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PROFILE } from "@/data/portfolio";

export default function RolePill() {
  const [index, setIndex] = useState(0);
  const [el, setEl] = useState<HTMLSpanElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  const ref = useCallback((node: HTMLSpanElement | null) => {
    setEl(node);
  }, []);

  useEffect(() => {
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [el]);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % PROFILE.roles.length);
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const currentRole = PROFILE.roles[index];

  return (
    <motion.span
      animate={{ width: size.width > 0 ? size.width + 16 : "auto" }}
      transition={{ type: "spring", stiffness: 180, damping: 24 }}
      className="inline-flex overflow-hidden rounded bg-foreground/[0.04] px-2 py-0.5 text-[11px] text-foreground/40 whitespace-nowrap"
    >
      <span ref={ref} className="inline-flex">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={currentRole}
            initial={{ y: 10, opacity: 0, filter: "blur(4px)" }}
            animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
            exit={{ y: -10, opacity: 0, filter: "blur(4px)" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {currentRole}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.span>
  );
}
