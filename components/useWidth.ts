"use client";
import { useEffect, useRef, useState } from "react";

/** Width of an element in CSS pixels, so a chart's viewBox matches the screen and its 12px labels stay 12px. */
export function useWidth<T extends HTMLElement>(fallback = 1000) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(300, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}
