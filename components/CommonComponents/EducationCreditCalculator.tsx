"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  Landmark,
  SlidersHorizontal,
  TrendingDown,
} from "lucide-react";
import {
  compareEducationCredits,
  EDUCATION_CREDIT_PRESETS,
  type EducationCreditPreset,
} from "@/lib/educationCreditHelpers";
import { trackEvent } from "@/lib/gtag";
import {
  rankProfitabilityBanks,
  type ProfitabilityRatesMap,
} from "@/lib/profitabilityRanking";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface EducationCreditCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parsePositiveNumber(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function EducationCreditCalculator({
  profitability,
}: EducationCreditCalculatorProps) {
  const initial = EDUCATION_CREDIT_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [semesterTuitionInput, setSemesterTuitionInput] = useState(
    convertNumbertoString(String(initial.semesterTuitionCop)),
  );
  const [semestersCount, setSemestersCount] = useState(
    String(initial.semestersCount),
  );
  const [graceMonths, setGraceMonths] = useState(
    String(initial.graceMonthsAfterGraduation),
  );
  const [repaymentMonths, setRepaymentMonths] = useState(
    String(initial.repaymentMonths),
  );
  const [ipcPercent, setIpcPercent] = useState(
    String(initial.ipcAnnualPercent),
  );
  const [icetexSpreadPercent, setIcetexSpreadPercent] = useState(
    String(initial.icetexSpreadPercent),
  );
  const [icetexStudyContributionPercent, setIcetexStudyContributionPercent] =
    useState(String(initial.icetexStudyContributionPercent));
  const [icetexPayInterestDuringStudy, setIcetexPayInterestDuringStudy] =
    useState(initial.icetexPayInterestDuringStudy);
  const [bankEduEaPercent, setBankEduEaPercent] = useState(
    String(initial.bankEduEaPercent),
  );
  const [freeInvestmentEaPercent, setFreeInvestmentEaPercent] = useState(
    String(initial.freeInvestmentEaPercent),
  );
  const [extraPrincipalInput, setExtraPrincipalInput] = useState(
    convertNumbertoString(String(initial.extraPrincipalMonthlyCop)),
  );
  const [showAdvancedRates, setShowAdvancedRates] = useState(false);

  const topBank = useMemo(() => {
    const ranked = rankProfitabilityBanks({
      profitability,
      capitalCop: 20_000_000,
      months: 12,
      applyGmf4x1000: false,
    });
    return ranked[0] ?? null;
  }, [profitability]);

  const topBankEaPercent = topBank ? topBank.topRateDecimal * 100 : 9.5;

  const applyPreset = (preset: EducationCreditPreset) => {
    setActivePresetId(preset.id);
    setSemesterTuitionInput(
      convertNumbertoString(String(preset.semesterTuitionCop)),
    );
    setSemestersCount(String(preset.semestersCount));
    setGraceMonths(String(preset.graceMonthsAfterGraduation));
    setRepaymentMonths(String(preset.repaymentMonths));
    setIpcPercent(String(preset.ipcAnnualPercent));
    setIcetexSpreadPercent(String(preset.icetexSpreadPercent));
    setIcetexStudyContributionPercent(
      String(preset.icetexStudyContributionPercent),
    );
    setIcetexPayInterestDuringStudy(preset.icetexPayInterestDuringStudy);
    setBankEduEaPercent(String(preset.bankEduEaPercent));
    setFreeInvestmentEaPercent(String(preset.freeInvestmentEaPercent));
    setExtraPrincipalInput(
      convertNumbertoString(String(preset.extraPrincipalMonthlyCop)),
    );

    trackEvent("education_credit_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      compareEducationCredits({
        semesterTuitionCop: parsePositiveNumber(semesterTuitionInput) || 5_000_000,
        semestersCount: Number(semestersCount) || 8,
        graceMonthsAfterGraduation: Number(graceMonths) || 0,
        repaymentMonths: Number(repaymentMonths) || 60,
        ipcAnnualPercent: Number(ipcPercent) || 0,
        icetexSpreadPercent: Number(icetexSpreadPercent) || 0,
        icetexStudyContributionPercent:
          Number(icetexStudyContributionPercent) || 0,
        icetexPayInterestDuringStudy,
        bankEduEaPercent: Number(bankEduEaPercent) || 0,
        freeInvestmentEaPercent: Number(freeInvestmentEaPercent) || 0,
        extraPrincipalMonthlyCop: parsePositiveNumber(extraPrincipalInput),
        savingsAccountEaPercent: topBankEaPercent,
      }),
    [
      semesterTuitionInput,
      semestersCount,
      graceMonths,
      repaymentMonths,
      ipcPercent,
      icetexSpreadPercent,
      icetexStudyContributionPercent,
      icetexPayInterestDuringStudy,
      bankEduEaPercent,
      freeInvestmentEaPercent,
      extraPrincipalInput,
      topBankEaPercent,
    ],
  );

  if (!result) return null;

  const optionCards = [result.icetex, result.bankEdu, result.freeInvestment];

  return (
    <section
      id="simulador-credito-educativo"
      aria-labelledby="simulador-credito-educativo-titulo"
      className="my-8 rounded-2xl border border-secondary/20 bg-white p-5 shadow-sm md:p-7"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-xs font-agrandir font-bold text-secondary">
            <GraduationCap className="size-3.5" />
            ICETEX vs. Crédito Bancario · Colombia 2026
          </span>
          <h2
            id="simulador-credito-educativo-titulo"
            className="font-agrandir text-xl font-bold text-tertiary md:text-2xl"
          >
            Compara ICETEX (IPC + Gracia) frente a Crédito Bancario y Libre Inversión
          </h2>
          <p className="max-w-3xl font-canva-sans text-sm text-tertiary/80">
            Evalúa cuánto terminas pagando en intereses totales, el impacto real de
            capitalizar intereses en época de estudios y cuánto ahorras al hacer
            abonos extra mensuales a capital.
          </p>
        </div>

        <Link
          href="/calculadoras/fondo-educacion-universitaria-colombia"
          className="inline-flex items-center gap-1.5 rounded-lg border border-secondary/25 bg-primary/40 px-3 py-1.5 text-xs font-agrandir font-bold text-secondary transition-colors hover:bg-primary"
        >
          Simular ahorro educativo previo <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Presets */}
      <div className="mb-6 flex flex-wrap gap-2">
        {EDUCATION_CREDIT_PRESETS.map((preset) => {
          const isSelected = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`rounded-full border px-3 py-1.5 text-xs font-agrandir font-bold transition-colors ${
                isSelected
                  ? "border-secondary bg-secondary text-white"
                  : "border-secondary/25 bg-primary-foreground text-secondary hover:bg-primary/40"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Controles principales */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="edu-cred-tuition"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Valor por semestre (COP)
          </label>
          <input
            id="edu-cred-tuition"
            type="text"
            inputMode="numeric"
            value={semesterTuitionInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value)) return;
              setActivePresetId("");
              setSemesterTuitionInput(convertNumbertoString(e.target.value));
            }}
            onBlur={() =>
              trackEvent("education_credit_interact", {
                action: "edit_tuition",
                tuition: parsePositiveNumber(semesterTuitionInput),
              })
            }
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="edu-cred-semesters"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Semestres a financiar
          </label>
          <input
            id="edu-cred-semesters"
            type="number"
            min={1}
            max={12}
            value={semestersCount}
            onChange={(e) => {
              setActivePresetId("");
              setSemestersCount(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="edu-cred-repayment"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Plazo de pago al graduarse (meses)
          </label>
          <input
            id="edu-cred-repayment"
            type="number"
            min={6}
            max={180}
            step={6}
            value={repaymentMonths}
            onChange={(e) => {
              setActivePresetId("");
              setRepaymentMonths(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="edu-cred-extra"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Abono extra mensual a capital (COP)
          </label>
          <input
            id="edu-cred-extra"
            type="text"
            inputMode="numeric"
            value={extraPrincipalInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value)) return;
              setActivePresetId("");
              setExtraPrincipalInput(convertNumbertoString(e.target.value));
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>
      </div>

      {/* Opciones ICETEX */}
      <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-secondary/15 bg-primary-foreground/50 p-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="edu-cred-study-pct"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            % que pagas en época de estudios (ICETEX)
          </label>
          <select
            id="edu-cred-study-pct"
            value={icetexStudyContributionPercent}
            onChange={(e) => {
              setActivePresetId("");
              setIcetexStudyContributionPercent(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          >
            <option value="0">0% durante estudios (Largo plazo)</option>
            <option value="25">25% durante estudios (Tú Eliges 25%)</option>
            <option value="30">30% durante estudios</option>
            <option value="60">60% durante estudios</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="edu-cred-grace"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Período de gracia tras graduarse (meses)
          </label>
          <input
            id="edu-cred-grace"
            type="number"
            min={0}
            max={24}
            value={graceMonths}
            onChange={(e) => {
              setActivePresetId("");
              setGraceMonths(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div className="flex items-center">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-canva-sans text-tertiary">
            <input
              type="checkbox"
              checked={icetexPayInterestDuringStudy}
              onChange={(e) => {
                setActivePresetId("");
                setIcetexPayInterestDuringStudy(e.target.checked);
              }}
              className="size-4 accent-secondary"
            />
            Pagar intereses mensuales mientras estudias (evita capitalización)
          </label>
        </div>
      </div>

      {/* Toggle tasas avanzadas */}
      <div className="mt-4">
        <button
          type="button"
          onClick={() => setShowAdvancedRates((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary hover:underline"
        >
          <SlidersHorizontal className="size-3.5" />
          {showAdvancedRates
            ? "Ocultar ajuste de IPC y tasas EA"
            : "Ajustar IPC proyectado, spread ICETEX y tasas bancarias (EA)"}
        </button>

        {showAdvancedRates && (
          <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-secondary/15 bg-primary-foreground/40 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="edu-cred-ipc"
                className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
              >
                IPC anual estimado (%)
              </label>
              <input
                id="edu-cred-ipc"
                type="number"
                min={0}
                max={20}
                step={0.1}
                value={ipcPercent}
                onChange={(e) => setIpcPercent(e.target.value)}
                className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="edu-cred-spread"
                className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
              >
                Spread ICETEX sobre IPC (%)
              </label>
              <input
                id="edu-cred-spread"
                type="number"
                min={0}
                max={15}
                step={0.1}
                value={icetexSpreadPercent}
                onChange={(e) => setIcetexSpreadPercent(e.target.value)}
                className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="edu-cred-bank-ea"
                className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
              >
                Crédito educativo banco (% EA)
              </label>
              <input
                id="edu-cred-bank-ea"
                type="number"
                min={0}
                max={45}
                step={0.1}
                value={bankEduEaPercent}
                onChange={(e) => setBankEduEaPercent(e.target.value)}
                className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="edu-cred-free-ea"
                className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
              >
                Crédito libre inversión (% EA)
              </label>
              <input
                id="edu-cred-free-ea"
                type="number"
                min={0}
                max={45}
                step={0.1}
                value={freeInvestmentEaPercent}
                onChange={(e) => setFreeInvestmentEaPercent(e.target.value)}
                className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {/* Veredicto principal */}
      <div
        data-testid="education-credit-verdict"
        className="mt-6 rounded-2xl border border-secondary/25 bg-primary-foreground p-4 md:p-5"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <span className="text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
              Menor costo total en COP
            </span>
            <p className="font-agrandir text-lg font-bold text-tertiary md:text-xl">
              {result.winner.name} ({result.winner.effectiveEaPercent}% EA) — Total
              pagado:{" "}
              <span className="text-secondary">
                {formatCOP(result.winner.totalPaidCop)}
              </span>
            </p>
            <p className="font-canva-sans text-xs text-tertiary/80 md:text-sm">
              Financiación total de{" "}
              <strong data-testid="education-credit-total-tuition">
                {formatCOP(result.totalTuitionCop)}
              </strong>{" "}
              ({result.semestersCount} semestres).{" "}
              {result.savingsVsFreeInvestmentCop > 0
                ? `ICETEX ahorra ${formatCOP(result.savingsVsFreeInvestmentCop)} frente a libre inversión.`
                : "Revisa la cuota mensual durante estudios antes de elegir."}
            </p>
          </div>

          <div className="rounded-xl border border-secondary/20 bg-white px-4 py-3 text-left md:text-right shrink-0">
            <p className="text-[11px] font-agrandir font-bold uppercase text-tertiary/70">
              {icetexPayInterestDuringStudy
                ? "Interés ahorrado por no capitalizar"
                : "Costo por capitalizar en estudios"}
            </p>
            <p className="font-agrandir text-lg font-bold text-secondary">
              {formatCOP(result.icetexCapitalizationPenaltyCop)}
            </p>
          </div>
        </div>
      </div>

      {/* Tarjetas comparativas */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        {optionCards.map((option) => {
          const isWinner = option.id === result.winner.id;
          return (
            <div
              key={option.id}
              data-testid={`education-credit-card-${option.id}`}
              className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                isWinner
                  ? "border-secondary bg-primary/15 shadow-sm"
                  : "border-secondary/15 bg-white"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-agrandir text-sm font-bold text-tertiary">
                    {option.name}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-agrandir font-bold ${
                      isWinner
                        ? "bg-secondary text-white"
                        : "bg-secondary/10 text-secondary"
                    }`}
                  >
                    {option.effectiveEaPercent}% EA
                  </span>
                </div>

                <dl className="space-y-1.5 text-xs font-canva-sans text-tertiary/85">
                  <div className="flex justify-between">
                    <dt>Total pagado:</dt>
                    <dd className="font-agrandir font-bold text-tertiary">
                      {formatCOP(option.totalPaidCop)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Intereses totales:</dt>
                    <dd className="font-semibold text-tertiary">
                      {formatCOP(option.totalInterestCop)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Saldo al graduarse:</dt>
                    <dd className="font-semibold text-tertiary">
                      {formatCOP(option.balanceAtGraduationCop)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Cuota posgraduación:</dt>
                    <dd className="font-agrandir font-bold text-secondary">
                      {formatCOP(option.scheduledMonthlyRepaymentCop)}/mes
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Pagado en estudios/gracia:</dt>
                    <dd>{formatCOP(option.paidDuringStudyAndGraceCop)}</dd>
                  </div>
                </dl>
              </div>

              {option.interestSavedWithExtraCop > 0 && (
                <div className="mt-3 rounded-xl bg-secondary/10 px-3 py-2 text-[11px] font-canva-sans text-secondary">
                  <span className="inline-flex items-center gap-1 font-agrandir font-bold">
                    <TrendingDown className="size-3.5" />
                    Abono extra ahorra {formatCOP(option.interestSavedWithExtraCop)}
                  </span>{" "}
                  y reduce {option.monthsSavedWithExtra} meses.
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Referencia de cuenta remunerada en vivo */}
      <div className="mt-5 flex flex-col gap-2 rounded-xl border border-secondary/15 bg-primary-foreground/50 px-4 py-3 text-xs font-canva-sans text-tertiary md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <Landmark className="size-4 shrink-0 text-secondary" />
          <span>
            Si pudieras ahorrar la matrícula mes a mes antes de entrar en{" "}
            <strong>
              {topBank ? `${topBank.label} (${topBankEaPercent.toFixed(1)}% EA)` : "una cuenta remunerada"}
            </strong>
            , sumarías{" "}
            <strong className="text-secondary">
              {formatCOP(result.preSavingNetGainCop)}
            </strong>{" "}
            en rendimientos netos tras retención del 7%.
          </span>
        </div>
        <Link
          href="/calculadoras/calculadora-de-rentabilidad"
          className="shrink-0 font-agrandir font-bold text-secondary hover:underline"
        >
          Ver ranking de cuentas EA →
        </Link>
      </div>
    </section>
  );
}
