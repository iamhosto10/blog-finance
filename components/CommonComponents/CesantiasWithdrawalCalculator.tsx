"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Landmark,
  PiggyBank,
  SlidersHorizontal,
} from "lucide-react";
import {
  calculateCesantiasPortafolio,
  CESANTIAS_PORTAFOLIO_PRESETS,
  type CesantiasPortafolioGoal,
  type CesantiasPortafolioPreset,
} from "@/lib/cesantiasPortafolioHelpers";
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

interface CesantiasWithdrawalCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parsePositiveNumber(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function CesantiasWithdrawalCalculator({
  profitability,
}: CesantiasWithdrawalCalculatorProps) {
  const initial = CESANTIAS_PORTAFOLIO_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [salaryInput, setSalaryInput] = useState(
    convertNumbertoString(String(initial.input.monthlySalaryCop)),
  );
  const [variableSalaryInput, setVariableSalaryInput] = useState(
    convertNumbertoString(String(initial.input.variableSalaryCop)),
  );
  const [daysWorked, setDaysWorked] = useState(
    String(initial.input.daysWorkedYear),
  );
  const [accumulatedInput, setAccumulatedInput] = useState(
    convertNumbertoString(String(initial.input.accumulatedCesantiasCop)),
  );
  const [withdrawalGoal, setWithdrawalGoal] = useState<CesantiasPortafolioGoal>(
    initial.input.withdrawalGoal,
  );
  const [withdrawalInput, setWithdrawalInput] = useState(
    convertNumbertoString(String(initial.input.withdrawalAmountCop)),
  );
  const [alternativeLoanEa, setAlternativeLoanEa] = useState(
    String(initial.input.alternativeLoanEaPercent),
  );
  const [shortTermEa, setShortTermEa] = useState(
    String(initial.input.shortTermFundEaPercent),
  );
  const [longTermEa, setLongTermEa] = useState(
    String(initial.input.longTermFundEaPercent),
  );
  const [inflationPct, setInflationPct] = useState(
    String(initial.input.annualInflationPercent),
  );
  const [horizonYears, setHorizonYears] = useState(
    String(initial.input.horizonYears),
  );
  const [essentialExpensesInput, setEssentialExpensesInput] = useState(
    convertNumbertoString(String(initial.input.monthlyEssentialExpensesCop)),
  );
  const [applyGmf, setApplyGmf] = useState(initial.input.applyGmfOnWithdrawal);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const topBank = useMemo(() => {
    const ranked = rankProfitabilityBanks({
      profitability,
      capitalCop: 10_000_000,
      months: 12,
      applyGmf4x1000: false,
    });
    return ranked[0] ?? null;
  }, [profitability]);

  const topBankEaPercent = topBank ? topBank.topRateDecimal * 100 : 9.5;

  const applyPreset = (preset: CesantiasPortafolioPreset) => {
    setActivePresetId(preset.id);
    setSalaryInput(convertNumbertoString(String(preset.input.monthlySalaryCop)));
    setVariableSalaryInput(
      convertNumbertoString(String(preset.input.variableSalaryCop)),
    );
    setDaysWorked(String(preset.input.daysWorkedYear));
    setAccumulatedInput(
      convertNumbertoString(String(preset.input.accumulatedCesantiasCop)),
    );
    setWithdrawalGoal(preset.input.withdrawalGoal);
    setWithdrawalInput(
      convertNumbertoString(String(preset.input.withdrawalAmountCop)),
    );
    setAlternativeLoanEa(String(preset.input.alternativeLoanEaPercent));
    setShortTermEa(String(preset.input.shortTermFundEaPercent));
    setLongTermEa(String(preset.input.longTermFundEaPercent));
    setInflationPct(String(preset.input.annualInflationPercent));
    setHorizonYears(String(preset.input.horizonYears));
    setEssentialExpensesInput(
      convertNumbertoString(String(preset.input.monthlyEssentialExpensesCop)),
    );
    setApplyGmf(preset.input.applyGmfOnWithdrawal);

    trackEvent("cesantias_withdrawal_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(() => {
    return calculateCesantiasPortafolio({
      monthlySalaryCop: parsePositiveNumber(salaryInput) || 3_000_000,
      variableSalaryCop: parsePositiveNumber(variableSalaryInput),
      daysWorkedYear: Number(daysWorked) || 360,
      accumulatedCesantiasCop: parsePositiveNumber(accumulatedInput),
      withdrawalGoal,
      withdrawalAmountCop: parsePositiveNumber(withdrawalInput),
      alternativeLoanEaPercent: Number(alternativeLoanEa) || 0,
      shortTermFundEaPercent: Number(shortTermEa) || 0,
      longTermFundEaPercent: Number(longTermEa) || 0,
      annualInflationPercent: Number(inflationPct) || 0,
      horizonYears: Number(horizonYears) || 5,
      monthlyEssentialExpensesCop:
        parsePositiveNumber(essentialExpensesInput) || 2_000_000,
      applyGmfOnWithdrawal: applyGmf,
      savingsAccountEaPercent: topBankEaPercent,
    });
  }, [
    salaryInput,
    variableSalaryInput,
    daysWorked,
    accumulatedInput,
    withdrawalGoal,
    withdrawalInput,
    alternativeLoanEa,
    shortTermEa,
    longTermEa,
    inflationPct,
    horizonYears,
    essentialExpensesInput,
    applyGmf,
    topBankEaPercent,
  ]);

  const verdictHeadline =
    result.effectiveWithdrawalCop === 0
      ? `Mantener en Portafolio Largo Plazo te genera ${formatCOP(result.shortVsLongOpportunityLossCop)} más que Corto Plazo`
      : result.recommendsWithdrawal
        ? `Retirar ${formatCOP(result.effectiveWithdrawalCop)} genera un beneficio neto de ${formatCOP(result.netBenefitOfWithdrawalCop)}`
        : `Mejor mantener en Portafolio Largo Plazo (retirar cuesta ${formatCOP(Math.abs(result.netBenefitOfWithdrawalCop))} neto)`;

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border-2 border-primary/40 bg-white p-5 md:p-7 shadow-lg space-y-6">
        {/* Presets */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
              Casos reales de cesantías en Colombia
            </span>
            {topBank && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-canva-sans font-semibold text-secondary">
                <Landmark className="size-3.5" />
                Intereses 12% en cuenta EA líder: {topBank.label} (
                {topBankEaPercent.toFixed(2)}% EA)
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {CESANTIAS_PORTAFOLIO_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-agrandir font-bold transition-colors cursor-pointer border ${
                    isActive
                      ? "bg-secondary text-white border-secondary"
                      : "bg-primary-foreground text-secondary border-secondary/25 hover:border-secondary"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Inputs principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="cesantias-salary"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Salario mensual fijo (COP)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-secondary">
                $
              </span>
              <input
                id="cesantias-salary"
                type="text"
                inputMode="numeric"
                value={salaryInput}
                onChange={(e) => {
                  if (!validarNumero(e.target.value) && e.target.value !== "")
                    return;
                  setSalaryInput(convertNumbertoString(e.target.value));
                  setActivePresetId("custom");
                  trackEvent("cesantias_withdrawal_interact", {
                    action: "edit_salary",
                  });
                }}
                className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 pl-8 pr-4 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <p className="text-[11px] font-canva-sans text-tertiary/80">
              {result.eligibleForTransportAllowance
                ? "Incluye auxilio transporte 2026 ($249.095)"
                : "Sin auxilio de transporte (> 2 SMMLV)"}
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cesantias-accumulated"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Saldo ya acumulado en tu fondo (COP)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-secondary">
                $
              </span>
              <input
                id="cesantias-accumulated"
                type="text"
                inputMode="numeric"
                value={accumulatedInput}
                onChange={(e) => {
                  if (!validarNumero(e.target.value) && e.target.value !== "")
                    return;
                  setAccumulatedInput(convertNumbertoString(e.target.value));
                  setActivePresetId("custom");
                }}
                className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 pl-8 pr-4 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cesantias-days-worked"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Días trabajados en el año (1–360)
            </label>
            <input
              id="cesantias-days-worked"
              type="number"
              min={1}
              max={360}
              value={daysWorked}
              onChange={(e) => {
                setDaysWorked(e.target.value);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cesantias-goal"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              ¿Qué quieres hacer con las cesantías?
            </label>
            <select
              id="cesantias-goal"
              value={withdrawalGoal}
              onChange={(e) => {
                setWithdrawalGoal(e.target.value as CesantiasPortafolioGoal);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="vivienda_abono_credito">
                Retiro parcial: abonar a crédito / leasing vivienda
              </option>
              <option value="vivienda_cuota_inicial">
                Retiro parcial: cuota inicial o mejora de vivienda
              </option>
              <option value="educacion_matricula">
                Retiro parcial: matrícula educación superior
              </option>
              <option value="mantener_desempleo">
                No retirar: comparar Corto vs. Largo Plazo
              </option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cesantias-withdrawal-amount"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Monto a retirar (COP)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-secondary">
                $
              </span>
              <input
                id="cesantias-withdrawal-amount"
                type="text"
                inputMode="numeric"
                disabled={withdrawalGoal === "mantener_desempleo"}
                value={withdrawalInput}
                onChange={(e) => {
                  if (!validarNumero(e.target.value) && e.target.value !== "")
                    return;
                  setWithdrawalInput(convertNumbertoString(e.target.value));
                  setActivePresetId("custom");
                }}
                className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 pl-8 pr-4 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cesantias-alt-loan-ea"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Tasa del crédito que pagas o evitas (% EA)
            </label>
            <input
              id="cesantias-alt-loan-ea"
              type="number"
              step="0.1"
              min={0}
              max={45}
              value={alternativeLoanEa}
              onChange={(e) => {
                setAlternativeLoanEa(e.target.value);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Ajustes avanzados */}
        <div className="border-t border-secondary/15 pt-4 space-y-4">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="inline-flex items-center gap-2 text-xs font-agrandir font-bold text-secondary hover:text-secondary/80 cursor-pointer"
          >
            <SlidersHorizontal className="size-4" />
            {showAdvanced
              ? "Ocultar tasas de portafolios, inflación y gastos mensuales"
              : "Ajustar tasas Corto/Largo Plazo, salario variable, inflación y colchón de gastos"}
          </button>

          {showAdvanced && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 rounded-2xl bg-primary-foreground/50 p-4 border border-secondary/15">
              <div className="space-y-1">
                <label
                  htmlFor="cesantias-variable"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Salario variable mensual promedio (COP)
                </label>
                <input
                  id="cesantias-variable"
                  type="text"
                  inputMode="numeric"
                  value={variableSalaryInput}
                  onChange={(e) => {
                    if (!validarNumero(e.target.value) && e.target.value !== "")
                      return;
                    setVariableSalaryInput(
                      convertNumbertoString(e.target.value),
                    );
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-xs font-canva-sans"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="cesantias-short-ea"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Rentabilidad Portafolio Corto Plazo (% EA)
                </label>
                <input
                  id="cesantias-short-ea"
                  type="number"
                  step="0.1"
                  min={0}
                  max={25}
                  value={shortTermEa}
                  onChange={(e) => {
                    setShortTermEa(e.target.value);
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-xs font-canva-sans"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="cesantias-long-ea"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Rentabilidad Portafolio Largo Plazo (% EA)
                </label>
                <input
                  id="cesantias-long-ea"
                  type="number"
                  step="0.1"
                  min={0}
                  max={25}
                  value={longTermEa}
                  onChange={(e) => {
                    setLongTermEa(e.target.value);
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-xs font-canva-sans"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="cesantias-horizon-years"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Horizonte de proyección (años)
                </label>
                <input
                  id="cesantias-horizon-years"
                  type="number"
                  min={1}
                  max={10}
                  value={horizonYears}
                  onChange={(e) => {
                    setHorizonYears(e.target.value);
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-xs font-canva-sans"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="cesantias-inflation"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Inflación anual estimada IPC (%)
                </label>
                <input
                  id="cesantias-inflation"
                  type="number"
                  step="0.1"
                  min={0}
                  max={20}
                  value={inflationPct}
                  onChange={(e) => {
                    setInflationPct(e.target.value);
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-xs font-canva-sans"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="cesantias-essential-expenses"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Gastos esenciales mensuales (colchón COP)
                </label>
                <input
                  id="cesantias-essential-expenses"
                  type="text"
                  inputMode="numeric"
                  value={essentialExpensesInput}
                  onChange={(e) => {
                    if (!validarNumero(e.target.value) && e.target.value !== "")
                      return;
                    setEssentialExpensesInput(
                      convertNumbertoString(e.target.value),
                    );
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-xs font-canva-sans"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-canva-sans text-tertiary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyGmf}
                    onChange={(e) => {
                      setApplyGmf(e.target.checked);
                      setActivePresetId("custom");
                    }}
                    className="rounded border-secondary/40 text-secondary"
                  />
                  Descontar 4x1000 (0,4%) al retiro parcial
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Resultado principal */}
        <div className="rounded-2xl bg-secondary p-5 text-white space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase tracking-wide text-primary">
              <CheckCircle2 className="size-4" />
              Diagnóstico de Cesantías a {result.horizonYears} años
            </span>
            <span className="text-xs font-canva-sans text-white/85">
              Disponible total tras consignación Feb 14:{" "}
              <strong>{formatCOP(result.totalAvailableCesantiasCop)}</strong>
            </span>
          </div>
          <p
            data-testid="cesantias-verdict-title"
            className="font-agrandir font-bold text-xl md:text-2xl text-white"
          >
            {verdictHeadline}
          </p>
          <p className="font-canva-sans text-xs md:text-sm text-white/90">
            Colchón ante desempleo:{" "}
            <strong className="text-primary">
              {result.emergencyMonthsBefore} meses
            </strong>{" "}
            antes del retiro vs.{" "}
            <strong className="text-primary">
              {result.emergencyMonthsAfter} meses
            </strong>{" "}
            después. Si recibes los intereses del 12% el 31 de enero y los
            pasas a la cuenta EA líder, ganas{" "}
            <strong>{formatCOP(result.interesesNetGain12MonthsCop)}</strong>{" "}
            extra en 12 meses.
          </p>
        </div>

        {result.lowEmergencyAlert && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400 bg-amber-50 p-4 text-xs md:text-sm font-canva-sans text-amber-950">
            <AlertTriangle className="size-5 shrink-0 text-amber-700 mt-0.5" />
            <p>
              <strong>Alerta de fondo de emergencia:</strong> Después de este
              retiro parcial tu reserva de cesantías bajaría a{" "}
              <strong>{result.emergencyMonthsAfter} meses</strong> de gastos
              esenciales (por debajo de 3 meses recomendados). Asegúrate de tener
              otro colchón líquido en cuenta remunerada antes de retirar el 100%.
            </p>
          </div>
        )}

        {/* KPIs rápidos */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-secondary/20 bg-primary-foreground/60 p-4 space-y-1">
            <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
              Cesantías causadas (Feb 14)
            </p>
            <p
              data-testid="cesantias-annual-amount"
              className="font-agrandir font-bold text-xl text-secondary"
            >
              {formatCOP(result.annualCesantiasCop)}
            </p>
            <p className="text-xs font-canva-sans text-tertiary">
              Base: {formatCOP(result.liquidationBaseCop)}
            </p>
          </div>

          <div className="rounded-2xl border border-secondary/20 bg-primary-foreground/60 p-4 space-y-1">
            <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
              Intereses 12% (Ene 31)
            </p>
            <p
              data-testid="cesantias-intereses-amount"
              className="font-agrandir font-bold text-xl text-secondary"
            >
              {formatCOP(result.annualInteresesCesantiasCop)}
            </p>
            <p className="text-xs font-canva-sans text-tertiary">
              En bolsillo directo al trabajador
            </p>
          </div>

          <div className="rounded-2xl border border-secondary/20 bg-primary-foreground/60 p-4 space-y-1">
            <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
              Costo Corto vs. Largo Plazo
            </p>
            <p
              data-testid="cesantias-short-vs-long"
              className="font-agrandir font-bold text-xl text-secondary"
            >
              {formatCOP(result.shortVsLongOpportunityLossCop)}
            </p>
            <p className="text-xs font-canva-sans text-tertiary">
              Dinero perdido en {result.horizonYears} años por usar Corto Plazo
            </p>
          </div>

          <div className="rounded-2xl border border-secondary/20 bg-primary-foreground/60 p-4 space-y-1">
            <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
              Beneficio neto del retiro
            </p>
            <p
              data-testid="cesantias-net-benefit"
              className="font-agrandir font-bold text-xl text-secondary"
            >
              {formatCOP(result.netBenefitOfWithdrawalCop)}
            </p>
            <p className="text-xs font-canva-sans text-tertiary">
              Intereses ahorrados: {formatCOP(result.debtInterestAvoidedCop)}
            </p>
          </div>
        </div>

        {/* Tabla evolutiva */}
        <div className="space-y-3">
          <h2 className="font-agrandir font-bold text-lg text-secondary flex items-center gap-2">
            <PiggyBank className="size-5" />
            Proyección año a año: Portafolio Corto Plazo vs. Largo Plazo vs.
            Retiro Parcial
          </h2>

          <div className="overflow-x-auto rounded-2xl border border-secondary/20">
            <table className="w-full text-left text-xs md:text-sm font-canva-sans">
              <thead className="bg-secondary/10 text-secondary font-agrandir font-bold">
                <tr>
                  <th className="px-4 py-3">Año</th>
                  <th className="px-4 py-3">Portafolio Corto Plazo</th>
                  <th className="px-4 py-3">Portafolio Largo Plazo</th>
                  <th className="px-4 py-3">Remanente tras retiro</th>
                  <th className="px-4 py-3">Interés deuda ahorrado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary/10 bg-white">
                {result.yearlyRows.map((row) => (
                  <tr key={row.year}>
                    <td className="px-4 py-2.5 font-agrandir font-bold text-secondary">
                      Año {row.year}
                    </td>
                    <td className="px-4 py-2.5">
                      {formatCOP(row.shortTermBalanceCop)}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-secondary">
                      {formatCOP(row.longTermBalanceCop)}
                    </td>
                    <td className="px-4 py-2.5">
                      {formatCOP(row.remainingAfterWithdrawalCop)}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-secondary">
                      {formatCOP(row.cumulativeDebtInterestSavedCop)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Enlace cruzado */}
        <div className="rounded-2xl border border-secondary/20 bg-primary-foreground/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs md:text-sm font-canva-sans text-tertiary">
            ¿Vas a usar tus cesantías para comprar vivienda o abonar a tu
            hipoteca? Simula cuánto reduces de cuota y plazo en nuestra
            herramienta de abonos extra.
          </p>
          <Link
            href="/calculadoras/abonos-extra-hipoteca-colombia"
            className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 shrink-0"
          >
            Simular abono a hipoteca
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
