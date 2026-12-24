"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Landmark,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import {
  compareLifeInsuranceVsInvestment,
  LIFE_INSURANCE_PRESETS,
  type LifeInsurancePreset,
} from "@/lib/lifeInsuranceVsInvestHelpers";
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

interface LifeInsuranceVsInvestCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function LifeInsuranceVsInvestCalculator({
  profitability,
}: LifeInsuranceVsInvestCalculatorProps) {
  const initial = LIFE_INSURANCE_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [monthlyBudgetInput, setMonthlyBudgetInput] = useState(
    convertNumbertoString(String(initial.monthlyBudgetCop)),
  );
  const [coverageInput, setCoverageInput] = useState(
    convertNumbertoString(String(initial.coverageDeathCop)),
  );
  const [termCostInput, setTermCostInput] = useState(
    convertNumbertoString(String(initial.termInsuranceMonthlyCop)),
  );
  const [yearsInput, setYearsInput] = useState(String(initial.years));
  const [insGrossEaInput, setInsGrossEaInput] = useState(
    String(initial.savingsInsuranceGrossEaPercent),
  );
  const [insFeeInput, setInsFeeInput] = useState(
    String(initial.savingsInsuranceAdminFeePercent),
  );
  const [applyEarlyPenalty, setApplyEarlyPenalty] = useState(
    initial.applyEarlySurrenderPenalty,
  );
  const [earlyPenaltyInput, setEarlyPenaltyInput] = useState(
    String(initial.earlySurrenderPenaltyPercent),
  );
  const [etfGrossEaInput, setEtfGrossEaInput] = useState(
    String(initial.etfGrossEaPercent),
  );
  const [etfFeeInput, setEtfFeeInput] = useState(
    String(initial.etfAdminFeePercent),
  );
  const [applyArt36, setApplyArt36] = useState(initial.applyEtfArt36Exemption);
  const [cdtEaInput, setCdtEaInput] = useState(String(initial.cdtEaPercent));
  const [inflationInput, setInflationInput] = useState(
    String(initial.annualInflationPercent),
  );
  const [showTable, setShowTable] = useState(false);

  const topBank = useMemo(() => {
    const ranked = rankProfitabilityBanks({
      profitability,
      capitalCop: 30_000_000,
      months: 12,
      applyGmf4x1000: false,
    });
    return ranked[0] ?? null;
  }, [profitability]);

  const topBankEaPercent = topBank ? topBank.topRateDecimal * 100 : 9.5;

  const applyPreset = (preset: LifeInsurancePreset) => {
    setActivePresetId(preset.id);
    setMonthlyBudgetInput(
      convertNumbertoString(String(preset.monthlyBudgetCop)),
    );
    setCoverageInput(convertNumbertoString(String(preset.coverageDeathCop)));
    setTermCostInput(
      convertNumbertoString(String(preset.termInsuranceMonthlyCop)),
    );
    setYearsInput(String(preset.years));
    setInsGrossEaInput(String(preset.savingsInsuranceGrossEaPercent));
    setInsFeeInput(String(preset.savingsInsuranceAdminFeePercent));
    setApplyEarlyPenalty(preset.applyEarlySurrenderPenalty);
    setEarlyPenaltyInput(String(preset.earlySurrenderPenaltyPercent));
    setEtfGrossEaInput(String(preset.etfGrossEaPercent));
    setEtfFeeInput(String(preset.etfAdminFeePercent));
    setApplyArt36(preset.applyEtfArt36Exemption);
    setCdtEaInput(String(preset.cdtEaPercent));
    setInflationInput(String(preset.annualInflationPercent));

    trackEvent("life_insurance_vs_invest_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      compareLifeInsuranceVsInvestment({
        monthlyBudgetCop: parseCopInput(monthlyBudgetInput) || 600_000,
        coverageDeathCop: parseCopInput(coverageInput) || 300_000_000,
        termInsuranceMonthlyCop: parseCopInput(termCostInput),
        years: Number(yearsInput) || 15,
        savingsInsuranceGrossEaPercent: Number(insGrossEaInput) || 0,
        savingsInsuranceAdminFeePercent: Number(insFeeInput) || 0,
        applyEarlySurrenderPenalty: applyEarlyPenalty,
        earlySurrenderPenaltyPercent: Number(earlyPenaltyInput) || 0,
        etfGrossEaPercent: Number(etfGrossEaInput) || 0,
        etfAdminFeePercent: Number(etfFeeInput) || 0,
        applyEtfArt36Exemption: applyArt36,
        cdtEaPercent: Number(cdtEaInput) || 0,
        savingsAccountEaPercent: topBankEaPercent,
        annualInflationPercent: Number(inflationInput) || 0,
      }),
    [
      monthlyBudgetInput,
      coverageInput,
      termCostInput,
      yearsInput,
      insGrossEaInput,
      insFeeInput,
      applyEarlyPenalty,
      earlyPenaltyInput,
      etfGrossEaInput,
      etfFeeInput,
      applyArt36,
      cdtEaInput,
      topBankEaPercent,
      inflationInput,
    ],
  );

  const strategies = [
    result.savingsInsurance,
    result.termPlusEtf,
    result.termPlusCdt,
    result.termPlusSavings,
  ];

  return (
    <section
      id="simulador-seguro-vida-ahorro"
      aria-labelledby="simulador-seguro-vida-ahorro-titulo"
      className="my-8 rounded-2xl border border-secondary/20 bg-white p-5 shadow-sm md:p-7"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-xs font-agrandir font-bold text-secondary">
            <ShieldCheck className="size-3.5" />
            Protección vs. Patrimonio · Colombia
          </span>
          <h2
            id="simulador-seguro-vida-ahorro-titulo"
            className="font-agrandir text-xl font-bold text-tertiary md:text-2xl"
          >
            ¿Seguro de Vida con Ahorro o Seguro a Término + Inversión Directa?
          </h2>
          <p className="max-w-3xl font-canva-sans text-sm text-tertiary/80">
            Evalúa si te conviene mezclar seguro e inversión en una póliza dotal
            o separar un seguro de vida puro y poner la diferencia en{" "}
            <strong>ETFs (MGC/USD)</strong>, <strong>CDT (4% retención)</strong>{" "}
            o <strong>{topBank?.label ?? "Cuenta EA"} ({topBankEaPercent.toFixed(2)}% EA)</strong>.
          </p>
        </div>

        <Link
          href="/calculadoras/fpv-vs-afc-vs-etf-colombia"
          className="inline-flex items-center gap-1.5 rounded-lg border border-secondary/25 bg-primary/40 px-3 py-1.5 text-xs font-agrandir font-bold text-secondary transition-colors hover:bg-primary"
        >
          Ver FPV vs. AFC vs. ETF <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Presets */}
      <div className="mb-6 flex flex-wrap gap-2">
        {LIFE_INSURANCE_PRESETS.map((preset) => {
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

      {/* Entradas */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="li-budget"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Presupuesto mensual total (COP)
          </label>
          <input
            id="li-budget"
            type="text"
            inputMode="numeric"
            value={monthlyBudgetInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value)) return;
              setActivePresetId("");
              setMonthlyBudgetInput(convertNumbertoString(e.target.value));
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="li-coverage"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Cobertura de fallecimiento (COP)
          </label>
          <input
            id="li-coverage"
            type="text"
            inputMode="numeric"
            value={coverageInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value)) return;
              setActivePresetId("");
              setCoverageInput(convertNumbertoString(e.target.value));
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="li-term-cost"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Prima seguro a término puro (COP/mes)
          </label>
          <input
            id="li-term-cost"
            type="text"
            inputMode="numeric"
            value={termCostInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value)) return;
              setActivePresetId("");
              setTermCostInput(convertNumbertoString(e.target.value));
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <p className="mt-1 font-canva-sans text-[11px] text-tertiary/70">
            Diferencia invertida: {formatCOP(result.investableDifferenceCop)}/mes
          </p>
        </div>

        <div>
          <label
            htmlFor="li-years"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Horizonte (años)
          </label>
          <input
            id="li-years"
            type="number"
            min={1}
            max={35}
            value={yearsInput}
            onChange={(e) => {
              setActivePresetId("");
              setYearsInput(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="li-ins-ea"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Rentabilidad bruta seguro con ahorro (% EA)
          </label>
          <input
            id="li-ins-ea"
            type="number"
            min={0}
            max={25}
            step={0.1}
            value={insGrossEaInput}
            onChange={(e) => {
              setActivePresetId("");
              setInsGrossEaInput(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="li-ins-fee"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Comisión / costo póliza (% anual)
          </label>
          <input
            id="li-ins-fee"
            type="number"
            min={0}
            max={10}
            step={0.1}
            value={insFeeInput}
            onChange={(e) => {
              setActivePresetId("");
              setInsFeeInput(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="li-etf-ea"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Retorno esperado ETFs (% EA en COP)
          </label>
          <input
            id="li-etf-ea"
            type="number"
            min={0}
            max={25}
            step={0.1}
            value={etfGrossEaInput}
            onChange={(e) => {
              setActivePresetId("");
              setEtfGrossEaInput(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="li-cdt-ea"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Tasa CDT (% EA) / IPC (% anual)
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              id="li-cdt-ea"
              type="number"
              min={0}
              max={25}
              step={0.1}
              aria-label="Tasa CDT (% EA)"
              value={cdtEaInput}
              onChange={(e) => {
                setActivePresetId("");
                setCdtEaInput(e.target.value);
              }}
              className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
            />
            <input
              id="li-ipc"
              type="number"
              min={0}
              max={20}
              step={0.1}
              aria-label="Inflación anual IPC (%)"
              value={inflationInput}
              onChange={(e) => {
                setActivePresetId("");
                setInflationInput(e.target.value);
              }}
              className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Opciones de rescate y Art 36-1 */}
      <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl border border-secondary/15 bg-primary-foreground/60 px-4 py-3 text-xs font-canva-sans text-tertiary">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={applyArt36}
            onChange={(e) => setApplyArt36(e.target.checked)}
            className="size-4 accent-secondary"
          />
          Aplicar exención Art. 36-1 ET en ETFs MGC/BVC (0% ganancia ocasional)
        </label>

        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={applyEarlyPenalty}
            onChange={(e) => setApplyEarlyPenalty(e.target.checked)}
            className="size-4 accent-secondary"
          />
          Simular retiro anticipado con penalidad de rescate (
          <input
            type="number"
            min={0}
            max={50}
            step={1}
            aria-label="Porcentaje penalidad rescate"
            value={earlyPenaltyInput}
            disabled={!applyEarlyPenalty}
            onChange={(e) => setEarlyPenaltyInput(e.target.value)}
            className="w-12 rounded border border-secondary/30 bg-white px-1.5 py-0.5 text-center text-xs disabled:opacity-50"
          />
          %)
        </label>
      </div>

      {/* Alerta de rescate si aplica */}
      {applyEarlyPenalty && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-canva-sans text-amber-900">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-700" />
          <p>
            <strong>Impacto de iliquidez:</strong> Las pólizas de seguro con
            ahorro suelen castigar el valor de rescate en los primeros años. En
            contraste, un portafolio en ETFs, CDT o cuenta EA mantiene tu
            capital independiente del seguro.
          </p>
        </div>
      )}

      {/* Veredicto */}
      <div
        data-testid="life-insurance-verdict"
        className="mt-6 rounded-2xl border-2 border-secondary/30 bg-primary-foreground p-4 md:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
              <CheckCircle2 className="size-4" />
              Resultado tras {result.years} años con cobertura de{" "}
              {formatCOP(result.coverageDeathCop)}
            </span>
            <p className="font-agrandir text-lg font-bold text-tertiary md:text-xl">
              Gana <span className="text-secondary">{result.winner.name}</span>{" "}
              con{" "}
              <span className="text-secondary">
                {formatCOP(result.winner.netFinalCop)}
              </span>{" "}
              netos ({formatCOP(result.winner.realPurchasingPowerCop)} en pesos
              de hoy)
            </p>
            <p className="font-canva-sans text-xs text-tertiary/85">
              Frente al Seguro de Vida con Ahorro (
              {formatCOP(result.savingsInsurance.netFinalCop)}), separar{" "}
              <strong>Seguro a Término + ETF</strong>{" "}
              {result.etfVsInsuranceDiffCop >= 0
                ? `genera +${formatCOP(result.etfVsInsuranceDiffCop)} adicionales`
                : `queda ${formatCOP(Math.abs(result.etfVsInsuranceDiffCop))} por debajo`}
              {result.breakevenYearEtfVsInsurance
                ? ` y supera a la póliza combinada desde el año ${result.breakevenYearEtfVsInsurance}.`
                : "."}
            </p>
          </div>

          <div className="rounded-xl border border-secondary/20 bg-white px-4 py-2.5 text-right">
            <p className="font-canva-sans text-[11px] text-tertiary/75">
              Aporte total acumulado
            </p>
            <p
              data-testid="life-insurance-out-of-pocket"
              className="font-agrandir text-lg font-bold text-tertiary"
            >
              {formatCOP(result.savingsInsurance.totalOutOfPocketCop)}
            </p>
          </div>
        </div>
      </div>

      {/* Tarjetas de las 4 estrategias */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {strategies.map((item) => {
          const isWinner = item.id === result.winner.id;
          return (
            <div
              key={item.id}
              data-testid={`life-card-${item.id}`}
              className={`rounded-2xl border p-4 ${
                isWinner
                  ? "border-secondary bg-secondary/5 shadow-sm"
                  : "border-secondary/20 bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-agrandir text-base font-bold text-tertiary">
                    {item.name}
                  </h3>
                  <p className="font-canva-sans text-xs text-tertiary/75">
                    Liquidez: {item.liquidityLabel}
                  </p>
                </div>
                {isWinner && (
                  <span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-white">
                    Mayor patrimonio
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-baseline justify-between border-t border-secondary/10 pt-2.5">
                <span className="font-canva-sans text-xs text-tertiary/80">
                  Patrimonio neto final
                </span>
                <span className="font-agrandir text-xl font-bold text-secondary">
                  {formatCOP(item.netFinalCop)}
                </span>
              </div>

              <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-canva-sans">
                <div className="flex justify-between">
                  <dt className="text-tertiary/70">Poder adquisitivo hoy:</dt>
                  <dd className="font-semibold text-tertiary">
                    {formatCOP(item.realPurchasingPowerCop)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-tertiary/70">Tasa neta anual:</dt>
                  <dd className="font-semibold text-tertiary">
                    {item.netAnnualEaPercent.toFixed(2)}% EA
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-tertiary/70">Ahorro mensual:</dt>
                  <dd className="text-tertiary">
                    {formatCOP(item.monthlyInvestedCop)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-tertiary/70">Arrastre comisiones/imp.:</dt>
                  <dd className="text-tertiary">
                    -{formatCOP(item.feesAndTaxesDragCop)}
                  </dd>
                </div>
              </dl>
            </div>
          );
        })}
      </div>

      {/* Tabla año a año colapsable */}
      <div className="mt-5">
        <button
          type="button"
          onClick={() => setShowTable((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary hover:underline"
        >
          <TrendingUp className="size-3.5" />
          {showTable
            ? "Ocultar evolución año a año"
            : "Ver evolución año a año en COP"}
        </button>

        {showTable && (
          <div className="mt-3 overflow-x-auto rounded-xl border border-secondary/20">
            <table className="w-full min-w-[640px] text-left text-xs font-canva-sans">
              <thead className="bg-primary-foreground font-agrandir text-secondary">
                <tr>
                  <th className="px-3 py-2.5">Año</th>
                  <th className="px-3 py-2.5">Aporte acumulado</th>
                  <th className="px-3 py-2.5">Seguro con Ahorro</th>
                  <th className="px-3 py-2.5">Término + ETF</th>
                  <th className="px-3 py-2.5">Término + CDT</th>
                  <th className="px-3 py-2.5">Término + Cuenta EA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary/10">
                {result.yearlySeries.map((row) => (
                  <tr key={row.year} className="hover:bg-primary-foreground/40">
                    <td className="px-3 py-2 font-semibold text-tertiary">
                      Año {row.year}
                    </td>
                    <td className="px-3 py-2 text-tertiary/80">
                      {formatCOP(row.totalOutOfPocketCop)}
                    </td>
                    <td className="px-3 py-2 text-tertiary">
                      {formatCOP(row.savingsInsuranceNetCop)}
                    </td>
                    <td className="px-3 py-2 font-semibold text-secondary">
                      {formatCOP(row.termPlusEtfNetCop)}
                    </td>
                    <td className="px-3 py-2 text-tertiary">
                      {formatCOP(row.termPlusCdtNetCop)}
                    </td>
                    <td className="px-3 py-2 text-tertiary">
                      {formatCOP(row.termPlusSavingsNetCop)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Puente a Cuenta EA líder en Sanity */}
      <div className="mt-5 flex items-start gap-3 rounded-xl border border-secondary/15 bg-primary-foreground/60 p-4">
        <Landmark className="mt-0.5 size-5 shrink-0 text-secondary" />
        <div className="space-y-1 text-xs font-canva-sans text-tertiary">
          <p className="font-agrandir font-bold text-secondary">
            Alternativa líquida en vivo: {topBank?.label ?? "Cuenta EA"} (
            {topBankEaPercent.toFixed(2)}% EA)
          </p>
          <p>
            Si necesitas disponibilidad inmediata sin penalidades de rescate,
            separar un seguro a término ({formatCOP(result.termInsuranceMonthlyCop)}/mes)
            e invertir {formatCOP(result.investableDifferenceCop)}/mes en la
            cuenta EA líder hoy en Sanity acumularía{" "}
            <strong>{formatCOP(result.termPlusSavings.netFinalCop)}</strong>{" "}
            netos en {result.years} años (descontando 7% de retención).
          </p>
        </div>
      </div>
    </section>
  );
}
