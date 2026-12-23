"use client";

import { useEffect, useRef } from "react";

export type IntroPhase = "hold" | "burst" | "done";

const HOLD_MS = 650;
const BURST_MS = 400;
const ORB = 88;
const ICON = 44;

// The fourth circle stays hidden until the burst: there are four cards to fill.
const FLYERS = ["var(--food)", "var(--sleep)", "var(--toilet)", "var(--weaning)"];

const orbBackground = (color: string) =>
  `radial-gradient(circle, ${color} 0%, color-mix(in srgb, ${color} 55%, transparent) 45%, transparent 72%)`;

/** Launch screen: orbiting circles that fly apart into the card icons. */
export function Splash({
  phase,
  onPhase,
}: {
  phase: IntroPhase;
  onPhase: (phase: IntroPhase) => void;
}) {
  const orbit = useRef<HTMLDivElement>(null);
  const flyers = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const skip = setTimeout(() => onPhase("done"), 0);
      return () => clearTimeout(skip);
    }

    const burst = setTimeout(() => {
      const icons = document.querySelectorAll<HTMLElement>("[data-card-icon]");
      const orbs = orbit.current?.querySelectorAll<HTMLElement>(".splash-orb") ?? [];
      flyers.current.forEach((flyer, i) => {
        const icon = icons[i];
        const orb = orbs[i % orbs.length];
        if (!flyer || !icon || !orb) return;
        const from = orb.getBoundingClientRect();
        const to = icon.getBoundingClientRect();
        const at = (rect: DOMRect, scale: number) =>
          `translate(${rect.left + rect.width / 2 - ORB / 2}px, ${
            rect.top + rect.height / 2 - ORB / 2
          }px) scale(${scale})`;
        const start = at(from, from.width / ORB);
        const end = at(to, ICON / ORB);
        flyer.animate(
          [
            { transform: start, opacity: 1 },
            { transform: end, opacity: 1, offset: 0.7 },
            { transform: end, opacity: 0 },
          ],
          { duration: BURST_MS, easing: "ease-out", fill: "both" },
        );
      });
      onPhase("burst");
    }, HOLD_MS);
    const done = setTimeout(() => onPhase("done"), HOLD_MS + BURST_MS);
    return () => {
      clearTimeout(burst);
      clearTimeout(done);
    };
  }, [onPhase]);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className={`splash fixed inset-0 z-[60] ${phase === "burst" ? "splash-burst" : ""}`}
    >
      <div className="splash-bg absolute inset-0 bg-bg" />
      <div ref={orbit} className="splash-orbit">
        {FLYERS.slice(0, 3).map((color, i) => (
          <div
            key={color}
            className="absolute inset-0"
            style={{ transform: `rotate(${i * 120}deg) translateY(-38px)` }}
          >
            <div
              className="splash-orb size-full rounded-full"
              style={{ background: orbBackground(color), animationDelay: `${i * -0.35}s` }}
            />
          </div>
        ))}
      </div>
      {FLYERS.map((color, i) => (
        <div
          key={color}
          ref={(element) => {
            flyers.current[i] = element;
          }}
          className="absolute top-0 left-0 rounded-full opacity-0"
          style={{ width: ORB, height: ORB, background: orbBackground(color) }}
        />
      ))}
    </div>
  );
}
