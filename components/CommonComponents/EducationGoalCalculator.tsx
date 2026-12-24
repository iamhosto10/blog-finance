"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Landmark,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  calculateEducationGoal,
  EDUCATION_GOAL_PRESETS,
  type EducationGoalCurrency,
  type EducationGoalPreset,
} from "@/lib/educationGoalHelpers";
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

interface EducationGoalCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
  trmCop: number;
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function EducationGoalCalculator({
  profitability,
  trmCop,
}: EducationGoalCalculatorProps) {
  const initial = EDUCATION_GOAL_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [goalCurrency, setGoalCurrency] = useState<EducationGoalCurrency>(
    initial.goalCurrency,
  );
  const [targetAmountInput, setTargetAmountInput] = useState(
    convertNumbertoString(String(initial.targetCostTodayAmount)),
  );
  const [yearsToGoalInput, setYearsToGoalInput] = useState(
    String(initial.yearsToGoal),
  );
  const [eduInflationInput, setEduInflationInput] = useState(
    String(initial.educationInflationPercent),
  );
  const [initialSavingsInput, setInitialSavingsInput] = useState(
    convertNumbertoString(String(initial.initialSavingsCop)),
  );
  const [monthlyContributionInput, setMonthlyContributionInput] = useState(
    convertNumbertoString(String(initial.monthlyContributionCop)),
  );
  const [adjustForInflation, setAdjustForInflation] = useState(
    initial.adjustContributionForInflation,
  );
  const [trmDevalInput, setTrmDevalInput] = useState(
    String(initial.annualTrmDevaluationPercent),
  );
  const [cdtEaInput, setCdtEaInput] = useState(String(initial.cdtEaPercent));
  const [etfUsdReturnInput, setEtfUsdReturnInput] = useState(
    String(initial.etfUsdReturnPercent),
  );
  const [etfExitTaxInput, setEtfExitTaxInput] = useState(
    String(initial.etfExitTaxDragPercent),
  );
  const [prepaidCostInput, setPrepaidCostInput] = useState(
    convertNumbertoString(String(initial.prepaidPlanCostTodayCop)),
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

  const applyPreset = (preset: EducationGoalPreset) => {
    setActivePresetId(preset.id);
    setGoalCurrency(preset.goalCurrency);
    setTargetAmountInput(
      convertNumbertoString(String(preset.targetCostTodayAmount)),
    );
    setYearsToGoalInput(String(preset.yearsToGoal));
    setEduInflationInput(String(preset.educationInflationPercent));
    setInitialSavingsInput(
      convertNumbertoString(String(preset.initialSavingsCop)),
    );
    setMonthlyContributionInput(
      convertNumbertoString(String(preset.monthlyContributionCop)),
    );
    setAdjustForInflation(preset.adjustContributionForInflation);
    setTrmDevalInput(String(preset.annualTrmDevaluationPercent));
    setCdtEaInput(String(preset.cdtEaPercent));
    setEtfUsdReturnInput(String(preset.etfUsdReturnPercent));
    setEtfExitTaxInput(String(preset.etfExitTaxDragPercent));
    setPrepaidCostInput(
      convertNumbertoString(String(preset.prepaidPlanCostTodayCop)),
    );

    trackEvent("education_goal_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      calculateEducationGoal({
        goalCurrency,
        targetCostTodayAmount: parseCopInput(targetAmountInput),
        yearsToGoal: Number(yearsToGoalInput) || 10,
        educationInflationPercent: Number(eduInflationInput) || 0,
        initialSavingsCop: parseCopInput(initialSavingsInput),
        monthlyContributionCop: parseCopInput(monthlyContributionInput),
        adjustContributionForInflation: adjustForInflation,
        trmCop,
        annualTrmDevaluationPercent: Number(trmDevalInput) || 0,
        savingsAccountEaPercent: topBankEaPercent,
        cdtEaPercent: Number(cdtEaInput) || 9.5,
        etfUsdReturnPercent: Number(etfUsdReturnInput) || 8.5,
        etfExitTaxDragPercent: Number(etfExitTaxInput) || 0,
        prepaidPlanCostTodayCop: parseCopInput(prepaidCostInput),
      }),
    [
      goalCurrency,
      targetAmountInput,
      yearsToGoalInput,
      eduInflationInput,
      initialSavingsInput,
      monthlyContributionInput,
      adjustForInflation,
      trmCop,
      trmDevalInput,
      topBankEaPercent,
      cdtEaInput,
      etfUsdReturnInput,
      etfExitTaxInput,
      prepaidCostInput,
    ],
  );

  const winnerCard =
    result.winner === "etf"
      ? result.etf
      : result.winner === "cdt"
        ? result.cdt
        : result.savingsAccount;

  return (
    <section
      id="simulador-fondo-educacion"
      aria-labelledby="simulador-fondo-educacion-titulo"
      className="my-8 rounded-2xl border border-secondary/20 bg-white p-5 shadow-sm md:p-7"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-xs font-agrandir font-bold text-secondary">
            <GraduationCap className="size-3.5" />
            Fondo Educativo y Metas USD vs. COP · Colombia
          </span>
          <h2
            id="simulador-fondo-educacion-titulo"
            className="font-agrandir text-xl font-bold text-tertiary md:text-2xl"
          >
            Proyecta Tu Meta Universitaria en COP o USD (CDT vs. ETF vs. Cuenta EA)
          </h2>
          <p className="max-w-3xl font-canva-sans text-sm text-tertiary/80">
            Calcula cuánto costará la carrera o posgrado en el futuro con
            inflación educativa y TRM (
            <strong>${Math.round(trmCop).toLocaleString("es-CO")} COP</strong>),
            y compara armar tu propio fondo en{" "}
            <strong>Cuenta EA ({topBankEaPercent.toFixed(2)}%)</strong>,{" "}
            <strong>CDT</strong>, <strong>ETFs en USD/MGC</strong> o comprar un
            plan educativo prepagado hoy.
          </p>
        </div>

        <Link
          href="/calculadoras/inversion-etfs-colombia"
          className="inline-flex items-center gap-1.5 rounded-lg border border-secondary/25 bg-primary/40 px-3 py-1.5 text-xs font-agrandir font-bold text-secondary transition-colors hover:bg-primary"
        >
          Ver simulador de ETFs <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Presets */}
      <div className="mb-6 flex flex-wrap gap-2">
        {EDUCATION_GOAL_PRESETS.map((preset) => {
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
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div>
          <label
            htmlFor="edu-currency"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Moneda de tu meta educativa
          </label>
          <select
            id="edu-currency"
            value={goalCurrency}
            onChange={(e) => {
              setActivePresetId("");
              setGoalCurrency(e.target.value as EducationGoalCurrency);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          >
            <option value="COP">Pesos Colombianos (COP)</option>
            <option value="USD">Dólares (USD · ajustado por TRM)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="edu-target-amount"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Costo total de la meta a precios de hoy ({goalCurrency})
          </label>
          <input
            id="edu-target-amount"
            type="text"
            inputMode="numeric"
            value={targetAmountInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value) && e.target.value !== "") return;
              setActivePresetId("");
              setTargetAmountInput(convertNumbertoString(e.target.value));
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <span className="mt-1 block text-[11px] text-tertiary/70">
            Hoy equivale a {formatCOP(result.targetCostTodayCop)} (~USD $
            {result.targetCostTodayUsd.toLocaleString("es-CO")}).
          </span>
        </div>

        <div>
          <label
            htmlFor="edu-years"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Plazo hasta iniciar pagos (años)
          </label>
          <input
            id="edu-years"
            type="number"
            min={1}
            max={25}
            value={yearsToGoalInput}
            onChange={(e) => {
              setActivePresetId("");
              setYearsToGoalInput(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="edu-inflation"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Inflación educativa anual (% en {goalCurrency})
          </label>
          <input
            id="edu-inflation"
            type="number"
            min={0}
            max={20}
            step={0.2}
            value={eduInflationInput}
            onChange={(e) => {
              setActivePresetId("");
              setEduInflationInput(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="edu-initial-savings"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Ahorro inicial disponible hoy (COP)
          </label>
          <input
            id="edu-initial-savings"
            type="text"
            inputMode="numeric"
            value={initialSavingsInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value) && e.target.value !== "") return;
              setActivePresetId("");
              setInitialSavingsInput(convertNumbertoString(e.target.value));
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="edu-monthly-contribution"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Aporte mensual inicial (COP)
          </label>
          <input
            id="edu-monthly-contribution"
            type="text"
            inputMode="numeric"
            value={monthlyContributionInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value) && e.target.value !== "") return;
              setActivePresetId("");
              setMonthlyContributionInput(convertNumbertoString(e.target.value));
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <label className="mt-1.5 flex items-center gap-2 text-[11px] font-canva-sans text-tertiary/80">
            <input
              type="checkbox"
              checked={adjustForInflation}
              onChange={(e) => {
                setActivePresetId("");
                setAdjustForInflation(e.target.checked);
              }}
              className="rounded border-secondary/40 text-secondary"
            />
            Subir mi aporte mensual cada año al ritmo de la inflación
          </label>
        </div>

        <div>
          <label
            htmlFor="edu-cdt-ea"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Tasa CDT de referencia (% EA · ret. 4%)
          </label>
          <input
            id="edu-cdt-ea"
            type="number"
            min={0}
            max={25}
            step={0.1}
            value={cdtEaInput}
            onChange={(e) => {
              setActivePresetId("");
              setCdtEaInput(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="edu-etf-return"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Retorno esperado ETFs en USD (% anual)
          </label>
          <input
            id="edu-etf-return"
            type="number"
            min={0}
            max={20}
            step={0.2}
            value={etfUsdReturnInput}
            onChange={(e) => {
              setActivePresetId("");
              setEtfUsdReturnInput(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="edu-trm-deval"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Devaluación TRM anual (%) / Imp. salida ETF (%)
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              id="edu-trm-deval"
              aria-label="Devaluación TRM anual (%)"
              type="number"
              min={-5}
              max={15}
              step={0.2}
              value={trmDevalInput}
              onChange={(e) => {
                setActivePresetId("");
                setTrmDevalInput(e.target.value);
              }}
              className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
            />
            <input
              id="edu-etf-exit-tax"
              aria-label="Impuesto de salida ETF (%)"
              type="number"
              min={0}
              max={35}
              step={1}
              value={etfExitTaxInput}
              onChange={(e) => {
                setActivePresetId("");
                setEtfExitTaxInput(e.target.value);
              }}
              className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
            />
          </div>
          <span className="mt-1 block text-[11px] text-tertiary/70">
            0% en MGC (Art. 36-1 ET) · 15% ganancia ocasional en bróker USD.
          </span>
        </div>

        <div className="md:col-span-2 lg:col-span-3">
          <label
            htmlFor="edu-prepaid-cost"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Opcional: ¿Te cotizaron un Seguro / Fideicomiso Educativo Prepagado hoy? (COP, pon 0 para omitir)
          </label>
          <input
            id="edu-prepaid-cost"
            type="text"
            inputMode="numeric"
            value={prepaidCostInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value) && e.target.value !== "") return;
              setActivePresetId("");
              setPrepaidCostInput(convertNumbertoString(e.target.value));
            }}
            className="w-full max-w-md rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>
      </div>

      {/* Veredicto */}
      <div
        data-testid="education-verdict"
        className="mt-6 rounded-2xl border border-secondary/25 bg-primary-foreground p-4 md:p-5"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-secondary" />
            <div>
              <p className="font-agrandir text-base font-bold text-secondary md:text-lg">
                En {result.yearsToGoal} años tu meta costará{" "}
                <span data-testid="education-projected-cost">
                  {formatCOP(result.projectedTargetCostCop)}
                </span>{" "}
                (~USD ${result.projectedTargetCostUsd.toLocaleString("es-CO")})
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85 md:text-sm">
                Mejor vehículo proyectado:{" "}
                <strong>{winnerCard.label}</strong> (cubre{" "}
                <strong>{winnerCard.coveragePercent.toFixed(1)}%</strong> de la
                meta con {formatCOP(winnerCard.netFinalCop)} netos). Aporte
                mensual sugerido para cubrir el 100%:{" "}
                <strong data-testid="education-recommended-monthly">
                  {formatCOP(result.recommendedMonthlyForEtfCop)}/mes
                </strong>{" "}
                en ETFs o{" "}
                <strong>{formatCOP(result.recommendedMonthlyForCdtCop)}/mes</strong>{" "}
                en CDT.
              </p>
            </div>
          </div>

          <div className="shrink-0 rounded-xl border border-secondary/20 bg-white px-3.5 py-2 text-xs">
            <span className="block font-agrandir font-bold text-secondary">
              TRM proyectada año {result.yearsToGoal}
            </span>
            <span className="font-canva-sans text-tertiary/85">
              ${result.projectedTrmAtGoalCop.toLocaleString("es-CO")} COP / USD
            </span>
          </div>
        </div>
      </div>

      {/* Comparativa de vehículos */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        {[result.etf, result.cdt, result.savingsAccount].map((vehicle) => {
          const isWinner = result.winner === vehicle.id;
          return (
            <div
              key={vehicle.id}
              data-testid={`education-card-${vehicle.id}`}
              className={`rounded-2xl border p-4 ${
                isWinner
                  ? "border-secondary bg-primary-foreground shadow-sm"
                  : "border-secondary/20 bg-white"
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-agrandir text-sm font-bold text-secondary">
                  {vehicle.id === "etf" ? (
                    <TrendingUp className="size-4" />
                  ) : vehicle.id === "cdt" ? (
                    <ShieldCheck className="size-4" />
                  ) : (
                    <Landmark className="size-4" />
                  )}
                  {vehicle.label}
                </span>
                {isWinner && (
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-agrandir font-bold text-white">
                    Mayor capital
                  </span>
                )}
              </div>

              <p className="font-agrandir text-xl font-bold text-secondary">
                {formatCOP(vehicle.netFinalCop)}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/75">
                ~USD ${vehicle.netFinalUsd.toLocaleString("es-CO")} · Cobertura{" "}
                <strong>{vehicle.coveragePercent.toFixed(1)}%</strong>
              </p>

              <dl className="mt-3 space-y-1.5 border-t border-secondary/15 pt-2.5 text-xs font-canva-sans text-tertiary">
                <div className="flex justify-between">
                  <dt>Total aportado:</dt>
                  <dd className="font-bold">
                    {formatCOP(result.totalContributedCop)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Ganancia neta:</dt>
                  <dd className="font-bold text-emerald-700">
                    +{formatCOP(vehicle.netGainCop)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>{vehicle.meetsGoal ? "Excedente:" : "Brecha:"}</dt>
                  <dd
                    className={`font-bold ${
                      vehicle.meetsGoal ? "text-emerald-700" : "text-amber-700"
                    }`}
                  >
                    {vehicle.meetsGoal ? "+" : ""}
                    {formatCOP(vehicle.gapOrSurplusCop)}
                  </dd>
                </div>
              </dl>
            </div>
          );
        })}
      </div>

      {/* Comparativa Seguro Educativo Prepagado */}
      {result.prepaidPlanCostTodayCop > 0 && (
        <div
          data-testid="education-prepaid-comparison"
          className="mt-4 rounded-2xl border border-secondary/20 bg-white p-4 text-xs font-canva-sans text-tertiary md:text-sm"
        >
          <p className="font-agrandir font-bold text-secondary">
            Seguro / Fideicomiso Educativo Prepagado vs. Costo de Oportunidad
          </p>
          <p className="mt-1">
            Si pagas hoy{" "}
            <strong>{formatCOP(result.prepaidPlanCostTodayCop)}</strong> para
            congelar la carrera (que proyectamos en{" "}
            <strong>{formatCOP(result.projectedTargetCostCop)}</strong>),
            aseguras tranquilidad frente a inflación universitaria alta. Sin
            embargo, ese mismo capital invertido hoy en un portafolio de ETFs en
            USD/MGC proyectaría{" "}
            <strong>
              {formatCOP(result.opportunityPortfolioAtPrepaidCapitalCop)}
            </strong>{" "}
            en {result.yearsToGoal} años.
          </p>
        </div>
      )}

      {/* Tabla año a año colapsable */}
      <div className="mt-5">
        <button
          type="button"
          onClick={() => setShowTable((prev) => !prev)}
          className="text-xs font-agrandir font-bold text-secondary underline hover:text-secondary/80"
        >
          {showTable
            ? "Ocultar proyección año a año"
            : `Ver proyección año a año (${result.yearsToGoal} años)`}
        </button>

        {showTable && (
          <div className="mt-3 overflow-x-auto rounded-xl border border-secondary/20">
            <table className="w-full text-left text-xs font-canva-sans">
              <thead className="bg-primary-foreground font-agrandir text-secondary">
                <tr>
                  <th className="px-3 py-2">Año</th>
                  <th className="px-3 py-2">Costo proyectado</th>
                  <th className="px-3 py-2">Aportado</th>
                  <th className="px-3 py-2">Cuenta EA</th>
                  <th className="px-3 py-2">CDT</th>
                  <th className="px-3 py-2">ETFs (USD/MGC)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary/10">
                {result.yearlySeries.map((row) => (
                  <tr key={row.year}>
                    <td className="px-3 py-2 font-bold">Año {row.year}</td>
                    <td className="px-3 py-2">{formatCOP(row.projectedCostCop)}</td>
                    <td className="px-3 py-2">{formatCOP(row.contributedCop)}</td>
                    <td className="px-3 py-2">{formatCOP(row.savingsNetCop)}</td>
                    <td className="px-3 py-2">{formatCOP(row.cdtNetCop)}</td>
                    <td className="px-3 py-2 font-bold text-secondary">
                      {formatCOP(row.etfNetCop)}
                    </td>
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
