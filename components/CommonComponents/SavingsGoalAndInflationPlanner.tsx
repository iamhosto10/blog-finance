"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Flame, ShieldCheck, Target, TrendingUp } from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import {
  calculateMonthlySavingsForGoal,
  INFLATION_PRESETS_CO,
  SAVINGS_GOAL_PRESETS,
} from "@/lib/savingsGoalAndInflation";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface SavingsGoalAndInflationPlannerProps {
  context: "ahorro" | "inversion";
}

export default function SavingsGoalAndInflationPlanner({
  context,
}: SavingsGoalAndInflationPlannerProps) {
  const [goalInput, setGoalInput] = useState(
    context === "ahorro" ? "12,000,000" : "40,000,000",
  );
  const [initialInput, setInitialInput] = useState(
    context === "ahorro" ? "2,000,000" : "6,000,000",
  );
  const [years, setYears] = useState(context === "ahorro" ? 2 : 4);
  const [eaRate, setEaRate] = useState(context === "ahorro" ? "9.5" : "10.2");
  const [inflation, setInflation] = useState(5.0);

  const goalAmountCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(goalInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [goalInput]);

  const initialAmountCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(initialInput));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [initialInput]);

  const annualEaPercent = useMemo(() => {
    const parsed = Number(eaRate.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [eaRate]);

  const result = useMemo(() => {
    if (goalAmountCop <= 0) return null;
    return calculateMonthlySavingsForGoal({
      goalAmountCop,
      initialAmountCop,
      years,
      annualEaPercent,
      inflationPercent: inflation,
    });
  }, [goalAmountCop, initialAmountCop, years, annualEaPercent, inflation]);

  function handlePreset(presetId: string) {
    const preset = SAVINGS_GOAL_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setGoalInput(convertNumbertoString(String(preset.goalAmountCop)));
    setInitialInput(convertNumbertoString(String(preset.initialAmountCop)));
    setYears(preset.years);
    setEaRate(String(preset.annualEaPercent));
    trackEvent("savings_goal_sim_interact", {
      context,
      action: "preset",
      preset_id: preset.id,
    });
  }

  function handleMoneyChange(
    raw: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
    field: string,
  ) {
    if (!validarNumero(raw)) return;
    const digits = convertStringtoNumber(raw);
    setter(digits ? convertNumbertoString(digits) : "");
    trackEvent("savings_goal_sim_interact", {
      context,
      action: "input_change",
      field,
    });
  }

  const realRateIsPositive = (result?.realAnnualRatePercent ?? 0) > 0;

  return (
    <section
      id="meta-ahorro-e-inflacion"
      aria-labelledby="meta-ahorro-inflacion-titulo"
      className="rounded-3xl border-2 border-secondary/20 bg-tertiary-foreground p-5 md:p-8 shadow-md flex flex-col gap-6"
    >
      <div className="flex flex-col gap-2">
        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-primary/30 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
          <Target className="size-3.5" aria-hidden="true" />
          Planificador inverso + IPC Colombia
        </span>
        <h2
          id="meta-ahorro-inflacion-titulo"
          className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
        >
          ¿Cuánto ahorrar al mes para tu meta y cuánto vale tras inflación?
        </h2>
        <p className="font-canva-sans text-sm md:text-base text-tertiary/85">
          Elige una meta en pesos colombianos y calcula el aporte mensual exacto según tu
          tasa EA, además del poder adquisitivo real descontando la inflación anual (IPC).
        </p>
      </div>

      {/* Presets de metas */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Metas rápidas en Colombia">
        {SAVINGS_GOAL_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => handlePreset(preset.id)}
            className="rounded-full border border-secondary/25 bg-white px-3.5 py-1.5 text-xs font-agrandir font-bold text-secondary hover:bg-primary/25 transition-colors cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Controles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`goal-amount-${context}`}
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Meta deseada (COP)
          </label>
          <input
            id={`goal-amount-${context}`}
            type="text"
            inputMode="numeric"
            value={goalInput}
            onChange={(e) => handleMoneyChange(e.target.value, setGoalInput, "goal")}
            placeholder="12,000,000"
            className="rounded-xl border border-secondary/25 bg-white px-3.5 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`goal-initial-${context}`}
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Capital inicial (COP)
          </label>
          <input
            id={`goal-initial-${context}`}
            type="text"
            inputMode="numeric"
            value={initialInput}
            onChange={(e) =>
              handleMoneyChange(e.target.value, setInitialInput, "initial")
            }
            placeholder="2,000,000"
            className="rounded-xl border border-secondary/25 bg-white px-3.5 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`goal-years-${context}`}
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Plazo (años)
          </label>
          <select
            id={`goal-years-${context}`}
            value={years}
            onChange={(e) => {
              setYears(Number(e.target.value));
              trackEvent("savings_goal_sim_interact", {
                context,
                action: "years_change",
                years: Number(e.target.value),
              });
            }}
            className="rounded-xl border border-secondary/25 bg-white px-3.5 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {[1, 2, 3, 4, 5, 8, 10, 15, 20].map((y) => (
              <option key={y} value={y}>
                {y} {y === 1 ? "año" : "años"}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`goal-ea-${context}`}
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Tasa esperada (% EA)
          </label>
          <input
            id={`goal-ea-${context}`}
            type="text"
            inputMode="decimal"
            value={eaRate}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/[^0-9.,]/g, "");
              setEaRate(cleaned);
              trackEvent("savings_goal_sim_interact", {
                context,
                action: "rate_change",
              });
            }}
            placeholder="9.5"
            className="rounded-xl border border-secondary/25 bg-white px-3.5 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`goal-ipc-${context}`}
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Inflación IPC anual
          </label>
          <select
            id={`goal-ipc-${context}`}
            value={inflation}
            onChange={(e) => {
              setInflation(Number(e.target.value));
              trackEvent("savings_goal_sim_interact", {
                context,
                action: "inflation_change",
                inflation: Number(e.target.value),
              });
            }}
            className="rounded-xl border border-secondary/25 bg-white px-3.5 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {INFLATION_PRESETS_CO.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {result && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white border border-secondary/20 p-4 flex flex-col gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
              <TrendingUp className="size-4" aria-hidden="true" />
              Ahorro mensual necesario
            </span>
            <p
              data-testid="savings-goal-monthly"
              className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
            >
              {result.goalAlreadyCoveredByInitial
                ? "$0 / mes"
                : `${formatCOP(result.requiredMonthlyDepositCop)} / mes`}
            </p>
            <p className="font-canva-sans text-xs text-tertiary/80">
              {result.goalAlreadyCoveredByInitial
                ? "Tu capital inicial al ritmo actual ya supera la meta en este plazo."
                : `Durante ${result.months} meses · el ${result.interestSharePercent}% de la meta (${formatCOP(result.totalInterestCop)}) lo pagan los intereses.`}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-secondary/20 p-4 flex flex-col gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Rentabilidad real vs. IPC
            </span>
            <p
              data-testid="savings-goal-real-rate"
              className={`font-agrandir font-bold text-2xl md:text-3xl ${
                realRateIsPositive ? "text-secondary" : "text-red-700"
              }`}
            >
              {result.realAnnualRatePercent > 0 ? "+" : ""}
              {result.realAnnualRatePercent}% EA real
            </p>
            <p className="font-canva-sans text-xs text-tertiary/80">
              Tasa {result.annualEaPercent}% EA frente a inflación del{" "}
              {result.inflationPercent}% anual.
              {!realRateIsPositive &&
                " Ojo: debajo del IPC pierdes poder de compra."}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-secondary/20 p-4 flex flex-col gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
              <Flame className="size-4" aria-hidden="true" />
              Poder de compra en pesos de hoy
            </span>
            <p
              data-testid="savings-goal-real-value"
              className="font-agrandir font-bold text-2xl md:text-3xl text-tertiary"
            >
              {formatCOP(result.realGoalInTodayCop)}
            </p>
            <p className="font-canva-sans text-xs text-tertiary/80">
              Para conservar el poder adquisitivo real de{" "}
              {formatCOP(result.goalAmountCop)} hoy, necesitarías juntar{" "}
              {formatCOP(result.inflationAdjustedGoalCop)} (
              {formatCOP(result.requiredMonthlyDepositRealCop)}/mes).
            </p>
          </div>
        </div>
      )}

      {/* CTAs contextuales */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-primary-foreground border border-secondary/15 p-4">
        <p className="font-canva-sans text-xs md:text-sm text-tertiary">
          <strong className="text-secondary">Tip Monopolombiano:</strong> superar la
          inflación es clave. Compara cuentas remuneradas y CDTs vigentes en Colombia o
          descarga tu tablero de metas.
        </p>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/calculadoras/calculadora-de-rentabilidad#cdt-vs-cuenta-remunerada"
            onClick={() =>
              trackEvent("savings_goal_cta_click", {
                context,
                target: "rentabilidad_cdt",
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
          >
            Comparar tasas EA hoy
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/recursos?producto=plantilla-finanzas-colombia#plantilla-finanzas-colombia"
            onClick={() =>
              trackEvent("product_cta_click", {
                product_id: "plantilla-finanzas-colombia",
                source: `savings_goal_${context}`,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-white px-4 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
          >
            Ver Plantilla PRO ($39.000)
          </Link>
        </div>
      </div>
    </section>
  );
}
