"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { flushSync } from "react-dom";

export type Theme = "dark" | "light";

interface ThemeOrigin {
  x: number;
  y: number;
}

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (origin?: ThemeOrigin) => void;
  setTheme: (theme: Theme, origin?: ThemeOrigin) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  toggleTheme: () => {},
  setTheme: () => {},
});

function applyDomTheme(next: Theme) {
  window.localStorage.setItem("portfolio-theme", next);
  document.documentElement.classList.toggle("light", next === "light");
  document.documentElement.classList.toggle("dark", next === "dark");
  document.documentElement.style.colorScheme = next;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");

  useEffect(() => {
    const saved = window.localStorage.getItem("portfolio-theme");
    const initial: Theme = saved === "light" ? "light" : "dark";
    setThemeState(initial);
    applyDomTheme(initial);
  }, []);

  const setTheme = (next: Theme, origin?: ThemeOrigin) => {
    if (next === theme) return;

    const root = document.documentElement;
    const x = origin ? `${origin.x}px` : "85%";
    const y = origin ? `${origin.y}px` : "15%";
    root.style.setProperty("--theme-x", x);
    root.style.setProperty("--theme-y", y);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (!prefersReduced && typeof doc.startViewTransition === "function") {
      doc.startViewTransition(() => {
        flushSync(() => {
          setThemeState(next);
          applyDomTheme(next);
        });
      });
      return;
    }

    if (!prefersReduced) {
      root.classList.remove("theme-zoom");
      void root.offsetWidth;
      root.classList.add("theme-zoom");
      setTimeout(() => {
        root.classList.remove("theme-zoom");
      }, 780);
    }

    setThemeState(next);
    applyDomTheme(next);
  };

  const toggleTheme = (origin?: ThemeOrigin) => {
    setTheme(theme === "dark" ? "light" : "dark", origin);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
