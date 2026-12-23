"use client";

import { useEffect, useRef, type ReactNode } from "react";

const TRIGGER = 72;
const MAX_PULL = 110;
const HOLD = 60;
const SLOP = 8;
const RADIUS = 13;
const LENGTH = 2 * Math.PI * RADIUS;

type PullToRefreshProps = {
  onRefresh: () => Promise<void>;
  className?: string;
  children: ReactNode;
};

/**
 * Swipe down from the top of the page to refresh. The gesture writes styles
 * straight to the DOM so that dragging never re-renders the page.
 */
export function PullToRefresh({ onRefresh, className = "", children }: PullToRefreshProps) {
  const content = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const arc = useRef<SVGCircleElement>(null);
  const latestRefresh = useRef(onRefresh);

  useEffect(() => {
    latestRefresh.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    let startX = 0;
    let startY = 0;
    let tracking = false;
    let pulling = false;
    let busy = false;
    let disposed = false;
    let pull = 0;

    function draw(distance: number, animate: boolean) {
      if (!content.current || !ring.current || !arc.current) return;
      const progress = Math.min(1, distance / TRIGGER);
      content.current.style.transition = animate ? "transform 0.3s ease-out" : "none";
      // No transform at rest, so the page keeps its normal containing blocks.
      content.current.style.transform = distance > 0 ? `translateY(${distance}px)` : "";
      ring.current.style.transition = animate ? "opacity 0.3s ease-out" : "none";
      ring.current.style.opacity = String(progress);
      if (!busy) arc.current.style.strokeDashoffset = String(LENGTH * (1 - progress));
    }

    function onStart(event: TouchEvent) {
      const target = event.target as Element | null;
      tracking =
        !busy &&
        event.touches.length === 1 &&
        window.scrollY <= 0 &&
        !target?.closest("[role=dialog], .wheel, nav");
      pulling = false;
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
    }

    function onMove(event: TouchEvent) {
      if (!tracking) return;
      const dx = event.touches[0].clientX - startX;
      const dy = event.touches[0].clientY - startY;
      if (!pulling) {
        if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
        if (dy <= 0 || Math.abs(dx) > dy || window.scrollY > 0) {
          tracking = false;
          return;
        }
        pulling = true;
      }
      if (event.cancelable) event.preventDefault();
      pull = Math.min(MAX_PULL, Math.max(0, (dy - SLOP) * 0.5));
      draw(pull, false);
    }

    async function onEnd(event: TouchEvent) {
      if (!pulling) return;
      tracking = false;
      pulling = false;
      const released = pull;
      pull = 0;
      if (event.type === "touchcancel" || released < TRIGGER) {
        draw(0, true);
        return;
      }
      busy = true;
      // A quarter is left open so that the rotation is visible.
      if (arc.current) arc.current.style.strokeDashoffset = String(LENGTH * 0.25);
      ring.current?.classList.add("ptr-spin");
      draw(HOLD, true);
      try {
        await latestRefresh.current();
      } finally {
        busy = false;
        if (!disposed) {
          draw(0, true);
          ring.current?.classList.remove("ptr-spin");
        }
      }
    }

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      disposed = true;
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  return (
    <div ref={content} className={`relative ${className}`}>
      <div
        ref={ring}
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 left-1/2 -ml-4 size-8 opacity-0"
      >
        <svg viewBox="0 0 32 32" className="size-8 -rotate-90" fill="none" strokeWidth="3.5">
          <defs>
            <linearGradient id="ptr-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--food)" />
              <stop offset="50%" stopColor="var(--sleep)" />
              <stop offset="100%" stopColor="var(--toilet)" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r={RADIUS} className="stroke-ink/10" />
          <circle
            ref={arc}
            cx="16"
            cy="16"
            r={RADIUS}
            stroke="url(#ptr-gradient)"
            strokeLinecap="round"
            strokeDasharray={LENGTH}
            strokeDashoffset={LENGTH}
          />
        </svg>
      </div>
      {children}
    </div>
  );
}
