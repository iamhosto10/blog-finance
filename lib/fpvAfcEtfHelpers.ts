import { DEFAULT_UVT_2026 } from "./gmf4x1000Helpers";
import { SMMLV_2026_COP } from "./primaAndCesantiasHelpers";
import {
  calculateFspRatePercent,
  computeArt383MonthlyWithholding,
  INTEGRAL_IBC_FACTOR,
  MAX_IBC_SMMLV,
} from "./salaryWithholdingHelpers";

export type FpvContractType = "ordinario" | "integral";
export type FpvWithdrawalUse =
  | "vivienda_o_10_anos"
  | "retiro_anticipado_sin_requisito";
export type FpvWinnerVehicle = "fpv" | "afc" | "etf_directo";

export interface FpvAfcEtfInput {
  monthlyGrossIncomeCop: number;
  contractType: FpvContractType;
  monthlyContributionCop: number;
  years: number;
  expectedGrossReturnEaPercent: number;
  fpvAnnualFeePercent: number;
  afcYieldEaPercent: number;
  etfAnnualFeePercent: number;
  existingMonthlyDeductionsCop?: number;
  withdrawalUse: FpvWithdrawalUse;
  applyEtfArt36Exemption: boolean;
  etfCapitalGainsTaxPercent?: number;
  reinvestTaxSaving: boolean;
  uvtValueCop?: number;
  savingsAccountEaPercent?: number;
}

export interface FpvAfcEtfPreset {
  id: string;
  label: string;
  description: string;
  monthlyGrossIncomeCop: number;
  contractType: FpvContractType;
  monthlyContributionCop: number;
  years: number;
  expectedGrossReturnEaPercent: number;
  fpvAnnualFeePercent: number;
  afcYieldEaPercent: number;
  etfAnnualFeePercent: number;
  existingMonthlyDeductionsCop: number;
  withdrawalUse: FpvWithdrawalUse;
  applyEtfArt36Exemption: boolean;
  reinvestTaxSaving: boolean;
}

export interface FpvVehicleSummary {
  vehicle: FpvWinnerVehicle;
  label: string;
  monthlyGrossDepositedCop: number;
  totalGrossContributedCop: number;
  totalOutOfPocketCop: number;
  netAnnualReturnEaPercent: number;
  grossFutureValueCop: number;
  totalAdminFeesDragCop: number;
  exitTaxOrContingencyCop: number;
  netFinalValueCop: number;
  netGainAfterOutOfPocketCop: number;
}

export interface FpvAfcEtfYearPoint {
  year: number;
  outOfPocketCop: number;
  fpvNetCop: number;
  afcNetCop: number;
  etfNetCop: number;
}

export interface FpvAfcEtfResult {
  years: number;
  uvtValueCop: number;
  monthlyGrossIncomeCop: number;
  monthlyContributionCop: number;
  baselineWithholdingCop: number;
  withholdingWithBenefitCop: number;
  monthlyTaxSavingCop: number;
  annualTaxSavingCop: number;
  totalTaxSavingHorizonCop: number;
  monthlyTaxCapRemainingBeforeContributionCop: number;
  effectiveContributionUsedInCapCop: number;
  taxCapSaturated: boolean;
  effectiveMarginalReliefRatePercent: number;
  fpv: FpvVehicleSummary;
  afc: FpvVehicleSummary;
  etfDirect: FpvVehicleSummary;
  savingsBenchmarkNetCop: number;
  winnerVehicle: FpvWinnerVehicle;
  fpvVsEtfDiffCop: number;
  afcVsEtfDiffCop: number;
  breakevenFeeYearForFpvVsEtf: number | null;
  yearlySeries: FpvAfcEtfYearPoint[];
}

export const FPV_AFC_ETF_PRESETS: FpvAfcEtfPreset[] = [
  {
    id: "salario-10m-vivienda-5a",
    label: "Salario $10M · Vivienda 5 años",
    description:
      "Aprovecha el beneficio tributario Art. 383 para cuota inicial de vivienda (AFC/FPV) frente a ETF directo.",
    monthlyGrossIncomeCop: 10_000_000,
    contractType: "ordinario",
    monthlyContributionCop: 1_500_000,
    years: 5,
    expectedGrossReturnEaPercent: 9.5,
    fpvAnnualFeePercent: 1.8,
    afcYieldEaPercent: 8.5,
    etfAnnualFeePercent: 0.2,
    existingMonthlyDeductionsCop: 0,
    withdrawalUse: "vivienda_o_10_anos",
    applyEtfArt36Exemption: true,
    reinvestTaxSaving: true,
  },
  {
    id: "salario-14m-retiro-15a",
    label: "Salario $14M · Largo plazo 15 años",
    description:
      "Mide si el ahorro tributario inicial de FPV compensa una comisión de 2,0% anual frente a un ETF de 0,20%.",
    monthlyGrossIncomeCop: 14_000_000,
    contractType: "ordinario",
    monthlyContributionCop: 2_000_000,
    years: 15,
    expectedGrossReturnEaPercent: 9.5,
    fpvAnnualFeePercent: 2.0,
    afcYieldEaPercent: 7.0,
    etfAnnualFeePercent: 0.2,
    existingMonthlyDeductionsCop: 400_000,
    withdrawalUse: "vivienda_o_10_anos",
    applyEtfArt36Exemption: true,
    reinvestTaxSaving: true,
  },
  {
    id: "integral-25m-tope-saturado",
    label: "Integral $25M · Tope 1.340 UVT",
    description:
      "Cuando la renta exenta del 25% y deducciones ya saturan el tope global de Ley 2277, el ETF sin comisiones altas gana.",
    monthlyGrossIncomeCop: 25_000_000,
    contractType: "integral",
    monthlyContributionCop: 3_000_000,
    years: 10,
    expectedGrossReturnEaPercent: 9.5,
    fpvAnnualFeePercent: 1.9,
    afcYieldEaPercent: 7.0,
    etfAnnualFeePercent: 0.15,
    existingMonthlyDeductionsCop: 2_500_000,
    withdrawalUse: "vivienda_o_10_anos",
    applyEtfArt36Exemption: true,
    reinvestTaxSaving: true,
  },
  {
    id: "retiro-anticipado-3a",
    label: "Retiro anticipado 3 años (sin vivienda)",
    description:
      "Si retiras antes de 10 años sin destino a vivienda o pensión, devuelves el beneficio fiscal y pagas 7% sobre rendimientos.",
    monthlyGrossIncomeCop: 11_000_000,
    contractType: "ordinario",
    monthlyContributionCop: 1_200_000,
    years: 3,
    expectedGrossReturnEaPercent: 9.5,
    fpvAnnualFeePercent: 2.0,
    afcYieldEaPercent: 5.5,
    etfAnnualFeePercent: 0.2,
    existingMonthlyDeductionsCop: 0,
    withdrawalUse: "retiro_anticipado_sin_requisito",
    applyEtfArt36Exemption: true,
    reinvestTaxSaving: true,
  },
];

function clampNonNegative(value: number | undefined): number {
  if (!Number.isFinite(value) || (value ?? 0) < 0) return 0;
  return value!;
}

function projectMonthlyPortfolio(
  monthlyDepositCop: number,
  annualEaPercent: number,
  months: number,
): number {
  if (monthlyDepositCop <= 0 || months <= 0) return 0;
  const monthlyRate =
    annualEaPercent > -99
      ? Math.pow(1 + annualEaPercent / 100, 1 / 12) - 1
      : 0;
  let balance = 0;
  for (let m = 0; m < months; m++) {
    balance = (balance + monthlyDepositCop) * (1 + monthlyRate);
  }
  return Math.round(balance);
}

/**
 * Compara FPV, Cuenta AFC y ETF Directo (MGC/Bróker) bajo la depuración de retención
 * en la fuente Art. 383 ET y los topes de Ley 2277 (40% / 1.340 UVT anuales).
 */
export function calculateFpvAfcVsEtf(
  input: FpvAfcEtfInput,
): FpvAfcEtfResult | null {
  const monthlyGrossIncomeCop = Math.round(
    clampNonNegative(input.monthlyGrossIncomeCop),
  );
  const monthlyContributionCop = Math.round(
    clampNonNegative(input.monthlyContributionCop),
  );
  if (monthlyGrossIncomeCop <= 0 || monthlyContributionCop <= 0) return null;

  const years = Math.min(
    30,
    Math.max(1, Math.round(clampNonNegative(input.years) || 10)),
  );
  const months = years * 12;
  const uvtValueCop =
    input.uvtValueCop && input.uvtValueCop > 0
      ? Math.round(input.uvtValueCop)
      : DEFAULT_UVT_2026;

  const maxIbcCop = SMMLV_2026_COP * MAX_IBC_SMMLV;
  const rawIbc =
    input.contractType === "integral"
      ? Math.round(monthlyGrossIncomeCop * INTEGRAL_IBC_FACTOR)
      : monthlyGrossIncomeCop;
  const ibcCop = Math.min(maxIbcCop, Math.max(SMMLV_2026_COP, rawIbc));
  const fspRatePercent = calculateFspRatePercent(ibcCop, SMMLV_2026_COP);
  const mandatorySocialSecurityCop = Math.round(
    ibcCop * (0.04 + 0.04 + fspRatePercent / 100),
  );
  const netBeforeTaxCop = Math.max(
    0,
    monthlyGrossIncomeCop - mandatorySocialSecurityCop,
  );

  const existingDeductionsCop = Math.round(
    clampNonNegative(input.existingMonthlyDeductionsCop),
  );

  const baselineRelief = computeArt383MonthlyWithholding({
    grossMonthlyCop: monthlyGrossIncomeCop,
    netBeforeTaxCop,
    uvtValueCop: uvtValueCop,
    mortgageInterestMonthlyCop: existingDeductionsCop,
    voluntaryAfcMonthlyCop: 0,
  });

  const withBenefitRelief = computeArt383MonthlyWithholding({
    grossMonthlyCop: monthlyGrossIncomeCop,
    netBeforeTaxCop,
    uvtValueCop: uvtValueCop,
    mortgageInterestMonthlyCop: existingDeductionsCop,
    voluntaryAfcMonthlyCop: monthlyContributionCop,
  });

  const monthlyTaxSavingCop = Math.max(
    0,
    baselineRelief.withholdingCop - withBenefitRelief.withholdingCop,
  );
  const annualTaxSavingCop = monthlyTaxSavingCop * 12;
  const totalTaxSavingHorizonCop = monthlyTaxSavingCop * months;

  const monthlyTaxCapRemainingBeforeContributionCop = Math.max(
    0,
    baselineRelief.globalCapCop - baselineRelief.totalReliefAppliedCop,
  );
  const effectiveContributionUsedInCapCop = Math.min(
    withBenefitRelief.voluntaryAfcExemptCop,
    Math.max(
      0,
      withBenefitRelief.totalReliefAppliedCop -
        (baselineRelief.totalReliefAppliedCop -
          (baselineRelief.exempt25CappedCop -
            withBenefitRelief.exempt25CappedCop)),
    ),
  );
  const taxCapSaturated =
    baselineRelief.totalReliefAppliedCop >= baselineRelief.globalCapCop ||
    monthlyTaxSavingCop === 0;

  const effectiveMarginalReliefRatePercent =
    monthlyContributionCop > 0
      ? Number(
          ((monthlyTaxSavingCop / monthlyContributionCop) * 100).toFixed(1),
        )
      : 0;

  const grossReturn = Math.min(
    25,
    clampNonNegative(input.expectedGrossReturnEaPercent),
  );
  const fpvFee = Math.min(10, clampNonNegative(input.fpvAnnualFeePercent));
  const afcGrossYield = Math.min(20, clampNonNegative(input.afcYieldEaPercent));
  const etfFee = Math.min(5, clampNonNegative(input.etfAnnualFeePercent));

  const fpvNetEa = Math.max(0, grossReturn - fpvFee);
  const etfNetEa = Math.max(0, grossReturn - etfFee);

  // Cuando reinvierte el ahorro en retención, con el mismo flujo de bolsillo aporta
  // (aporte + ahorro tributario) en FPV/AFC, o equivalentemente en ETF directo aporta
  // (aporte - ahorro tributario perdido) si igualamos bolsillo; aquí modelamos flujo claro:
  // En FPV/AFC deposita `monthlyContributionCop` (+ `monthlyTaxSavingCop` si reinvierte el escudo),
  // mientras que el costo real de bolsillo para FPV/AFC es `monthlyContributionCop - monthlyTaxSavingCop`
  // (o `monthlyContributionCop` si reinvierte el ahorro fiscal dentro del mismo vehículo).
  const benefitMonthlyDeposit = input.reinvestTaxSaving
    ? monthlyContributionCop + monthlyTaxSavingCop
    : monthlyContributionCop;
  const benefitOutOfPocketMonthly = input.reinvestTaxSaving
    ? monthlyContributionCop
    : Math.max(0, monthlyContributionCop - monthlyTaxSavingCop);

  const fpvGrossFuture = projectMonthlyPortfolio(
    benefitMonthlyDeposit,
    grossReturn,
    months,
  );
  const fpvAfterFeeFuture = projectMonthlyPortfolio(
    benefitMonthlyDeposit,
    fpvNetEa,
    months,
  );
  const fpvFeesDrag = Math.max(0, fpvGrossFuture - fpvAfterFeeFuture);

  const afcGrossFuture = projectMonthlyPortfolio(
    benefitMonthlyDeposit,
    afcGrossYield,
    months,
  );

  const etfGrossFuture = projectMonthlyPortfolio(
    monthlyContributionCop,
    grossReturn,
    months,
  );
  const etfAfterFeeFuture = projectMonthlyPortfolio(
    monthlyContributionCop,
    etfNetEa,
    months,
  );
  const etfFeesDrag = Math.max(0, etfGrossFuture - etfAfterFeeFuture);

  const benefitTotalDeposited = benefitMonthlyDeposit * months;
  const benefitOutOfPocketTotal = benefitOutOfPocketMonthly * months;
  const etfTotalOutOfPocket = monthlyContributionCop * months;

  const isExemptExit = input.withdrawalUse === "vivienda_o_10_anos";

  // Si retira sin cumplir requisito (10 años en FPV o vivienda en AFC), devuelve la retención
  // contingente aprovechada + paga retención del 7% sobre rendimientos financieros.
  const fpvGain = Math.max(0, fpvAfterFeeFuture - benefitTotalDeposited);
  const fpvContingentTax = isExemptExit
    ? 0
    : totalTaxSavingHorizonCop + Math.round(fpvGain * 0.07);
  const fpvNetFinal = Math.max(0, fpvAfterFeeFuture - fpvContingentTax);

  const afcGain = Math.max(0, afcGrossFuture - benefitTotalDeposited);
  const afcContingentTax = isExemptExit
    ? 0
    : totalTaxSavingHorizonCop + Math.round(afcGain * 0.07);
  const afcNetFinal = Math.max(0, afcGrossFuture - afcContingentTax);

  const etfGain = Math.max(0, etfAfterFeeFuture - etfTotalOutOfPocket);
  const etfExitRate = input.applyEtfArt36Exemption
    ? 0
    : Math.min(40, clampNonNegative(input.etfCapitalGainsTaxPercent ?? 15)) /
      100;
  const etfExitTax = Math.round(etfGain * etfExitRate);
  const etfNetFinal = Math.max(0, etfAfterFeeFuture - etfExitTax);

  const rawSavingsEa =
    input.savingsAccountEaPercent && input.savingsAccountEaPercent > 0
      ? input.savingsAccountEaPercent
      : 9.5;
  const savingsNetEa = rawSavingsEa * 0.93;
  const savingsBenchmarkNetCop = projectMonthlyPortfolio(
    monthlyContributionCop,
    savingsNetEa,
    months,
  );

  // Para comparar equitativamente cuando no se reinvierte el ahorro tributario, comparamos la
  // ganancia neta sobre el dinero real salido del bolsillo (`netGainAfterOutOfPocketCop`)
  // + valor neto final ajustado por el flujo equivalente.
  const fpvSummary: FpvVehicleSummary = {
    vehicle: "fpv",
    label: "Fondo de Pensión Voluntaria (FPV)",
    monthlyGrossDepositedCop: benefitMonthlyDeposit,
    totalGrossContributedCop: benefitTotalDeposited,
    totalOutOfPocketCop: benefitOutOfPocketTotal,
    netAnnualReturnEaPercent: Number(fpvNetEa.toFixed(2)),
    grossFutureValueCop: fpvGrossFuture,
    totalAdminFeesDragCop: fpvFeesDrag,
    exitTaxOrContingencyCop: fpvContingentTax,
    netFinalValueCop: fpvNetFinal,
    netGainAfterOutOfPocketCop: fpvNetFinal - benefitOutOfPocketTotal,
  };

  const afcSummary: FpvVehicleSummary = {
    vehicle: "afc",
    label: "Cuenta AFC (Vivienda / Fomento)",
    monthlyGrossDepositedCop: benefitMonthlyDeposit,
    totalGrossContributedCop: benefitTotalDeposited,
    totalOutOfPocketCop: benefitOutOfPocketTotal,
    netAnnualReturnEaPercent: Number(afcGrossYield.toFixed(2)),
    grossFutureValueCop: afcGrossFuture,
    totalAdminFeesDragCop: 0,
    exitTaxOrContingencyCop: afcContingentTax,
    netFinalValueCop: afcNetFinal,
    netGainAfterOutOfPocketCop: afcNetFinal - benefitOutOfPocketTotal,
  };

  const etfSummary: FpvVehicleSummary = {
    vehicle: "etf_directo",
    label: "ETF Directo / MGC (sin escudo Art. 383)",
    monthlyGrossDepositedCop: monthlyContributionCop,
    totalGrossContributedCop: etfTotalOutOfPocket,
    totalOutOfPocketCop: etfTotalOutOfPocket,
    netAnnualReturnEaPercent: Number(etfNetEa.toFixed(2)),
    grossFutureValueCop: etfGrossFuture,
    totalAdminFeesDragCop: etfFeesDrag,
    exitTaxOrContingencyCop: etfExitTax,
    netFinalValueCop: etfNetFinal,
    netGainAfterOutOfPocketCop: etfNetFinal - etfTotalOutOfPocket,
  };

  const candidates = [fpvSummary, afcSummary, etfSummary].sort(
    (a, b) => b.netGainAfterOutOfPocketCop - a.netGainAfterOutOfPocketCop,
  );
  const winnerVehicle = candidates[0].vehicle;

  const yearlySeries: FpvAfcEtfYearPoint[] = [];
  let breakevenFeeYearForFpvVsEtf: number | null = null;
  let fpvWasAhead = false;

  for (let y = 1; y <= years; y++) {
    const m = y * 12;
    const fpvGrossY = projectMonthlyPortfolio(benefitMonthlyDeposit, fpvNetEa, m);
    const afcGrossY = projectMonthlyPortfolio(
      benefitMonthlyDeposit,
      afcGrossYield,
      m,
    );
    const etfGrossY = projectMonthlyPortfolio(
      monthlyContributionCop,
      etfNetEa,
      m,
    );

    const fpvGainY = Math.max(0, fpvGrossY - benefitMonthlyDeposit * m);
    const afcGainY = Math.max(0, afcGrossY - benefitMonthlyDeposit * m);
    const etfGainY = Math.max(0, etfGrossY - monthlyContributionCop * m);

    const fpvNetY = isExemptExit
      ? fpvGrossY
      : Math.max(
          0,
          fpvGrossY -
            monthlyTaxSavingCop * m -
            Math.round(fpvGainY * 0.07),
        );
    const afcNetY = isExemptExit
      ? afcGrossY
      : Math.max(
          0,
          afcGrossY -
            monthlyTaxSavingCop * m -
            Math.round(afcGainY * 0.07),
        );
    const etfNetY = Math.max(0, etfGrossY - Math.round(etfGainY * etfExitRate));

    const fpvProfitY = fpvNetY - benefitOutOfPocketMonthly * m;
    const etfProfitY = etfNetY - monthlyContributionCop * m;
    if (y === 1 && fpvProfitY > etfProfitY) {
      fpvWasAhead = true;
    }
    if (fpvWasAhead && breakevenFeeYearForFpvVsEtf === null && etfProfitY > fpvProfitY) {
      breakevenFeeYearForFpvVsEtf = y;
    }

    yearlySeries.push({
      year: y,
      outOfPocketCop: monthlyContributionCop * m,
      fpvNetCop: fpvNetY,
      afcNetCop: afcNetY,
      etfNetCop: etfNetY,
    });
  }

  return {
    years,
    uvtValueCop,
    monthlyGrossIncomeCop,
    monthlyContributionCop,
    baselineWithholdingCop: baselineRelief.withholdingCop,
    withholdingWithBenefitCop: withBenefitRelief.withholdingCop,
    monthlyTaxSavingCop,
    annualTaxSavingCop,
    totalTaxSavingHorizonCop,
    monthlyTaxCapRemainingBeforeContributionCop,
    effectiveContributionUsedInCapCop,
    taxCapSaturated,
    effectiveMarginalReliefRatePercent,
    fpv: fpvSummary,
    afc: afcSummary,
    etfDirect: etfSummary,
    savingsBenchmarkNetCop,
    winnerVehicle,
    fpvVsEtfDiffCop:
      fpvSummary.netGainAfterOutOfPocketCop -
      etfSummary.netGainAfterOutOfPocketCop,
    afcVsEtfDiffCop:
      afcSummary.netGainAfterOutOfPocketCop -
      etfSummary.netGainAfterOutOfPocketCop,
    breakevenFeeYearForFpvVsEtf,
    yearlySeries,
  };
}
