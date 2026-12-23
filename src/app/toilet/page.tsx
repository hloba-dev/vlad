"use client";

import { useRouter } from "next/navigation";
import { useData } from "@/components/data-provider";
import { History, type HistoryGroup } from "@/components/history";
import { ToiletForm } from "@/components/toilet-form";
import {
  DAY,
  dayKey,
  dayLabel,
  formatClock,
  formatDuration,
  groupByDay,
  plural,
} from "@/lib/time";

export default function ToiletPage() {
  const { toilets, now, remove } = useData();
  const router = useRouter();

  const entries = toilets.map((toilet, i) => {
    const at = Date.parse(toilet.happened_at);
    const older = toilets[i + 1];
    return { toilet, at, gap: older ? at - Date.parse(older.happened_at) : null };
  });
  const groups: HistoryGroup[] = groupByDay(entries, (entry) => entry.at).map(
    ({ day, items }) => ({
      key: dayKey(day),
      label: dayLabel(day, now),
      summary: `${items.length} ${plural(items.length, ["раз", "раза", "раз"])}`,
      rows: items.map(({ toilet, at, gap }) => ({
        id: toilet.id,
        time: formatClock(at),
        text: "Сходил в туалет",
        note:
          gap !== null && gap < DAY
            ? `через ${formatDuration(gap)} после прошлого`
            : undefined,
      })),
    }),
  );

  return (
    <>
      <ToiletForm onSaved={() => router.push("/")} />

      <History
        groups={groups}
        empty="Записей пока нет"
        onDelete={(id) => remove("toilets", id)}
      />
    </>
  );
}
