"use client";

import React from "react";
import dynamic from "next/dynamic";
import BlurFade from "./BlurFade";
import { useTheme } from "./ThemeProvider";

const DitherWave = dynamic(() => import("./DitherWave"), { ssr: false });

export default function HeroBanner() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  return (
    <>
      <BlurFade
        duration={1.5}
        delay={0.1}
        className="absolute inset-x-0 top-0 h-[40vh]"
      >
        <div className="w-full h-full" aria-hidden="true">
          <DitherWave
            waveColor={
              isLight
                ? [0.92, 0.24, 0.04]
                : [0.996078431372549, 0.1803921568627451, 0]
            }
            bgColor={isLight ? [0.98, 0.969, 0.949] : [0.051, 0.024, 0.016]}
            isLight={isLight}
            disableAnimation={false}
            enableMouseInteraction={true}
            mouseRadius={0.48}
            colorNum={4.3}
            pixelSize={2}
            waveAmplitude={0.44}
            waveFrequency={2.3}
            waveSpeed={0.03}
          />
        </div>
      </BlurFade>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[10vh] h-[30vh] bg-gradient-to-t from-background via-background/80 to-transparent pointer-events-none z-10"
      />
    </>
  );
}
