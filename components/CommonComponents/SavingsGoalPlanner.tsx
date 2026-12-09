"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, FileSpreadsheet, ShieldCheck, Target } from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import {
  calculateSavingsGoalPlan,
  INFLATION_IPC_PRESETS_CO,
  SAVINGS_GOAL_PRESETS,
} from "@/lib/savingsGoalPlanner";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

const MONTH_PRESETS = [12, 24, 36, 60];
const RATE_PRESETS = [8.5, 9.5, 10.5, 12.0];

export interface AppliedSavingsPlan {
  initialCapitalCop: number;
  years: number;
  annualYieldEaPercent: number;
  monthlyDepositCop: number;
}

interface SavingsGoalPlannerProps {
  context: "ahorro" | "inversion";
  onApplyPlan?: (plan: AppliedSavingsPlan) => void;
}

export default function SavingsGoalPlanner({
  context,
  onApplyPlan,
}: SavingsGoalPlannerProps) {
  const [targetInput, setTargetInput] = useState("15,000,000");
  const [initialInput, setInitialInput] = useState("1,500,000");
  const [months, setMonths] = useState(18);
  const [rateInput, setRateInput] = useState("9.5");
  const [inflationInput, setInflationInput] = useState("5.2");
  const [adjustForInflation, setAdjustForInflation] = useState(true);
  const [appliedNotice, setAppliedNotice] = useState(false);

  const targetAmountCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(targetInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [targetInput]);

  const initialCapitalCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(initialInput));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [initialInput]);

  const annualYieldEaPercent = useMemo(() => {
    const parsed = Number(rateInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 60) : 0;
  }, [rateInput]);

  const annualInflationPercent = useMemo(() => {
    const parsed = Number(inflationInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 40) : 0;
  }, [inflationInput]);

  const plan = useMemo(
    () =>
      calculateSavingsGoalPlan({
        targetAmountCop,
        initialCapitalCop,
        months,
        annualYieldEaPercent,
        annualInflationPercent,
        adjustTargetForInflation: adjustForInflation,
      }),
    [
      targetAmountCop,
      initialCapitalCop,
      months,
      annualYieldEaPercent,
      annualInflationPercent,
      adjustForInflation,
    ],
  );

  function trackInteraction(action: string, extra?: Record<string, unknown>) {
    trackEvent("savings_goal_planner_interact", {
      context,
      action,
      months,
      adjust_inflation: adjustForInflation,
      ...extra,
    });
  }

  function handleCopInput(value: string, setter: (v: string) => void) {
    if (!validarNumero(value)) return;
    const normalized = convertStringtoNumber(value);
    setter(normalized ? convertNumbertoString(normalized) : "");
    setAppliedNotice(false);
  }

  function handleRateInput(value: string, setter: (v: string) => void, max: number) {
    const cleaned = value.replace(",", ".");
    if (cleaned === "" || /^\d{0,2}(?:\.\d{0,2})?$/.test(cleaned)) {
      const numeric = Number(cleaned);
      if (cleaned === "" || (Number.isFinite(numeric) && numeric <= max)) {
        setter(cleaned);
        setAppliedNotice(false);
      }
    }
  }

  function applyPreset(presetId: string) {
    const preset = SAVINGS_GOAL_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setTargetInput(convertNumbertoString(preset.targetAmountCop));
    setInitialInput(convertNumbertoString(preset.initialCapitalCop));
    setMonths(preset.months);
    setRateInput(String(preset.annualYieldEaPercent));
    setInflationInput(String(preset.annualInflationPercent));
    setAppliedNotice(false);
    trackInteraction("preset_select", { preset_id: presetId });
  }

  function handleApplyToMainCalculator() {
    if (!plan || !onApplyPlan) return;
    const roundedYears = Math.max(1, Math.round(plan.months / 12));
    onApplyPlan({
      initialCapitalCop: plan.initialCapitalCop,
      years: roundedYears,
      annualYieldEaPercent: plan.annualYieldEaPercent,
      monthlyDepositCop: plan.requiredMonthlyDepositCop,
    });
    setAppliedNotice(true);
    trackEvent("savings_goal_apply_click", {
      context,
      months: plan.months,
      required_monthly_cop: plan.requiredMonthlyDepositCop,
    });
  }

  const realReturnPositive = (plan?.realAnnualReturnPercent ?? 0) >= 0;

  return (
    <section
      id="planificador-meta-ahorro"
      aria-labelledby="planificador-meta-titulo"
      className="rounded-2xl border border-secondary/20 bg-white p-5 md:p-6 shadow-md space-y-5"
    >
      <div className="flex flex-col gap-2 border-b border-secondary/10 pb-4">
        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
          <Target className="size-3.5" />
          Planificador inverso de meta + Inflación (IPC)
        </span>
        <h2
          id="planificador-meta-titulo"
          className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
        >
          ¿Cuánto ahorrar al mes para cumplir tu meta en pesos reales?
        </h2>
        <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
          Define cuánto quieres reunir hoy en COP, descuenta el impacto de la inflación colombiana (IPC) y descubre tu cuota mensual o quincenal exacta.
        </p>
      </div>

      {/* Presets 1-clic */}
      <div className="space-y-2">
        <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
          Escenarios rápidos en Colombia (1 clic)
        </p>
        <div className="flex flex-wrap gap-2">
          {SAVINGS_GOAL_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-1.5 text-xs font-agrandir font-bold text-secondary hover:bg-primary/25 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor={`goal-target-${context}`}
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Meta deseada (pesos hoy)
          </label>
          <input
            id={`goal-target-${context}`}
            type="text"
            inputMode="numeric"
            value={targetInput}
            onChange={(e) => {
              handleCopInput(e.target.value, setTargetInput);
              trackInteraction("target_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`goal-initial-${context}`}
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Ya tienes ahorrado (COP)
          </label>
          <input
            id={`goal-initial-${context}`}
            type="text"
            inputMode="numeric"
            value={initialInput}
            onChange={(e) => {
              handleCopInput(e.target.value, setInitialInput);
              trackInteraction("initial_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`goal-months-${context}`}
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Plazo (meses)
          </label>
          <input
            id={`goal-months-${context}`}
            type="number"
            min={1}
            max={360}
            value={months}
            onChange={(e) => {
              const next = Math.max(1, Math.min(360, Number(e.target.value) || 1));
              setMonths(next);
              setAppliedNotice(false);
              trackInteraction("months_change", { months: next });
            }}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="flex flex-wrap gap-1 pt-0.5">
            {MONTH_PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMonths(m);
                  setAppliedNotice(false);
                  trackInteraction("months_preset", { months: m });
                }}
                className={`rounded-lg px-2 py-0.5 text-[11px] font-agrandir font-bold cursor-pointer transition-colors ${
                  months === m
                    ? "bg-secondary text-white"
                    : "bg-primary/20 text-secondary hover:bg-primary/35"
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`goal-rate-${context}`}
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Rentabilidad (% EA)
          </label>
          <input
            id={`goal-rate-${context}`}
            type="text"
            inputMode="decimal"
            value={rateInput}
            onChange={(e) => {
              handleRateInput(e.target.value, setRateInput, 60);
              trackInteraction("rate_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="flex flex-wrap gap-1 pt-0.5">
            {RATE_PRESETS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRateInput(String(r));
                  setAppliedNotice(false);
                  trackInteraction("rate_preset", { rate_ea: r });
                }}
                className={`rounded-lg px-2 py-0.5 text-[11px] font-agrandir font-bold cursor-pointer transition-colors ${
                  Math.abs(annualYieldEaPercent - r) < 0.01
                    ? "bg-secondary text-white"
                    : "bg-primary/20 text-secondary hover:bg-primary/35"
                }`}
              >
                {r}%
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`goal-ipc-${context}`}
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Inflación IPC (% anual)
          </label>
          <input
            id={`goal-ipc-${context}`}
            type="text"
            inputMode="decimal"
            value={inflationInput}
            onChange={(e) => {
              handleRateInput(e.target.value, setInflationInput, 40);
              trackInteraction("ipc_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="flex flex-wrap gap-1 pt-0.5">
            {INFLATION_IPC_PRESETS_CO.map((ipc) => (
              <button
                key={ipc}
                type="button"
                onClick={() => {
                  setInflationInput(String(ipc));
                  setAppliedNotice(false);
                  trackInteraction("ipc_preset", { ipc });
                }}
                className={`rounded-lg px-2 py-0.5 text-[11px] font-agrandir font-bold cursor-pointer transition-colors ${
                  Math.abs(annualInflationPercent - ipc) < 0.01
                    ? "bg-secondary text-white"
                    : "bg-primary/20 text-secondary hover:bg-primary/35"
                }`}
              >
                {ipc}%
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Toggle ajuste IPC */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-tertiary-foreground/80 border border-secondary/15 px-4 py-3">
        <div className="space-y-0.5">
          <p className="text-xs md:text-sm font-agrandir font-bold text-secondary">
            Proteger poder adquisitivo frente a la inflación (IPC)
          </p>
          <p className="text-xs font-canva-sans text-tertiary/80">
            Ajusta la meta nominal futura para que al final compres lo mismo que hoy cuesta{" "}
            {formatCOP(targetAmountCop)}.
          </p>
        </div>
        <button
          id={`goal-ipc-switch-${context}`}
          type="button"
          role="switch"
          aria-checked={adjustForInflation}
          onClick={() => {
            const next = !adjustForInflation;
            setAdjustForInflation(next);
            setAppliedNotice(false);
            trackInteraction("ipc_toggle", { adjust_inflation: next });
          }}
          className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
            adjustForInflation
              ? "bg-secondary border-secondary"
              : "bg-white border-secondary/30"
          }`}
        >
          <span className="sr-only">Ajustar meta por inflación IPC</span>
          <span
            className={`inline-block size-5 transform rounded-full transition-transform ${
              adjustForInflation
                ? "translate-x-8 bg-primary"
                : "translate-x-1 bg-secondary/40"
            }`}
          />
        </button>
      </div>

      {/* Resultados */}
      {plan ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div
              data-testid="savings-goal-monthly-card"
              className="rounded-xl border-2 border-primary bg-primary-foreground p-4 space-y-1"
            >
              <p className="text-xs font-agrandir font-bold uppercase text-secondary/85">
                Aporte mensual necesario
              </p>
              <p
                data-testid="savings-goal-monthly"
                className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
              >
                {formatCOP(plan.requiredMonthlyDepositCop)} / mes
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                Equivale a{" "}
                <strong>{formatCOP(plan.requiredBiweeklyDepositCop)}</strong> por quincena durante{" "}
                {plan.months} meses.
              </p>
            </div>

            <div
              data-testid="savings-goal-target-card"
              className="rounded-xl border border-secondary/20 bg-tertiary-foreground p-4 space-y-1"
            >
              <p className="text-xs font-agrandir font-bold uppercase text-secondary/85">
                {plan.adjustTargetForInflation
                  ? "Meta ajustada por inflación (IPC)"
                  : "Meta nominal (sin ajuste IPC)"}
              </p>
              <p
                data-testid="savings-goal-adjusted-target"
                className="font-agrandir font-bold text-xl md:text-2xl text-tertiary"
              >
                {formatCOP(plan.inflationAdjustedTargetCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                {plan.adjustTargetForInflation
                  ? `+${formatCOP(plan.inflationErosionCop)} por inflación (${plan.annualInflationPercent.toFixed(1)}% anual)`
                  : `En poder de compra de hoy equivaldría a ${formatCOP(plan.projectedRealPurchasingPowerCop)}`}
              </p>
            </div>

            <div className="rounded-xl border border-secondary/20 bg-tertiary-foreground p-4 space-y-1">
              <p className="text-xs font-agrandir font-bold uppercase text-secondary/85">
                Rentabilidad real e intereses
              </p>
              <p
                className={`font-agrandir font-bold text-xl md:text-2xl ${
                  realReturnPositive ? "text-secondary" : "text-red-700"
                }`}
              >
                {plan.realAnnualReturnPercent >= 0 ? "+" : ""}
                {plan.realAnnualReturnPercent.toFixed(2)}% real / año
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                Ganas <strong>{formatCOP(plan.projectedInterestEarnedCop)}</strong> en intereses
                compuestos.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-secondary/20 bg-primary/15 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="size-5 text-secondary shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-agrandir font-bold text-sm text-secondary">
                  {plan.goalAlreadyCoveredByInitial
                    ? "¡Tu capital inicial ya alcanza para esta meta sin aportes mensuales adicionales!"
                    : `Ahorrando ${formatCOP(plan.requiredMonthlyDepositCop)}/mes al ${plan.annualYieldEaPercent}% EA reúnes ${formatCOP(plan.projectedNominalBalanceCop)} en ${plan.months} meses.`}
                </p>
                <p className="font-canva-sans text-xs text-tertiary/85">
                  {realReturnPositive
                    ? "Tu tasa EA supera al IPC estimado: tu ahorro sí gana poder adquisitivo real."
                    : "Atención: tu tasa EA está por debajo de la inflación IPC. Evalúa cuentas remuneradas o CDTs con mayor rendimiento."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onApplyPlan && (
                <button
                  type="button"
                  onClick={handleApplyToMainCalculator}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/90 transition-colors cursor-pointer"
                >
                  <Calculator className="size-3.5" />
                  {appliedNotice
                    ? "Plan cargado arriba ✓"
                    : "Cargar en tabla y gráfico"}
                </button>
              )}
              <Link
                href="/calculadoras/calculadora-de-rentabilidad"
                className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-3.5 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
              >
                Ver bancos con mayor EA
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href="/recursos?producto=plantilla-finanzas-colombia#plantilla-finanzas-colombia"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "plantilla-finanzas-colombia",
                    source: `savings_goal_planner_${context}`,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
              >
                <FileSpreadsheet className="size-3.5" />
                Plantilla Finanzas PRO
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/80">
          Ingresa una meta en COP y un plazo mayor a 0 meses para calcular tu plan de ahorro real.
        </p>
      )}
    </section>
  );
}
