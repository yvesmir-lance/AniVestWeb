import { PRODUCE_CATALOG } from "./seedData";

const VISUALS = {
  pechay: { emoji: "🥬", tone: "leaf" },
  tomatoes: { emoji: "🍅", tone: "tomato" },
  eggplant: { emoji: "🍆", tone: "plum" },
  kangkong: { emoji: "🌿", tone: "leaf" },
  squash: { emoji: "🎃", tone: "amber" },
  okra: { emoji: "🫛", tone: "olive" },
  ampalaya: { emoji: "🥒", tone: "leaf" },
  "sweet-potato": { emoji: "🍠", tone: "clay" },
};

export function produceVisual(id) {
  return VISUALS[id] || { emoji: "🌱", tone: "leaf" };
}

export function visualForItem(item) {
  const id = item?.produceId || PRODUCE_CATALOG.find((p) => p.name === item?.name)?.id;
  return produceVisual(id);
}

export function produceCategory(id) {
  return PRODUCE_CATALOG.find((p) => p.id === id)?.category || "Produce";
}

export function produceName(id) {
  return PRODUCE_CATALOG.find((p) => p.id === id)?.name || id;
}
