"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "./ThemeProvider";

/**
 * Full-viewport monochrome radial shade overlay that smoothly follows
 * the desktop cursor (black shade in dark theme, white shade in light theme).
 */
export default function CursorLight() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const { theme } = useTheme();
  const isLightRef = useRef(theme === "light");

  useEffect(() => {
    isLightRef.current = theme === "light";
  }, [theme]);

  useEffect(() => {
    const isTouch = window.matchMedia("(hover: none)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (isTouch || reducedMotion) return;

    setEnabled(true);

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.25;
    let currentX = targetX;
    let currentY = targetY;
    let targetOpacity = 0;
    let currentOpacity = 0;
    let frameId = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      targetOpacity = 1;
    };

    const onPointerLeave = () => {
      targetOpacity = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    const tick = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      currentOpacity += (targetOpacity - currentOpacity) * 0.1;

      if (overlayRef.current) {
        overlayRef.current.style.opacity = currentOpacity.toFixed(3);
        const cx = currentX.toFixed(1);
        const cy = currentY.toFixed(1);
        if (isLightRef.current) {
          overlayRef.current.style.background = `
            radial-gradient(460px circle at ${cx}px ${cy}px,
              rgba(255, 255, 255, 0.55) 0%,
              rgba(255, 255, 255, 0.2) 38%,
              rgba(0, 0, 0, 0.035) 72%,
              transparent 100%
            )
          `;
        } else {
          overlayRef.current.style.background = `
            radial-gradient(460px circle at ${cx}px ${cy}px,
              rgba(0, 0, 0, 0.42) 0%,
              rgba(0, 0, 0, 0.22) 42%,
              rgba(255, 255, 255, 0.015) 74%,
              transparent 100%
            )
          `;
        }
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-30 transition-opacity duration-300"
      style={{ opacity: 0 }}
    />
  );
}
