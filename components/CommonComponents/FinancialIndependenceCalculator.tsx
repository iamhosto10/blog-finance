"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Flame,
  Landmark,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  calculateFinancialIndependence,
  FINANCIAL_INDEPENDENCE_PRESETS,
  MAX_FIRE_YEARS,
  type FinancialIndependencePreset,
} from "@/lib/financialIndependenceHelpers";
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

interface FinancialIndependenceCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
  trmCop: number;
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function FinancialIndependenceCalculator({
  profitability,
  trmCop,
}: FinancialIndependenceCalculatorProps) {
  const initial = FINANCIAL_INDEPENDENCE_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [expensesInput, setExpensesInput] = useState(
    convertNumbertoString(String(initial.monthlyExpensesCop)),
  );
  const [pensionInput, setPensionInput] = useState(
    convertNumbertoString(String(initial.includePensionOffsetCop)),
  );
  const [savingsInput, setSavingsInput] = useState(
    convertNumbertoString(String(initial.currentSavingsCop)),
  );
  const [contributionInput, setContributionInput] = useState(
    convertNumbertoString(String(initial.monthlyContributionCop)),
  );
  const [returnInput, setReturnInput] = useState(
    String(initial.expectedNominalReturnEaPercent),
  );
  const [inflationInput, setInflationInput] = useState(
    String(initial.annualColombiaInflationPercent),
  );
  const [trmDevalInput, setTrmDevalInput] = useState(
    String(initial.annualTrmDevaluationPercent),
  );
  const [swrInput, setSwrInput] = useState(
    String(initial.safeWithdrawalRatePercent),
  );
  const [taxDragInput, setTaxDragInput] = useState(
    String(initial.exitTaxDragPercent),
  );
  const [showTable, setShowTable] = useState(false);

  const topBank = useMemo(() => {
    const ranked = rankProfitabilityBanks({
      profitability,
      capitalCop: 50_000_000,
      months: 12,
      applyGmf4x1000: false,
    });
    return ranked[0] ?? null;
  }, [profitability]);

  const topBankEaPercent = topBank ? topBank.topRateDecimal * 100 : 9.5;

  const applyPreset = (preset: FinancialIndependencePreset) => {
    setActivePresetId(preset.id);
    setExpensesInput(convertNumbertoString(String(preset.monthlyExpensesCop)));
    setPensionInput(
      convertNumbertoString(String(preset.includePensionOffsetCop)),
    );
    setSavingsInput(convertNumbertoString(String(preset.currentSavingsCop)));
    setContributionInput(
      convertNumbertoString(String(preset.monthlyContributionCop)),
    );
    setReturnInput(String(preset.expectedNominalReturnEaPercent));
    setInflationInput(String(preset.annualColombiaInflationPercent));
    setTrmDevalInput(String(preset.annualTrmDevaluationPercent));
    setSwrInput(String(preset.safeWithdrawalRatePercent));
    setTaxDragInput(String(preset.exitTaxDragPercent));
    trackEvent("financial_independence_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      calculateFinancialIndependence({
        monthlyExpensesCop: parseCopInput(expensesInput),
        includePensionOffsetCop: parseCopInput(pensionInput),
        currentSavingsCop: parseCopInput(savingsInput),
        monthlyContributionCop: parseCopInput(contributionInput),
        expectedNominalReturnEaPercent: Number(returnInput) || 0,
        annualColombiaInflationPercent: Number(inflationInput) || 0,
        annualTrmDevaluationPercent: Number(trmDevalInput) || 0,
        safeWithdrawalRatePercent: Number(swrInput) || 4.0,
        exitTaxDragPercent: Number(taxDragInput) || 0,
        trmCop,
        savingsAccountEaPercent: topBankEaPercent,
      }),
    [
      expensesInput,
      pensionInput,
      savingsInput,
      contributionInput,
      returnInput,
      inflationInput,
      trmDevalInput,
      swrInput,
      taxDragInput,
      trmCop,
      topBankEaPercent,
    ],
  );

  const yearsSavedVsBank =
    result.yearsToFire !== null && result.yearsToFireSavingsOnly !== null
      ? Number((result.yearsToFireSavingsOnly - result.yearsToFire).toFixed(1))
      : null;

  return (
    <section
      id="simulador-libertad-financiera"
      aria-labelledby="simulador-libertad-financiera-titulo"
      className="my-8 rounded-2xl border border-secondary/20 bg-white p-5 shadow-sm md:p-7"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-xs font-agrandir font-bold text-secondary">
            <Flame className="size-3.5" />
            Regla del 4% · Libertad Financiera Colombia
          </span>
          <h2
            id="simulador-libertad-financiera-titulo"
            className="font-agrandir text-xl font-bold text-tertiary md:text-2xl"
          >
            Calcula tu Número FIRE, Retiro Seguro (SWR) e Inflación en Colombia
          </h2>
          <p className="max-w-3xl font-canva-sans text-sm text-tertiary/80">
            Proyecta en pesos de hoy cuánto capital necesitas en ETFs globales o
            renta fija para cubrir tus gastos mensuales ajustados por IPC,
            arrastre tributario, pensión parcial y TRM (
            <strong>${Math.round(trmCop).toLocaleString("es-CO")} COP</strong>).
          </p>
        </div>

        <Link
          href="/calculadoras/inversion-etfs-colombia"
          className="inline-flex items-center gap-1.5 rounded-lg border border-secondary/25 bg-primary/40 px-3 py-1.5 text-xs font-agrandir font-bold text-secondary transition-colors hover:bg-primary"
        >
          Simular portafolio ETFs <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Presets */}
      <div className="mb-6 flex flex-wrap gap-2">
        {FINANCIAL_INDEPENDENCE_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-agrandir font-bold transition-colors ${
                isActive
                  ? "border-secondary bg-secondary text-white"
                  : "border-gray-200 bg-primary/40 text-tertiary hover:border-secondary/40"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Formulario */}
      <div className="grid gap-4 rounded-xl border border-gray-200 bg-primary/30 p-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="fire-gastos-mensuales"
            className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
          >
            Gastos mensuales meta (hoy, COP)
          </label>
          <input
            id="fire-gastos-mensuales"
            type="text"
            inputMode="numeric"
            value={expensesInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setExpensesInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-tertiary/70">
            Cuánto cuesta hoy tu estilo de vida mensual.
          </p>
        </div>

        <div>
          <label
            htmlFor="fire-capital-actual"
            className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
          >
            Capital ya invertido hoy (COP)
          </label>
          <input
            id="fire-capital-actual"
            type="text"
            inputMode="numeric"
            value={savingsInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setSavingsInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-tertiary/70">
            Suma de ETFs, FPV, AFC, CDTs o cajitas para retiro.
          </p>
        </div>

        <div>
          <label
            htmlFor="fire-aporte-mensual"
            className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
          >
            Aporte mensual en pesos reales (COP)
          </label>
          <input
            id="fire-aporte-mensual"
            type="text"
            inputMode="numeric"
            value={contributionInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setContributionInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-tertiary/70">
            Asume que incrementas tu aporte cada año al ritmo del IPC.
          </p>
        </div>

        <div>
          <label
            htmlFor="fire-retorno-ea"
            className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
          >
            Retorno esperado portafolio (% EA en COP)
          </label>
          <input
            id="fire-retorno-ea"
            type="number"
            min="1"
            max="25"
            step="0.5"
            value={returnInput}
            onChange={(e) => setReturnInput(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-tertiary/70">
            Portafolio ETFs globales + renta fija suele oscilar 9%–11% EA en COP.
          </p>
        </div>

        <div>
          <label
            htmlFor="fire-inflacion"
            className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
          >
            Inflación IPC Colombia (% anual)
          </label>
          <input
            id="fire-inflacion"
            type="number"
            min="0"
            max="18"
            step="0.2"
            value={inflationInput}
            onChange={(e) => setInflationInput(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-tertiary/70">
            Retorno real resultante:{" "}
            <strong>{result.realAnnualReturnPercent}% real anual</strong>.
          </p>
        </div>

        <div>
          <label
            htmlFor="fire-swr"
            className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
          >
            Tasa de Retiro Seguro — SWR (% anual)
          </label>
          <input
            id="fire-swr"
            type="number"
            min="2"
            max="8"
            step="0.25"
            value={swrInput}
            onChange={(e) => setSwrInput(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-tertiary/70">
            4,0% = 25× gastos anuales; 3,5% = 28,6× (más conservador).
          </p>
        </div>

        <div>
          <label
            htmlFor="fire-arrastre-fiscal"
            className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
          >
            Arrastre tributario sobre retiros (%)
          </label>
          <input
            id="fire-arrastre-fiscal"
            type="number"
            min="0"
            max="30"
            step="1"
            value={taxDragInput}
            onChange={(e) => setTaxDragInput(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-tertiary/70">
            0% si aplicas Art. 36-1 ET en MGC; 5%–15% si tributas ganancia/dividendos.
          </p>
        </div>

        <div>
          <label
            htmlFor="fire-pension-parcial"
            className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
          >
            Pensión o renta pasiva esperada (COP/mes)
          </label>
          <input
            id="fire-pension-parcial"
            type="text"
            inputMode="numeric"
            value={pensionInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setPensionInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-tertiary/70">
            Opcional: reduce la brecha mensual que debe cubrir tu portafolio.
          </p>
        </div>

        <div>
          <label
            htmlFor="fire-trm-devaluacion"
            className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
          >
            Devaluación TRM esperada (% anual)
          </label>
          <input
            id="fire-trm-devaluacion"
            type="number"
            min="-5"
            max="12"
            step="0.5"
            value={trmDevalInput}
            onChange={(e) => setTrmDevalInput(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-tertiary/70">
            Referencia USD hoy: ${Math.round(trmCop).toLocaleString("es-CO")}{" "}
            COP/USD.
          </p>
        </div>
      </div>

      {/* Veredicto principal */}
      <div
        data-testid="fire-verdict"
        className="mt-6 rounded-xl border border-secondary/30 bg-secondary/5 p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass className="size-5 text-secondary" />
            <p className="font-agrandir text-base font-bold text-tertiary">
              {result.yearsToFire === 0
                ? "¡Ya alcanzaste tu Capital FIRE objetivo en pesos de hoy!"
                : result.yearsToFire !== null
                  ? `Alcanzarías tu Libertad Financiera en ${result.yearsToFire} años (${result.monthsToFire} meses)`
                  : `Con este ritmo el objetivo supera los ${MAX_FIRE_YEARS} años: aumenta tu aporte mensual o combina pensión parcial`}
            </p>
          </div>
          <span className="rounded-full bg-secondary/15 px-3 py-1 text-xs font-agrandir font-bold text-secondary">
            Progreso actual: {result.currentProgressPercent}%
          </span>
        </div>
        <p className="mt-2 font-canva-sans text-sm text-tertiary/85">
          Para cubrir{" "}
          <strong>{formatCOP(result.netMonthlyExpensesToCoverCop)}/mes</strong>{" "}
          netos con una tasa de retiro efectiva del{" "}
          <strong>{result.effectiveSwrPercent}%</strong> (descontando{" "}
          {taxDragInput || "0"}% de arrastre tributario), tu meta en pesos de
          hoy es{" "}
          <strong data-testid="fire-number-cop">
            {formatCOP(result.fireNumberTodayCop)}
          </strong>{" "}
          (≈{" "}
          <strong data-testid="fire-number-usd">
            USD ${result.fireNumberTodayUsd.toLocaleString("es-CO")}
          </strong>
          ).
        </p>

        {/* Barra de progreso */}
        <div className="mt-3">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-secondary transition-all"
              style={{ width: `${Math.min(100, result.currentProgressPercent)}%` }}
            />
          </div>
          <div className="mt-1.5 flex flex-wrap justify-between text-xs text-tertiary/75">
            <span>
              Renta mensual segura actual:{" "}
              <strong>{formatCOP(result.monthlySafeWithdrawalTodayCop)}/mes</strong>
            </span>
            <span>
              Capital restante hoy:{" "}
              <strong>{formatCOP(result.missingCapitalTodayCop)}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-5 grid gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-agrandir font-bold uppercase tracking-wide text-tertiary/70">
            Número FIRE (hoy)
          </p>
          <p
            data-testid="fire-kpi-target"
            className="mt-1 font-agrandir text-xl font-bold text-secondary"
          >
            {formatCOP(result.fireNumberTodayCop)}
          </p>
          <p className="mt-1 text-xs text-tertiary/75">
            Equivalente a USD ${result.fireNumberTodayUsd.toLocaleString("es-CO")}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-agrandir font-bold uppercase tracking-wide text-tertiary/70">
            Años hasta FIRE
          </p>
          <p
            data-testid="fire-years-to-goal"
            className="mt-1 font-agrandir text-xl font-bold text-tertiary"
          >
            {result.yearsToFire !== null
              ? `${result.yearsToFire} años`
              : `>${MAX_FIRE_YEARS} años`}
          </p>
          <p className="mt-1 text-xs text-tertiary/75">
            Retorno real sobre IPC: {result.realAnnualReturnPercent}% EA
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-agrandir font-bold uppercase tracking-wide text-tertiary/70">
            Coast FIRE (10 años)
          </p>
          <p className="mt-1 font-agrandir text-xl font-bold text-tertiary">
            {formatCOP(result.coastFireToday10yCop)}
          </p>
          <p className="mt-1 text-xs text-tertiary/75">
            Capital hoy que crecería solo hasta tu meta en 10 años
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-agrandir font-bold uppercase tracking-wide text-tertiary/70">
            Meta nominal futura
          </p>
          <p className="mt-1 font-agrandir text-xl font-bold text-tertiary">
            {formatCOP(result.fireNumberNominalAtGoalCop)}
          </p>
          <p className="mt-1 text-xs text-tertiary/75">
            Valor en pesos futuros considerando {inflationInput || "5"}% IPC
          </p>
        </div>
      </div>

      {/* Comparativa Portafolio FIRE vs Cuenta Remunerada EA en vivo */}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div
          data-testid="fire-vs-bank-card"
          className="rounded-xl border border-gray-200 bg-primary/25 p-4"
        >
          <div className="flex items-center gap-2">
            <Landmark className="size-4 text-secondary" />
            <h3 className="font-agrandir text-sm font-bold text-tertiary">
              ¿Qué pasa si ahorras 100% en {topBank ? topBank.label : "Cuenta EA"} (
              {topBankEaPercent.toFixed(2)}% EA)?
            </h3>
          </div>
          <p className="mt-2 font-canva-sans text-xs leading-relaxed text-tertiary/85">
            Tras la retención del 7% ({result.savingsAccountNetEaPercent}% neto
            EA) e inflación del {inflationInput || "5"}%, tu retorno real en
            cuenta remunerada sería{" "}
            <strong>{result.savingsAccountRealReturnPercent}% anual</strong>.
            {result.yearsToFireSavingsOnly !== null ? (
              <>
                {" "}
                Alcanzarías el objetivo en{" "}
                <strong>{result.yearsToFireSavingsOnly} años</strong>
                {yearsSavedVsBank !== null && yearsSavedVsBank > 0
                  ? ` (${yearsSavedVsBank} años más lento que un portafolio diversificado en ETFs).`
                  : "."}
              </>
            ) : (
              ` Con ese retorno real tan ajustado superaría los ${MAX_FIRE_YEARS} años; usa la cuenta EA para tu fondo de emergencia y ETFs para largo plazo.`
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href={topBank?.href ?? "/calculadoras/calculadora-de-rentabilidad"}
              className="text-xs font-agrandir font-bold text-secondary hover:underline"
            >
              Ver cuenta líquida líder ({topBankEaPercent.toFixed(2)}% EA) →
            </Link>
          </div>
        </div>

        {/* Sensibilidad SWR */}
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-secondary" />
            <h3 className="font-agrandir text-sm font-bold text-tertiary">
              Sensibilidad de Tasa de Retiro Seguro (SWR)
            </h3>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {result.swrSensitivity.map((item) => (
              <div
                key={item.swrPercent}
                className="rounded-lg border border-gray-100 bg-primary/30 p-2.5"
              >
                <p className="text-[11px] font-agrandir font-bold text-secondary">
                  {item.label}
                </p>
                <p className="mt-1 text-xs font-agrandir font-bold text-tertiary">
                  {formatCOP(item.fireNumberTodayCop)}
                </p>
                <p className="mt-0.5 text-[11px] text-tertiary/75">
                  {item.yearsToFire !== null
                    ? `${item.yearsToFire} años`
                    : `>${MAX_FIRE_YEARS} años`}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabla evolutiva colapsable */}
      <div className="mt-5">
        <button
          type="button"
          onClick={() => setShowTable((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary hover:underline"
        >
          <TrendingUp className="size-4" />
          {showTable
            ? "Ocultar proyección año a año"
            : "Ver proyección año a año (pesos reales vs. nominales)"}
        </button>

        {showTable && (
          <div className="mt-3 overflow-x-auto rounded-xl border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
              <thead className="bg-primary/50 font-agrandir font-bold text-tertiary">
                <tr>
                  <th className="px-3 py-2">Año</th>
                  <th className="px-3 py-2">Aporte real acumulado</th>
                  <th className="px-3 py-2">Portafolio FIRE (hoy)</th>
                  <th className="px-3 py-2">Portafolio nominal futuro</th>
                  <th className="px-3 py-2">Cuenta EA (hoy)</th>
                  <th className="px-3 py-2">Avance FIRE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white font-canva-sans text-tertiary">
                {result.yearlySeries.map((row) => (
                  <tr key={row.year}>
                    <td className="px-3 py-2 font-bold">{row.ageOffsetLabel}</td>
                    <td className="px-3 py-2">{formatCOP(row.contributedRealCop)}</td>
                    <td className="px-3 py-2 font-bold text-secondary">
                      {formatCOP(row.portfolioRealCop)}
                    </td>
                    <td className="px-3 py-2">{formatCOP(row.portfolioNominalCop)}</td>
                    <td className="px-3 py-2">{formatCOP(row.savingsAccountRealCop)}</td>
                    <td className="px-3 py-2">{row.progressPercent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
