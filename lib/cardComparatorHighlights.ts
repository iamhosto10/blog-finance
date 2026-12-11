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

export type CardUsageProfileId = "zero_fee" | "cashback_daily" | "travel_miles";

export interface CardUsageProfileMeta {
  id: CardUsageProfileId;
  label: string;
  badge: string;
  headline: string;
  description: string;
}

export const CARD_USAGE_PROFILES: CardUsageProfileMeta[] = [
  {
    id: "zero_fee",
    label: "Sin cuota ($0)",
    badge: "Ahorro fijo",
    headline: "Ideal para primer historial o pagar a 1 cuota sin costos fijos",
    description:
      "Prioriza tarjetas con $0 de cuota de manejo en Colombia para que no pagues cargos mensuales cuando no financias compras.",
  },
  {
    id: "cashback_daily",
    label: "Cashback supermercado / gasolina",
    badge: "Retorno mensual",
    headline: "Ideal si concentras mercado, gasolina y suscripciones en la tarjeta",
    description:
      "Prioriza programas de cashback y puntos descontando la cuota de manejo anual para estimar tu ganancia neta en pesos.",
  },
  {
    id: "travel_miles",
    label: "Viajes y millas",
    badge: "Beneficios de viaje",
    headline: "Ideal para tiquetes, compras en USD y cobertura internacional",
    description:
      "Prioriza acumulación de millas y habilitación para compras internacionales evaluando si el beneficio compensa la cuota de manejo.",
  },
];

export const CARD_MONTHLY_SPEND_PRESETS = [800_000, 1_500_000, 3_000_000];

export interface RankedProfileCard {
  card: Card;
  estimatedAnnualBenefitCop: number;
  annualFeeCop: number;
  estimatedNetAnnualValueCop: number;
  matchReason: string;
}

function estimateRewardRateForProfile(
  card: Card,
  profileId: CardUsageProfileId,
): number {
  const program = card.programaRecompensas;
  if (profileId === "zero_fee") {
    if (program === "cashback") return 0.008;
    if (program === "millas") return 0.005;
    return 0;
  }

  if (profileId === "cashback_daily") {
    if (program === "cashback") return 0.015;
    if (program === "platino") return 0.007;
    if (program === "millas") return 0.005;
    return 0;
  }

  // travel_miles
  const intlBonus = card.comprasInternacionales ? 0.003 : 0;
  if (program === "millas") return 0.016 + intlBonus;
  if (program === "cashback" || program === "platino") {
    return 0.008 + intlBonus;
  }
  return intlBonus;
}

function buildProfileMatchReason(
  card: Card,
  profileId: CardUsageProfileId,
): string {
  const zeroFee = isNoFeeCard(card);
  if (profileId === "zero_fee") {
    return zeroFee
      ? "$0 cuota de manejo · ahorro anual garantizado"
      : "Incluye cuota de manejo mensual; revisa si hay exoneración";
  }
  if (profileId === "cashback_daily") {
    if (card.programaRecompensas === "cashback") {
      return zeroFee
        ? "Cashback directo + $0 cuota de manejo"
        : "Programa cashback activo sobre compras diarias";
    }
    return zeroFee
      ? "Sin cuota de manejo para compras cotidianas"
      : "Acumulación de puntos o beneficios bancarios";
  }
  if (card.programaRecompensas === "millas") {
    return card.comprasInternacionales
      ? "Acumula millas + habilitada para compras internacionales"
      : "Programa de millas para viajeros";
  }
  return card.comprasInternacionales
    ? "Apta para compras internacionales y gastos de viaje"
    : "Alternativa general con puntaje destacado";
}

function computeProfileScore(
  card: Card,
  profileId: CardUsageProfileId,
  netAnnualValueCop: number,
): number {
  const baseScore = card.score ?? 0;
  const zeroFeeBonus = isNoFeeCard(card) ? 18 : 0;

  if (profileId === "zero_fee") {
    return (isNoFeeCard(card) ? 1000 : 0) + baseScore;
  }

  if (profileId === "cashback_daily") {
    const programBonus =
      card.programaRecompensas === "cashback"
        ? 450
        : card.programaRecompensas === "platino"
          ? 180
          : 0;
    return programBonus + zeroFeeBonus + baseScore + netAnnualValueCop / 25_000;
  }

  // travel_miles
  const milesBonus = card.programaRecompensas === "millas" ? 480 : 0;
  const intlBonus = card.comprasInternacionales ? 220 : 0;
  return milesBonus + intlBonus + zeroFeeBonus + baseScore + netAnnualValueCop / 25_000;
}

/**
 * Ordena las tarjetas disponibles según uno de los 3 perfiles de uso en Colombia
 * y estima el balance anual neto (recompensas estimadas menos cuota de manejo).
 */
export function rankCardsForUsageProfile(
  cards: Card[],
  profileId: CardUsageProfileId,
  monthlySpendCop: number,
  limit = 3,
): RankedProfileCard[] {
  const unique = dedupeCards(cards);
  const safeMonthlySpend =
    Number.isFinite(monthlySpendCop) && monthlySpendCop > 0
      ? Math.round(monthlySpendCop)
      : 0;
  const annualSpend = safeMonthlySpend * 12;

  return unique
    .map((card) => {
      const annualFeeCop =
        typeof card.cuotaManejo === "number" && card.cuotaManejo > 0
          ? Math.round(card.cuotaManejo * 12)
          : 0;
      const rate = estimateRewardRateForProfile(card, profileId);
      const estimatedAnnualBenefitCop = Math.round(annualSpend * rate);
      const estimatedNetAnnualValueCop =
        estimatedAnnualBenefitCop - annualFeeCop;
      return {
        card,
        estimatedAnnualBenefitCop,
        annualFeeCop,
        estimatedNetAnnualValueCop,
        matchReason: buildProfileMatchReason(card, profileId),
        _rankScore: computeProfileScore(
          card,
          profileId,
          estimatedNetAnnualValueCop,
        ),
      };
    })
    .sort((a, b) => {
      if (b._rankScore !== a._rankScore) return b._rankScore - a._rankScore;
      return compareCardsForHighlight(a.card, b.card);
    })
    .slice(0, limit)
    .map(({
      card,
      estimatedAnnualBenefitCop,
      annualFeeCop,
      estimatedNetAnnualValueCop,
      matchReason,
    }) => ({
      card,
      estimatedAnnualBenefitCop,
      annualFeeCop,
      estimatedNetAnnualValueCop,
      matchReason,
    }));
}

export function pickProfileComparisonPair(
  cards: Card[],
  profileId: CardUsageProfileId,
  monthlySpendCop: number,
): Card[] {
  return rankCardsForUsageProfile(cards, profileId, monthlySpendCop, 2).map(
    (item) => item.card,
  );
}

export const COLOMBIA_REFERENCE_USURY_EA = 29.0;
export const INSTALLMENT_TERM_OPTIONS = [1, 3, 6, 12, 18, 24, 36];
export const INSTALLMENT_PURCHASE_PRESETS = [
  600_000,
  1_500_000,
  3_500_000,
  6_000_000,
];

export interface CardInstallmentScenario {
  installments: number;
  monthlyPaymentWithFeeCop: number;
  monthlyInstallmentBaseCop: number;
  totalInterestCop: number;
  totalFeeCop: number;
  totalPaidCop: number;
  extraCostVsOneShotCop: number;
  surchargePercent: number;
}

export interface CardInstallmentSimulationResult {
  purchaseAmountCop: number;
  cardEaPercent: number;
  monthlyFeeCop: number;
  selected: CardInstallmentScenario;
  oneShot: CardInstallmentScenario;
  matrix: CardInstallmentScenario[];
  nearOrAboveUsury: boolean;
}

function buildInstallmentScenario(
  purchaseAmountCop: number,
  installments: number,
  cardEaPercent: number,
  monthlyFeeCop: number,
  oneShotTotalCop: number,
): CardInstallmentScenario {
  if (installments <= 1) {
    const totalFeeCop = monthlyFeeCop;
    const totalPaidCop = purchaseAmountCop + totalFeeCop;
    return {
      installments: 1,
      monthlyInstallmentBaseCop: purchaseAmountCop,
      monthlyPaymentWithFeeCop: totalPaidCop,
      totalInterestCop: 0,
      totalFeeCop,
      totalPaidCop,
      extraCostVsOneShotCop: 0,
      surchargePercent: 0,
    };
  }

  const monthlyRate =
    cardEaPercent > 0 ? Math.pow(1 + cardEaPercent / 100, 1 / 12) - 1 : 0;
  const baseInstallment =
    monthlyRate === 0
      ? purchaseAmountCop / installments
      : (purchaseAmountCop *
          (monthlyRate * Math.pow(1 + monthlyRate, installments))) /
        (Math.pow(1 + monthlyRate, installments) - 1);

  const totalBasePaid = baseInstallment * installments;
  const totalInterestCop = Math.max(
    0,
    Math.round(totalBasePaid - purchaseAmountCop),
  );
  const totalFeeCop = Math.round(monthlyFeeCop * installments);
  const totalPaidCop = Math.round(totalBasePaid + totalFeeCop);
  const extraCostVsOneShotCop = totalPaidCop - oneShotTotalCop;
  const surchargePercent =
    purchaseAmountCop > 0
      ? Number(((extraCostVsOneShotCop / purchaseAmountCop) * 100).toFixed(1))
      : 0;

  return {
    installments,
    monthlyInstallmentBaseCop: Math.round(baseInstallment),
    monthlyPaymentWithFeeCop: Math.round(baseInstallment + monthlyFeeCop),
    totalInterestCop,
    totalFeeCop,
    totalPaidCop,
    extraCostVsOneShotCop,
    surchargePercent,
  };
}

/**
 * Simula el costo real en COP de diferir una compra con tarjeta de crédito
 * en Colombia frente a pagar a 1 cuota (sin intereses), incluyendo la cuota de manejo mensual.
 */
export function simulateCardInstallmentCost(input: {
  purchaseAmountCop: number;
  installments: number;
  cardEaPercent: number;
  monthlyFeeCop?: number;
}): CardInstallmentSimulationResult | null {
  const purchaseAmountCop =
    Number.isFinite(input.purchaseAmountCop) && input.purchaseAmountCop > 0
      ? Math.round(input.purchaseAmountCop)
      : 0;
  const installments =
    Number.isFinite(input.installments) && input.installments >= 1
      ? Math.min(Math.floor(input.installments), 60)
      : 0;
  const cardEaPercent =
    Number.isFinite(input.cardEaPercent) && input.cardEaPercent >= 0
      ? Math.min(input.cardEaPercent, 100)
      : -1;
  const monthlyFeeCop =
    Number.isFinite(input.monthlyFeeCop) && (input.monthlyFeeCop ?? 0) > 0
      ? Math.round(input.monthlyFeeCop!)
      : 0;

  if (purchaseAmountCop <= 0 || installments < 1 || cardEaPercent < 0) {
    return null;
  }

  const oneShotTotalCop = purchaseAmountCop + monthlyFeeCop;
  const oneShot = buildInstallmentScenario(
    purchaseAmountCop,
    1,
    cardEaPercent,
    monthlyFeeCop,
    oneShotTotalCop,
  );
  const selected = buildInstallmentScenario(
    purchaseAmountCop,
    installments,
    cardEaPercent,
    monthlyFeeCop,
    oneShotTotalCop,
  );
  const matrixTerms = [1, 6, 12, 24];
  const matrix = matrixTerms.map((term) =>
    buildInstallmentScenario(
      purchaseAmountCop,
      term,
      cardEaPercent,
      monthlyFeeCop,
      oneShotTotalCop,
    ),
  );

  return {
    purchaseAmountCop,
    cardEaPercent,
    monthlyFeeCop,
    selected,
    oneShot,
    matrix,
    nearOrAboveUsury: cardEaPercent >= COLOMBIA_REFERENCE_USURY_EA - 2,
  };
}
