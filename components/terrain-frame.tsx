"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";

export function TerrainFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const router = useRouter();
  useEffect(() => {
    const figure = ref.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    let disposed = false;
    function sync() {
      if (motion.matches) {
        stop?.();
        stop = undefined;
        return;
      }
      void import("./terrain-motion").then(({ animateTerrain }) => {
        if (!disposed && !motion.matches && !stop) {
          stop = animateTerrain(figure, href => router.push(href));
        }
      }).catch(() => { /* Keep the server drawing and ordinary links on a failed chunk load. */ });
    }
    const frame = requestAnimationFrame(sync);
    motion.addEventListener("change", sync);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", sync);
      stop?.();
    };
  }, [router]);

  return <figure ref={ref} className="terrain" aria-label="Explore the network by topic">
    {children}
    <button hidden type="button" aria-label="Pause terrain animation">
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor">
        <path d="M4 2h3v12H4zM9 2h3v12H9z"/><path d="M4 2l10 6-10 6z"/>
      </svg>
    </button>
  </figure>;
}
