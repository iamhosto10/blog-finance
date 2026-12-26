import { SAVINGS_RETENTION_RATE } from "./cdtVsAccount";
import {
  ARL_RISK_OPTIONS,
  FREELANCE_IBC_FACTOR,
  INDEPENDENT_HEALTH_RATE,
  INDEPENDENT_PENSION_RATE,
  type ArlRiskClass,
} from "./freelancePilaHelpers";
import {
  AUXILIO_TRANSPORTE_2026_COP,
  AUXILIO_TRANSPORTE_TOPE_COP,
  SMMLV_2026_COP,
} from "./primaAndCesantiasHelpers";
import {
  INTEGRAL_IBC_FACTOR,
  INTEGRAL_MIN_SALARY_2026_COP,
  MAX_IBC_SMMLV,
  type SalaryContractType,
} from "./salaryWithholdingHelpers";

export const EMPLOYER_PENSION_RATE = 0.12;
export const EMPLOYER_HEALTH_RATE = 0.085;
export const EMPLOYER_CCF_RATE = 0.04;
export const EMPLOYER_SENA_RATE = 0.02;
export const EMPLOYER_ICBF_RATE = 0.03;
export const ART_114_1_SMMLV_THRESHOLD = 10;
export const ART_114_1_SALARY_THRESHOLD_COP =
  SMMLV_2026_COP * ART_114_1_SMMLV_THRESHOLD;
export const DEFAULT_MONTHLY_DOTACION_COP = 45_000;

export interface EmployerHiringCostInput {
  monthlySalaryCop: number;
  contractType: SalaryContractType;
  arlRiskClass: ArlRiskClass;
  applyArt114Exemption: boolean;
  includeTransportAllowance: boolean;
  includeDotacion: boolean;
  monthlyDotacionCop?: number;
  contractorMonthlyFeeCop: number;
  savingsAccountEaPercent?: number;
}

export interface EmployerHiringPreset {
  id: string;
  label: string;
  description: string;
  monthlySalaryCop: number;
  contractType: SalaryContractType;
  arlRiskClass: ArlRiskClass;
  applyArt114Exemption: boolean;
  includeTransportAllowance: boolean;
  includeDotacion: boolean;
  contractorMonthlyFeeCop: number;
}

export interface EmployerHiringCostResult {
  monthlySalaryCop: number;
  contractType: SalaryContractType;
  arlRiskClass: ArlRiskClass;
  arlRatePercent: number;
  isArt114Eligible: boolean;
  isArt114Applied: boolean;
  ibcCop: number;
  transportAllowanceCop: number;
  dotacionMonthlyCop: number;
  employerHealthCop: number;
  employerPensionCop: number;
  employerArlCop: number;
  employerCcfCop: number;
  employerSenaCop: number;
  employerIcbfCop: number;
  totalSecurityAndParafiscalesCop: number;
  primaMonthlyProvisionCop: number;
  cesantiasMonthlyProvisionCop: number;
  interesesCesantiasMonthlyCop: number;
  vacacionesMonthlyProvisionCop: number;
  totalBenefitsProvisionCop: number;
  totalMonthlyLaborCostCop: number;
  totalAnnualLaborCostCop: number;
  laborBurdenPercent: number;
  contractorMonthlyFeeCop: number;
  contractorAnnualCostCop: number;
  monthlyDifferenceCop: number;
  annualDifferenceCop: number;
  contractorEquivalentMinFeeCop: number;
  treasuryAnnualNetYieldOnDiffCop: number;
  savingsAccountEaPercent: number;
}

export const EMPLOYER_HIRING_PRESETS: readonly EmployerHiringPreset[] = [
  {
    id: "minimo-2026",
    label: "1 SMMLV 2026 ($1.750.905 + auxilio)",
    description:
      "Cargo operativo con salario mínimo, auxilio de transporte, dotación y exoneración Art. 114-1 ET.",
    monthlySalaryCop: SMMLV_2026_COP,
    contractType: "ordinario",
    arlRiskClass: 1,
    applyArt114Exemption: true,
    includeTransportAllowance: true,
    includeDotacion: true,
    contractorMonthlyFeeCop: 2_300_000,
  },
  {
    id: "profesional-4m",
    label: "Profesional $4.000.000 (Art. 114-1)",
    description:
      "Analista o desarrollador junior/mid por debajo de 10 SMMLV frente a honorarios de $5.000.000.",
    monthlySalaryCop: 4_000_000,
    contractType: "ordinario",
    arlRiskClass: 1,
    applyArt114Exemption: true,
    includeTransportAllowance: false,
    includeDotacion: false,
    contractorMonthlyFeeCop: 5_000_000,
  },
  {
    id: "senior-18m",
    label: "Cargo Senior $18.000.000 (≥10 SMMLV)",
    description:
      "Salario ordinario de 10+ SMMLV donde desaparece la exoneración de salud (8,5%), SENA e ICBF.",
    monthlySalaryCop: 18_000_000,
    contractType: "ordinario",
    arlRiskClass: 1,
    applyArt114Exemption: true,
    includeTransportAllowance: false,
    includeDotacion: false,
    contractorMonthlyFeeCop: 21_500_000,
  },
  {
    id: "integral-13smmlv",
    label: "Salario Integral 13 SMMLV ($22.761.765)",
    description:
      "Aportes sobre factor 70% IBC sin prima/cesantías adicionales frente a honorarios equivalentes.",
    monthlySalaryCop: INTEGRAL_MIN_SALARY_2026_COP,
    contractType: "integral",
    arlRiskClass: 1,
    applyArt114Exemption: true,
    includeTransportAllowance: false,
    includeDotacion: false,
    contractorMonthlyFeeCop: 24_500_000,
  },
] as const;

function getArlRatePercent(riskClass: ArlRiskClass): number {
  const match = ARL_RISK_OPTIONS.find((opt) => opt.riskClass === riskClass);
  return match ? match.ratePercent : ARL_RISK_OPTIONS[0].ratePercent;
}

/**
 * Calcula el costo laboral total mensual y anual para un empleador en Colombia
 * (seguridad social, parafiscales con regla Art. 114-1 ET, prestaciones sociales y
 * dotación) y lo compara contra contratar por prestación de servicios.
 */
export function calculateEmployerHiringVsContractor(
  input: EmployerHiringCostInput,
): EmployerHiringCostResult | null {
  const rawSalary =
    Number.isFinite(input.monthlySalaryCop) && input.monthlySalaryCop > 0
      ? Math.round(input.monthlySalaryCop)
      : 0;
  if (rawSalary <= 0) return null;

  const contractType: SalaryContractType =
    input.contractType === "integral" ? "integral" : "ordinario";
  const monthlySalaryCop =
    contractType === "integral"
      ? Math.max(rawSalary, INTEGRAL_MIN_SALARY_2026_COP)
      : rawSalary;

  const arlRatePercent = getArlRatePercent(input.arlRiskClass);
  const maxIbcCop = SMMLV_2026_COP * MAX_IBC_SMMLV;
  const rawIbc =
    contractType === "integral"
      ? monthlySalaryCop * INTEGRAL_IBC_FACTOR
      : monthlySalaryCop;
  const ibcCop = Math.round(
    Math.min(Math.max(rawIbc, SMMLV_2026_COP), maxIbcCop),
  );

  // Exoneración Art. 114-1 ET aplica únicamente cuando el trabajador devenga < 10 SMMLV
  const isArt114Eligible = monthlySalaryCop < ART_114_1_SALARY_THRESHOLD_COP;
  const isArt114Applied = Boolean(input.applyArt114Exemption && isArt114Eligible);

  const eligibleTransport =
    contractType === "ordinario" &&
    monthlySalaryCop <= AUXILIO_TRANSPORTE_TOPE_COP;
  const transportAllowanceCop =
    input.includeTransportAllowance && eligibleTransport
      ? AUXILIO_TRANSPORTE_2026_COP
      : 0;

  const dotacionMonthlyCop =
    contractType === "ordinario" &&
    input.includeDotacion &&
    monthlySalaryCop <= AUXILIO_TRANSPORTE_TOPE_COP
      ? Math.max(
          0,
          Math.round(input.monthlyDotacionCop ?? DEFAULT_MONTHLY_DOTACION_COP),
        )
      : 0;

  const employerHealthCop = isArt114Applied
    ? 0
    : Math.round(ibcCop * EMPLOYER_HEALTH_RATE);
  const employerPensionCop = Math.round(ibcCop * EMPLOYER_PENSION_RATE);
  const employerArlCop = Math.round(ibcCop * (arlRatePercent / 100));
  const employerCcfCop = Math.round(ibcCop * EMPLOYER_CCF_RATE);
  const employerSenaCop = isArt114Applied
    ? 0
    : Math.round(ibcCop * EMPLOYER_SENA_RATE);
  const employerIcbfCop = isArt114Applied
    ? 0
    : Math.round(ibcCop * EMPLOYER_ICBF_RATE);

  const totalSecurityAndParafiscalesCop =
    employerHealthCop +
    employerPensionCop +
    employerArlCop +
    employerCcfCop +
    employerSenaCop +
    employerIcbfCop;

  const benefitsBaseCop = monthlySalaryCop + transportAllowanceCop;
  const primaMonthlyProvisionCop =
    contractType === "ordinario" ? Math.round(benefitsBaseCop / 12) : 0;
  const cesantiasMonthlyProvisionCop =
    contractType === "ordinario" ? Math.round(benefitsBaseCop / 12) : 0;
  const interesesCesantiasMonthlyCop =
    contractType === "ordinario" ? Math.round(benefitsBaseCop * 0.01) : 0;
  const vacacionesMonthlyProvisionCop = Math.round(monthlySalaryCop / 24);

  const totalBenefitsProvisionCop =
    primaMonthlyProvisionCop +
    cesantiasMonthlyProvisionCop +
    interesesCesantiasMonthlyCop +
    vacacionesMonthlyProvisionCop;

  const totalMonthlyLaborCostCop =
    monthlySalaryCop +
    transportAllowanceCop +
    dotacionMonthlyCop +
    totalSecurityAndParafiscalesCop +
    totalBenefitsProvisionCop;

  const totalAnnualLaborCostCop = totalMonthlyLaborCostCop * 12;
  const laborBurdenPercent = Number(
    (((totalMonthlyLaborCostCop - monthlySalaryCop) / monthlySalaryCop) * 100).toFixed(1),
  );

  const contractorMonthlyFeeCop =
    Number.isFinite(input.contractorMonthlyFeeCop) &&
    input.contractorMonthlyFeeCop > 0
      ? Math.round(input.contractorMonthlyFeeCop)
      : totalMonthlyLaborCostCop;
  const contractorAnnualCostCop = contractorMonthlyFeeCop * 12;

  const monthlyDifferenceCop =
    totalMonthlyLaborCostCop - contractorMonthlyFeeCop;
  const annualDifferenceCop = totalAnnualLaborCostCop - contractorAnnualCostCop;

  // Honorario mínimo equivalente para que el contratista conserve flujo neto similar
  // considerando su PILA como independiente (40% IBC * (12,5% salud + 16% pensión + ARL))
  // y provisionando sus 15 días de vacaciones + prima/cesantías de bolsillo.
  const independentPilaFactor =
    FREELANCE_IBC_FACTOR *
    (INDEPENDENT_HEALTH_RATE + INDEPENDENT_PENSION_RATE + arlRatePercent / 100);
  const employeeNetCashEquivalentMonthly =
    monthlySalaryCop * 0.92 +
    transportAllowanceCop +
    primaMonthlyProvisionCop +
    cesantiasMonthlyProvisionCop +
    interesesCesantiasMonthlyCop;
  const contractorEquivalentMinFeeCop = Math.round(
    employeeNetCashEquivalentMonthly / Math.max(0.5, 1 - independentPilaFactor),
  );

  const savingsAccountEaPercent = Number.isFinite(input.savingsAccountEaPercent)
    ? Math.max(0, Math.min(30, input.savingsAccountEaPercent!))
    : 9.5;
  const monthlyAbsDiff = Math.abs(monthlyDifferenceCop);
  const monthlySavingsRate =
    savingsAccountEaPercent > 0
      ? Math.pow(1 + savingsAccountEaPercent / 100, 1 / 12) - 1
      : 0;
  let treasuryBalance = 0;
  let treasuryNetGain = 0;
  for (let m = 0; m < 12; m += 1) {
    treasuryBalance += monthlyAbsDiff;
    const grossInterest = treasuryBalance * monthlySavingsRate;
    const netInterest = grossInterest * (1 - SAVINGS_RETENTION_RATE);
    treasuryBalance += netInterest;
    treasuryNetGain += netInterest;
  }
  const treasuryAnnualNetYieldOnDiffCop = Math.max(
    0,
    Math.round(treasuryNetGain),
  );

  return {
    monthlySalaryCop,
    contractType,
    arlRiskClass: input.arlRiskClass,
    arlRatePercent,
    isArt114Eligible,
    isArt114Applied,
    ibcCop,
    transportAllowanceCop,
    dotacionMonthlyCop,
    employerHealthCop,
    employerPensionCop,
    employerArlCop,
    employerCcfCop,
    employerSenaCop,
    employerIcbfCop,
    totalSecurityAndParafiscalesCop,
    primaMonthlyProvisionCop,
    cesantiasMonthlyProvisionCop,
    interesesCesantiasMonthlyCop,
    vacacionesMonthlyProvisionCop,
    totalBenefitsProvisionCop,
    totalMonthlyLaborCostCop,
    totalAnnualLaborCostCop,
    laborBurdenPercent,
    contractorMonthlyFeeCop,
    contractorAnnualCostCop,
    monthlyDifferenceCop,
    annualDifferenceCop,
    contractorEquivalentMinFeeCop,
    treasuryAnnualNetYieldOnDiffCop,
    savingsAccountEaPercent,
  };
}
