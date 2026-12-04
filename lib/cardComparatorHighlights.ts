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

export type CardUsageProfileId =
  | "sin_cuota"
  | "cashback_diario"
  | "viajes_millas";

export interface CardUsageProfileMeta {
  id: CardUsageProfileId;
  title: string;
  shortLabel: string;
  description: string;
  tipColombia: string;
}

export const CARD_USAGE_PROFILES: CardUsageProfileMeta[] = [
  {
    id: "sin_cuota",
    title: "Sin cuota ($0)",
    shortLabel: "Primera tarjeta o uso ocasional",
    description:
      "Evita costos fijos mensuales ($0 de cuota de manejo o exoneración fácil) mientras construyes historial o compras a 1 cuota.",
    tipColombia:
      "Ahorras hasta $360.000+ al año frente a una tarjeta tradicional con cuota de $30.000/mes.",
  },
  {
    id: "cashback_diario",
    title: "Cashback supermercado / gasolina",
    shortLabel: "Mercado, gasolina y gastos diarios",
    description:
      "Maximiza devoluciones en supermercados, combustible, domicilios y compras del día a día pagando siempre a 1 cuota.",
    tipColombia:
      "Compara que tu cashback mensual supere el valor de la cuota de manejo antes de elegir.",
  },
  {
    id: "viajes_millas",
    title: "Viajes y millas",
    shortLabel: "Vuelos, salas VIP y compras en USD",
    description:
      "Prioriza acumulación de millas, alianzas con aerolíneas y menor sobrecosto en pagos internacionales.",
    tipColombia:
      "Revisa la comisión por transacciones internacionales (0%–3%) y paga siempre en la moneda local del viaje.",
  },
];

function normalizeCardText(card: Card): string {
  const parts = [
    card.name,
    card.bank?.title,
    card.cuotaManejoExohonerable,
    ...(card.benefits ?? []),
    ...(card.alianzas ?? []),
  ];
  return parts
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function hasExonerableFee(card: Card): boolean {
  const text = (card.cuotaManejoExohonerable ?? "").trim().toLowerCase();
  if (!text) return false;
  return !["no", "n/a", "no aplica", "ninguna"].includes(text);
}

function matchesCashbackDaily(card: Card): boolean {
  if (card.programaRecompensas === "cashback") return true;
  const text = normalizeCardText(card);
  return [
    "cashback",
    "devolucion",
    "supermercado",
    "mercado",
    "gasolina",
    "combustible",
    "rappi",
    "exito",
    "carulla",
    "domicilio",
    "restaurante",
  ].some((kw) => text.includes(kw));
}

function matchesTravelMiles(card: Card): boolean {
  if (card.programaRecompensas === "millas") return true;
  const text = normalizeCardText(card);
  const keywordMatch = [
    "milla",
    "viaj",
    "vuelo",
    "avianca",
    "lifemiles",
    "latam",
    "aeropuerto",
    "sala vip",
    "equipaje",
    "hotel",
    "internacional",
  ].some((kw) => text.includes(kw));
  if (keywordMatch) return true;
  return (
    card.comprasInternacionales === true &&
    typeof card.costoTransaccionesInternacionales === "number" &&
    card.costoTransaccionesInternacionales <= 2
  );
}

/**
 * Filtra y ordena tarjetas según un perfil de gasto colombiano para reducir
 * la parálisis de elección y alimentar la comparativa en 1 clic.
 */
export function filterCardsByUsageProfile(
  cards: Card[],
  profile: CardUsageProfileId,
  limit = 4,
): Card[] {
  const unique = dedupeCards(cards);
  if (unique.length === 0) return [];

  if (profile === "sin_cuota") {
    return [...unique]
      .sort((a, b) => {
        const noFeeDiff = Number(isNoFeeCard(b)) - Number(isNoFeeCard(a));
        if (noFeeDiff !== 0) return noFeeDiff;

        const exonerableDiff =
          Number(hasExonerableFee(b)) - Number(hasExonerableFee(a));
        if (exonerableDiff !== 0) return exonerableDiff;

        const feeA = a.cuotaManejo ?? Number.MAX_SAFE_INTEGER;
        const feeB = b.cuotaManejo ?? Number.MAX_SAFE_INTEGER;
        if (feeA !== feeB) return feeA - feeB;

        return compareCardsForHighlight(a, b);
      })
      .slice(0, limit);
  }

  if (profile === "cashback_diario") {
    const matched = unique.filter(matchesCashbackDaily).sort((a, b) => {
      const programDiff =
        Number(b.programaRecompensas === "cashback") -
        Number(a.programaRecompensas === "cashback");
      if (programDiff !== 0) return programDiff;

      const noFeeDiff = Number(isNoFeeCard(b)) - Number(isNoFeeCard(a));
      if (noFeeDiff !== 0) return noFeeDiff;

      return compareCardsForHighlight(a, b);
    });

    if (matched.length >= limit) return matched.slice(0, limit);

    const fallback = unique
      .filter((c) => !matched.some((m) => m._id === c._id))
      .sort((a, b) => {
        const noFeeDiff = Number(isNoFeeCard(b)) - Number(isNoFeeCard(a));
        if (noFeeDiff !== 0) return noFeeDiff;
        return compareCardsForHighlight(a, b);
      });

    return [...matched, ...fallback].slice(0, limit);
  }

  const matched = unique.filter(matchesTravelMiles).sort((a, b) => {
    const milesDiff =
      Number(b.programaRecompensas === "millas") -
      Number(a.programaRecompensas === "millas");
    if (milesDiff !== 0) return milesDiff;

    const intlFeeA = a.costoTransaccionesInternacionales ?? Number.MAX_SAFE_INTEGER;
    const intlFeeB = b.costoTransaccionesInternacionales ?? Number.MAX_SAFE_INTEGER;
    if (intlFeeA !== intlFeeB) return intlFeeA - intlFeeB;

    return compareCardsForHighlight(a, b);
  });

  if (matched.length >= limit) return matched.slice(0, limit);

  const fallback = unique
    .filter((c) => !matched.some((m) => m._id === c._id))
    .sort((a, b) => {
      const intlDiff =
        Number(Boolean(b.comprasInternacionales)) -
        Number(Boolean(a.comprasInternacionales));
      if (intlDiff !== 0) return intlDiff;
      return compareCardsForHighlight(a, b);
    });

  return [...matched, ...fallback].slice(0, limit);
}
