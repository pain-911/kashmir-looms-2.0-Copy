"use client";

import { useRef } from "react";
import { MotionConfig, motion, useScroll, useTransform } from "framer-motion";

export function StoryReveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return <MotionConfig reducedMotion="user"><motion.div className={`story-reveal${className ? ` ${className}` : ""}`} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.16 }} transition={{ duration: 0.62, delay, ease: [0.22, 0.75, 0.18, 1] }}>{children}</motion.div></MotionConfig>;
}

export function StoryParallax({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-2.5%", "2.5%"]);
  return <MotionConfig reducedMotion="user"><motion.div ref={ref} className={`story-parallax${className ? ` ${className}` : ""}`} style={{ y }}>{children}</motion.div></MotionConfig>;
}
