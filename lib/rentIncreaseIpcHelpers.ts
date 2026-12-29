import { SAVINGS_RETENTION_RATE } from "./cdtVsAccount";

export interface RentIncreaseIpcInput {
  currentMonthlyRentCop: number;
  monthlyAdminCop: number;
  ipcAnnualPercent: number;
  proposedIncreasePercent: number;
  commercialPropertyValueCop: number;
  monthsSinceLastIncrease: number;
  negotiatedTargetPercent: number;
  movingCostCop: number;
  alternativeMonthlyRentCop: number;
  savingsAccountEaPercent?: number;
}

export interface RentIncreasePreset {
  id: string;
  label: string;
  description: string;
  currentMonthlyRentCop: number;
  monthlyAdminCop: number;
  ipcAnnualPercent: number;
  proposedIncreasePercent: number;
  commercialPropertyValueCop: number;
  monthsSinceLastIncrease: number;
  negotiatedTargetPercent: number;
  movingCostCop: number;
  alternativeMonthlyRentCop: number;
}

export interface RentProjectionYear {
  year: number;
  rentWithFullIpcCop: number;
  rentNegotiatedCop: number;
  annualSavingsNegotiatedCop: number;
  cumulativeExtraCostFullIpcCop: number;
}

export interface RentIncreaseIpcResult {
  currentMonthlyRentCop: number;
  monthlyAdminCop: number;
  ipcAnnualPercent: number;
  proposedIncreasePercent: number;
  commercialPropertyValueCop: number;
  monthsSinceLastIncrease: number;
  negotiatedTargetPercent: number;
  movingCostCop: number;
  alternativeMonthlyRentCop: number;
  savingsAccountEaPercent: number;
  isEligibleBy12Months: boolean;
  commercialCapMonthlyCop: number | null;
  cappedByCommercialLimit: boolean;
  legalMaxByIpcRentCop: number;
  legalMaxMonthlyRentCop: number;
  legalMonthlyIncreaseCop: number;
  effectiveLegalIncreasePercent: number;
  proposedMonthlyRentCop: number;
  proposedMonthlyIncreaseCop: number;
  isProposalOverLegalLimit: boolean;
  excessOverLegalMonthlyCop: number;
  excessOverLegalAnnualCop: number;
  negotiatedMonthlyRentCop: number;
  negotiatedMonthlySavingsVsLegalCop: number;
  negotiatedAnnualSavingsVsLegalCop: number;
  negotiatedAnnualSavingsVsProposedCop: number;
  savingsAccount12mBalanceCop: number;
  savingsAccount12mNetGainCop: number;
  legalNewTotalWithAdminCop: number;
  proposedNewTotalWithAdminCop: number;
  annualExtraLegalCop: number;
  stayAnnualTotalCop: number;
  moveAnnualTotalCop: number;
  moveNet12MonthSavingsCop: number;
  movingBreakevenMonths: number | null;
  yearlyProjection: RentProjectionYear[];
}

export const LEY_820_COMMERCIAL_CAP_RATE = 0.01;

export const RENT_INCREASE_IPC_PRESETS: readonly RentIncreasePreset[] = [
  {
    id: "apartamento-bogota-2-2m",
    label: "Apartamento $2,2M + Admin (IPC 5,2%)",
    description:
      "Renovación legal al cumplir 12 meses de contrato con IPC del 5,2% y comparación negociando un ajuste del 4,0%.",
    currentMonthlyRentCop: 2_200_000,
    monthlyAdminCop: 280_000,
    ipcAnnualPercent: 5.2,
    proposedIncreasePercent: 5.2,
    commercialPropertyValueCop: 360_000_000,
    monthsSinceLastIncrease: 12,
    negotiatedTargetPercent: 4.0,
    movingCostCop: 1_850_000,
    alternativeMonthlyRentCop: 2_100_000,
  },
  {
    id: "alza-ilegal-sobre-ipc",
    label: "Alerta: propietario pide 8,5% (sobre IPC)",
    description:
      "Detecta cuánto dinero ahorras al año si rechazas un incremento superior al IPC DANE o antes de los 12 meses.",
    currentMonthlyRentCop: 2_800_000,
    monthlyAdminCop: 350_000,
    ipcAnnualPercent: 5.2,
    proposedIncreasePercent: 8.5,
    commercialPropertyValueCop: 420_000_000,
    monthsSinceLastIncrease: 12,
    negotiatedTargetPercent: 4.5,
    movingCostCop: 2_200_000,
    alternativeMonthlyRentCop: 2_650_000,
  },
  {
    id: "tope-comercial-1-porciento",
    label: "Tope 1% valor comercial (Art. 18 Ley 820)",
    description:
      "Canon alto frente al avalúo comercial del inmueble: verifica si el tope del 1% mensual frena el alza por IPC.",
    currentMonthlyRentCop: 3_150_000,
    monthlyAdminCop: 420_000,
    ipcAnnualPercent: 5.2,
    proposedIncreasePercent: 5.2,
    commercialPropertyValueCop: 320_000_000,
    monthsSinceLastIncrease: 12,
    negotiatedTargetPercent: 1.5,
    movingCostCop: 2_500_000,
    alternativeMonthlyRentCop: 2_850_000,
  },
  {
    id: "evaluar-mudanza-vs-renovar",
    label: "Renovar vs. Mudarse ($1,6M canon)",
    description:
      "Evalúa en cuántos meses recuperas el costo del trasteo y póliza si encuentras un canon alternativo más económico.",
    currentMonthlyRentCop: 1_650_000,
    monthlyAdminCop: 180_000,
    ipcAnnualPercent: 5.2,
    proposedIncreasePercent: 5.2,
    commercialPropertyValueCop: 260_000_000,
    monthsSinceLastIncrease: 12,
    negotiatedTargetPercent: 3.5,
    movingCostCop: 1_200_000,
    alternativeMonthlyRentCop: 1_500_000,
  },
];

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Calcula el incremento legal máximo de arriendo de vivienda urbana en Colombia
 * según la Ley 820 de 2003 (IPC DANE al cumplir 12 meses y tope del 1% del valor comercial),
 * detecta sobrecostos propuestos y evalúa negociación o mudanza vs. ahorro en cuenta EA.
 */
export function calculateRentIncreaseIpc(
  input: RentIncreaseIpcInput,
): RentIncreaseIpcResult {
  const currentMonthlyRentCop = Math.max(
    100_000,
    Number(input.currentMonthlyRentCop) || 0,
  );
  const monthlyAdminCop = Math.max(0, Number(input.monthlyAdminCop) || 0);
  const ipcAnnualPercent = clamp(input.ipcAnnualPercent, 0, 40);
  const proposedIncreasePercent = clamp(input.proposedIncreasePercent, 0, 60);
  const commercialPropertyValueCop = Math.max(
    0,
    Number(input.commercialPropertyValueCop) || 0,
  );
  const monthsSinceLastIncrease = Math.round(
    clamp(input.monthsSinceLastIncrease, 1, 60),
  );
  const negotiatedTargetPercent = clamp(input.negotiatedTargetPercent, 0, 40);
  const movingCostCop = Math.max(0, Number(input.movingCostCop) || 0);
  const alternativeMonthlyRentCop = Math.max(
    0,
    Number(input.alternativeMonthlyRentCop) || 0,
  );
  const savingsAccountEaPercent = clamp(
    input.savingsAccountEaPercent ?? 9.5,
    0,
    30,
  );

  const isEligibleBy12Months = monthsSinceLastIncrease >= 12;
  const commercialCapMonthlyCop =
    commercialPropertyValueCop > 0
      ? commercialPropertyValueCop * LEY_820_COMMERCIAL_CAP_RATE
      : null;

  const legalMaxByIpcRentCop =
    currentMonthlyRentCop * (1 + ipcAnnualPercent / 100);
  const cappedByCommercialLimit =
    commercialCapMonthlyCop !== null &&
    commercialCapMonthlyCop < legalMaxByIpcRentCop;

  // Si el canon ya estaba por debajo o igual al tope comercial, limita al menor entre IPC y 1% comercial.
  // Si el canon actual ya superaba el 1% comercial, el tope legal efectivo no sube el canon actual.
  const legalMaxMonthlyRentCop =
    commercialCapMonthlyCop !== null
      ? Math.max(
          currentMonthlyRentCop,
          Math.min(legalMaxByIpcRentCop, commercialCapMonthlyCop),
        )
      : legalMaxByIpcRentCop;

  const legalMonthlyIncreaseCop = Math.max(
    0,
    legalMaxMonthlyRentCop - currentMonthlyRentCop,
  );
  const effectiveLegalIncreasePercent =
    currentMonthlyRentCop > 0
      ? (legalMonthlyIncreaseCop / currentMonthlyRentCop) * 100
      : 0;

  const proposedMonthlyRentCop =
    currentMonthlyRentCop * (1 + proposedIncreasePercent / 100);
  const proposedMonthlyIncreaseCop =
    proposedMonthlyRentCop - currentMonthlyRentCop;

  const allowedRentTodayCop = isEligibleBy12Months
    ? legalMaxMonthlyRentCop
    : currentMonthlyRentCop;
  const excessOverLegalMonthlyCop = Math.max(
    0,
    proposedMonthlyRentCop - allowedRentTodayCop,
  );
  const excessOverLegalAnnualCop = excessOverLegalMonthlyCop * 12;
  const isProposalOverLegalLimit = excessOverLegalMonthlyCop > 100;

  const negotiatedMonthlyRentCop =
    currentMonthlyRentCop * (1 + negotiatedTargetPercent / 100);
  const negotiatedMonthlySavingsVsLegalCop = Math.max(
    0,
    legalMaxMonthlyRentCop - negotiatedMonthlyRentCop,
  );
  const negotiatedAnnualSavingsVsLegalCop =
    negotiatedMonthlySavingsVsLegalCop * 12;
  const negotiatedAnnualSavingsVsProposedCop = Math.max(
    0,
    (proposedMonthlyRentCop - negotiatedMonthlyRentCop) * 12,
  );

  // Acumulación a 12 meses en cuenta EA líder de Sanity ahorrando la diferencia negociada mensual
  // (o el ahorro frente a la propuesta si no hay ahorro contra el tope legal)
  const monthlySavedIntoAccountCop =
    negotiatedMonthlySavingsVsLegalCop > 0
      ? negotiatedMonthlySavingsVsLegalCop
      : Math.max(0, proposedMonthlyRentCop - negotiatedMonthlyRentCop);
  const netAnnualEaRate =
    (savingsAccountEaPercent / 100) * (1 - SAVINGS_RETENTION_RATE);
  const monthlyNetRate = Math.pow(1 + netAnnualEaRate, 1 / 12) - 1;
  let balance12m = 0;
  for (let m = 0; m < 12; m += 1) {
    balance12m = (balance12m + monthlySavedIntoAccountCop) * (1 + monthlyNetRate);
  }
  const savingsAccount12mBalanceCop = balance12m;
  const savingsAccount12mNetGainCop = Math.max(
    0,
    balance12m - monthlySavedIntoAccountCop * 12,
  );

  const legalNewTotalWithAdminCop = legalMaxMonthlyRentCop + monthlyAdminCop;
  const proposedNewTotalWithAdminCop = proposedMonthlyRentCop + monthlyAdminCop;
  const annualExtraLegalCop = legalMonthlyIncreaseCop * 12;

  // Quedarse (evaluado al canon propuesto o legal) vs. mudarse
  const stayAnnualTotalCop = (proposedMonthlyRentCop + monthlyAdminCop) * 12;
  const moveAnnualTotalCop =
    movingCostCop + (alternativeMonthlyRentCop + monthlyAdminCop) * 12;
  const moveNet12MonthSavingsCop = stayAnnualTotalCop - moveAnnualTotalCop;
  const monthlyRentReductionOnMove =
    proposedMonthlyRentCop - alternativeMonthlyRentCop;
  const movingBreakevenMonths =
    monthlyRentReductionOnMove > 0 && movingCostCop > 0
      ? movingCostCop / monthlyRentReductionOnMove
      : monthlyRentReductionOnMove > 0 && movingCostCop === 0
        ? 0
        : null;

  // Proyección a 3 años
  const yearlyProjection: RentProjectionYear[] = [];
  let runningIpcRent = currentMonthlyRentCop;
  let runningNegotiatedRent = currentMonthlyRentCop;
  let cumulativeExtra = 0;

  for (let year = 1; year <= 3; year += 1) {
    runningIpcRent = runningIpcRent * (1 + ipcAnnualPercent / 100);
    runningNegotiatedRent =
      runningNegotiatedRent * (1 + negotiatedTargetPercent / 100);
    const annualSavingsNegotiatedCop = Math.max(
      0,
      (runningIpcRent - runningNegotiatedRent) * 12,
    );
    cumulativeExtra += Math.max(0, (runningIpcRent - currentMonthlyRentCop) * 12);
    yearlyProjection.push({
      year,
      rentWithFullIpcCop: Math.round(runningIpcRent),
      rentNegotiatedCop: Math.round(runningNegotiatedRent),
      annualSavingsNegotiatedCop: Math.round(annualSavingsNegotiatedCop),
      cumulativeExtraCostFullIpcCop: Math.round(cumulativeExtra),
    });
  }

  return {
    currentMonthlyRentCop: Math.round(currentMonthlyRentCop),
    monthlyAdminCop: Math.round(monthlyAdminCop),
    ipcAnnualPercent,
    proposedIncreasePercent,
    commercialPropertyValueCop: Math.round(commercialPropertyValueCop),
    monthsSinceLastIncrease,
    negotiatedTargetPercent,
    movingCostCop: Math.round(movingCostCop),
    alternativeMonthlyRentCop: Math.round(alternativeMonthlyRentCop),
    savingsAccountEaPercent,
    isEligibleBy12Months,
    commercialCapMonthlyCop:
      commercialCapMonthlyCop !== null
        ? Math.round(commercialCapMonthlyCop)
        : null,
    cappedByCommercialLimit,
    legalMaxByIpcRentCop: Math.round(legalMaxByIpcRentCop),
    legalMaxMonthlyRentCop: Math.round(legalMaxMonthlyRentCop),
    legalMonthlyIncreaseCop: Math.round(legalMonthlyIncreaseCop),
    effectiveLegalIncreasePercent,
    proposedMonthlyRentCop: Math.round(proposedMonthlyRentCop),
    proposedMonthlyIncreaseCop: Math.round(proposedMonthlyIncreaseCop),
    isProposalOverLegalLimit,
    excessOverLegalMonthlyCop: Math.round(excessOverLegalMonthlyCop),
    excessOverLegalAnnualCop: Math.round(excessOverLegalAnnualCop),
    negotiatedMonthlyRentCop: Math.round(negotiatedMonthlyRentCop),
    negotiatedMonthlySavingsVsLegalCop: Math.round(
      negotiatedMonthlySavingsVsLegalCop,
    ),
    negotiatedAnnualSavingsVsLegalCop: Math.round(
      negotiatedAnnualSavingsVsLegalCop,
    ),
    negotiatedAnnualSavingsVsProposedCop: Math.round(
      negotiatedAnnualSavingsVsProposedCop,
    ),
    savingsAccount12mBalanceCop: Math.round(savingsAccount12mBalanceCop),
    savingsAccount12mNetGainCop: Math.round(savingsAccount12mNetGainCop),
    legalNewTotalWithAdminCop: Math.round(legalNewTotalWithAdminCop),
    proposedNewTotalWithAdminCop: Math.round(proposedNewTotalWithAdminCop),
    annualExtraLegalCop: Math.round(annualExtraLegalCop),
    stayAnnualTotalCop: Math.round(stayAnnualTotalCop),
    moveAnnualTotalCop: Math.round(moveAnnualTotalCop),
    moveNet12MonthSavingsCop: Math.round(moveNet12MonthSavingsCop),
    movingBreakevenMonths,
    yearlyProjection,
  };
}
