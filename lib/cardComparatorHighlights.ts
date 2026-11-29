import { Card } from "@/lib/interface";

export type CardHighlightFilter = "all" | "no_fee" | "cashback" | "top_score";

export function isNoFeeCard(card: Card): boolean {
  return typeof card.cuotaManejo === "number" && card.cuotaManejo === 0;
}

function compareCardsForHighlight(a: Card, b: Card): number {
  const scoreDiff = (b.score ?? 0) - (a.score ?? 0);
  if (scoreDiff !== 0) return scoreDiff;

  const feeA = a.cuotaManejo ?? Number.MAX_SAFE_INTEGER;
  const feeB = b.cuotaManejo ?? Number.MAX_SAFE_INTEGER;
  if (feeA !== feeB) return feeA - feeB;

  const rateA = a.tasaInteresEfectivaAnual ?? Number.MAX_SAFE_INTEGER;
  const rateB = b.tasaInteresEfectivaAnual ?? Number.MAX_SAFE_INTEGER;
  return rateA - rateB;
}

function dedupeCards(cards: Card[]): Card[] {
  const seen = new Set<string>();
  const unique: Card[] = [];
  for (const card of cards) {
    if (!card?._id || seen.has(card._id)) continue;
    seen.add(card._id);
    unique.push(card);
  }
  return unique;
}

export function filterHighlightedCards(
  cards: Card[],
  filter: CardHighlightFilter,
  limit = 6,
): Card[] {
  const unique = dedupeCards(cards);

  if (filter === "no_fee") {
    return unique
      .filter(isNoFeeCard)
      .sort(compareCardsForHighlight)
      .slice(0, limit);
  }

  if (filter === "cashback") {
    return unique
      .filter(
        (card) =>
          card.programaRecompensas === "cashback" ||
          card.programaRecompensas === "millas",
      )
      .sort((a, b) => {
        const noFeeDiff = Number(isNoFeeCard(b)) - Number(isNoFeeCard(a));
        if (noFeeDiff !== 0) return noFeeDiff;
        return compareCardsForHighlight(a, b);
      })
      .slice(0, limit);
  }

  if (filter === "top_score") {
    return [...unique].sort(compareCardsForHighlight).slice(0, limit);
  }

  return [...unique]
    .sort((a, b) => {
      const noFeeDiff = Number(isNoFeeCard(b)) - Number(isNoFeeCard(a));
      if (noFeeDiff !== 0) return noFeeDiff;
      return compareCardsForHighlight(a, b);
    })
    .slice(0, limit);
}

export function pickDefaultComparisonPair(cards: Card[]): Card[] {
  const unique = dedupeCards(cards);
  if (unique.length === 0) return [];

  const noFeeSorted = unique.filter(isNoFeeCard).sort(compareCardsForHighlight);
  if (noFeeSorted.length >= 2) {
    return noFeeSorted.slice(0, 2);
  }

  const remaining = unique
    .filter((card) => !noFeeSorted.some((picked) => picked._id === card._id))
    .sort(compareCardsForHighlight);

  return [...noFeeSorted, ...remaining].slice(0, 2);
}
