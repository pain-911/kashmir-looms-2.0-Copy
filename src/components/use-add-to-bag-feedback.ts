"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { useStore } from "@/components/store-provider";

export type AddButtonState = "idle" | "adding" | "added";

function animateBagArrival() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const bag = document.querySelector<HTMLElement>(".bag-icon-button");
  const badge = document.querySelector<HTMLElement>(".bag-count");
  if (bag && typeof bag.animate === "function") bag.animate([
    { transform: "scale(1) rotate(0deg)" },
    { transform: "scale(1.12) rotate(-5deg)", offset: 0.42 },
    { transform: "scale(.98) rotate(2deg)", offset: 0.72 },
    { transform: "scale(1) rotate(0deg)" },
  ], { duration: 360, easing: "cubic-bezier(.2,.75,.2,1)" });
  if (badge && typeof badge.animate === "function") badge.animate([
    { transform: "scale(1)" },
    { transform: "scale(1.24)", offset: 0.42 },
    { transform: "scale(1)" },
  ], { duration: 340, easing: "cubic-bezier(.2,.75,.2,1)" });
}

export function animateProductToBag(source: Element | null) {
  if (!source || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  const image = source.matches("img") ? source as HTMLImageElement : source.querySelector<HTMLImageElement>("img");
  const bag = document.querySelector<HTMLElement>(".bag-icon-button");
  if (!image || !bag || typeof image.animate !== "function") return 0;

  const start = image.getBoundingClientRect();
  const target = bag.getBoundingClientRect();
  if (start.width < 1 || start.height < 1 || target.width < 1 || target.height < 1) return 0;

  const clone = image.cloneNode(true) as HTMLImageElement;
  clone.style.cssText = `position:fixed;left:${start.left}px;top:${start.top}px;width:${start.width}px;height:${start.height}px;display:block;object-fit:cover;margin:0;pointer-events:none;z-index:140;border-radius:3px;box-shadow:0 8px 24px rgb(35 24 20 / 20%);transform-origin:center`;
  document.body.append(clone);

  const x = target.left + target.width / 2 - (start.left + start.width / 2);
  const y = target.top + target.height / 2 - (start.top + start.height / 2);
  const duration = window.matchMedia("(max-width: 600px)").matches ? 330 : 460;
  const animation = clone.animate([
    { transform: "translate3d(0, 0, 0) scale(1)", opacity: 0.94 },
    { transform: `translate3d(${x}px, ${y}px, 0) scale(.12)`, opacity: 0.35 },
  ], { duration, easing: "cubic-bezier(.22,.75,.18,1)", fill: "forwards" });
  animation.addEventListener("finish", () => clone.remove(), { once: true });
  animation.addEventListener("cancel", () => clone.remove(), { once: true });
  window.setTimeout(() => clone.remove(), duration + 180);
  return duration;
}

export function useAddToBagFeedback() {
  const { addToCart, openCartDrawer } = useStore();
  const [state, setState] = useState<AddButtonState>("idle");
  const locked = useRef(false);
  const finishTimer = useRef<number | null>(null);
  const resetTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (finishTimer.current !== null) window.clearTimeout(finishTimer.current);
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
  }, []);

  const add = useCallback((product: Product, size: string, color: string, quantity = 1, imageSource: Element | null = null, onComplete?: () => void) => {
    if (locked.current) return false;
    locked.current = true;
    setState("adding");
    if (!addToCart(product, size, color, quantity, { openDrawer: false })) {
      setState("idle");
      locked.current = false;
      return false;
    }
    const flightDuration = animateProductToBag(imageSource);
    finishTimer.current = window.setTimeout(() => {
      animateBagArrival();
      setState("added");
      openCartDrawer();
      onComplete?.();
      resetTimer.current = window.setTimeout(() => {
        setState("idle");
        locked.current = false;
      }, 900);
    }, Math.max(150, flightDuration));
    return true;
  }, [addToCart, openCartDrawer]);

  return { state, add };
}
