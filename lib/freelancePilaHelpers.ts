import { DEFAULT_UVT_2026 } from "./gmf4x1000Helpers";
import { SMMLV_2026_COP } from "./primaAndCesantiasHelpers";
import {
  calculateFspRatePercent,
  calculateSalaryWithholding,
  computeArt383MonthlyWithholding,
  MAX_IBC_SMMLV,
} from "./salaryWithholdingHelpers";

export const FREELANCE_IBC_FACTOR = 0.4;
export const INDEPENDENT_HEALTH_RATE = 0.125;
export const INDEPENDENT_PENSION_RATE = 0.16;
export const DEFAULT_BILLABLE_HOURS_PER_MONTH = 140;

export type ArlRiskClass = 1 | 2 | 3 | 4 | 5;
export type FreelanceWithholdingRegime = "art383" | "honorarios_11" | "honorarios_10";

export interface ArlRiskOption {
  riskClass: ArlRiskClass;
  label: string;
  ratePercent: number;
  examples: string;
}

export const ARL_RISK_OPTIONS: ArlRiskOption[] = [
  {
    riskClass: 1,
    label: "Riesgo I · 0,522%",
    ratePercent: 0.522,
    examples: "Oficina, software, diseño, consultoría remota",
  },
  {
    riskClass: 2,
    label: "Riesgo II · 1,044%",
    ratePercent: 1.044,
    examples: "Comercio minorista, logística ligera, visitas en campo",
  },
  {
    riskClass: 3,
    label: "Riesgo III · 2,436%",
    ratePercent: 2.436,
    examples: "Manufactura ligera, talleres, soporte técnico en planta",
  },
  {
    riskClass: 4,
    label: "Riesgo IV · 4,350%",
    ratePercent: 4.35,
    examples: "Transporte, operación de maquinaria, obras medias",
  },
  {
    riskClass: 5,
    label: "Riesgo V · 6,960%",
    ratePercent: 6.96,
    examples: "Construcción pesada, alturas, minería",
  },
];

export interface FreelancePilaInput {
  monthlyGrossCop: number;
  arlRiskClass?: ArlRiskClass;
  withholdingRegime?: FreelanceWithholdingRegime;
  billableHoursPerMonth?: number;
  monthlyBusinessExpensesCop?: number;
  uvtValueCop?: number;
  hasDependent?: boolean;
  prepaidHealthMonthlyCop?: number;
  mortgageInterestMonthlyCop?: number;
  voluntaryAfcMonthlyCop?: number;
}

export interface FreelancePilaResult {
  monthlyGrossCop: number;
  uvtValueCop: number;
  arlRiskClass: ArlRiskClass;
  arlRatePercent: number;
  withholdingRegime: FreelanceWithholdingRegime;
  billableHoursPerMonth: number;
  monthlyBusinessExpensesCop: number;
  rawIbc40Cop: number;
  ibcCop: number;
  isMinimumIbcFloorApplied: boolean;
  isMaxIbcCapApplied: boolean;
  healthCop: number;
  pensionCop: number;
  fspRatePercent: number;
  fspCop: number;
  arlCop: number;
  totalPilaCop: number;
  withholdingCop: number;
  art383WithholdingCop: number;
  honorarios11WithholdingCop: number;
  honorarios10WithholdingCop: number;
  taxableBaseUvt: number;
  netMonthlyTakeHomeCop: number;
  totalRetentionAndPilaPercent: number;
  effectiveHourlyNetCop: number;
  effectiveHourlyGrossCop: number;
  annualNetCop: number;
  recommendedRegime: FreelanceWithholdingRegime;
  art383VsHonorarios11SavingsCop: number;
}

export interface TargetSalaryMatchInput {
  targetOrdinarySalaryCop: number;
  arlRiskClass?: ArlRiskClass;
  withholdingRegime?: FreelanceWithholdingRegime;
  billableHoursPerMonth?: number;
  monthlyBusinessExpensesCop?: number;
  includeVacationReserveDays?: number;
}

export interface TargetSalaryMatchResult {
  targetOrdinarySalaryCop: number;
  employeeMonthlyNetCop: number;
  employeeAnnualBenefitsCop: number;
  employeeEquivalentMonthlyNetCop: number;
  requiredFreelanceMonthlyGrossCop: number;
  requiredFreelanceHourlyGrossCop: number;
  multiplierVsOrdinarySalary: number;
  vacationBufferFactor: number;
  freelanceBreakdown: FreelancePilaResult;
}

export interface FreelancePreset {
  id: string;
  label: string;
  monthlyGrossCop: number;
  arlRiskClass: ArlRiskClass;
  withholdingRegime: FreelanceWithholdingRegime;
  billableHoursPerMonth: number;
  monthlyBusinessExpensesCop: number;
}

export const FREELANCE_PRESETS: FreelancePreset[] = [
  {
    id: "independiente-4-5m",
    label: "Contrato $4.500.000",
    monthlyGrossCop: 4_500_000,
    arlRiskClass: 1,
    withholdingRegime: "art383",
    billableHoursPerMonth: 140,
    monthlyBusinessExpensesCop: 150_000,
  },
  {
    id: "consultor-8m",
    label: "Consultor $8.000.000",
    monthlyGrossCop: 8_000_000,
    arlRiskClass: 1,
    withholdingRegime: "art383",
    billableHoursPerMonth: 140,
    monthlyBusinessExpensesCop: 250_000,
  },
  {
    id: "tech-15m",
    label: "Tech / Senior $15.000.000",
    monthlyGrossCop: 15_000_000,
    arlRiskClass: 1,
    withholdingRegime: "art383",
    billableHoursPerMonth: 150,
    monthlyBusinessExpensesCop: 400_000,
  },
  {
    id: "honorarios-22m",
    label: "Honorarios $22.000.000",
    monthlyGrossCop: 22_000_000,
    arlRiskClass: 1,
    withholdingRegime: "art383",
    billableHoursPerMonth: 140,
    monthlyBusinessExpensesCop: 500_000,
  },
];

export const TARGET_SALARY_PRESETS_COP = [3_500_000, 6_000_000, 10_000_000, 15_000_000];

export function getArlRatePercent(riskClass: ArlRiskClass): number {
  return ARL_RISK_OPTIONS.find((item) => item.riskClass === riskClass)?.ratePercent ?? 0.522;
}

/**
 * Liquida aportes PILA para trabajadores independientes en Colombia (IBC al 40% del ingreso
 * bruto con piso de 1 SMMLV y tope de 25 SMMLV), compara retención Art. 383 ET vs. tarifa
 * tradicional de honorarios (10% / 11%) y calcula la tarifa neta por hora.
 */
export function calculateFreelancePila(
  input: FreelancePilaInput,
): FreelancePilaResult | null {
  const gross =
    Number.isFinite(input.monthlyGrossCop) && input.monthlyGrossCop > 0
      ? Math.round(input.monthlyGrossCop)
      : 0;
  if (gross <= 0) return null;

  const uvt =
    input.uvtValueCop !== undefined &&
    Number.isFinite(input.uvtValueCop) &&
    input.uvtValueCop > 0
      ? Math.round(input.uvtValueCop)
      : DEFAULT_UVT_2026;

  const arlRiskClass: ArlRiskClass = input.arlRiskClass ?? 1;
  const arlRatePercent = getArlRatePercent(arlRiskClass);
  const withholdingRegime: FreelanceWithholdingRegime =
    input.withholdingRegime ?? "art383";
  const billableHoursPerMonth =
    Number.isFinite(input.billableHoursPerMonth) && (input.billableHoursPerMonth ?? 0) > 0
      ? Math.min(260, Math.max(20, Math.round(input.billableHoursPerMonth ?? DEFAULT_BILLABLE_HOURS_PER_MONTH)))
      : DEFAULT_BILLABLE_HOURS_PER_MONTH;
  const monthlyBusinessExpensesCop =
    Number.isFinite(input.monthlyBusinessExpensesCop) && (input.monthlyBusinessExpensesCop ?? 0) > 0
      ? Math.round(input.monthlyBusinessExpensesCop ?? 0)
      : 0;

  const rawIbc40Cop = Math.round(gross * FREELANCE_IBC_FACTOR);
  const maxIbcCop = SMMLV_2026_COP * MAX_IBC_SMMLV;
  const isMinimumIbcFloorApplied = rawIbc40Cop < SMMLV_2026_COP;
  const isMaxIbcCapApplied = rawIbc40Cop > maxIbcCop;
  const ibcCop = Math.min(maxIbcCop, Math.max(SMMLV_2026_COP, rawIbc40Cop));

  const healthCop = Math.round(ibcCop * INDEPENDENT_HEALTH_RATE);
  const pensionCop = Math.round(ibcCop * INDEPENDENT_PENSION_RATE);
  const fspRatePercent = calculateFspRatePercent(ibcCop, SMMLV_2026_COP);
  const fspCop = Math.round(ibcCop * (fspRatePercent / 100));
  const arlCop = Math.round(ibcCop * (arlRatePercent / 100));
  const totalPilaCop = healthCop + pensionCop + fspCop + arlCop;

  const netBeforeTaxCop = Math.max(0, gross - totalPilaCop);
  const art383Relief = computeArt383MonthlyWithholding({
    grossMonthlyCop: gross,
    netBeforeTaxCop,
    uvtValueCop: uvt,
    hasDependent: input.hasDependent,
    prepaidHealthMonthlyCop: input.prepaidHealthMonthlyCop,
    mortgageInterestMonthlyCop: input.mortgageInterestMonthlyCop,
    voluntaryAfcMonthlyCop: input.voluntaryAfcMonthlyCop,
  });

  const art383WithholdingCop = art383Relief.withholdingCop;
  const honorarios11WithholdingCop = Math.round(gross * 0.11);
  const honorarios10WithholdingCop = Math.round(gross * 0.1);

  const withholdingCop =
    withholdingRegime === "art383"
      ? art383WithholdingCop
      : withholdingRegime === "honorarios_11"
        ? honorarios11WithholdingCop
        : honorarios10WithholdingCop;

  const netMonthlyTakeHomeCop = Math.max(
    0,
    gross - totalPilaCop - withholdingCop - monthlyBusinessExpensesCop,
  );
  const totalRetentionAndPilaPercent = Number(
    (((totalPilaCop + withholdingCop) / gross) * 100).toFixed(2),
  );

  const effectiveHourlyNetCop = Math.round(netMonthlyTakeHomeCop / billableHoursPerMonth);
  const effectiveHourlyGrossCop = Math.round(gross / billableHoursPerMonth);
  const annualNetCop = netMonthlyTakeHomeCop * 12;

  const recommendedRegime: FreelanceWithholdingRegime =
    art383WithholdingCop <= honorarios10WithholdingCop
      ? "art383"
      : "honorarios_10";

  return {
    monthlyGrossCop: gross,
    uvtValueCop: uvt,
    arlRiskClass,
    arlRatePercent,
    withholdingRegime,
    billableHoursPerMonth,
    monthlyBusinessExpensesCop,
    rawIbc40Cop,
    ibcCop,
    isMinimumIbcFloorApplied,
    isMaxIbcCapApplied,
    healthCop,
    pensionCop,
    fspRatePercent,
    fspCop,
    arlCop,
    totalPilaCop,
    withholdingCop,
    art383WithholdingCop,
    honorarios11WithholdingCop,
    honorarios10WithholdingCop,
    taxableBaseUvt: art383Relief.taxableBaseUvt,
    netMonthlyTakeHomeCop,
    totalRetentionAndPilaPercent,
    effectiveHourlyNetCop,
    effectiveHourlyGrossCop,
    annualNetCop,
    recommendedRegime,
    art383VsHonorarios11SavingsCop: honorarios11WithholdingCop - art383WithholdingCop,
  };
}

/**
 * Calcula qué honorario mensual y tarifa por hora necesita cobrar un trabajador independiente
 * en Colombia para igualar el ingreso neto anualizado de un salario ordinario (incluyendo prima,
 * cesantías, intereses y días de reserva para vacaciones / incapacidad sin pago).
 */
export function calculateRequiredFreelanceFeeForEmployeeSalary(
  input: TargetSalaryMatchInput,
): TargetSalaryMatchResult | null {
  const targetSalary =
    Number.isFinite(input.targetOrdinarySalaryCop) && input.targetOrdinarySalaryCop > 0
      ? Math.round(input.targetOrdinarySalaryCop)
      : 0;
  if (targetSalary <= 0) return null;

  const employee = calculateSalaryWithholding({
    monthlyGrossSalaryCop: targetSalary,
    contractType: "ordinario",
  });
  if (!employee) return null;

  const vacationDays = Math.min(
    45,
    Math.max(0, Math.round(input.includeVacationReserveDays ?? 15)),
  );
  // 15 días hábiles (~21 días calendario) o días elegidos sobre 360 días comerciales al año.
  const vacationBufferFactor = 360 / Math.max(180, 360 - vacationDays);
  const employeeEquivalentMonthlyNetCop = Math.round(
    employee.annualTotalNetPackageCop / 12,
  );
  const requiredMonthlyNetWithBuffer = Math.round(
    employeeEquivalentMonthlyNetCop * vacationBufferFactor,
  );

  let low = Math.max(SMMLV_2026_COP, targetSalary);
  let high = Math.max(targetSalary * 3, 10_000_000);

  // Asegurar cota superior suficiente incluso con gastos operativos altos.
  for (let guard = 0; guard < 10; guard++) {
    const testHigh = calculateFreelancePila({
      monthlyGrossCop: high,
      arlRiskClass: input.arlRiskClass,
      withholdingRegime: input.withholdingRegime,
      billableHoursPerMonth: input.billableHoursPerMonth,
      monthlyBusinessExpensesCop: input.monthlyBusinessExpensesCop,
    });
    if (testHigh && testHigh.netMonthlyTakeHomeCop >= requiredMonthlyNetWithBuffer) {
      break;
    }
    high *= 2;
  }

  for (let i = 0; i < 36; i++) {
    const mid = Math.round((low + high) / 2);
    const res = calculateFreelancePila({
      monthlyGrossCop: mid,
      arlRiskClass: input.arlRiskClass,
      withholdingRegime: input.withholdingRegime,
      billableHoursPerMonth: input.billableHoursPerMonth,
      monthlyBusinessExpensesCop: input.monthlyBusinessExpensesCop,
    });
    if (!res) break;
    if (res.netMonthlyTakeHomeCop >= requiredMonthlyNetWithBuffer) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }

  const requiredFreelanceMonthlyGrossCop = Math.ceil(high / 10_000) * 10_000;
  const freelanceBreakdown = calculateFreelancePila({
    monthlyGrossCop: requiredFreelanceMonthlyGrossCop,
    arlRiskClass: input.arlRiskClass,
    withholdingRegime: input.withholdingRegime,
    billableHoursPerMonth: input.billableHoursPerMonth,
    monthlyBusinessExpensesCop: input.monthlyBusinessExpensesCop,
  });

  if (!freelanceBreakdown) return null;

  return {
    targetOrdinarySalaryCop: targetSalary,
    employeeMonthlyNetCop: employee.netMonthlyTakeHomeCop,
    employeeAnnualBenefitsCop: employee.annualOrdinaryBenefitsCop,
    employeeEquivalentMonthlyNetCop,
    requiredFreelanceMonthlyGrossCop,
    requiredFreelanceHourlyGrossCop: freelanceBreakdown.effectiveHourlyGrossCop,
    multiplierVsOrdinarySalary: Number(
      (requiredFreelanceMonthlyGrossCop / targetSalary).toFixed(2),
    ),
    vacationBufferFactor: Number(vacationBufferFactor.toFixed(3)),
    freelanceBreakdown,
  };
}
