"use client";

import { useState, type FormEvent } from "react";
import { AmountField, parseAmount } from "@/components/amount-field";
import { errorMessage, useData } from "@/components/data-provider";
import { isFutureTime, TimePicker } from "@/components/time-picker";
import { useTimeChoice } from "@/lib/hooks";
import { formatClock } from "@/lib/time";

const PRESETS = [30, 60, 90, 120, 150, 180, 210, 240];
const STEP = 10;
const DEFAULT_ML = 90;

export function FeedingForm({ onSaved }: { onSaved: () => void }) {
  const { feedings, now, addFeeding, notify } = useData();
  const time = useTimeChoice(now);
  // Until edited, the amount suggests what was eaten last time.
  const [amountInput, setAmountInput] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const amountText = amountInput ?? String(feedings[0]?.amount_ml ?? DEFAULT_ML);
  const amount = parseAmount(amountText);
  const canSave = amount !== null && !isFutureTime(time.value, now) && !saving;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSave) return;
    setSaving(true);
    try {
      const at = time.resolve();
      await addFeeding(at, amount);
      notify(`Записано: ${amount} мл в ${formatClock(at)}`);
      onSaved();
    } catch (error) {
      notify(errorMessage(error), "error");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
      <div className="rounded-3xl border border-line bg-card px-4 pt-1 pb-2">
        <TimePicker time={time} now={now} />
      </div>
      <AmountField
        label="Сколько съел, мл"
        unit={<span className="text-xl font-semibold text-muted">мл</span>}
        value={amountText}
        onChange={setAmountInput}
        step={STEP}
        presets={PRESETS}
      />
      <button
        type="submit"
        disabled={!canSave}
        className="h-14 shrink-0 rounded-2xl bg-ink text-lg font-bold text-bg active:opacity-80 disabled:opacity-40"
      >
        {saving ? "Сохраняю…" : "Сохранить"}
      </button>
    </form>
  );
}
