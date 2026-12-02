import type { Blog } from "./interface";
import { resolveArticleCta, type ArticleSectionPath, type ArticleTopicKey } from "./articleCta";
import { CDT_RETENTION_RATE, GMF_4X1000_RATE } from "./cdtVsAccount";
import { calculatefinalAmountLulo } from "./utils";

export type NetYieldProductType = "cuenta" | "cdt";

export interface NetYieldImpactInput {
  capitalCop: number;
  eaPercent: number;
  months: number;
  productType: NetYieldProductType;
  applyGmf4x1000?: boolean;
}

export interface NetYieldImpactResult {
  capitalCop: number;
  eaPercent: number;
  months: number;
  productType: NetYieldProductType;
  applyGmf4x1000: boolean;
  grossInterestCop: number;
  retentionRatePercent: number;
  retentionCop: number;
  gmf4x1000Cop: number;
  totalDiscountCop: number;
  netGainCop: number;
  netFinalCop: number;
  effectiveNetEaPercent: number;
  dragEaPercent: number;
  isDailyRetentionExempt: boolean;
}

const NET_YIELD_ELIGIBLE_TOPICS: ReadonlySet<ArticleTopicKey> = new Set([
  "rentabilidad",
  "inversion",
  "impuestos",
]);

/**
 * Calcula el impacto real de la retención en la fuente (7% en cuentas sobre umbral UVT diario,
 * 4% en CDTs) y del 4x1000 (GMF 0,4%) sobre una meta de ahorro o inversión en Colombia.
 */
export function calculateNetYieldImpact(
  input: NetYieldImpactInput,
): NetYieldImpactResult | null {
  const safeCapital =
    Number.isFinite(input.capitalCop) && input.capitalCop > 0
      ? Math.round(input.capitalCop)
      : 0;
  const safeMonths =
    Number.isFinite(input.months) && input.months > 0
      ? Math.floor(input.months)
      : 0;
  const safeEaPercent =
    Number.isFinite(input.eaPercent) && input.eaPercent >= 0
      ? Math.min(input.eaPercent, 60)
      : -1;

  if (safeCapital <= 0 || safeMonths <= 0 || safeEaPercent < 0) {
    return null;
  }

  const applyGmf4x1000 = Boolean(input.applyGmf4x1000);
  let grossInterestCop = 0;
  let retentionCop = 0;
  let retentionRatePercent = 0;

  if (input.productType === "cuenta") {
    const calc = calculatefinalAmountLulo(safeEaPercent, safeMonths, safeCapital);
    if (!calc) return null;
    grossInterestCop = Math.max(0, Math.round(calc.montoBruto - safeCapital));
    retentionCop = Math.max(0, calc.retencion);
    retentionRatePercent = 7;
  } else {
    const eaDecimal = safeEaPercent / 100;
    const grossFinal = safeCapital * Math.pow(1 + eaDecimal, safeMonths / 12);
    grossInterestCop = Math.max(0, Math.round(grossFinal - safeCapital));
    retentionCop = Math.round(grossInterestCop * CDT_RETENTION_RATE);
    retentionRatePercent = 4;
  }

  const beforeGmf = safeCapital + grossInterestCop - retentionCop;
  const gmf4x1000Cop = applyGmf4x1000
    ? Math.round(beforeGmf * GMF_4X1000_RATE)
    : 0;
  const netFinalCop = Math.max(0, beforeGmf - gmf4x1000Cop);
  const netGainCop = netFinalCop - safeCapital;
  const totalDiscountCop = retentionCop + gmf4x1000Cop;

  const effectiveNetEaPercent =
    netFinalCop > 0
      ? (Math.pow(netFinalCop / safeCapital, 12 / safeMonths) - 1) * 100
      : -100;
  const dragEaPercent = safeEaPercent - effectiveNetEaPercent;

  return {
    capitalCop: safeCapital,
    eaPercent: safeEaPercent,
    months: safeMonths,
    productType: input.productType,
    applyGmf4x1000,
    grossInterestCop,
    retentionRatePercent,
    retentionCop,
    gmf4x1000Cop,
    totalDiscountCop,
    netGainCop,
    netFinalCop,
    effectiveNetEaPercent,
    dragEaPercent,
    isDailyRetentionExempt: input.productType === "cuenta" && retentionCop === 0,
  };
}

/**
 * Muestra el mini-simulador de impacto neto únicamente en artículos afines a tasas,
 * ahorro, inversión o impuestos para mantener coherencia editorial y de conversión.
 */
export function shouldShowNetYieldMiniSimulator(
  post: Pick<Blog, "title" | "focusTitle" | "continueTitle" | "slug" | "categories">,
  sectionPath: ArticleSectionPath,
): boolean {
  const recommendation = resolveArticleCta(post, sectionPath);
  return NET_YIELD_ELIGIBLE_TOPICS.has(recommendation.topicKey);
}
