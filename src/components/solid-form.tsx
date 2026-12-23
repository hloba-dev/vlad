"use client";

import { useState, type FormEvent } from "react";
import { AmountField, parseAmount } from "@/components/amount-field";
import { errorMessage, useData } from "@/components/data-provider";
import { isFutureTime, TimePicker } from "@/components/time-picker";
import { useTimeChoice } from "@/lib/hooks";
import { REACTIONS, recentProducts, solidAmount, UNIT_LABEL } from "@/lib/solids";
import { formatClock, formatWhen } from "@/lib/time";
import type { SolidReaction, SolidUnit } from "@/lib/types";

const PRESETS = [10, 20, 30, 50, 80, 100, 150];
const STEP = 5;
const DEFAULT_AMOUNT = 30;
const RECENT_LIMIT = 8;
const UNITS: SolidUnit[] = ["g", "ml"];

const FIELD =
  "w-full rounded-2xl border border-line bg-ink/5 px-4 text-base outline-none placeholder:text-muted focus:border-weaning";

export function SolidForm({ onSaved }: { onSaved: () => void }) {
  const { solids, now, addSolid, notify } = useData();
  const time = useTimeChoice(now);
  const [timeOpen, setTimeOpen] = useState(false);
  const [product, setProduct] = useState("");
  // Until edited, amount and unit repeat the previous record.
  const [amountInput, setAmountInput] = useState<string | null>(null);
  const [unitInput, setUnitInput] = useState<SolidUnit | null>(null);
  const [reaction, setReaction] = useState<SolidReaction>("ok");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const recent = recentProducts(solids, RECENT_LIMIT);
  const amountText = amountInput ?? String(solids[0]?.amount ?? DEFAULT_AMOUNT);
  const amount = parseAmount(amountText);
  const unit = unitInput ?? solids[0]?.unit ?? "g";
  const productName = product.trim();
  const future = isFutureTime(time.value, now);
  const canSave = productName !== "" && amount !== null && !future && !saving;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSave) return;
    setSaving(true);
    try {
      const at = time.resolve();
      await addSolid(at, {
        product: productName,
        amount,
        unit,
        reaction,
        note: note.trim() || null,
      });
      notify(`Прикорм: ${productName}, ${solidAmount({ amount, unit })} в ${formatClock(at)}`);
      onSaved();
    } catch (error) {
      notify(errorMessage(error), "error");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
      <div>
        <input
          aria-label="Продукт"
          placeholder="Что дали? Например, пюре из кабачка"
          value={product}
          onChange={(event) => setProduct(event.target.value)}
          maxLength={80}
          enterKeyHint="done"
          autoComplete="off"
          className={`${FIELD} h-13`}
        />
        {recent.length > 0 && (
          <div
            role="group"
            aria-label="Недавние продукты"
            className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4"
          >
            {recent.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setProduct(name)}
                aria-pressed={productName === name}
                className={`h-11 max-w-60 shrink-0 truncate rounded-full px-4 text-sm font-semibold ${
                  productName === name ? "bg-weaning text-black" : "bg-ink/8 active:bg-ink/15"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>

      <AmountField
        label="Сколько съел"
        value={amountText}
        onChange={setAmountInput}
        step={STEP}
        presets={PRESETS}
        unit={
          <div role="group" aria-label="Единица" className="flex rounded-xl bg-ink/8 p-0.5">
            {UNITS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setUnitInput(value)}
                aria-pressed={unit === value}
                className={`h-11 min-w-9 rounded-[10px] px-1.5 text-sm font-semibold ${
                  unit === value ? "bg-ink text-bg" : "text-muted"
                }`}
              >
                {UNIT_LABEL[value]}
              </button>
            ))}
          </div>
        }
      />

      <div className="rounded-2xl border border-line px-4">
        {timeOpen ? (
          <div className="pt-1 pb-2">
            <TimePicker time={time} now={now} label="Время" />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setTimeOpen(true)}
            className="flex h-12 w-full items-center justify-between"
          >
            <span className="text-sm font-semibold text-ink-2">Время</span>
            <span className="font-semibold tabular-nums">
              {time.followsNow
                ? `сейчас, ${formatClock(time.value)}`
                : formatWhen(time.value, now)}
            </span>
          </button>
        )}
      </div>

      <div role="group" aria-label="Реакция" className="grid grid-cols-3 gap-2">
        {REACTIONS.map(({ value, emoji, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => setReaction(value)}
            aria-pressed={reaction === value}
            className={`flex h-16 flex-col items-center justify-center gap-0.5 rounded-2xl border text-xs font-semibold ${
              reaction !== value
                ? "border-transparent bg-ink/8 text-ink-2 active:bg-ink/15"
                : value === "allergy"
                  ? "border-danger bg-danger/15"
                  : "border-weaning bg-weaning/15"
            }`}
          >
            <span className="text-xl leading-6" aria-hidden="true">
              {emoji}
            </span>
            {label}
          </button>
        ))}
      </div>

      <textarea
        aria-label="Комментарий"
        placeholder="Комментарий"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        maxLength={500}
        rows={2}
        className={`${FIELD} resize-none py-3`}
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
