"use client";

import { useRouter } from "next/navigation";
import { useData } from "@/components/data-provider";
import { History, type HistoryGroup } from "@/components/history";
import { SolidForm } from "@/components/solid-form";
import { reactionLabel, solidAmount } from "@/lib/solids";
import { dayKey, dayLabel, formatClock, groupByDay, plural } from "@/lib/time";

export default function SolidsPage() {
  const { solids, now, remove } = useData();
  const router = useRouter();

  const groups: HistoryGroup[] = groupByDay(solids, (solid) =>
    Date.parse(solid.eaten_at),
  ).map(({ day, items }) => ({
    key: dayKey(day),
    label: dayLabel(day, now),
    summary: `${items.length} ${plural(items.length, ["раз", "раза", "раз"])}`,
    rows: items.map((solid) => ({
      id: solid.id,
      time: formatClock(solid.eaten_at),
      text: `${solid.product}, ${solidAmount(solid)}`,
      note: [reactionLabel(solid.reaction), solid.note].filter(Boolean).join(" · "),
    })),
  }));

  return (
    <>
      <SolidForm onSaved={() => router.push("/")} />
      <History
        groups={groups}
        empty="Прикорма ещё не было"
        onDelete={(id) => remove("solids", id)}
      />
    </>
  );
}
