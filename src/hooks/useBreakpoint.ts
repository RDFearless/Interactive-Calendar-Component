import { useState, useEffect } from "react";

type Breakpoint = "mobile" | "desktop";

const DESKTOP_BREAKPOINT = 768;

export function useBreakpoint(): Breakpoint {
  const [bp, setBp] = useState<Breakpoint>(
    () => (window.innerWidth >= DESKTOP_BREAKPOINT ? "desktop" : "mobile")
  );

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${DESKTOP_BREAKPOINT}px)`);
    const handler = (e: MediaQueryListEvent) => {
      setBp(e.matches ? "desktop" : "mobile");
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return bp;
}
