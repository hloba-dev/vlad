"use client";

import type { ReactNode } from "react";
import { MinusIcon, PlusIcon } from "@/components/icons";

export const MAX_AMOUNT = 999;

/** The typed amount, or null while it cannot be saved. */
export function parseAmount(text: string): number | null {
  const amount = Number.parseInt(text, 10);
  return Number.isFinite(amount) && amount > 0 && amount <= MAX_AMOUNT ? amount : null;
}

type AmountFieldProps = {
  label: string;
  /** Shown next to the number: plain text or a unit switch. */
  unit: ReactNode;
  value: string;
  onChange: (value: string) => void;
  step: number;
  presets: number[];
};

export function AmountField({ label, unit, value, onChange, step, presets }: AmountFieldProps) {
  const amount = parseAmount(value);

  function stepBy(delta: number) {
    onChange(String(Math.min(MAX_AMOUNT, Math.max(step, (amount ?? 0) + delta))));
  }

  return (
    <div className="rounded-3xl border border-line bg-card py-3">
      <div className="flex items-center gap-3 px-4">
        <button
          type="button"
          onClick={() => stepBy(-step)}
          aria-label={`Меньше на ${step}`}
          className="grid size-14 shrink-0 place-items-center rounded-2xl bg-ink/8 active:bg-ink/15"
        >
          <MinusIcon />
        </button>
        <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5">
          <input
            aria-label={label}
            inputMode="numeric"
            pattern="[0-9]*"
            enterKeyHint="done"
            autoComplete="off"
            value={value}
            onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, 3))}
            onFocus={(event) => event.target.select()}
            className="w-[3.2ch] bg-transparent text-center text-5xl font-bold tabular-nums outline-none"
          />
          {unit}
        </div>
        <button
          type="button"
          onClick={() => stepBy(step)}
          aria-label={`Больше на ${step}`}
          className="grid size-14 shrink-0 place-items-center rounded-2xl bg-ink/8 active:bg-ink/15"
        >
          <PlusIcon />
        </button>
      </div>
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-4">
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onChange(String(preset))}
            aria-pressed={amount === preset}
            className={`h-11 shrink-0 rounded-full px-4 font-semibold tabular-nums ${
              amount === preset ? "bg-ink text-bg" : "bg-ink/8 active:bg-ink/15"
            }`}
          >
            {preset}
          </button>
        ))}
      </div>
    </div>
  );
}
