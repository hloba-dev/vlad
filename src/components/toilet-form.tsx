"use client";

import { useState, type FormEvent } from "react";
import { errorMessage, useData } from "@/components/data-provider";
import { isFutureTime, TimePicker } from "@/components/time-picker";
import { useTimeChoice } from "@/lib/hooks";
import { formatClock } from "@/lib/time";

export function ToiletForm({ onSaved }: { onSaved: () => void }) {
  const { now, addToilet, notify } = useData();
  const time = useTimeChoice(now);
  const [saving, setSaving] = useState(false);

  const canSave = !isFutureTime(time.value, now) && !saving;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSave) return;
    setSaving(true);
    try {
      const at = time.resolve();
      await addToilet(at);
      notify(`Туалет отмечен в ${formatClock(at)}`);
      onSaved();
    } catch (error) {
      notify(errorMessage(error), "error");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
      <div className="rounded-3xl border border-line bg-card px-4 pt-1 pb-2">
        <TimePicker time={time} now={now} label="Когда сходил" />
      </div>
      <button
        type="submit"
        disabled={!canSave}
        className="h-14 rounded-2xl bg-ink text-lg font-bold text-bg active:opacity-80 disabled:opacity-40"
      >
        {saving ? "Сохраняю…" : "Отметить"}
      </button>
    </form>
  );
}
