"use client";

import { useCallback, useState, type CSSProperties } from "react";
import { useData } from "@/components/data-provider";
import { FeedingForm } from "@/components/feeding-form";
import { RollText } from "@/components/roll-text";
import { Sheet } from "@/components/sheet";
import { SleepSheet } from "@/components/sleep-sheet";
import { SolidForm } from "@/components/solid-form";
import { ToiletForm } from "@/components/toilet-form";
import { solidAmount } from "@/lib/solids";
import { findLastFinishedSleep, findOpenSleep } from "@/lib/stats";
import { formatAgo, formatDuration, formatWhen } from "@/lib/time";

type Section = "food" | "sleep" | "toilet" | "weaning";
type CardText = { main: string; sub: string };

const NO_RECORDS: CardText = { main: "Нет записей", sub: "Нажмите, чтобы добавить" };
const PRODUCT_CHARS = 28;

/** Keeps "12 мин" together when a value wraps in a narrow card. */
function keepUnits(text: string): string {
  return text.replace(/(\d) (?=\S)/g, "$1\u00a0");
}

function shorten(text: string): string {
  return text.length > PRODUCT_CHARS ? `${text.slice(0, PRODUCT_CHARS - 1).trimEnd()}…` : text;
}

export default function HomePage() {
  const { feedings, toilets, sleeps, solids, solidsMissing, loaded, now } = useData();
  const [open, setOpen] = useState<Section | null>(null);
  // Fixed when the sheet opens: saving a sleep must not flip the sheet's mode.
  const [sleepMode, setSleepMode] = useState<"start" | "end">("start");
  const close = useCallback(() => setOpen(null), []);

  const lastFeeding = feedings[0];
  const lastToilet = toilets[0];
  const lastSolid = solids[0];
  const openSleep = findOpenSleep(sleeps);
  const lastSleep = findLastFinishedSleep(sleeps);

  const food: CardText = lastFeeding
    ? {
        main: formatAgo(now - Date.parse(lastFeeding.fed_at)),
        sub: `${lastFeeding.amount_ml} мл ${formatWhen(lastFeeding.fed_at, now)}`,
      }
    : NO_RECORDS;

  let sleep: CardText = NO_RECORDS;
  if (openSleep) {
    sleep = {
      main: `Спит ${formatDuration(now - Date.parse(openSleep.started_at))}`,
      sub: `уснул ${formatWhen(openSleep.started_at, now)}`,
    };
  } else if (lastSleep?.ended_at) {
    sleep = {
      main: `Не спит ${formatDuration(now - Date.parse(lastSleep.ended_at))}`,
      sub: `проснулся ${formatWhen(lastSleep.ended_at, now)}`,
    };
  }

  const toilet: CardText = lastToilet
    ? {
        main: formatAgo(now - Date.parse(lastToilet.happened_at)),
        sub: formatWhen(lastToilet.happened_at, now),
      }
    : NO_RECORDS;

  let weaning: CardText = { main: "Ещё не было", sub: "Нажмите, чтобы добавить" };
  if (solidsMissing) {
    weaning = { main: "Не настроено", sub: "Выполните schema.sql в Supabase" };
  } else if (lastSolid) {
    weaning = {
      main: formatAgo(now - Date.parse(lastSolid.eaten_at)),
      sub: `${shorten(lastSolid.product)}, ${solidAmount(lastSolid)} ${formatWhen(lastSolid.eaten_at, now)}`,
    };
  }

  function openSleepSheet() {
    setSleepMode(openSleep ? "end" : "start");
    setOpen("sleep");
  }

  return (
    <>
      <div className="grid auto-rows-fr grid-cols-2 gap-3">
        <HomeCard
          order={0}
          tone="food"
          emoji="🍼"
          title="Еда"
          text={food}
          loaded={loaded}
          onClick={() => setOpen("food")}
        />
        <HomeCard
          order={1}
          tone="sleep"
          emoji={openSleep ? "😴" : "🌙"}
          title="Сон"
          text={sleep}
          loaded={loaded}
          active={openSleep !== null}
          onClick={openSleepSheet}
        />
        <HomeCard
          order={2}
          tone="toilet"
          emoji="🚽"
          title="Туалет"
          text={toilet}
          loaded={loaded}
          onClick={() => setOpen("toilet")}
        />
        <HomeCard
          order={3}
          tone="weaning"
          emoji="🥣"
          title="Прикорм"
          text={weaning}
          loaded={loaded}
          onClick={() => setOpen("weaning")}
        />
      </div>

      {open === "food" && (
        <Sheet title="Еда" onClose={close} historyHref="/feeding">
          <FeedingForm onSaved={close} />
        </Sheet>
      )}
      {open === "sleep" && (
        <SleepSheet
          mode={sleepMode}
          openSleep={openSleep}
          onClose={close}
          historyHref="/sleep"
        />
      )}
      {open === "toilet" && (
        <Sheet title="Туалет" onClose={close} historyHref="/toilet">
          <ToiletForm onSaved={close} />
        </Sheet>
      )}
      {open === "weaning" && (
        <Sheet title="Прикорм" onClose={close} historyHref="/solids">
          <SolidForm onSaved={close} />
        </Sheet>
      )}
    </>
  );
}

function HomeCard({
  order,
  tone,
  emoji,
  title,
  text,
  loaded,
  active = false,
  onClick,
}: {
  order: number;
  tone: Section;
  emoji: string;
  title: string;
  text: CardText;
  loaded: boolean;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <div
      className="card-in grid"
      style={{ "--tone": `var(--${tone})`, "--order": order } as CSSProperties}
    >
      <button
        type="button"
        onClick={onClick}
        disabled={!loaded}
        aria-haspopup="dialog"
        data-active={active || undefined}
        className="glass-card flex min-h-[clamp(11rem,25dvh,13.5rem)] min-w-0 flex-col items-start rounded-3xl p-3.5 text-left"
      >
        <span
          data-card-icon
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-[color-mix(in_srgb,var(--tone)_22%,transparent)] text-2xl"
        >
          {emoji}
        </span>
        <span className="mt-3 flex items-center gap-2 text-sm font-medium text-ink-2">
          {title}
          {active && <span className="pulse-dot" />}
        </span>
        {loaded ? (
          <>
            <RollText
              text={keepUnits(text.main)}
              className="w-full text-[22px] leading-[26px] font-semibold tracking-tight"
            />
            <RollText
              text={keepUnits(text.sub)}
              className="mt-1 w-full text-[13px] leading-[18px] break-words text-muted"
            />
          </>
        ) : (
          <>
            <span className="shimmer mt-1 h-6 w-4/5 rounded-lg" />
            <span className="shimmer mt-2 h-4 w-3/5 rounded-md" />
          </>
        )}
      </button>
    </div>
  );
}
