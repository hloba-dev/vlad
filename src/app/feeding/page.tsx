"use client";

import { useRouter } from "next/navigation";
import { useData } from "@/components/data-provider";
import { FeedingForm } from "@/components/feeding-form";
import { History, type HistoryGroup } from "@/components/history";
import {
  DAY,
  dayKey,
  dayLabel,
  formatClock,
  formatDuration,
  groupByDay,
  plural,
} from "@/lib/time";

export default function FeedingPage() {
  const { feedings, now, remove } = useData();
  const router = useRouter();

  const entries = feedings.map((feeding, i) => {
    const at = Date.parse(feeding.fed_at);
    const older = feedings[i + 1];
    return { feeding, at, gap: older ? at - Date.parse(older.fed_at) : null };
  });
  const groups: HistoryGroup[] = groupByDay(entries, (entry) => entry.at).map(
    ({ day, items }) => {
      const total = items.reduce((sum, entry) => sum + entry.feeding.amount_ml, 0);
      const count = `${items.length} ${plural(items.length, ["кормление", "кормления", "кормлений"])}`;
      return {
        key: dayKey(day),
        label: dayLabel(day, now),
        summary: `${count} · ${total} мл`,
        rows: items.map(({ feeding, at, gap }) => ({
          id: feeding.id,
          time: formatClock(at),
          text: `${feeding.amount_ml} мл`,
          note:
            gap !== null && gap < DAY
              ? `через ${formatDuration(gap)} после прошлого`
              : undefined,
        })),
      };
    },
  );

  return (
    <>
      <FeedingForm onSaved={() => router.push("/")} />

      <History
        groups={groups}
        empty="Кормлений пока нет"
        onDelete={(id) => remove("feedings", id)}
      />
    </>
  );
}
