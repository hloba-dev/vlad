"use client";

import { useState } from "react";
import { errorMessage, useData } from "@/components/data-provider";
import { Sheet } from "@/components/sheet";
import { isFutureTime, TimePicker } from "@/components/time-picker";
import { useTimeChoice } from "@/lib/hooks";
import { formatClock, formatDuration } from "@/lib/time";
import type { Sleep } from "@/lib/types";

export type SheetMode = "start" | "end";

export function SleepSheet({
  mode,
  openSleep,
  onClose,
  historyHref,
}: {
  mode: SheetMode;
  openSleep: Sleep | null;
  onClose: () => void;
  historyHref?: string;
}) {
  const { now, startSleep, endSleep, notify } = useData();
  const time = useTimeChoice(now);
  const [saving, setSaving] = useState(false);

  const sleepToEnd = mode === "end" ? openSleep : null;
  const startedAt = sleepToEnd ? Date.parse(sleepToEnd.started_at) : null;
  const beforeStart = startedAt !== null && time.value.getTime() <= startedAt;
  const canSave = !isFutureTime(time.value, now) && !beforeStart && !saving;

  async function save() {
    if (!canSave) return;
    setSaving(true);
    try {
      const at = time.resolve();
      if (sleepToEnd && startedAt !== null) {
        await endSleep(sleepToEnd.id, at);
        notify(
          `Проснулся в ${formatClock(at)} · спал ${formatDuration(at.getTime() - startedAt)}`,
        );
      } else {
        await startSleep(at);
        notify(`Уснул в ${formatClock(at)}`);
      }
      onClose();
    } catch (error) {
      notify(errorMessage(error), "error");
      setSaving(false);
    }
  }

  let hint = "";
  if (startedAt !== null) {
    hint = beforeStart
      ? `Должно быть позже, чем уснул (${formatClock(startedAt)})`
      : `Проспал ${formatDuration(time.value.getTime() - startedAt)}`;
  }

  return (
    <Sheet
      title={mode === "start" ? "Когда уснул?" : "Когда проснулся?"}
      onClose={onClose}
      historyHref={historyHref}
    >
      <TimePicker time={time} now={now} label="Время" />
      <p
        aria-live="polite"
        className={`mt-2 h-6 text-center font-semibold ${beforeStart ? "text-danger" : ""}`}
      >
        {hint}
      </p>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onClose}
          className="h-14 rounded-2xl bg-ink/8 text-lg font-semibold active:bg-ink/15"
        >
          Отмена
        </button>
        <button
          type="button"
          onClick={save}
          disabled={!canSave}
          className="h-14 rounded-2xl bg-ink text-lg font-bold text-bg active:opacity-80 disabled:opacity-40"
        >
          {saving ? "Сохраняю…" : "Сохранить"}
        </button>
      </div>
    </Sheet>
  );
}
