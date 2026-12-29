import { GMF_4X1000_RATE, SAVINGS_RETENTION_RATE } from "./cdtVsAccount";
import { computeMonthlyPayment } from "./creditAndHousingHelpers";
import { IVA_RATE } from "./factoringVsCreditHelpers";

export type VehicleTaxProfile =
  | "persona_natural"
  | "independiente_renta"
  | "empresa_sas";

export type VehicleOptionId =
  | "contado"
  | "credito"
  | "leasing"
  | "renting";

export interface VehicleLeasingRentingInput {
  vehiclePriceCop: number;
  termMonths: number;
  downPaymentPercent: number;
  creditEaPercent: number;
  creditMonthlyInsuranceCop: number;
  leasingEaPercent: number;
  leasingInitialPercent: number;
  leasingOptionPercent: number;
  rentingMonthlyCanonBeforeIvaCop: number;
  rentingIncludesExpenses: boolean;
  includeIvaOnRenting: boolean;
  annualInsuranceSoatCop: number;
  annualVehicleTaxCop: number;
  annualMaintenanceCop: number;
  annualDepreciationPercent: number;
  taxProfile: VehicleTaxProfile;
  incomeTaxRatePercent: number;
  includeGmf: boolean;
  savingsAccountEaPercent?: number;
}

export interface VehicleLeasingRentingPreset {
  id: string;
  label: string;
  description: string;
  input: Omit<VehicleLeasingRentingInput, "savingsAccountEaPercent">;
}

export interface VehicleOptionSummary {
  id: VehicleOptionId;
  label: string;
  initialOutflowCop: number;
  monthlyPaymentCop: number;
  finalOptionOutflowCop: number;
  totalCashOutCop: number;
  taxShieldSavingsCop: number;
  residualValueCop: number;
  netCashCostCop: number;
  opportunityCostCop: number;
  netEconomicCostCop: number;
  keepsVehicle: boolean;
}

export interface VehicleLeasingRentingResult {
  vehiclePriceCop: number;
  termMonths: number;
  savingsAccountEaPercent: number;
  savingsAccountNetEaPercent: number;
  taxProfile: VehicleTaxProfile;
  incomeTaxRatePercent: number;
  residualValueCop: number;
  annualOwnershipExpensesCop: number;
  options: VehicleOptionSummary[];
  bestCashOption: VehicleOptionSummary;
  bestEconomicOption: VehicleOptionSummary;
  rentingVsCreditEconomicDiffCop: number;
  leasingVsCreditEconomicDiffCop: number;
  contadoOpportunityCostCop: number;
}

export const VEHICLE_LEASING_RENTING_PRESETS: readonly VehicleLeasingRentingPreset[] =
  [
    {
      id: "suv-120m-persona",
      label: "SUV $120M · Persona Natural (48m)",
      description:
        "Uso familiar sin deducción fiscal: compara contado, crédito vehicular al 16,5% EA, leasing con opción del 1% y renting todo incluido.",
      input: {
        vehiclePriceCop: 120_000_000,
        termMonths: 48,
        downPaymentPercent: 20,
        creditEaPercent: 16.5,
        creditMonthlyInsuranceCop: 95_000,
        leasingEaPercent: 15.2,
        leasingInitialPercent: 15,
        leasingOptionPercent: 1,
        rentingMonthlyCanonBeforeIvaCop: 3_150_000,
        rentingIncludesExpenses: true,
        includeIvaOnRenting: true,
        annualInsuranceSoatCop: 4_800_000,
        annualVehicleTaxCop: 2_600_000,
        annualMaintenanceCop: 2_800_000,
        annualDepreciationPercent: 10,
        taxProfile: "persona_natural",
        incomeTaxRatePercent: 0,
        includeGmf: true,
      },
    },
    {
      id: "camioneta-sas-160m",
      label: "Camioneta SAS $160M · Escudo Fiscal 35%",
      description:
        "Empresa SAS en renta (35%) evaluando deducibilidad del canon de renting (IVA descontable) frente a leasing financiero y compra de contado.",
      input: {
        vehiclePriceCop: 160_000_000,
        termMonths: 48,
        downPaymentPercent: 20,
        creditEaPercent: 15.8,
        creditMonthlyInsuranceCop: 115_000,
        leasingEaPercent: 14.5,
        leasingInitialPercent: 15,
        leasingOptionPercent: 10,
        rentingMonthlyCanonBeforeIvaCop: 3_850_000,
        rentingIncludesExpenses: true,
        includeIvaOnRenting: false,
        annualInsuranceSoatCop: 6_200_000,
        annualVehicleTaxCop: 3_800_000,
        annualMaintenanceCop: 3_600_000,
        annualDepreciationPercent: 11,
        taxProfile: "empresa_sas",
        incomeTaxRatePercent: 35,
        includeGmf: true,
      },
    },
    {
      id: "sedan-75m-uso-personal",
      label: "Sedán $75M · Crédito vs. Contado (36m)",
      description:
        "Vehículo compacto de $75M a 3 años para validar si conviene descapitalizarse de contado o financiar conservando caja en cuenta EA.",
      input: {
        vehiclePriceCop: 75_000_000,
        termMonths: 36,
        downPaymentPercent: 30,
        creditEaPercent: 16.0,
        creditMonthlyInsuranceCop: 68_000,
        leasingEaPercent: 14.8,
        leasingInitialPercent: 20,
        leasingOptionPercent: 1,
        rentingMonthlyCanonBeforeIvaCop: 2_350_000,
        rentingIncludesExpenses: true,
        includeIvaOnRenting: true,
        annualInsuranceSoatCop: 3_400_000,
        annualVehicleTaxCop: 1_550_000,
        annualMaintenanceCop: 2_100_000,
        annualDepreciationPercent: 9,
        taxProfile: "persona_natural",
        incomeTaxRatePercent: 0,
        includeGmf: true,
      },
    },
    {
      id: "utilitario-independiente-95m",
      label: "Trabajo / Independiente $95M (60m)",
      description:
        "Profesional independiente declarante de renta (28%) comparando leasing financiero vs. renting operativo para operación comercial.",
      input: {
        vehiclePriceCop: 95_000_000,
        termMonths: 60,
        downPaymentPercent: 20,
        creditEaPercent: 16.8,
        creditMonthlyInsuranceCop: 82_000,
        leasingEaPercent: 15.0,
        leasingInitialPercent: 10,
        leasingOptionPercent: 10,
        rentingMonthlyCanonBeforeIvaCop: 2_550_000,
        rentingIncludesExpenses: true,
        includeIvaOnRenting: true,
        annualInsuranceSoatCop: 4_000_000,
        annualVehicleTaxCop: 2_000_000,
        annualMaintenanceCop: 2_600_000,
        annualDepreciationPercent: 10,
        taxProfile: "independiente_renta",
        incomeTaxRatePercent: 28,
        includeGmf: true,
      },
    },
  ];

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function computeLeasingMonthlyCanon(
  financedAmountCop: number,
  purchaseOptionCop: number,
  eaPercent: number,
  termMonths: number,
): number {
  if (financedAmountCop <= 0 || termMonths <= 0) return 0;
  if (eaPercent <= 0) {
    return Math.max(0, (financedAmountCop - purchaseOptionCop) / termMonths);
  }
  const monthlyRate = Math.pow(1 + eaPercent / 100, 1 / 12) - 1;
  const pvOfOption = purchaseOptionCop / Math.pow(1 + monthlyRate, termMonths);
  const netAmortizedPrincipal = Math.max(0, financedAmountCop - pvOfOption);
  return computeMonthlyPayment(netAmortizedPrincipal, eaPercent, termMonths);
}

function simulateOptionEconomics(params: {
  id: VehicleOptionId;
  label: string;
  initialOutflowCop: number;
  monthlyPaymentCop: number;
  finalOptionOutflowCop: number;
  termMonths: number;
  monthlySavingsNetRate: number;
  taxShieldSavingsCop: number;
  residualValueCop: number;
  keepsVehicle: boolean;
}): VehicleOptionSummary {
  const {
    id,
    label,
    initialOutflowCop,
    monthlyPaymentCop,
    finalOptionOutflowCop,
    termMonths,
    monthlySavingsNetRate,
    taxShieldSavingsCop,
    residualValueCop,
    keepsVehicle,
  } = params;

  const totalCashOutCop = Math.round(
    initialOutflowCop + monthlyPaymentCop * termMonths + finalOptionOutflowCop,
  );

  // Valor futuro de los desembolsos si se hubieran invertido en la cuenta EA neta
  let fvOutflows =
    initialOutflowCop * Math.pow(1 + monthlySavingsNetRate, termMonths);
  for (let m = 1; m <= termMonths; m++) {
    fvOutflows +=
      monthlyPaymentCop * Math.pow(1 + monthlySavingsNetRate, termMonths - m);
  }
  fvOutflows += finalOptionOutflowCop;

  const opportunityCostCop = Math.max(
    0,
    Math.round(fvOutflows - totalCashOutCop),
  );
  const netCashCostCop = Math.round(
    totalCashOutCop - taxShieldSavingsCop - residualValueCop,
  );
  const netEconomicCostCop = Math.round(netCashCostCop + opportunityCostCop);

  return {
    id,
    label,
    initialOutflowCop: Math.round(initialOutflowCop),
    monthlyPaymentCop: Math.round(monthlyPaymentCop),
    finalOptionOutflowCop: Math.round(finalOptionOutflowCop),
    totalCashOutCop,
    taxShieldSavingsCop: Math.round(taxShieldSavingsCop),
    residualValueCop: Math.round(residualValueCop),
    netCashCostCop,
    opportunityCostCop,
    netEconomicCostCop,
    keepsVehicle,
  };
}

/**
 * Compara en igualdad de horizonte (12–72 meses) las cuatro vías de adquisición
 * vehicular en Colombia: Compra de Contado, Crédito Bancario, Leasing Financiero
 * (con opción de compra) y Renting Vehicular (operativo), integrando gastos
 * anuales de propiedad, escudo fiscal de renta (Art. 107 / 137 ET) y costo de
 * oportunidad en cuenta remunerada EA.
 */
export function compareVehicleLeasingVsRenting(
  input: VehicleLeasingRentingInput,
): VehicleLeasingRentingResult {
  const vehiclePriceCop = clamp(input.vehiclePriceCop, 10_000_000, 1_500_000_000);
  const termMonths = Math.round(clamp(input.termMonths, 12, 84));
  const years = termMonths / 12;

  const downPaymentPercent = clamp(input.downPaymentPercent, 0, 80);
  const creditEaPercent = clamp(input.creditEaPercent, 0, 45);
  const creditMonthlyInsuranceCop = clamp(
    input.creditMonthlyInsuranceCop,
    0,
    2_000_000,
  );

  const leasingEaPercent = clamp(input.leasingEaPercent, 0, 45);
  const leasingInitialPercent = clamp(input.leasingInitialPercent, 0, 60);
  const leasingOptionPercent = clamp(input.leasingOptionPercent, 0, 35);

  const rentingMonthlyCanonBeforeIvaCop = clamp(
    input.rentingMonthlyCanonBeforeIvaCop,
    200_000,
    40_000_000,
  );
  const annualInsuranceSoatCop = clamp(input.annualInsuranceSoatCop, 0, 40_000_000);
  const annualVehicleTaxCop = clamp(input.annualVehicleTaxCop, 0, 30_000_000);
  const annualMaintenanceCop = clamp(input.annualMaintenanceCop, 0, 30_000_000);
  const annualDepreciationPercent = clamp(input.annualDepreciationPercent, 0, 25);

  const taxProfile = input.taxProfile;
  const effectiveTaxRate =
    taxProfile === "persona_natural"
      ? 0
      : clamp(input.incomeTaxRatePercent, 0, 45) / 100;

  const savingsAccountEaPercent = clamp(
    input.savingsAccountEaPercent ?? 9.5,
    0,
    35,
  );
  const savingsAccountNetEa =
    (savingsAccountEaPercent / 100) * (1 - SAVINGS_RETENTION_RATE);
  const savingsAccountNetEaPercent =
    Math.round(savingsAccountNetEa * 10000) / 100;
  const monthlySavingsNetRate = Math.pow(1 + savingsAccountNetEa, 1 / 12) - 1;

  const gmfMultiplier = input.includeGmf ? 1 + GMF_4X1000_RATE : 1;

  const annualOwnershipExpensesCop =
    annualInsuranceSoatCop + annualVehicleTaxCop + annualMaintenanceCop;
  const monthlyOwnershipExpenses = annualOwnershipExpensesCop / 12;
  const totalOwnershipExpenses = annualOwnershipExpensesCop * years;

  const residualValueCop = Math.round(
    vehiclePriceCop * Math.pow(1 - annualDepreciationPercent / 100, years),
  );

  // Deducción por depreciación fiscal de vehículos (hasta 20% anual = 5 años)
  const fiscalDepreciationAllowance =
    vehiclePriceCop * Math.min(years / 5, 1);

  // 1. Compra de Contado
  const contadoInitial = vehiclePriceCop * gmfMultiplier;
  const contadoTaxShield =
    (fiscalDepreciationAllowance + totalOwnershipExpenses) * effectiveTaxRate;
  const contadoSummary = simulateOptionEconomics({
    id: "contado",
    label: "Compra de Contado",
    initialOutflowCop: contadoInitial,
    monthlyPaymentCop: monthlyOwnershipExpenses,
    finalOptionOutflowCop: 0,
    termMonths,
    monthlySavingsNetRate,
    taxShieldSavingsCop: contadoTaxShield,
    residualValueCop,
    keepsVehicle: true,
  });

  // 2. Crédito Vehicular
  const creditDownPayment = vehiclePriceCop * (downPaymentPercent / 100);
  const creditPrincipal = Math.max(0, vehiclePriceCop - creditDownPayment);
  const creditMonthlyInstallment = computeMonthlyPayment(
    creditPrincipal,
    creditEaPercent,
    termMonths,
  );
  const creditTotalInterest = Math.max(
    0,
    creditMonthlyInstallment * termMonths - creditPrincipal,
  );
  const creditTotalInsurance = creditMonthlyInsuranceCop * termMonths;
  const creditTaxShield =
    (fiscalDepreciationAllowance +
      creditTotalInterest +
      creditTotalInsurance +
      totalOwnershipExpenses) *
    effectiveTaxRate;

  const creditoSummary = simulateOptionEconomics({
    id: "credito",
    label: "Crédito Vehicular",
    initialOutflowCop: creditDownPayment * gmfMultiplier,
    monthlyPaymentCop:
      creditMonthlyInstallment +
      creditMonthlyInsuranceCop +
      monthlyOwnershipExpenses,
    finalOptionOutflowCop: 0,
    termMonths,
    monthlySavingsNetRate,
    taxShieldSavingsCop: creditTaxShield,
    residualValueCop,
    keepsVehicle: true,
  });

  // 3. Leasing Financiero
  const leasingInitial = vehiclePriceCop * (leasingInitialPercent / 100);
  const leasingOptionCop = vehiclePriceCop * (leasingOptionPercent / 100);
  const leasingFinancedBase = Math.max(0, vehiclePriceCop - leasingInitial);
  const leasingMonthlyCanon = computeLeasingMonthlyCanon(
    leasingFinancedBase,
    leasingOptionCop,
    leasingEaPercent,
    termMonths,
  );
  const leasingTotalInterest = Math.max(
    0,
    leasingMonthlyCanon * termMonths + leasingOptionCop - leasingFinancedBase,
  );
  const leasingTaxShield =
    (fiscalDepreciationAllowance +
      leasingTotalInterest +
      totalOwnershipExpenses) *
    effectiveTaxRate;

  const leasingSummary = simulateOptionEconomics({
    id: "leasing",
    label: "Leasing Financiero",
    initialOutflowCop: leasingInitial * gmfMultiplier,
    monthlyPaymentCop: leasingMonthlyCanon + monthlyOwnershipExpenses,
    finalOptionOutflowCop: leasingOptionCop * gmfMultiplier,
    termMonths,
    monthlySavingsNetRate,
    taxShieldSavingsCop: leasingTaxShield,
    residualValueCop,
    keepsVehicle: true,
  });

  // 4. Renting Vehicular
  const rentingMonthlyCanonWithIva =
    rentingMonthlyCanonBeforeIvaCop *
    (input.includeIvaOnRenting ? 1 + IVA_RATE : 1);
  const rentingMonthlyOutflow =
    rentingMonthlyCanonWithIva +
    (input.rentingIncludesExpenses ? 0 : monthlyOwnershipExpenses);
  const rentingTotalOutflow = rentingMonthlyOutflow * termMonths;
  const rentingTaxShield = rentingTotalOutflow * effectiveTaxRate;

  const rentingSummary = simulateOptionEconomics({
    id: "renting",
    label: "Renting Vehicular",
    initialOutflowCop: 0,
    monthlyPaymentCop: rentingMonthlyOutflow,
    finalOptionOutflowCop: 0,
    termMonths,
    monthlySavingsNetRate,
    taxShieldSavingsCop: rentingTaxShield,
    residualValueCop: 0,
    keepsVehicle: false,
  });

  const options = [
    contadoSummary,
    creditoSummary,
    leasingSummary,
    rentingSummary,
  ];

  const bestCashOption = [...options].sort(
    (a, b) => a.netCashCostCop - b.netCashCostCop,
  )[0];
  const bestEconomicOption = [...options].sort(
    (a, b) => a.netEconomicCostCop - b.netEconomicCostCop,
  )[0];

  return {
    vehiclePriceCop: Math.round(vehiclePriceCop),
    termMonths,
    savingsAccountEaPercent,
    savingsAccountNetEaPercent,
    taxProfile,
    incomeTaxRatePercent: Math.round(effectiveTaxRate * 100),
    residualValueCop,
    annualOwnershipExpensesCop: Math.round(annualOwnershipExpensesCop),
    options,
    bestCashOption,
    bestEconomicOption,
    rentingVsCreditEconomicDiffCop:
      creditoSummary.netEconomicCostCop - rentingSummary.netEconomicCostCop,
    leasingVsCreditEconomicDiffCop:
      creditoSummary.netEconomicCostCop - leasingSummary.netEconomicCostCop,
    contadoOpportunityCostCop: contadoSummary.opportunityCostCop,
  };
}
