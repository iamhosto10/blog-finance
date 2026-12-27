"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Landmark,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import {
  compareUsdVsCopCredit,
  USD_VS_COP_PRESETS,
  type UsdVsCopPreset,
} from "@/lib/usdVsCopCreditHelpers";
import { DEFAULT_ETF_TRM_COP } from "@/lib/etfInvestmentHelpers";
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

interface UsdVsCopCreditCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
  initialTrmCop?: number;
}

function parsePositiveNumber(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

function formatUsd(value: number): string {
  return `$ ${value.toLocaleString("es-CO", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })} USD`;
}

export default function UsdVsCopCreditCalculator({
  profitability,
  initialTrmCop = DEFAULT_ETF_TRM_COP,
}: UsdVsCopCreditCalculatorProps) {
  const initial = USD_VS_COP_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [loanAmountInput, setLoanAmountInput] = useState(
    convertNumbertoString(String(initial.loanAmountCop)),
  );
  const [termMonths, setTermMonths] = useState(String(initial.termMonths));
  const [copEaPercent, setCopEaPercent] = useState(
    String(initial.copEaPercent),
  );
  const [usdEaPercent, setUsdEaPercent] = useState(
    String(initial.usdEaPercent),
  );
  const [trmInput, setTrmInput] = useState(
    convertNumbertoString(String(Math.round(initialTrmCop || DEFAULT_ETF_TRM_COP))),
  );
  const [annualDevaluationPercent, setAnnualDevaluationPercent] = useState(
    String(initial.annualDevaluationPercent),
  );
  const [fxSpreadPercent, setFxSpreadPercent] = useState(
    String(initial.fxConversionSpreadPercent),
  );
  const [includeGmf, setIncludeGmf] = useState(initial.includeGmfOnUsdPayments);
  const [monthlyInsuranceInput, setMonthlyInsuranceInput] = useState(
    convertNumbertoString(String(initial.monthlyInsuranceCop)),
  );
  const [showAdvanced, setShowAdvanced] = useState(false);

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

  const applyPreset = (preset: UsdVsCopPreset) => {
    setActivePresetId(preset.id);
    setLoanAmountInput(convertNumbertoString(String(preset.loanAmountCop)));
    setTermMonths(String(preset.termMonths));
    setCopEaPercent(String(preset.copEaPercent));
    setUsdEaPercent(String(preset.usdEaPercent));
    setAnnualDevaluationPercent(String(preset.annualDevaluationPercent));
    setFxSpreadPercent(String(preset.fxConversionSpreadPercent));
    setIncludeGmf(preset.includeGmfOnUsdPayments);
    setMonthlyInsuranceInput(
      convertNumbertoString(String(preset.monthlyInsuranceCop)),
    );

    trackEvent("usd_vs_cop_credit_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      compareUsdVsCopCredit({
        loanAmountCop: parsePositiveNumber(loanAmountInput) || 120_000_000,
        termMonths: Number(termMonths) || 36,
        copEaPercent: Number(copEaPercent) || 0,
        usdEaPercent: Number(usdEaPercent) || 0,
        initialTrmCop: parsePositiveNumber(trmInput) || DEFAULT_ETF_TRM_COP,
        annualDevaluationPercent: Number(annualDevaluationPercent) || 0,
        fxConversionSpreadPercent: Number(fxSpreadPercent) || 0,
        includeGmfOnUsdPayments: includeGmf,
        monthlyInsuranceCop: parsePositiveNumber(monthlyInsuranceInput),
        savingsAccountEaPercent: topBankEaPercent,
      }),
    [
      loanAmountInput,
      termMonths,
      copEaPercent,
      usdEaPercent,
      trmInput,
      annualDevaluationPercent,
      fxSpreadPercent,
      includeGmf,
      monthlyInsuranceInput,
      topBankEaPercent,
    ],
  );

  if (!result) return null;

  const verdictLabel =
    result.winner === "cop"
      ? `Conviene Crédito en Pesos (COP): ahorras ${formatCOP(result.savingsCop)}`
      : result.winner === "usd"
        ? `Conviene Crédito en Dólares (USD): ahorras ${formatCOP(result.savingsCop)}`
        : "Prácticamente empatados bajo este escenario de TRM";

  return (
    <section
      id="simulador-credito-usd-vs-cop"
      aria-labelledby="simulador-credito-usd-vs-cop-titulo"
      className="my-8 rounded-2xl border border-secondary/20 bg-white p-5 shadow-sm md:p-7"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-xs font-agrandir font-bold text-secondary">
            <DollarSign className="size-3.5" />
            Riesgo Cambiario TRM · Colombia 2026
          </span>
          <h2
            id="simulador-credito-usd-vs-cop-titulo"
            className="font-agrandir text-xl font-bold text-tertiary md:text-2xl"
          >
            Simulador de Crédito o Leasing en Dólares (USD) vs. Pesos (COP)
          </h2>
          <p className="max-w-3xl font-canva-sans text-sm text-tertiary/80">
            Evalúa si la tasa más baja en dólares compensa la devaluación anual
            de la TRM, el spread cambiario y el 4x1000, y descubre tu punto de
            equilibrio frente a una tasa fija en pesos.
          </p>
        </div>

        <Link
          href="/calculadoras/conversor-dolares"
          className="inline-flex items-center gap-1.5 rounded-lg border border-secondary/25 bg-primary/40 px-3 py-1.5 text-xs font-agrandir font-bold text-secondary transition-colors hover:bg-primary"
        >
          Ver TRM hoy <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Presets */}
      <div className="mb-6 flex flex-wrap gap-2">
        {USD_VS_COP_PRESETS.map((preset) => {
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

      {/* Inputs principales */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <label className="block space-y-1.5">
          <span className="text-xs font-agrandir font-bold text-tertiary">
            Monto equivalente a financiar (COP)
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={loanAmountInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value) && e.target.value !== "") return;
              setActivePresetId("");
              setLoanAmountInput(convertNumbertoString(e.target.value));
            }}
            className="w-full rounded-xl border border-secondary/30 bg-primary-foreground px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <span className="block text-[11px] text-tertiary/70">
            Equivale a {formatUsd(result.principalUsd)} a TRM inicial
          </span>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-agrandir font-bold text-tertiary">
            Plazo del crédito / leasing (meses)
          </span>
          <input
            type="number"
            min={6}
            max={240}
            value={termMonths}
            onChange={(e) => {
              setActivePresetId("");
              setTermMonths(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/30 bg-primary-foreground px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <span className="block text-[11px] text-tertiary/70">
            Equivale a {(result.termMonths / 12).toFixed(1)} años
          </span>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-agrandir font-bold text-tertiary">
            TRM inicial de referencia (COP/USD)
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={trmInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value) && e.target.value !== "") return;
              setTrmInput(convertNumbertoString(e.target.value));
            }}
            className="w-full rounded-xl border border-secondary/30 bg-primary-foreground px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <span className="block text-[11px] text-tertiary/70">
            TRM final proyectada: {formatCOP(result.finalProjectedTrmCop)}
          </span>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-agrandir font-bold text-tertiary">
            Tasa fija en Pesos (% EA)
          </span>
          <input
            type="number"
            min={0}
            max={60}
            step="0.1"
            value={copEaPercent}
            onChange={(e) => {
              setActivePresetId("");
              setCopEaPercent(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/30 bg-primary-foreground px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-agrandir font-bold text-tertiary">
            Tasa fija en Dólares (% EA USD)
          </span>
          <input
            type="number"
            min={0}
            max={45}
            step="0.1"
            value={usdEaPercent}
            onChange={(e) => {
              setActivePresetId("");
              setUsdEaPercent(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/30 bg-primary-foreground px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-agrandir font-bold text-tertiary">
            Devaluación anual proyectada del peso (%)
          </span>
          <input
            type="number"
            min={-10}
            max={35}
            step="0.5"
            value={annualDevaluationPercent}
            onChange={(e) => {
              setActivePresetId("");
              setAnnualDevaluationPercent(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/30 bg-primary-foreground px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <span className="block text-[11px] text-tertiary/70">
            Positivo = sube el dólar · Negativo = cae la TRM
          </span>
        </label>
      </div>

      {/* Parámetros cambiarios avanzados */}
      <div className="mt-4">
        <button
          type="button"
          onClick={() => setShowAdvanced((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary hover:underline"
        >
          <SlidersHorizontal className="size-3.5" />
          {showAdvanced
            ? "Ocultar spread cambiario, 4x1000 y seguros"
            : "Ajustar spread cambiario, 4x1000 y seguros mensuales"}
        </button>

        {showAdvanced && (
          <div className="mt-3 grid grid-cols-1 gap-4 rounded-xl border border-secondary/20 bg-primary-foreground/70 p-4 md:grid-cols-3">
            <label className="block space-y-1">
              <span className="text-xs font-agrandir font-bold text-tertiary">
                Spread compra de dólares (%)
              </span>
              <input
                type="number"
                min={0}
                max={10}
                step="0.1"
                value={fxSpreadPercent}
                onChange={(e) => setFxSpreadPercent(e.target.value)}
                className="w-full rounded-xl border border-secondary/30 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-agrandir font-bold text-tertiary">
                Seguros / comisión fija mensual (COP)
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={monthlyInsuranceInput}
                onChange={(e) => {
                  if (!validarNumero(e.target.value) && e.target.value !== "")
                    return;
                  setMonthlyInsuranceInput(convertNumbertoString(e.target.value));
                }}
                className="w-full rounded-xl border border-secondary/30 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary"
              />
            </label>

            <label className="flex items-center gap-2 pt-5 text-xs font-canva-sans text-tertiary">
              <input
                type="checkbox"
                checked={includeGmf}
                onChange={(e) => setIncludeGmf(e.target.checked)}
                className="size-4 accent-secondary"
              />
              Incluir 4x1000 (0,4%) al girar cuotas en USD desde cuenta no exenta
            </label>
          </div>
        )}
      </div>

      {/* Veredicto */}
      <div
        data-testid="usd-cop-credit-verdict"
        className="mt-6 rounded-2xl border-2 border-secondary/30 bg-primary-foreground p-4 md:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-agrandir text-base font-bold text-secondary md:text-lg">
            {verdictLabel}
          </p>
          {result.breakevenAnnualDevaluationPercent !== null && (
            <span
              data-testid="usd-cop-breakeven"
              className="rounded-full bg-white px-3 py-1 text-xs font-agrandir font-bold text-secondary border border-secondary/25"
            >
              Punto de equilibrio TRM:{" "}
              {result.breakevenAnnualDevaluationPercent.toFixed(2)}% anual
            </span>
          )}
        </div>
        <p className="mt-1.5 font-canva-sans text-xs text-tertiary/85 md:text-sm">
          Tasa efectiva equivalente en COP del crédito en dólares (incluyendo
          devaluación, spread y 4x1000):{" "}
          <strong>{result.usdImplicitEffectiveCopEaPercent.toFixed(2)}% EA</strong>{" "}
          frente a <strong>{result.copEaPercent.toFixed(2)}% EA</strong> del crédito
          en pesos.{" "}
          {result.breakevenAnnualDevaluationPercent !== null
            ? `Si el dólar sube más de ${result.breakevenAnnualDevaluationPercent.toFixed(2)}% cada año, la deuda en USD termina costando más que la fija en pesos.`
            : "Bajo estos parámetros no hay cruce en el rango estándar (-15% a +40% anual)."}
        </p>
      </div>

      {/* Tarjetas comparativas */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div
          data-testid="usd-cop-card-cop"
          className={`rounded-2xl border p-4 ${
            result.winner === "cop"
              ? "border-secondary bg-secondary/5"
              : "border-secondary/20 bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <h3 className="font-agrandir text-base font-bold text-secondary">
              Crédito en Pesos (COP Tasa Fija)
            </h3>
            {result.winner === "cop" && (
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-white">
                Menor costo
              </span>
            )}
          </div>
          <dl className="mt-3 space-y-1.5 text-xs font-canva-sans text-tertiary">
            <div className="flex justify-between">
              <dt>Cuota mensual fija:</dt>
              <dd className="font-bold text-secondary">
                {formatCOP(result.copMonthlyPaymentCop)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Intereses totales:</dt>
              <dd className="font-semibold">
                {formatCOP(result.copTotalInterestCop)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-secondary/15 pt-1.5">
              <dt className="font-bold">Total pagado ({result.termMonths} m):</dt>
              <dd className="font-agrandir font-bold text-secondary">
                {formatCOP(result.copTotalPaidCop)}
              </dd>
            </div>
          </dl>
        </div>

        <div
          data-testid="usd-cop-card-usd"
          className={`rounded-2xl border p-4 ${
            result.winner === "usd"
              ? "border-secondary bg-secondary/5"
              : "border-secondary/20 bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <h3 className="font-agrandir text-base font-bold text-secondary">
              Crédito en Dólares (USD + TRM)
            </h3>
            {result.winner === "usd" && (
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-white">
                Menor costo
              </span>
            )}
          </div>
          <dl className="mt-3 space-y-1.5 text-xs font-canva-sans text-tertiary">
            <div className="flex justify-between">
              <dt>Cuota fija en USD:</dt>
              <dd className="font-bold text-secondary">
                {formatUsd(result.usdMonthlyPaymentUsd)}/mes
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Cuota mes 1 → mes {result.termMonths} (COP):</dt>
              <dd className="font-semibold">
                {formatCOP(result.usdFirstMonthPaymentCop)} →{" "}
                {formatCOP(result.usdLastMonthPaymentCop)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Costo por spread FX y 4x1000:</dt>
              <dd className="font-semibold">
                {formatCOP(result.usdTotalFxAndGmfCostCop)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-secondary/15 pt-1.5">
              <dt className="font-bold">Total estimado en COP:</dt>
              <dd className="font-agrandir font-bold text-secondary">
                {formatCOP(result.usdTotalPaidCop)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Estrés cambiario y cuenta EA Sanity */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div
          data-testid="usd-cop-stress-box"
          className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 text-xs font-canva-sans text-amber-950"
        >
          <p className="flex items-center gap-1.5 font-agrandir font-bold text-amber-900">
            <AlertTriangle className="size-4" />
            Prueba de estrés (+10% devaluación →{" "}
            {result.stressDevaluationPercent}% anual)
          </p>
          <p className="mt-1">
            Si el dólar se dispara al {result.stressDevaluationPercent}% anual, el
            total pagado subiría a{" "}
            <strong>{formatCOP(result.stressUsdTotalPaidCop)}</strong> (cuota
            máxima de <strong>{formatCOP(result.stressUsdMaxMonthlyCop)}</strong>
            /mes),{" "}
            {result.stressExtraCostVsCopCop > 0
              ? `${formatCOP(result.stressExtraCostVsCopCop)} más caro que fijar en pesos.`
              : `aún ${formatCOP(Math.abs(result.stressExtraCostVsCopCop))} por debajo del crédito en pesos.`}
          </p>
        </div>

        <div className="rounded-xl border border-secondary/20 bg-primary-foreground/60 p-4 text-xs font-canva-sans text-tertiary">
          <p className="flex items-center gap-1.5 font-agrandir font-bold text-secondary">
            <Landmark className="size-4" />
            Reserva cambiaria en cuenta EA ({topBank ? topBank.label : "Líder"}{" "}
            {result.savingsAccountEaPercent.toFixed(2)}% EA)
          </p>
          <p className="mt-1">
            Si la cuota inicial en USD es menor y ahorras la diferencia mensual
            en una cuenta remunerada EA (tras 7% de retención), generarías{" "}
            <strong>{formatCOP(result.cashflowOpportunityGainCop)}</strong>{" "}
            adicionales en rendimientos como colchón contra subidas de la TRM.
          </p>
        </div>
      </div>

      {/* Evolución año a año */}
      {result.yearlyBreakdown.length > 0 && (
        <div className="mt-5 overflow-x-auto rounded-xl border border-secondary/20">
          <table className="w-full text-left text-xs font-canva-sans text-tertiary">
            <thead className="bg-primary-foreground font-agrandir text-secondary">
              <tr>
                <th className="px-3 py-2">Año</th>
                <th className="px-3 py-2">TRM cierre</th>
                <th className="px-3 py-2">Pagado año COP</th>
                <th className="px-3 py-2">Pagado año USD (en COP)</th>
                <th className="px-3 py-2">Saldo COP</th>
                <th className="px-3 py-2">Saldo USD (en COP)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary/10">
              {result.yearlyBreakdown.map((row) => (
                <tr key={row.year}>
                  <td className="px-3 py-2 font-bold">Año {row.year}</td>
                  <td className="px-3 py-2">{formatCOP(row.projectedTrmCop)}</td>
                  <td className="px-3 py-2">{formatCOP(row.copAnnualPaidCop)}</td>
                  <td className="px-3 py-2">{formatCOP(row.usdAnnualPaidCop)}</td>
                  <td className="px-3 py-2">{formatCOP(row.copRemainingCop)}</td>
                  <td className="px-3 py-2">
                    {formatCOP(row.usdRemainingCopAtTrm)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-tertiary/75">
        <span className="inline-flex items-center gap-1">
          <TrendingUp className="size-3.5 text-secondary" />
          Simulación referencial en amortización francesa; confirma coberturas FX
          (forwards) con tu banco.
        </span>
        <Link
          href="/calculadoras/inversion-etfs-colombia"
          className="font-agrandir font-bold text-secondary hover:underline"
        >
          Comparar inversión en ETFs USD →
        </Link>
      </div>
    </section>
  );
}
