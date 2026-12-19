export type EtfWinnerChannel = "foreign_broker" | "local_mgc" | "savings_account";

export interface EtfInvestmentInput {
  initialInvestmentCop: number;
  monthlyContributionCop: number;
  years: number;
  expectedAnnualUsdReturnPercent: number;
  dividendYieldPercent: number;
  etfExpenseRatioPercent: number;
  trmCop: number;
  annualTrmDevaluationPercent: number;
  annualColombiaInflationPercent: number;
  foreignFxSpreadPercent: number;
  foreignBrokerFeePercent: number;
  foreignDividendTaxPercent: number;
  foreignCapitalGainsTaxPercent: number;
  localBrokerFeePercent: number;
  applyLocalArt36Exemption: boolean;
  localAccountEaPercent?: number;
}

export interface EtfInvestmentPreset {
  id: string;
  label: string;
  initialInvestmentCop: number;
  monthlyContributionCop: number;
  years: number;
  expectedAnnualUsdReturnPercent: number;
  dividendYieldPercent: number;
  etfExpenseRatioPercent: number;
  annualTrmDevaluationPercent: number;
  foreignFxSpreadPercent: number;
  foreignBrokerFeePercent: number;
  foreignDividendTaxPercent: number;
  foreignCapitalGainsTaxPercent: number;
  localBrokerFeePercent: number;
  applyLocalArt36Exemption: boolean;
}

export interface EtfYearPoint {
  year: number;
  contributedCop: number;
  projectedTrmCop: number;
  foreignNetCop: number;
  localMgcNetCop: number;
  savingsNetCop: number;
}

export interface EtfChannelSummary {
  grossValueCop: number;
  grossValueUsd?: number;
  totalFeesCop: number;
  estimatedExitTaxCop: number;
  netValueCop: number;
  netValueUsd?: number;
  netGainCop: number;
  netCagrCopPercent: number;
  realPurchasingPowerCop: number;
}

export interface EtfInvestmentResult {
  totalContributedCop: number;
  years: number;
  initialTrmCop: number;
  finalProjectedTrmCop: number;
  savingsAccountNetEaPercent: number;
  foreignBroker: EtfChannelSummary;
  localMgc: EtfChannelSummary;
  savingsAccount: {
    netValueCop: number;
    netGainCop: number;
    realPurchasingPowerCop: number;
  };
  winnerChannel: EtfWinnerChannel;
  mgcVsForeignDiffCop: number;
  etfVsSavingsDiffCop: number;
  yearlySeries: EtfYearPoint[];
}

export const DEFAULT_ETF_TRM_COP = 4_150;

export const ETF_INVESTMENT_PRESETS: EtfInvestmentPreset[] = [
  {
    id: "sp500-ucits-10y",
    label: "S&P 500 UCITS (10 años · $800k/mes)",
    initialInvestmentCop: 5_000_000,
    monthlyContributionCop: 800_000,
    years: 10,
    expectedAnnualUsdReturnPercent: 9.0,
    dividendYieldPercent: 1.4,
    etfExpenseRatioPercent: 0.07,
    annualTrmDevaluationPercent: 3.0,
    foreignFxSpreadPercent: 0.8,
    foreignBrokerFeePercent: 0.15,
    foreignDividendTaxPercent: 15,
    foreignCapitalGainsTaxPercent: 15,
    localBrokerFeePercent: 0.3,
    applyLocalArt36Exemption: true,
  },
  {
    id: "portafolio-global-20y",
    label: "Portafolio Global (20 años · $1,2M/mes)",
    initialInvestmentCop: 10_000_000,
    monthlyContributionCop: 1_200_000,
    years: 20,
    expectedAnnualUsdReturnPercent: 8.5,
    dividendYieldPercent: 1.8,
    etfExpenseRatioPercent: 0.22,
    annualTrmDevaluationPercent: 3.0,
    foreignFxSpreadPercent: 0.7,
    foreignBrokerFeePercent: 0.1,
    foreignDividendTaxPercent: 15,
    foreignCapitalGainsTaxPercent: 15,
    localBrokerFeePercent: 0.3,
    applyLocalArt36Exemption: true,
  },
  {
    id: "etf-usa-30pct-div",
    label: "ETF EE. UU. 30% div vs. MGC (5 años)",
    initialInvestmentCop: 8_000_000,
    monthlyContributionCop: 1_000_000,
    years: 5,
    expectedAnnualUsdReturnPercent: 9.0,
    dividendYieldPercent: 2.0,
    etfExpenseRatioPercent: 0.03,
    annualTrmDevaluationPercent: 2.5,
    foreignFxSpreadPercent: 1.2,
    foreignBrokerFeePercent: 0.2,
    foreignDividendTaxPercent: 30,
    foreignCapitalGainsTaxPercent: 15,
    localBrokerFeePercent: 0.3,
    applyLocalArt36Exemption: true,
  },
  {
    id: "horizonte-corto-3y",
    label: "Horizonte corto (3 años · vs. Cuenta EA)",
    initialInvestmentCop: 15_000_000,
    monthlyContributionCop: 1_000_000,
    years: 3,
    expectedAnnualUsdReturnPercent: 7.0,
    dividendYieldPercent: 1.5,
    etfExpenseRatioPercent: 0.07,
    annualTrmDevaluationPercent: 1.5,
    foreignFxSpreadPercent: 1.0,
    foreignBrokerFeePercent: 0.2,
    foreignDividendTaxPercent: 30,
    foreignCapitalGainsTaxPercent: 15,
    localBrokerFeePercent: 0.35,
    applyLocalArt36Exemption: true,
  },
];

function clampNonNegative(value: number | undefined): number {
  if (!Number.isFinite(value) || (value ?? 0) < 0) return 0;
  return value!;
}

function estimateCagrPercent(
  initialCop: number,
  monthlyCop: number,
  finalValueCop: number,
  years: number,
): number {
  const totalContributed = initialCop + monthlyCop * years * 12;
  if (totalContributed <= 0 || finalValueCop <= 0 || years <= 0) return 0;
  if (monthlyCop === 0 && initialCop > 0) {
    return Number(
      ((Math.pow(finalValueCop / initialCop, 1 / years) - 1) * 100).toFixed(2),
    );
  }
  // Aproximación por duración ponderada de aportes para CAGR efectivo sobre capital promedio
  const weightedCapitalYears = initialCop + monthlyCop * years * 6;
  const approxAnnualRate =
    weightedCapitalYears > 0
      ? ((finalValueCop - totalContributed) / weightedCapitalYears / years) * 100
      : 0;
  return Number(approxAnnualRate.toFixed(2));
}

/**
 * Simula inversión periódica en ETFs/acciones desde Colombia comparando:
 * 1) Bróker internacional en USD (TRM proyectada, spread cambiario, retención de dividendos y ganancia ocasional).
 * 2) Plataforma local / Mercado Global Colombiano (MGC en BVC con comisión local y exención Art. 36-1 ET opcional).
 * 3) Cuenta remunerada EA en Colombia como costo de oportunidad libre de volatilidad cambiaria.
 */
export function calculateEtfInvestmentComparison(
  input: EtfInvestmentInput,
): EtfInvestmentResult | null {
  const initialInvestmentCop = Math.round(
    clampNonNegative(input.initialInvestmentCop),
  );
  const monthlyContributionCop = Math.round(
    clampNonNegative(input.monthlyContributionCop),
  );
  if (initialInvestmentCop <= 0 && monthlyContributionCop <= 0) return null;

  const years = Math.min(35, Math.max(1, Math.round(clampNonNegative(input.years) || 10)));
  const trmCop =
    Number.isFinite(input.trmCop) && input.trmCop > 500
      ? input.trmCop
      : DEFAULT_ETF_TRM_COP;

  const totalUsdReturn = Math.min(30, clampNonNegative(input.expectedAnnualUsdReturnPercent));
  const dividendYield = Math.min(
    totalUsdReturn,
    clampNonNegative(input.dividendYieldPercent),
  );
  const priceAppreciation = Math.max(0, totalUsdReturn - dividendYield);
  const expenseRatio = Math.min(5, clampNonNegative(input.etfExpenseRatioPercent));

  const foreignDivTax = Math.min(40, clampNonNegative(input.foreignDividendTaxPercent)) / 100;
  const foreignNetAnnualUsdDecimal = Math.max(
    -0.5,
    (priceAppreciation +
      dividendYield * (1 - foreignDivTax) -
      expenseRatio) /
      100,
  );

  // En MGC / BVC los dividendos extranjeros igualmente sufren retención en origen (ej. 30% US o 15% según emisor);
  // usamos la misma retención sobre dividendos + efecto TRM en el subyacente.
  const localNetAnnualUsdDecimal = foreignNetAnnualUsdDecimal;

  const trmDevalDecimal =
    Math.min(20, Math.max(-10, Number(input.annualTrmDevaluationPercent) || 0)) /
    100;
  const inflationDecimal =
    Math.min(25, clampNonNegative(input.annualColombiaInflationPercent)) / 100;

  const foreignEntryFeeRate =
    (Math.min(10, clampNonNegative(input.foreignFxSpreadPercent)) +
      Math.min(5, clampNonNegative(input.foreignBrokerFeePercent))) /
    100;
  const localEntryFeeRate =
    Math.min(5, clampNonNegative(input.localBrokerFeePercent)) / 100;

  const foreignCapGainsRate =
    Math.min(40, clampNonNegative(input.foreignCapitalGainsTaxPercent)) / 100;
  const localCapGainsRate = input.applyLocalArt36Exemption
    ? 0
    : foreignCapGainsRate;

  const rawAccountEa =
    Number.isFinite(input.localAccountEaPercent) &&
    (input.localAccountEaPercent ?? 0) > 0
      ? input.localAccountEaPercent!
      : 9.5;
  const savingsNetEaDecimal = (rawAccountEa / 100) * 0.93;
  const savingsAccountNetEaPercent = Number(
    (savingsNetEaDecimal * 100).toFixed(2),
  );

  const monthlyForeignUsdRate =
    Math.pow(1 + foreignNetAnnualUsdDecimal, 1 / 12) - 1;
  const monthlyLocalUsdRate = Math.pow(1 + localNetAnnualUsdDecimal, 1 / 12) - 1;
  const monthlyTrmGrowthRate = Math.pow(1 + trmDevalDecimal, 1 / 12) - 1;
  const monthlySavingsRate = Math.pow(1 + savingsNetEaDecimal, 1 / 12) - 1;

  // Inicialización mes 0
  const initialForeignFeeCop = initialInvestmentCop * foreignEntryFeeRate;
  const initialLocalFeeCop = initialInvestmentCop * localEntryFeeRate;

  let foreignBalanceUsd =
    (initialInvestmentCop - initialForeignFeeCop) / trmCop;
  let localBalanceUsd = (initialInvestmentCop - initialLocalFeeCop) / trmCop;
  let savingsBalanceCop = initialInvestmentCop;

  let totalForeignFeesCop = initialForeignFeeCop;
  let totalLocalFeesCop = initialLocalFeeCop;
  let totalContributedCop = initialInvestmentCop;
  let currentTrm = trmCop;

  const yearlySeries: EtfYearPoint[] = [];

  for (let year = 1; year <= years; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      currentTrm *= 1 + monthlyTrmGrowthRate;

      const foreignFee = monthlyContributionCop * foreignEntryFeeRate;
      const localFee = monthlyContributionCop * localEntryFeeRate;

      totalForeignFeesCop += foreignFee;
      totalLocalFeesCop += localFee;
      totalContributedCop += monthlyContributionCop;

      const foreignUsdIn = (monthlyContributionCop - foreignFee) / currentTrm;
      const localUsdIn = (monthlyContributionCop - localFee) / currentTrm;

      foreignBalanceUsd =
        (foreignBalanceUsd + foreignUsdIn) * (1 + monthlyForeignUsdRate);
      localBalanceUsd =
        (localBalanceUsd + localUsdIn) * (1 + monthlyLocalUsdRate);
      savingsBalanceCop =
        (savingsBalanceCop + monthlyContributionCop) * (1 + monthlySavingsRate);
    }

    const foreignGrossCopY = foreignBalanceUsd * currentTrm;
    const localGrossCopY = localBalanceUsd * currentTrm;

    const foreignTaxY =
      Math.max(0, foreignGrossCopY - totalContributedCop) * foreignCapGainsRate;
    const localTaxY =
      Math.max(0, localGrossCopY - totalContributedCop) * localCapGainsRate;

    yearlySeries.push({
      year,
      contributedCop: Math.round(totalContributedCop),
      projectedTrmCop: Math.round(currentTrm),
      foreignNetCop: Math.round(foreignGrossCopY - foreignTaxY),
      localMgcNetCop: Math.round(localGrossCopY - localTaxY),
      savingsNetCop: Math.round(savingsBalanceCop),
    });
  }

  const finalProjectedTrmCop = Math.round(currentTrm);
  const inflationFactor = Math.pow(1 + inflationDecimal, years);

  const foreignGrossValueCop = Math.round(foreignBalanceUsd * currentTrm);
  const foreignTaxCop = Math.round(
    Math.max(0, foreignGrossValueCop - totalContributedCop) * foreignCapGainsRate,
  );
  const foreignNetValueCop = Math.max(0, foreignGrossValueCop - foreignTaxCop);

  const localGrossValueCop = Math.round(localBalanceUsd * currentTrm);
  const localTaxCop = Math.round(
    Math.max(0, localGrossValueCop - totalContributedCop) * localCapGainsRate,
  );
  const localNetValueCop = Math.max(0, localGrossValueCop - localTaxCop);

  const savingsNetValueCop = Math.round(savingsBalanceCop);

  let winnerChannel: EtfWinnerChannel = "foreign_broker";
  if (
    localNetValueCop >= foreignNetValueCop &&
    localNetValueCop >= savingsNetValueCop
  ) {
    winnerChannel = "local_mgc";
  } else if (
    savingsNetValueCop > localNetValueCop &&
    savingsNetValueCop > foreignNetValueCop
  ) {
    winnerChannel = "savings_account";
  }

  const bestEtfNetCop = Math.max(foreignNetValueCop, localNetValueCop);

  return {
    totalContributedCop: Math.round(totalContributedCop),
    years,
    initialTrmCop: Math.round(trmCop),
    finalProjectedTrmCop,
    savingsAccountNetEaPercent,
    foreignBroker: {
      grossValueCop: foreignGrossValueCop,
      grossValueUsd: Math.round(foreignBalanceUsd),
      totalFeesCop: Math.round(totalForeignFeesCop),
      estimatedExitTaxCop: foreignTaxCop,
      netValueCop: foreignNetValueCop,
      netValueUsd: Math.round(foreignNetValueCop / currentTrm),
      netGainCop: foreignNetValueCop - Math.round(totalContributedCop),
      netCagrCopPercent: estimateCagrPercent(
        initialInvestmentCop,
        monthlyContributionCop,
        foreignNetValueCop,
        years,
      ),
      realPurchasingPowerCop: Math.round(foreignNetValueCop / inflationFactor),
    },
    localMgc: {
      grossValueCop: localGrossValueCop,
      totalFeesCop: Math.round(totalLocalFeesCop),
      estimatedExitTaxCop: localTaxCop,
      netValueCop: localNetValueCop,
      netGainCop: localNetValueCop - Math.round(totalContributedCop),
      netCagrCopPercent: estimateCagrPercent(
        initialInvestmentCop,
        monthlyContributionCop,
        localNetValueCop,
        years,
      ),
      realPurchasingPowerCop: Math.round(localNetValueCop / inflationFactor),
    },
    savingsAccount: {
      netValueCop: savingsNetValueCop,
      netGainCop: savingsNetValueCop - Math.round(totalContributedCop),
      realPurchasingPowerCop: Math.round(savingsNetValueCop / inflationFactor),
    },
    winnerChannel,
    mgcVsForeignDiffCop: localNetValueCop - foreignNetValueCop,
    etfVsSavingsDiffCop: bestEtfNetCop - savingsNetValueCop,
    yearlySeries,
  };
}
