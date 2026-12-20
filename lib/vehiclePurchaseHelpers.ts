import { calcularAmortizacionFrancesa } from "./utils";

export type VehicleType = "carro" | "moto";
export type VehicleCondition = "nuevo" | "usado";

export interface VehiclePurchaseInput {
  vehicleType: VehicleType;
  vehicleCondition: VehicleCondition;
  vehiclePriceCop: number;
  downPaymentPercent: number;
  loanTermMonths: number;
  loanEaPercent: number;
  creditLifeInsuranceMonthlyCop: number;
  soatAnnualCop: number;
  comprehensiveInsuranceAnnualCop: number;
  vehicleTaxRatePercent: number;
  annualMaintenanceCop: number;
  monthlyFuelAndParkingCop: number;
  annualDepreciationPercent: number;
  horizonMonths: number;
  opportunityEaPercent?: number;
}

export interface VehiclePurchasePreset {
  id: string;
  label: string;
  vehicleType: VehicleType;
  vehicleCondition: VehicleCondition;
  vehiclePriceCop: number;
  downPaymentPercent: number;
  loanTermMonths: number;
  loanEaPercent: number;
  creditLifeInsuranceMonthlyCop: number;
  soatAnnualCop: number;
  comprehensiveInsuranceAnnualCop: number;
  vehicleTaxRatePercent: number;
  annualMaintenanceCop: number;
  monthlyFuelAndParkingCop: number;
  annualDepreciationPercent: number;
  horizonMonths: number;
}

export interface VehiclePurchaseResult {
  vehiclePriceCop: number;
  downPaymentCop: number;
  financedAmountCop: number;
  registrationTransferCop: number;
  loanTermMonths: number;
  horizonMonths: number;
  monthlyLoanPaymentCop: number;
  monthlyFixedAndOperatingCop: number;
  monthlyTotalOutflowWithLoanCop: number;
  totalLoanInterestInHorizonCop: number;
  totalCreditLifeInHorizonCop: number;
  totalFixedAndOperatingInHorizonCop: number;
  estimatedResaleValueCop: number;
  estimatedDepreciationLossCop: number;
  cashTotalOutflowCop: number;
  creditTotalOutflowCop: number;
  cashNetEconomicCostCop: number;
  creditNetEconomicCostCop: number;
  opportunityNetEaPercent: number;
  investedFinancedPrincipalNetGainCop: number;
  creditAdjustedEconomicCostCop: number;
  creditVsCashDifferenceCop: number;
  preferredPaymentMode: "contado" | "credito_invertido";
  monthlyTrueEconomicCostCashCop: number;
  monthlyTrueEconomicCostCreditCop: number;
  opportunityPortfolioIfNotBoughtCop: number;
  recommendedMinMonthlyNetIncomeCop: number;
  annualTaxCop: number;
  annualOwnershipFixedCop: number;
}

export const VEHICLE_PURCHASE_PRESETS: VehiclePurchasePreset[] = [
  {
    id: "carro-nuevo-compacto",
    label: "Carro nuevo ($68M · 16,5% EA)",
    vehicleType: "carro",
    vehicleCondition: "nuevo",
    vehiclePriceCop: 68_000_000,
    downPaymentPercent: 20,
    loanTermMonths: 60,
    loanEaPercent: 16.5,
    creditLifeInsuranceMonthlyCop: 45_000,
    soatAnnualCop: 520_000,
    comprehensiveInsuranceAnnualCop: 2_600_000,
    vehicleTaxRatePercent: 2.5,
    annualMaintenanceCop: 2_200_000,
    monthlyFuelAndParkingCop: 650_000,
    annualDepreciationPercent: 10,
    horizonMonths: 60,
  },
  {
    id: "carro-usado-45m",
    label: "Carro usado ($45M · 17,5% EA)",
    vehicleType: "carro",
    vehicleCondition: "usado",
    vehiclePriceCop: 45_000_000,
    downPaymentPercent: 30,
    loanTermMonths: 48,
    loanEaPercent: 17.5,
    creditLifeInsuranceMonthlyCop: 32_000,
    soatAnnualCop: 540_000,
    comprehensiveInsuranceAnnualCop: 1_900_000,
    vehicleTaxRatePercent: 1.5,
    annualMaintenanceCop: 2_600_000,
    monthlyFuelAndParkingCop: 600_000,
    annualDepreciationPercent: 7,
    horizonMonths: 48,
  },
  {
    id: "moto-urbana-12m",
    label: "Moto urbana ($12M · 36 meses)",
    vehicleType: "moto",
    vehicleCondition: "nuevo",
    vehiclePriceCop: 12_000_000,
    downPaymentPercent: 20,
    loanTermMonths: 36,
    loanEaPercent: 19.5,
    creditLifeInsuranceMonthlyCop: 12_000,
    soatAnnualCop: 345_000,
    comprehensiveInsuranceAnnualCop: 750_000,
    vehicleTaxRatePercent: 1.5,
    annualMaintenanceCop: 900_000,
    monthlyFuelAndParkingCop: 220_000,
    annualDepreciationPercent: 11,
    horizonMonths: 36,
  },
  {
    id: "credito-subsidiado-7pct",
    label: "Tasa promo concesionario (6,5% EA)",
    vehicleType: "carro",
    vehicleCondition: "nuevo",
    vehiclePriceCop: 80_000_000,
    downPaymentPercent: 30,
    loanTermMonths: 48,
    loanEaPercent: 6.5,
    creditLifeInsuranceMonthlyCop: 30_000,
    soatAnnualCop: 520_000,
    comprehensiveInsuranceAnnualCop: 2_900_000,
    vehicleTaxRatePercent: 2.5,
    annualMaintenanceCop: 2_300_000,
    monthlyFuelAndParkingCop: 700_000,
    annualDepreciationPercent: 10,
    horizonMonths: 48,
  },
];

function clampNonNegative(value: number | undefined): number {
  if (!Number.isFinite(value) || (value ?? 0) < 0) return 0;
  return value!;
}

/**
 * Estima la tarifa referencial del impuesto vehicular anual en Colombia según rango de avalúo.
 */
export function estimateColombiaVehicleTaxRatePercent(
  priceCop: number,
  vehicleType: VehicleType,
  isMotoUnder125Cc = false,
): number {
  if (vehicleType === "moto" && isMotoUnder125Cc) return 0;
  if (priceCop <= 55_679_000) return 1.5;
  if (priceCop <= 125_274_000) return 2.5;
  return 3.5;
}

/**
 * Simula el costo real mensual y en el horizonte elegido de comprar carro o moto
 * en Colombia (crédito vs. contado + costos fijos y de oportunidad en cuentas EA).
 */
export function calculateVehiclePurchase(
  input: VehiclePurchaseInput,
): VehiclePurchaseResult | null {
  const vehiclePriceCop = Math.round(clampNonNegative(input.vehiclePriceCop));
  if (vehiclePriceCop <= 0) return null;

  const downPaymentPercent = Math.min(
    95,
    Math.max(0, clampNonNegative(input.downPaymentPercent)),
  );
  const loanTermMonths = Math.min(
    84,
    Math.max(6, Math.round(clampNonNegative(input.loanTermMonths) || 48)),
  );
  const horizonMonths = Math.min(
    84,
    Math.max(6, Math.round(clampNonNegative(input.horizonMonths) || 60)),
  );
  const loanEaPercent = Math.min(50, clampNonNegative(input.loanEaPercent));
  const creditLifeMonthly = Math.round(
    clampNonNegative(input.creditLifeInsuranceMonthlyCop),
  );

  const downPaymentCop = Math.round((vehiclePriceCop * downPaymentPercent) / 100);
  const financedAmountCop = Math.max(0, vehiclePriceCop - downPaymentCop);

  // Costos estimados de matrícula (nuevo ~1,8%) o traspaso + retención (usado ~1,4%)
  const registrationRate = input.vehicleCondition === "nuevo" ? 0.018 : 0.014;
  const registrationTransferCop = Math.round(vehiclePriceCop * registrationRate);

  let monthlyLoanPaymentCop = 0;
  let totalLoanInterestInHorizonCop = 0;
  let totalPrincipalPaidInHorizonCop = 0;
  let remainingLoanBalanceAtHorizonCop = 0;
  let totalCreditLifeInHorizonCop = 0;

  if (financedAmountCop > 0) {
    if (loanEaPercent === 0) {
      const basePrincipal = financedAmountCop / loanTermMonths;
      monthlyLoanPaymentCop = Math.round(basePrincipal + creditLifeMonthly);
      const activeMonths = Math.min(horizonMonths, loanTermMonths);
      totalPrincipalPaidInHorizonCop = Math.round(basePrincipal * activeMonths);
      totalCreditLifeInHorizonCop = creditLifeMonthly * activeMonths;
      remainingLoanBalanceAtHorizonCop = Math.max(
        0,
        financedAmountCop - totalPrincipalPaidInHorizonCop,
      );
    } else {
      const plan = calcularAmortizacionFrancesa(
        financedAmountCop,
        loanEaPercent / 100,
        loanTermMonths,
        creditLifeMonthly,
      );
      monthlyLoanPaymentCop = plan.tabla[0]?.cuotaTotal ?? 0;
      const activeRows = plan.tabla.slice(0, horizonMonths);
      totalLoanInterestInHorizonCop = activeRows.reduce(
        (acc, row) => acc + row.interesMensual,
        0,
      );
      totalPrincipalPaidInHorizonCop = activeRows.reduce(
        (acc, row) => acc + row.cuotaCapital,
        0,
      );
      totalCreditLifeInHorizonCop = activeRows.reduce(
        (acc, row) => acc + row.seguro,
        0,
      );
      remainingLoanBalanceAtHorizonCop =
        horizonMonths >= loanTermMonths
          ? 0
          : activeRows[activeRows.length - 1]?.saldoPendiente ?? 0;
    }
  }

  const soatAnnualCop = Math.round(clampNonNegative(input.soatAnnualCop));
  const comprehensiveAnnualCop = Math.round(
    clampNonNegative(input.comprehensiveInsuranceAnnualCop),
  );
  const taxRate = Math.min(5, clampNonNegative(input.vehicleTaxRatePercent));
  const annualTaxCop = Math.round((vehiclePriceCop * taxRate) / 100);
  const annualMaintenanceCop = Math.round(
    clampNonNegative(input.annualMaintenanceCop),
  );
  const monthlyFuelAndParkingCop = Math.round(
    clampNonNegative(input.monthlyFuelAndParkingCop),
  );

  const annualOwnershipFixedCop =
    soatAnnualCop + comprehensiveAnnualCop + annualTaxCop + annualMaintenanceCop;
  const monthlyFixedAndOperatingCop = Math.round(
    annualOwnershipFixedCop / 12 + monthlyFuelAndParkingCop,
  );
  const totalFixedAndOperatingInHorizonCop = Math.round(
    (annualOwnershipFixedCop / 12 + monthlyFuelAndParkingCop) * horizonMonths,
  );

  const annualDepRate = Math.min(
    35,
    clampNonNegative(input.annualDepreciationPercent),
  ) / 100;
  const horizonYears = horizonMonths / 12;
  const estimatedResaleValueCop = Math.round(
    vehiclePriceCop * Math.pow(1 - annualDepRate, horizonYears),
  );
  const estimatedDepreciationLossCop = Math.max(
    0,
    vehiclePriceCop - estimatedResaleValueCop,
  );

  const cashTotalOutflowCop =
    vehiclePriceCop + registrationTransferCop + totalFixedAndOperatingInHorizonCop;
  const creditPaymentsInHorizonCop =
    totalPrincipalPaidInHorizonCop +
    totalLoanInterestInHorizonCop +
    totalCreditLifeInHorizonCop;
  const creditTotalOutflowCop =
    downPaymentCop +
    registrationTransferCop +
    creditPaymentsInHorizonCop +
    remainingLoanBalanceAtHorizonCop +
    totalFixedAndOperatingInHorizonCop;

  const cashNetEconomicCostCop = cashTotalOutflowCop - estimatedResaleValueCop;
  const creditNetEconomicCostCop =
    creditTotalOutflowCop - estimatedResaleValueCop;

  // Costo de oportunidad en cuenta remunerada (neto tras retención del 7%)
  const rawOpportunityEa =
    Number.isFinite(input.opportunityEaPercent) &&
    (input.opportunityEaPercent ?? 0) > 0
      ? input.opportunityEaPercent!
      : 9.5;
  const netOpportunityEaDecimal = (rawOpportunityEa / 100) * 0.93;
  const opportunityNetEaPercent = Number(
    (netOpportunityEaDecimal * 100).toFixed(2),
  );
  const monthlyNetOpportunityRate =
    Math.pow(1 + netOpportunityEaDecimal, 1 / 12) - 1;

  // Si compras a crédito, conservas `financedAmountCop` el día 1 y vas sacando
  // la cuota del crédito (por simplicidad, comparamos el rendimiento del saldo no entregado)
  let opportunityFundBalance = financedAmountCop;
  for (let m = 1; m <= horizonMonths; m += 1) {
    opportunityFundBalance *= 1 + monthlyNetOpportunityRate;
    if (m <= loanTermMonths) {
      opportunityFundBalance = Math.max(
        0,
        opportunityFundBalance - monthlyLoanPaymentCop,
      );
    }
  }
  const investedFinancedPrincipalNetGainCop = Math.max(
    0,
    Math.round(
      financedAmountCop > 0
        ? financedAmountCop * Math.pow(1 + monthlyNetOpportunityRate, horizonMonths) -
            financedAmountCop
        : 0,
    ),
  );

  // Al evaluar crédito frente a contado descontando lo que rinde el capital conservado
  // ajustado por el pago gradual de cuotas (flujo neto equivalente):
  let cashflowOpportunityDelta = financedAmountCop;
  for (let m = 1; m <= horizonMonths; m += 1) {
    cashflowOpportunityDelta *= 1 + monthlyNetOpportunityRate;
    if (m <= loanTermMonths) {
      cashflowOpportunityDelta -= monthlyLoanPaymentCop;
    }
  }
  cashflowOpportunityDelta -= remainingLoanBalanceAtHorizonCop;
  // Si cashflowOpportunityDelta > 0, financiar e invertir el capital conservado dejó más saldo final
  const creditAdjustedEconomicCostCop = Math.round(
    cashNetEconomicCostCop - cashflowOpportunityDelta,
  );
  const creditVsCashDifferenceCop = Math.round(cashflowOpportunityDelta);
  const preferredPaymentMode =
    creditVsCashDifferenceCop > 0 ? "credito_invertido" : "contado";

  // Portafolio acumulado si NO se comprara vehículo e invirtieras inicial + flujo mensual
  const monthlyTotalOutflowWithLoanCop =
    monthlyLoanPaymentCop + monthlyFixedAndOperatingCop;
  let notBoughtPortfolio = downPaymentCop + registrationTransferCop;
  for (let m = 1; m <= horizonMonths; m += 1) {
    const monthlySaved =
      m <= loanTermMonths
        ? monthlyTotalOutflowWithLoanCop
        : monthlyFixedAndOperatingCop;
    notBoughtPortfolio =
      (notBoughtPortfolio + monthlySaved) * (1 + monthlyNetOpportunityRate);
  }

  const recommendedMinMonthlyNetIncomeCop = Math.round(
    monthlyTotalOutflowWithLoanCop / 0.2,
  );

  return {
    vehiclePriceCop,
    downPaymentCop,
    financedAmountCop,
    registrationTransferCop,
    loanTermMonths,
    horizonMonths,
    monthlyLoanPaymentCop,
    monthlyFixedAndOperatingCop,
    monthlyTotalOutflowWithLoanCop,
    totalLoanInterestInHorizonCop,
    totalCreditLifeInHorizonCop,
    totalFixedAndOperatingInHorizonCop,
    estimatedResaleValueCop,
    estimatedDepreciationLossCop,
    cashTotalOutflowCop,
    creditTotalOutflowCop,
    cashNetEconomicCostCop,
    creditNetEconomicCostCop,
    opportunityNetEaPercent,
    investedFinancedPrincipalNetGainCop,
    creditAdjustedEconomicCostCop,
    creditVsCashDifferenceCop,
    preferredPaymentMode,
    monthlyTrueEconomicCostCashCop: Math.round(
      cashNetEconomicCostCop / horizonMonths,
    ),
    monthlyTrueEconomicCostCreditCop: Math.round(
      creditNetEconomicCostCop / horizonMonths,
    ),
    opportunityPortfolioIfNotBoughtCop: Math.round(notBoughtPortfolio),
    recommendedMinMonthlyNetIncomeCop,
    annualTaxCop,
    annualOwnershipFixedCop,
  };
}
