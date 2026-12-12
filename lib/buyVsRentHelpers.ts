import {
  rankProfitabilityBanks,
  type ProfitabilityRatesMap,
} from "./profitabilityRanking";

export interface BuyVsRentInput {
  propertyPriceCop: number;
  downPaymentPercent: number;
  mortgageRateEaPercent: number;
  termYears: number;
  closingCostsPercent: number;
  annualPropertyMaintenancePercent: number;
  annualAppreciationPercent: number;
  monthlyRentCop: number;
  annualRentIncreasePercent: number;
  investmentYieldEaPercent: number;
  withholdingRatePercent: number;
  horizonYears: number;
}

export interface BuyVsRentYearSnapshot {
  year: number;
  propertyValueCop: number;
  remainingLoanCop: number;
  monthlyRentCop: number;
  buyMonthlyOutflowCop: number;
  netWorthBuyCop: number;
  netWorthRentCop: number;
  buyAdvantageCop: number;
}

export interface BuyVsRentResult {
  winner: "buy" | "rent" | "tie";
  initialCashRequiredCop: number;
  downPaymentCop: number;
  closingCostsCop: number;
  loanAmountCop: number;
  monthlyMortgageCop: number;
  initialMonthlyBuyOutflowCop: number;
  initialMonthlyRentCop: number;
  effectiveNetInvestmentYieldEaPercent: number;
  netWorthBuyCop: number;
  netWorthRentCop: number;
  netAdvantageCop: number;
  breakEvenYear: number | null;
  totalRentPaidCop: number;
  totalBuyCashOutflowCop: number;
  yearlySnapshots: BuyVsRentYearSnapshot[];
}

export interface BuyVsRentPreset {
  id: string;
  label: string;
  description: string;
  input: Omit<BuyVsRentInput, "investmentYieldEaPercent" | "withholdingRatePercent">;
}

export const BUY_VS_RENT_PRESETS: BuyVsRentPreset[] = [
  {
    id: "vis-apartaestudio",
    label: "Vivienda VIS ($210M · Arriendo $1.3M)",
    description: "Cuota inicial 20% (Leasing / VIS) a 15 años frente a arriendo ajustado por IPC.",
    input: {
      propertyPriceCop: 210_000_000,
      downPaymentPercent: 20,
      mortgageRateEaPercent: 11.2,
      termYears: 15,
      closingCostsPercent: 2.5,
      annualPropertyMaintenancePercent: 1.1,
      annualAppreciationPercent: 5.0,
      monthlyRentCop: 1_300_000,
      annualRentIncreasePercent: 5.0,
      horizonYears: 10,
    },
  },
  {
    id: "novis-apartamento",
    label: "Apartamento No VIS ($350M · Arriendo $1.9M)",
    description: "Crédito tradicional con 30% de inicial al 11.8% EA vs. invertir el capital inicial.",
    input: {
      propertyPriceCop: 350_000_000,
      downPaymentPercent: 30,
      mortgageRateEaPercent: 11.8,
      termYears: 15,
      closingCostsPercent: 2.5,
      annualPropertyMaintenancePercent: 1.2,
      annualAppreciationPercent: 5.0,
      monthlyRentCop: 1_900_000,
      annualRentIncreasePercent: 5.0,
      horizonYears: 10,
    },
  },
  {
    id: "familiar-grande",
    label: "Vivienda Familiar ($550M · Arriendo $2.7M)",
    description: "Inmueble familiar a 20 años comparando valorización vs. rendimiento compuesto.",
    input: {
      propertyPriceCop: 550_000_000,
      downPaymentPercent: 30,
      mortgageRateEaPercent: 12.0,
      termYears: 20,
      closingCostsPercent: 2.5,
      annualPropertyMaintenancePercent: 1.2,
      annualAppreciationPercent: 5.0,
      monthlyRentCop: 2_700_000,
      annualRentIncreasePercent: 5.0,
      horizonYears: 15,
    },
  },
];

export interface TopInvestmentBankInfo {
  label: string;
  ratePercent: number;
  href: string;
}

export function getTopBankForBuyVsRent(
  profitability: Partial<ProfitabilityRatesMap> | null | undefined,
): TopInvestmentBankInfo {
  const ranked = rankProfitabilityBanks({
    profitability,
    capitalCop: 50_000_000,
    months: 12,
    applyGmf4x1000: false,
  });

  if (ranked.length > 0) {
    return {
      label: ranked[0].label,
      ratePercent: Number((ranked[0].topRateDecimal * 100).toFixed(2)),
      href: ranked[0].href,
    };
  }

  return {
    label: "Cuenta remunerada / CDT",
    ratePercent: 10.0,
    href: "/calculadoras/calculadora-de-rentabilidad",
  };
}

function eaToMonthlyRate(eaPercent: number): number {
  if (!Number.isFinite(eaPercent) || eaPercent <= 0) return 0;
  return Math.pow(1 + eaPercent / 100, 1 / 12) - 1;
}

function computeFrenchMonthlyPayment(
  principalCop: number,
  monthlyRate: number,
  termMonths: number,
): number {
  if (principalCop <= 0 || termMonths <= 0) return 0;
  if (monthlyRate <= 0) return principalCop / termMonths;
  const factor = Math.pow(1 + monthlyRate, termMonths);
  return (principalCop * (monthlyRate * factor)) / (factor - 1);
}

/**
 * Compara en igualdad de presupuesto mensual (paridad de flujo de caja)
 * el patrimonio neto de comprar vivienda con crédito/leasing en Colombia
 * frente a arrendar un inmueble equivalente e invertir la cuota inicial,
 * gastos de cierre y diferencias mensuales.
 */
export function simulateBuyVsRent(rawInput: BuyVsRentInput): BuyVsRentResult {
  const propertyPriceCop = Math.max(10_000_000, rawInput.propertyPriceCop || 0);
  const downPaymentPercent = Math.min(90, Math.max(5, rawInput.downPaymentPercent || 0));
  const mortgageRateEaPercent = Math.max(0, rawInput.mortgageRateEaPercent || 0);
  const termYears = Math.min(30, Math.max(1, Math.round(rawInput.termYears || 15)));
  const closingCostsPercent = Math.min(10, Math.max(0, rawInput.closingCostsPercent || 0));
  const annualPropertyMaintenancePercent = Math.min(
    6,
    Math.max(0, rawInput.annualPropertyMaintenancePercent || 0),
  );
  const annualAppreciationPercent = Math.max(-5, rawInput.annualAppreciationPercent || 0);
  const monthlyRentCop = Math.max(100_000, rawInput.monthlyRentCop || 0);
  const annualRentIncreasePercent = Math.max(0, rawInput.annualRentIncreasePercent || 0);
  const investmentYieldEaPercent = Math.max(0, rawInput.investmentYieldEaPercent || 0);
  const withholdingRatePercent = Math.min(35, Math.max(0, rawInput.withholdingRatePercent || 0));
  const horizonYears = Math.min(30, Math.max(1, Math.round(rawInput.horizonYears || 10)));

  const downPaymentCop = Math.round(propertyPriceCop * (downPaymentPercent / 100));
  const closingCostsCop = Math.round(propertyPriceCop * (closingCostsPercent / 100));
  const initialCashRequiredCop = downPaymentCop + closingCostsCop;
  const loanAmountCop = Math.max(0, propertyPriceCop - downPaymentCop);

  const termMonths = termYears * 12;
  const horizonMonths = horizonYears * 12;
  const monthlyMortgageRate = eaToMonthlyRate(mortgageRateEaPercent);
  const monthlyMortgageCop = computeFrenchMonthlyPayment(
    loanAmountCop,
    monthlyMortgageRate,
    termMonths,
  );

  const monthlyAppreciationRate = Math.pow(1 + annualAppreciationPercent / 100, 1 / 12) - 1;
  const effectiveNetInvestmentYieldEaPercent =
    investmentYieldEaPercent * (1 - withholdingRatePercent / 100);
  const monthlyNetInvestRate = eaToMonthlyRate(effectiveNetInvestmentYieldEaPercent);

  let propertyValue = propertyPriceCop;
  let loanBalance = loanAmountCop;
  let rentPortfolio = initialCashRequiredCop;
  let buySidePortfolio = 0;
  let currentRent = monthlyRentCop;
  let totalRentPaidCop = 0;
  let totalBuyCashOutflowCop = initialCashRequiredCop;
  let breakEvenYear: number | null = null;

  const initialMaintenance = (propertyPriceCop * (annualPropertyMaintenancePercent / 100)) / 12;
  const initialMonthlyBuyOutflowCop = Math.round(monthlyMortgageCop + initialMaintenance);

  const yearlySnapshots: BuyVsRentYearSnapshot[] = [];

  for (let month = 1; month <= horizonMonths; month++) {
    const yearIndex = Math.floor((month - 1) / 12);
    if (month > 1 && (month - 1) % 12 === 0) {
      currentRent = currentRent * (1 + annualRentIncreasePercent / 100);
    }

    propertyValue = propertyValue * (1 + monthlyAppreciationRate);
    const monthlyMaintenance = (propertyValue * (annualPropertyMaintenancePercent / 100)) / 12;

    let mortgagePayment = 0;
    if (month <= termMonths && loanBalance > 0) {
      const interest = loanBalance * monthlyMortgageRate;
      const principal = Math.min(loanBalance, Math.max(0, monthlyMortgageCop - interest));
      loanBalance = Math.max(0, loanBalance - principal);
      mortgagePayment = interest + principal;
    }

    const buyOutflow = mortgagePayment + monthlyMaintenance;
    totalBuyCashOutflowCop += buyOutflow;
    totalRentPaidCop += currentRent;

    rentPortfolio = rentPortfolio * (1 + monthlyNetInvestRate);
    buySidePortfolio = buySidePortfolio * (1 + monthlyNetInvestRate);

    if (buyOutflow > currentRent) {
      rentPortfolio += buyOutflow - currentRent;
    } else if (currentRent > buyOutflow) {
      buySidePortfolio += currentRent - buyOutflow;
    }

    if (month % 12 === 0) {
      const year = yearIndex + 1;
      const netWorthBuyCop = Math.round(propertyValue - loanBalance + buySidePortfolio);
      const netWorthRentCop = Math.round(rentPortfolio);
      const buyAdvantageCop = netWorthBuyCop - netWorthRentCop;

      if (breakEvenYear === null && buyAdvantageCop >= 0) {
        breakEvenYear = year;
      }

      yearlySnapshots.push({
        year,
        propertyValueCop: Math.round(propertyValue),
        remainingLoanCop: Math.round(loanBalance),
        monthlyRentCop: Math.round(currentRent),
        buyMonthlyOutflowCop: Math.round(buyOutflow),
        netWorthBuyCop,
        netWorthRentCop,
        buyAdvantageCop,
      });
    }
  }

  const lastSnapshot = yearlySnapshots[yearlySnapshots.length - 1];
  const netWorthBuyCop = lastSnapshot?.netWorthBuyCop ?? initialCashRequiredCop;
  const netWorthRentCop = lastSnapshot?.netWorthRentCop ?? initialCashRequiredCop;
  const diff = netWorthBuyCop - netWorthRentCop;

  let winner: "buy" | "rent" | "tie" = "tie";
  if (Math.abs(diff) >= 500_000) {
    winner = diff > 0 ? "buy" : "rent";
  }

  return {
    winner,
    initialCashRequiredCop,
    downPaymentCop,
    closingCostsCop,
    loanAmountCop,
    monthlyMortgageCop: Math.round(monthlyMortgageCop),
    initialMonthlyBuyOutflowCop,
    initialMonthlyRentCop: Math.round(monthlyRentCop),
    effectiveNetInvestmentYieldEaPercent: Number(
      effectiveNetInvestmentYieldEaPercent.toFixed(2),
    ),
    netWorthBuyCop,
    netWorthRentCop,
    netAdvantageCop: Math.abs(diff),
    breakEvenYear,
    totalRentPaidCop: Math.round(totalRentPaidCop),
    totalBuyCashOutflowCop: Math.round(totalBuyCashOutflowCop),
    yearlySnapshots,
  };
}
