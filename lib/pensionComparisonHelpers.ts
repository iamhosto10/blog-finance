import { SMMLV_2026_COP } from "./primaAndCesantiasHelpers";

export const PENSION_REFORM_THRESHOLD_SMMLV = 2.3;
export const PENSION_REFORM_THRESHOLD_2026_COP = Math.round(
  SMMLV_2026_COP * PENSION_REFORM_THRESHOLD_SMMLV,
); // $4.027.082 COP
export const MAX_IBC_SMMLV = 25;
export const COLPENSIONES_WEEKS_MEN = 1300;
export const COLPENSIONES_WEEKS_WOMEN_2026 = 1250; // Sentencia C-197/2023 reducción gradual
export const RAIS_MIN_WEEKS_GARANTIA = 1150;
export const RAIS_INDIVIDUAL_CONTRIBUTION_RATE = 0.115; // 11.5% del IBC a cuenta individual
export const TRANSITION_WEEKS_MEN = 900;
export const TRANSITION_WEEKS_WOMEN = 750;
export const WEEKS_PER_YEAR_PILA = 360 / 7; // ~51.43 semanas/año

export type PensionGender = "hombre" | "mujer";

export interface PensionComparisonInput {
  gender: PensionGender;
  currentAge: number;
  monthlySalaryCop: number;
  currentWeeks: number;
  raisCurrentBalanceCop: number;
  raisRealAnnualReturnPercent: number;
  contributionDensityPercent?: number;
}

export interface PensionComparisonResult {
  gender: PensionGender;
  retirementAge: number;
  yearsToRetirement: number;
  effectiveIbcCop: number;
  iblInSmmlv: number;
  currentWeeks: number;
  projectedAdditionalWeeks: number;
  projectedTotalWeeks: number;
  qualifiesTransitionRegime: boolean;
  requiredWeeksRpm: number;
  meetsWeeksRpm: boolean;
  rpmReplacementRatePercent: number;
  rpmEstimatedPensionCop: number;
  raisRealAnnualReturnPercent: number;
  monthlyRaisContributionCop: number;
  projectedRaisCapitalCop: number;
  annuityFactorMonths: number;
  raisSelfFundedPensionCop: number;
  qualifiesRaisMinimumWarranty: boolean;
  raisEstimatedPensionCop: number;
  reformaThresholdCop: number;
  reformaRpmComponentCop: number;
  reformaAccaiComponentCop: number;
  reformaTotalPensionCop: number;
  recommendedBeforeReform: "colpensiones" | "rais" | "empate";
  monthlyDifferenceCop: number;
  targetPension80Cop: number;
  monthlyPensionGapCop: number;
  requiredPrivateMonthlySavingCop: number;
}

export interface PensionComparisonPreset {
  id: string;
  label: string;
  gender: PensionGender;
  currentAge: number;
  monthlySalaryCop: number;
  currentWeeks: number;
  raisCurrentBalanceCop: number;
  raisRealAnnualReturnPercent: number;
  contributionDensityPercent: number;
}

export const PENSION_PRESETS: PensionComparisonPreset[] = [
  {
    id: "joven-2smmlv",
    label: "Joven 30 años · $3,5M · 350 sem",
    gender: "hombre",
    currentAge: 30,
    monthlySalaryCop: 3_500_000,
    currentWeeks: 350,
    raisCurrentBalanceCop: 28_000_000,
    raisRealAnnualReturnPercent: 5.0,
    contributionDensityPercent: 90,
  },
  {
    id: "profesional-5m",
    label: "Profesional 42 años · $5,5M · 750 sem",
    gender: "mujer",
    currentAge: 42,
    monthlySalaryCop: 5_500_000,
    currentWeeks: 750,
    raisCurrentBalanceCop: 120_000_000,
    raisRealAnnualReturnPercent: 5.0,
    contributionDensityPercent: 95,
  },
  {
    id: "alto-ingreso-12m",
    label: "Salario $12M · 47 años · 980 sem",
    gender: "hombre",
    currentAge: 47,
    monthlySalaryCop: 12_000_000,
    currentWeeks: 980,
    raisCurrentBalanceCop: 290_000_000,
    raisRealAnnualReturnPercent: 5.0,
    contributionDensityPercent: 95,
  },
  {
    id: "baja-densidad",
    label: "Independiente 40 años · 1 SMMLV · 420 sem",
    gender: "mujer",
    currentAge: 40,
    monthlySalaryCop: SMMLV_2026_COP,
    currentWeeks: 420,
    raisCurrentBalanceCop: 32_000_000,
    raisRealAnnualReturnPercent: 4.5,
    contributionDensityPercent: 75,
  },
];

function computeColpensionesReplacementRate(
  iblCop: number,
  totalWeeks: number,
  requiredWeeks: number,
): number {
  const s = iblCop / SMMLV_2026_COP;
  const baseRate = Math.max(0, 65.5 - 0.5 * s);
  const extraWeeks = Math.max(0, totalWeeks - requiredWeeks);
  const extraBlocks = Math.floor(extraWeeks / 50);
  return Math.min(80, Math.round((baseRate + extraBlocks * 1.5) * 100) / 100);
}

function projectCompoundCapital(
  initialBalanceCop: number,
  monthlyContributionCop: number,
  realAnnualReturnPercent: number,
  months: number,
): number {
  if (months <= 0) return Math.round(initialBalanceCop);
  const monthlyRate =
    realAnnualReturnPercent > 0
      ? Math.pow(1 + realAnnualReturnPercent / 100, 1 / 12) - 1
      : 0;
  if (monthlyRate <= 0) {
    return Math.round(initialBalanceCop + monthlyContributionCop * months);
  }
  const growth = Math.pow(1 + monthlyRate, months);
  const fvInitial = initialBalanceCop * growth;
  const fvContributions = monthlyContributionCop * ((growth - 1) / monthlyRate);
  return Math.round(fvInitial + fvContributions);
}

/**
 * Simulador educativo de pensión en Colombia comparando:
 * 1) Colpensiones (Régimen de Prima Media - Art. 34 Ley 100/797)
 * 2) Fondo Privado (RAIS - Ahorro individual 11,5% + Garantía 1.150 semanas)
 * 3) Reforma Pensional Pilar Contributivo (hasta 2,3 SMMLV en Colpensiones + excedente en ACCAI).
 */
export function calculatePensionComparison(
  input: PensionComparisonInput,
): PensionComparisonResult | null {
  if (!Number.isFinite(input.monthlySalaryCop) || input.monthlySalaryCop <= 0) {
    return null;
  }

  const retirementAge = input.gender === "hombre" ? 62 : 57;
  const currentAge = Number.isFinite(input.currentAge)
    ? Math.max(18, Math.min(retirementAge, Math.round(input.currentAge)))
    : 35;
  const yearsToRetirement = Math.max(0, retirementAge - currentAge);
  const monthsToRetirement = yearsToRetirement * 12;

  const effectiveIbcCop = Math.min(
    Math.max(Math.round(input.monthlySalaryCop), SMMLV_2026_COP),
    SMMLV_2026_COP * MAX_IBC_SMMLV,
  );
  const iblInSmmlv = Math.round((effectiveIbcCop / SMMLV_2026_COP) * 100) / 100;

  const currentWeeks = Number.isFinite(input.currentWeeks)
    ? Math.max(0, Math.min(3_000, Math.round(input.currentWeeks)))
    : 0;
  const densityPercent = Number.isFinite(input.contributionDensityPercent)
    ? Math.max(20, Math.min(100, Number(input.contributionDensityPercent)))
    : 90;

  const projectedAdditionalWeeks = Math.round(
    yearsToRetirement * WEEKS_PER_YEAR_PILA * (densityPercent / 100),
  );
  const projectedTotalWeeks = currentWeeks + projectedAdditionalWeeks;

  const transitionCutoff =
    input.gender === "hombre" ? TRANSITION_WEEKS_MEN : TRANSITION_WEEKS_WOMEN;
  const qualifiesTransitionRegime = currentWeeks >= transitionCutoff;

  // 1. Colpensiones (RPM)
  const requiredWeeksRpm =
    input.gender === "hombre"
      ? COLPENSIONES_WEEKS_MEN
      : COLPENSIONES_WEEKS_WOMEN_2026;
  const meetsWeeksRpm = projectedTotalWeeks >= requiredWeeksRpm;
  const rpmReplacementRatePercent = computeColpensionesReplacementRate(
    effectiveIbcCop,
    projectedTotalWeeks,
    requiredWeeksRpm,
  );
  const rawRpmPension = Math.round(
    effectiveIbcCop * (rpmReplacementRatePercent / 100),
  );
  const rpmEstimatedPensionCop = meetsWeeksRpm
    ? Math.max(SMMLV_2026_COP, rawRpmPension)
    : 0;

  // 2. Régimen Privado (RAIS)
  const raisCurrentBalanceCop =
    Number.isFinite(input.raisCurrentBalanceCop) && input.raisCurrentBalanceCop > 0
      ? Math.round(input.raisCurrentBalanceCop)
      : 0;
  const raisRealAnnualReturnPercent = Number.isFinite(input.raisRealAnnualReturnPercent)
    ? Math.max(0, Math.min(12, Number(input.raisRealAnnualReturnPercent)))
    : 5.0;

  const monthlyRaisContributionCop = Math.round(
    effectiveIbcCop * RAIS_INDIVIDUAL_CONTRIBUTION_RATE,
  );
  const effectiveMonthsContributing = Math.round(
    monthsToRetirement * (densityPercent / 100),
  );
  const projectedRaisCapitalCop = projectCompoundCapital(
    raisCurrentBalanceCop,
    monthlyRaisContributionCop,
    raisRealAnnualReturnPercent,
    effectiveMonthsContributing,
  );

  // Factor actuarial aproximado de mesada (expectativa y tasa técnica 4% real).
  const annuityFactorMonths = input.gender === "mujer" ? 225 : 205;
  const raisSelfFundedPensionCop = Math.round(
    projectedRaisCapitalCop / annuityFactorMonths,
  );
  const qualifiesRaisMinimumWarranty = projectedTotalWeeks >= RAIS_MIN_WEEKS_GARANTIA;
  const raisEstimatedPensionCop =
    raisSelfFundedPensionCop >= SMMLV_2026_COP
      ? raisSelfFundedPensionCop
      : qualifiesRaisMinimumWarranty
        ? SMMLV_2026_COP
        : 0;

  // 3. Reforma Pensional (Pilar Contributivo: hasta 2,3 SMMLV en RPM + excedente en ACCAI)
  const pilarRpmIbcCop = Math.min(effectiveIbcCop, PENSION_REFORM_THRESHOLD_2026_COP);
  const pilarAccaiIbcCop = Math.max(0, effectiveIbcCop - PENSION_REFORM_THRESHOLD_2026_COP);
  const reformaRpmRate = computeColpensionesReplacementRate(
    pilarRpmIbcCop,
    projectedTotalWeeks,
    requiredWeeksRpm,
  );
  const reformaRpmComponentCop = meetsWeeksRpm
    ? Math.max(
        pilarRpmIbcCop >= SMMLV_2026_COP ? SMMLV_2026_COP : 0,
        Math.round(pilarRpmIbcCop * (reformaRpmRate / 100)),
      )
    : 0;

  const monthlyAccaiContributionCop = Math.round(
    pilarAccaiIbcCop * RAIS_INDIVIDUAL_CONTRIBUTION_RATE,
  );
  const projectedAccaiCapitalCop =
    pilarAccaiIbcCop > 0
      ? projectCompoundCapital(
          0,
          monthlyAccaiContributionCop,
          raisRealAnnualReturnPercent,
          effectiveMonthsContributing,
        )
      : 0;
  const reformaAccaiComponentCop = Math.round(
    projectedAccaiCapitalCop / annuityFactorMonths,
  );
  const reformaTotalPensionCop = meetsWeeksRpm
    ? Math.max(SMMLV_2026_COP, reformaRpmComponentCop + reformaAccaiComponentCop)
    : reformaAccaiComponentCop;

  const diff = rpmEstimatedPensionCop - raisEstimatedPensionCop;
  const recommendedBeforeReform: "colpensiones" | "rais" | "empate" =
    Math.abs(diff) < 50_000
      ? "empate"
      : diff > 0
        ? "colpensiones"
        : "rais";

  const bestProjectedPension = Math.max(
    rpmEstimatedPensionCop,
    raisEstimatedPensionCop,
    reformaTotalPensionCop,
  );
  const targetPension80Cop = Math.round(effectiveIbcCop * 0.8);
  const monthlyPensionGapCop = Math.max(0, targetPension80Cop - bestProjectedPension);

  // Capital privado requerido para cerrar la brecha pensional mensual usando inversión voluntaria.
  let requiredPrivateMonthlySavingCop = 0;
  if (monthlyPensionGapCop > 0 && monthsToRetirement > 0) {
    const neededPrivateCapital = monthlyPensionGapCop * annuityFactorMonths;
    const monthlyRate =
      raisRealAnnualReturnPercent > 0
        ? Math.pow(1 + raisRealAnnualReturnPercent / 100, 1 / 12) - 1
        : 0;
    if (monthlyRate <= 0) {
      requiredPrivateMonthlySavingCop = Math.round(
        neededPrivateCapital / monthsToRetirement,
      );
    } else {
      const growth = Math.pow(1 + monthlyRate, monthsToRetirement);
      requiredPrivateMonthlySavingCop = Math.round(
        (neededPrivateCapital * monthlyRate) / (growth - 1),
      );
    }
  }

  return {
    gender: input.gender,
    retirementAge,
    yearsToRetirement,
    effectiveIbcCop,
    iblInSmmlv,
    currentWeeks,
    projectedAdditionalWeeks,
    projectedTotalWeeks,
    qualifiesTransitionRegime,
    requiredWeeksRpm,
    meetsWeeksRpm,
    rpmReplacementRatePercent,
    rpmEstimatedPensionCop,
    raisRealAnnualReturnPercent,
    monthlyRaisContributionCop,
    projectedRaisCapitalCop,
    annuityFactorMonths,
    raisSelfFundedPensionCop,
    qualifiesRaisMinimumWarranty,
    raisEstimatedPensionCop,
    reformaThresholdCop: PENSION_REFORM_THRESHOLD_2026_COP,
    reformaRpmComponentCop,
    reformaAccaiComponentCop,
    reformaTotalPensionCop,
    recommendedBeforeReform,
    monthlyDifferenceCop: Math.abs(diff),
    targetPension80Cop,
    monthlyPensionGapCop,
    requiredPrivateMonthlySavingCop,
  };
}
