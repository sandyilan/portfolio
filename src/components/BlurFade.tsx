"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

let hasAnimatedOnce = false;

interface BlurFadeProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
}

export default function BlurFade({
  children,
  delay = 0,
  duration = 1.2,
  className,
}: BlurFadeProps) {
  const [shouldAnimate] = useState(() => !hasAnimatedOnce);

  useEffect(() => {
    hasAnimatedOnce = true;
  }, []);

  if (!shouldAnimate) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 6, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
