"use client";

import { useState } from "react";

/** Text that rolls to its new value: the old one leaves upwards, the new one rises. */
export function RollText({ text, className = "" }: { text: string; className?: string }) {
  const [shown, setShown] = useState<{ current: string; previous: string | null }>({
    current: text,
    previous: null,
  });
  if (shown.current !== text) setShown({ current: text, previous: shown.current });

  return (
    <span className={`relative block overflow-hidden ${className}`}>
      {shown.previous !== null && (
        <span
          key={`out-${shown.previous}`}
          aria-hidden="true"
          className="roll-out absolute inset-x-0 top-0 block"
        >
          {shown.previous}
        </span>
      )}
      <span
        key={shown.current}
        className={`block ${shown.previous !== null ? "roll-in" : ""}`}
      >
        {shown.current}
      </span>
    </span>
  );
}
