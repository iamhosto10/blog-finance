import { SAVINGS_RETENTION_RATE } from "./cdtVsAccount";
import { computeMonthlyPayment } from "./creditAndHousingHelpers";

export type IcetexModalityId = "largo_plazo" | "tu_eliges_25" | "subsidiado_ipc";

export interface EducationCreditInput {
  semesterTuitionCop: number;
  semestersCount: number;
  graceMonthsAfterGraduation: number;
  repaymentMonths: number;
  ipcAnnualPercent: number;
  icetexSpreadPercent: number;
  icetexStudyContributionPercent: number;
  icetexPayInterestDuringStudy: boolean;
  bankEduEaPercent: number;
  freeInvestmentEaPercent: number;
  extraPrincipalMonthlyCop: number;
  savingsAccountEaPercent?: number;
}

export interface EducationCreditPreset {
  id: string;
  label: string;
  description: string;
  semesterTuitionCop: number;
  semestersCount: number;
  graceMonthsAfterGraduation: number;
  repaymentMonths: number;
  ipcAnnualPercent: number;
  icetexSpreadPercent: number;
  icetexStudyContributionPercent: number;
  icetexPayInterestDuringStudy: boolean;
  bankEduEaPercent: number;
  freeInvestmentEaPercent: number;
  extraPrincipalMonthlyCop: number;
}

export interface EducationCreditOptionResult {
  id: "icetex" | "bank_edu" | "free_investment";
  name: string;
  shortLabel: string;
  effectiveEaPercent: number;
  totalDisbursedCop: number;
  paidDuringStudyAndGraceCop: number;
  balanceAtGraduationCop: number;
  scheduledMonthlyRepaymentCop: number;
  totalInterestCop: number;
  totalPaidCop: number;
  actualRepaymentMonths: number;
  interestSavedWithExtraCop: number;
  monthsSavedWithExtra: number;
}

export interface EducationCreditComparisonResult {
  semesterTuitionCop: number;
  semestersCount: number;
  totalTuitionCop: number;
  studyMonths: number;
  graceMonthsAfterGraduation: number;
  repaymentMonths: number;
  ipcAnnualPercent: number;
  icetexEffectiveEaPercent: number;
  extraPrincipalMonthlyCop: number;
  savingsAccountEaPercent: number;
  icetex: EducationCreditOptionResult;
  bankEdu: EducationCreditOptionResult;
  freeInvestment: EducationCreditOptionResult;
  winner: EducationCreditOptionResult;
  icetexCapitalizationPenaltyCop: number;
  savingsVsBankEduCop: number;
  savingsVsFreeInvestmentCop: number;
  preSavingNetGainCop: number;
}

export const EDUCATION_CREDIT_PRESETS: readonly EducationCreditPreset[] = [
  {
    id: "pregrado-icetex-largo",
    label: "Pregrado 10 sem · ICETEX IPC+2% vs. Banco",
    description:
      "Matrícula de $7.500.000/semestre, 6 meses de gracia tras graduarse y amortización a 60 meses.",
    semesterTuitionCop: 7_500_000,
    semestersCount: 10,
    graceMonthsAfterGraduation: 6,
    repaymentMonths: 60,
    ipcAnnualPercent: 5.5,
    icetexSpreadPercent: 2.0,
    icetexStudyContributionPercent: 0,
    icetexPayInterestDuringStudy: false,
    bankEduEaPercent: 17.5,
    freeInvestmentEaPercent: 23.5,
    extraPrincipalMonthlyCop: 0,
  },
  {
    id: "pregrado-subsidiado-ipc",
    label: "Pregrado subsidiado (IPC + 0%) · 8 sem",
    description:
      "Línea con tasa real 0% sobre IPC y aporte del 25% durante estudios para evitar capitalización.",
    semesterTuitionCop: 4_500_000,
    semestersCount: 8,
    graceMonthsAfterGraduation: 6,
    repaymentMonths: 60,
    ipcAnnualPercent: 5.5,
    icetexSpreadPercent: 0,
    icetexStudyContributionPercent: 25,
    icetexPayInterestDuringStudy: true,
    bankEduEaPercent: 17.5,
    freeInvestmentEaPercent: 23.5,
    extraPrincipalMonthlyCop: 0,
  },
  {
    id: "posgrado-maestria",
    label: "Posgrado / Maestría 4 sem ($14M/sem)",
    description:
      "Financiación de especialización o maestría con tasa IPC + 3,5% frente a crédito bancario.",
    semesterTuitionCop: 14_000_000,
    semestersCount: 4,
    graceMonthsAfterGraduation: 0,
    repaymentMonths: 48,
    ipcAnnualPercent: 5.5,
    icetexSpreadPercent: 3.5,
    icetexStudyContributionPercent: 20,
    icetexPayInterestDuringStudy: true,
    bankEduEaPercent: 16.5,
    freeInvestmentEaPercent: 22.0,
    extraPrincipalMonthlyCop: 250_000,
  },
  {
    id: "abono-extra-300k",
    label: "Pregrado con abono extra $300.000/mes",
    description:
      "Mide cuántos meses e intereses ahorras al abonar $300.000/mes extra al graduarte.",
    semesterTuitionCop: 6_000_000,
    semestersCount: 8,
    graceMonthsAfterGraduation: 6,
    repaymentMonths: 72,
    ipcAnnualPercent: 5.5,
    icetexSpreadPercent: 2.0,
    icetexStudyContributionPercent: 0,
    icetexPayInterestDuringStudy: false,
    bankEduEaPercent: 18.0,
    freeInvestmentEaPercent: 24.0,
    extraPrincipalMonthlyCop: 300_000,
  },
] as const;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function eaToMonthlyRate(eaPercent: number): number {
  if (eaPercent <= 0) return 0;
  return Math.pow(1 + eaPercent / 100, 1 / 12) - 1;
}

function simulateAmortizationWithExtra(params: {
  principalCop: number;
  monthlyRate: number;
  termMonths: number;
  extraPrincipalMonthlyCop: number;
}): {
  scheduledPaymentCop: number;
  totalInterestCop: number;
  totalPaidCop: number;
  actualMonths: number;
} {
  const { principalCop, monthlyRate, termMonths, extraPrincipalMonthlyCop } =
    params;

  if (principalCop <= 0 || termMonths <= 0) {
    return {
      scheduledPaymentCop: 0,
      totalInterestCop: 0,
      totalPaidCop: 0,
      actualMonths: 0,
    };
  }

  const scheduledPayment = computeMonthlyPayment(
    principalCop,
    monthlyRate,
    termMonths,
  );

  let balance = principalCop;
  let totalInterest = 0;
  let totalPaid = 0;
  let actualMonths = 0;

  for (let month = 1; month <= termMonths && balance > 0.5; month += 1) {
    const interest = balance * monthlyRate;
    const desiredPayment = scheduledPayment + extraPrincipalMonthlyCop;
    const actualPayment = Math.min(balance + interest, desiredPayment);
    const principalPaid = actualPayment - interest;

    balance = Math.max(0, balance - principalPaid);
    totalInterest += interest;
    totalPaid += actualPayment;
    actualMonths = month;
  }

  return {
    scheduledPaymentCop: Math.round(scheduledPayment),
    totalInterestCop: Math.round(totalInterest),
    totalPaidCop: Math.round(totalPaid),
    actualMonths,
  };
}

function simulateIcetexPath(params: {
  semesterTuitionCop: number;
  semestersCount: number;
  graceMonthsAfterGraduation: number;
  repaymentMonths: number;
  effectiveEaPercent: number;
  studyContributionPercent: number;
  payInterestDuringStudy: boolean;
  extraPrincipalMonthlyCop: number;
}): EducationCreditOptionResult {
  const {
    semesterTuitionCop,
    semestersCount,
    graceMonthsAfterGraduation,
    repaymentMonths,
    effectiveEaPercent,
    studyContributionPercent,
    payInterestDuringStudy,
    extraPrincipalMonthlyCop,
  } = params;

  const monthlyRate = eaToMonthlyRate(effectiveEaPercent);
  const studyMonths = semestersCount * 6;
  const totalPreRepaymentMonths = studyMonths + graceMonthsAfterGraduation;
  const contributionFraction = clamp(studyContributionPercent, 0, 100) / 100;
  const totalDisbursedCop = semesterTuitionCop * semestersCount;

  let balance = 0;
  let paidDuringStudyAndGrace = 0;
  let studyInterestPaid = 0;

  for (let month = 1; month <= totalPreRepaymentMonths; month += 1) {
    const isStudyMonth = month <= studyMonths;
    if (isStudyMonth && (month - 1) % 6 === 0) {
      const immediateStudyCop = semesterTuitionCop * contributionFraction;
      const financedPortionCop = semesterTuitionCop - immediateStudyCop;
      paidDuringStudyAndGrace += immediateStudyCop;
      balance += financedPortionCop;
    }

    const monthlyInterest = balance * monthlyRate;
    if (payInterestDuringStudy) {
      paidDuringStudyAndGrace += monthlyInterest;
      studyInterestPaid += monthlyInterest;
    } else {
      balance += monthlyInterest;
    }
  }

  const balanceAtGraduationCop = Math.round(balance);
  const baseRepayment = simulateAmortizationWithExtra({
    principalCop: balance,
    monthlyRate,
    termMonths: repaymentMonths,
    extraPrincipalMonthlyCop: 0,
  });
  const extraRepayment = simulateAmortizationWithExtra({
    principalCop: balance,
    monthlyRate,
    termMonths: repaymentMonths,
    extraPrincipalMonthlyCop,
  });

  const totalPaidCop = Math.round(
    paidDuringStudyAndGrace + extraRepayment.totalPaidCop,
  );
  const totalInterestCop = Math.max(0, totalPaidCop - totalDisbursedCop);

  return {
    id: "icetex",
    name: "Crédito ICETEX",
    shortLabel: "ICETEX",
    effectiveEaPercent: Number(effectiveEaPercent.toFixed(2)),
    totalDisbursedCop,
    paidDuringStudyAndGraceCop: Math.round(paidDuringStudyAndGrace),
    balanceAtGraduationCop,
    scheduledMonthlyRepaymentCop: extraRepayment.scheduledPaymentCop,
    totalInterestCop:
      extraPrincipalMonthlyCop > 0
        ? totalInterestCop
        : Math.max(0, Math.round(studyInterestPaid + (balanceAtGraduationCop - (totalDisbursedCop * (1 - contributionFraction))) + baseRepayment.totalInterestCop)),
    totalPaidCop,
    actualRepaymentMonths: extraRepayment.actualMonths,
    interestSavedWithExtraCop: Math.max(
      0,
      baseRepayment.totalInterestCop - extraRepayment.totalInterestCop,
    ),
    monthsSavedWithExtra: Math.max(
      0,
      baseRepayment.actualMonths - extraRepayment.actualMonths,
    ),
  };
}

function simulateImmediateBankPath(params: {
  id: "bank_edu" | "free_investment";
  name: string;
  shortLabel: string;
  semesterTuitionCop: number;
  semestersCount: number;
  repaymentMonths: number;
  effectiveEaPercent: number;
  extraPrincipalMonthlyCop: number;
}): EducationCreditOptionResult {
  const {
    id,
    name,
    shortLabel,
    semesterTuitionCop,
    semestersCount,
    repaymentMonths,
    effectiveEaPercent,
    extraPrincipalMonthlyCop,
  } = params;

  const monthlyRate = eaToMonthlyRate(effectiveEaPercent);
  const studyMonths = semestersCount * 6;
  const totalTermMonths = studyMonths + repaymentMonths;
  const totalDisbursedCop = semesterTuitionCop * semestersCount;

  const runSimulation = (extraMonthly: number) => {
    let balance = 0;
    let totalInterest = 0;
    let totalPaid = 0;
    let paidDuringStudy = 0;
    let balanceAtGraduation = 0;
    let maxScheduledPayment = 0;
    let repaymentMonthCount = 0;

    for (let month = 1; month <= totalTermMonths; month += 1) {
      const isStudyMonth = month <= studyMonths;
      if (isStudyMonth && (month - 1) % 6 === 0) {
        balance += semesterTuitionCop;
      }

      if (balance > 0.5) {
        const remainingMonths = Math.max(1, totalTermMonths - month + 1);
        const scheduledPayment = computeMonthlyPayment(
          balance,
          monthlyRate,
          remainingMonths,
        );
        if (scheduledPayment > maxScheduledPayment) {
          maxScheduledPayment = scheduledPayment;
        }
        const interest = balance * monthlyRate;
        const appliedExtra = isStudyMonth ? 0 : extraMonthly;
        const actualPayment = Math.min(
          balance + interest,
          scheduledPayment + appliedExtra,
        );
        const principalPaid = actualPayment - interest;

        balance = Math.max(0, balance - principalPaid);
        totalInterest += interest;
        totalPaid += actualPayment;

        if (isStudyMonth) {
          paidDuringStudy += actualPayment;
        } else {
          repaymentMonthCount += 1;
        }
      }

      if (month === studyMonths) {
        balanceAtGraduation = balance;
      }
    }

    return {
      paidDuringStudy: Math.round(paidDuringStudy),
      balanceAtGraduation: Math.round(balanceAtGraduation),
      maxScheduledPayment: Math.round(maxScheduledPayment),
      totalInterest: Math.round(totalInterest),
      totalPaid: Math.round(totalPaid),
      repaymentMonthCount,
    };
  };

  const base = runSimulation(0);
  const withExtra = runSimulation(extraPrincipalMonthlyCop);

  return {
    id,
    name,
    shortLabel,
    effectiveEaPercent: Number(effectiveEaPercent.toFixed(2)),
    totalDisbursedCop,
    paidDuringStudyAndGraceCop: withExtra.paidDuringStudy,
    balanceAtGraduationCop: withExtra.balanceAtGraduation,
    scheduledMonthlyRepaymentCop: withExtra.maxScheduledPayment,
    totalInterestCop: withExtra.totalInterest,
    totalPaidCop: withExtra.totalPaid,
    actualRepaymentMonths: withExtra.repaymentMonthCount,
    interestSavedWithExtraCop: Math.max(
      0,
      base.totalInterest - withExtra.totalInterest,
    ),
    monthsSavedWithExtra: Math.max(
      0,
      base.repaymentMonthCount - withExtra.repaymentMonthCount,
    ),
  };
}

/**
 * Compara financiamiento universitario en Colombia entre ICETEX (IPC + spread,
 * periodo de gracia y pago opcional en estudios), Crédito Educativo Bancario
 * y Crédito de Libre Inversión, más costo de oportunidad en cuenta remunerada EA.
 */
export function compareEducationCredits(
  input: EducationCreditInput,
): EducationCreditComparisonResult | null {
  const semesterTuitionCop =
    Number.isFinite(input.semesterTuitionCop) && input.semesterTuitionCop > 0
      ? Math.round(input.semesterTuitionCop)
      : 0;
  const semestersCount =
    Number.isFinite(input.semestersCount) && input.semestersCount >= 1
      ? Math.min(12, Math.round(input.semestersCount))
      : 0;
  if (semesterTuitionCop <= 0 || semestersCount <= 0) return null;

  const graceMonthsAfterGraduation = Math.round(
    clamp(input.graceMonthsAfterGraduation, 0, 24),
  );
  const repaymentMonths = Math.round(clamp(input.repaymentMonths, 6, 180));
  const ipcAnnualPercent = clamp(input.ipcAnnualPercent, 0, 25);
  const icetexSpreadPercent = clamp(input.icetexSpreadPercent, 0, 20);
  const icetexStudyContributionPercent = clamp(
    input.icetexStudyContributionPercent,
    0,
    100,
  );
  const bankEduEaPercent = clamp(input.bankEduEaPercent, 0, 60);
  const freeInvestmentEaPercent = clamp(input.freeInvestmentEaPercent, 0, 60);
  const extraPrincipalMonthlyCop =
    Number.isFinite(input.extraPrincipalMonthlyCop) &&
    input.extraPrincipalMonthlyCop > 0
      ? Math.round(input.extraPrincipalMonthlyCop)
      : 0;
  const savingsAccountEaPercent = clamp(
    input.savingsAccountEaPercent ?? 9.5,
    0,
    30,
  );

  const icetexEffectiveEaPercent = ipcAnnualPercent + icetexSpreadPercent;
  const totalTuitionCop = semesterTuitionCop * semestersCount;
  const studyMonths = semestersCount * 6;

  const icetex = simulateIcetexPath({
    semesterTuitionCop,
    semestersCount,
    graceMonthsAfterGraduation,
    repaymentMonths,
    effectiveEaPercent: icetexEffectiveEaPercent,
    studyContributionPercent: icetexStudyContributionPercent,
    payInterestDuringStudy: input.icetexPayInterestDuringStudy,
    extraPrincipalMonthlyCop,
  });

  // Referencia de capitalización: diferencia contra pagar intereses durante estudios
  const icetexNoCap = simulateIcetexPath({
    semesterTuitionCop,
    semestersCount,
    graceMonthsAfterGraduation,
    repaymentMonths,
    effectiveEaPercent: icetexEffectiveEaPercent,
    studyContributionPercent: icetexStudyContributionPercent,
    payInterestDuringStudy: true,
    extraPrincipalMonthlyCop,
  });
  const icetexWithCap = simulateIcetexPath({
    semesterTuitionCop,
    semestersCount,
    graceMonthsAfterGraduation,
    repaymentMonths,
    effectiveEaPercent: icetexEffectiveEaPercent,
    studyContributionPercent: icetexStudyContributionPercent,
    payInterestDuringStudy: false,
    extraPrincipalMonthlyCop,
  });

  const bankEdu = simulateImmediateBankPath({
    id: "bank_edu",
    name: "Crédito Educativo Bancario",
    shortLabel: "Banco Educativo",
    semesterTuitionCop,
    semestersCount,
    repaymentMonths,
    effectiveEaPercent: bankEduEaPercent,
    extraPrincipalMonthlyCop,
  });

  const freeInvestment = simulateImmediateBankPath({
    id: "free_investment",
    name: "Crédito Libre Inversión",
    shortLabel: "Libre Inversión",
    semesterTuitionCop,
    semestersCount,
    repaymentMonths,
    effectiveEaPercent: freeInvestmentEaPercent,
    extraPrincipalMonthlyCop,
  });

  const options = [icetex, bankEdu, freeInvestment];
  const winner = options.reduce((best, current) =>
    current.totalPaidCop < best.totalPaidCop ? current : best,
  );

  // Ahorro programado previo mensual en cuenta remunerada EA líder durante los estudios
  const monthlySavingEquivalent = Math.round(semesterTuitionCop / 6);
  const monthlySavingsRate = eaToMonthlyRate(savingsAccountEaPercent);
  let savedBalance = 0;
  let totalNetGain = 0;
  for (let m = 0; m < studyMonths; m += 1) {
    savedBalance += monthlySavingEquivalent;
    const grossMonthlyInterest = savedBalance * monthlySavingsRate;
    const netMonthlyInterest =
      grossMonthlyInterest * (1 - SAVINGS_RETENTION_RATE);
    savedBalance += netMonthlyInterest;
    totalNetGain += netMonthlyInterest;
  }

  return {
    semesterTuitionCop,
    semestersCount,
    totalTuitionCop,
    studyMonths,
    graceMonthsAfterGraduation,
    repaymentMonths,
    ipcAnnualPercent,
    icetexEffectiveEaPercent: Number(icetexEffectiveEaPercent.toFixed(2)),
    extraPrincipalMonthlyCop,
    savingsAccountEaPercent,
    icetex,
    bankEdu,
    freeInvestment,
    winner,
    icetexCapitalizationPenaltyCop: Math.max(
      0,
      icetexWithCap.totalInterestCop - icetexNoCap.totalInterestCop,
    ),
    savingsVsBankEduCop: bankEdu.totalPaidCop - icetex.totalPaidCop,
    savingsVsFreeInvestmentCop:
      freeInvestment.totalPaidCop - icetex.totalPaidCop,
    preSavingNetGainCop: Math.max(0, Math.round(totalNetGain)),
  };
}
