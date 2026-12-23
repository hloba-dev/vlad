export type Feeding = {
  id: string;
  fed_at: string;
  amount_ml: number;
};

export type Toilet = {
  id: string;
  happened_at: string;
};

export type Sleep = {
  id: string;
  started_at: string;
  ended_at: string | null;
};

export type SolidUnit = "g" | "ml";
export type SolidReaction = "ok" | "dislike" | "allergy";

export type Solid = {
  id: string;
  eaten_at: string;
  product: string;
  amount: number;
  unit: SolidUnit;
  reaction: SolidReaction;
  note: string | null;
};

export type NewSolid = Omit<Solid, "id" | "eaten_at">;
