import type { Solid, SolidReaction, SolidUnit } from "@/lib/types";

export const UNIT_LABEL: Record<SolidUnit, string> = { g: "г", ml: "мл" };

export const REACTIONS: { value: SolidReaction; emoji: string; label: string }[] = [
  { value: "ok", emoji: "🙂", label: "Нормально" },
  { value: "dislike", emoji: "😖", label: "Не понравилось" },
  { value: "allergy", emoji: "⚠️", label: "Аллергия" },
];

export function reactionLabel(reaction: SolidReaction): string {
  const found = REACTIONS.find((item) => item.value === reaction);
  return found ? `${found.emoji} ${found.label}` : "";
}

export function solidAmount(solid: Pick<Solid, "amount" | "unit">): string {
  return `${solid.amount} ${UNIT_LABEL[solid.unit]}`;
}

/** Distinct products, most recent first. Expects `solids` sorted newest first. */
export function recentProducts(solids: Solid[], limit: number): string[] {
  const seen = new Map<string, string>();
  for (const { product } of solids) {
    const key = product.toLocaleLowerCase("ru");
    if (!seen.has(key)) seen.set(key, product);
    if (seen.size === limit) break;
  }
  return [...seen.values()];
}
