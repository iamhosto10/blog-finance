"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  FileSpreadsheet,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { getBankAffiliateConfig } from "@/lib/affiliates";
import {
  calculateEmergencyFundPlan,
  EMERGENCY_FUND_PRESETS,
  FOGAFIN_COVERAGE_LIMIT_COP,
} from "@/lib/emergencyFundFogafin";
import { trackEvent } from "@/lib/gtag";
import type { ProfitabilityRatesMap } from "@/lib/profitabilityRanking";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

const TARGET_MONTH_OPTIONS = [3, 6, 9, 12];

export default function EmergencyFundFogafinSimulator({
  profitability,
}: {
  profitability: Partial<ProfitabilityRatesMap> | null | undefined;
}) {
  const [expensesInput, setExpensesInput] = useState("4,000,000");
  const [targetMonths, setTargetMonths] = useState(6);
  const [currentSavingsInput, setCurrentSavingsInput] = useState("6,000,000");
  const [monthlyContributionInput, setMonthlyContributionInput] =
    useState("1,500,000");
  const [applyGmf4x1000, setApplyGmf4x1000] = useState(false);

  const monthlyEssentialExpensesCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(expensesInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [expensesInput]);

  const currentSavingsCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(currentSavingsInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [currentSavingsInput]);

  const monthlyContributionCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(monthlyContributionInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [monthlyContributionInput]);

  const plan = useMemo(
    () =>
      calculateEmergencyFundPlan({
        monthlyEssentialExpensesCop,
        targetMonths,
        currentSavingsCop,
        monthlyContributionCop,
        profitability,
        applyGmf4x1000,
      }),
    [
      monthlyEssentialExpensesCop,
      targetMonths,
      currentSavingsCop,
      monthlyContributionCop,
      profitability,
      applyGmf4x1000,
    ],
  );

  function trackInteract(
    action: string,
    extra?: Record<string, string | number | boolean>,
  ) {
    trackEvent("emergency_fund_fogafin_interact", {
      action,
      target_months: targetMonths,
      ...extra,
    });
  }

  function handleNumericChange(
    value: string,
    setter: (next: string) => void,
    action: string,
  ) {
    if (!validarNumero(value)) return;
    const normalized = convertStringtoNumber(value);
    setter(normalized ? convertNumbertoString(normalized) : "");
    trackInteract(action);
  }

  function applyPreset(presetId: string) {
    const preset = EMERGENCY_FUND_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setExpensesInput(convertNumbertoString(preset.monthlyEssentialExpensesCop));
    setTargetMonths(preset.targetMonths);
    setCurrentSavingsInput(convertNumbertoString(preset.currentSavingsCop));
    setMonthlyContributionInput(
      convertNumbertoString(preset.monthlyContributionCop),
    );
    trackInteract("preset_select", {
      preset_id: presetId,
      target_fund: preset.monthlyEssentialExpensesCop * preset.targetMonths,
    });
  }

  return (
    <section
      id="fondo-emergencia-fogafin"
      aria-labelledby="fondo-emergencia-fogafin-titulo"
      className="rounded-3xl border border-secondary/20 bg-white p-5 md:p-8 shadow-md space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-secondary/10 pb-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 text-secondary px-3 py-1 text-xs font-agrandir font-bold uppercase">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Fondo de Emergencia + Cobertura Fogafín ($50M / entidad)
          </span>
          <h2
            id="fondo-emergencia-fogafin-titulo"
            className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
          >
            Simula tu Fondo de Emergencia y diversifica por tope Fogafín
          </h2>
          <p className="font-canva-sans text-sm text-tertiary/85">
            En Colombia, el seguro de depósitos de <strong>Fogafín</strong> cubre hasta{" "}
            <strong>{formatCOP(FOGAFIN_COVERAGE_LIMIT_COP)} COP</strong> por depositante en cada banco vigilado. Cuando tu meta supera ese monto, sugerimos repartir el ahorro entre las cuentas mejor ubicadas del ranking.
          </p>
        </div>

        {plan && (
          <div className="rounded-2xl bg-primary-background text-background px-4 py-3 shrink-0 space-y-0.5">
            <p className="text-[11px] font-agrandir uppercase tracking-wide text-primary font-bold">
              Meta recomendada ({plan.targetMonths} meses)
            </p>
            <p
              data-testid="fogafin-target-fund"
              className="font-agrandir font-bold text-lg md:text-xl"
            >
              {formatCOP(plan.targetFundCop)}
            </p>
            <p className="font-canva-sans text-xs text-background/90">
              {plan.exceedsSingleFogafinLimit
                ? `Requiere ${plan.recommendedEntitiesCount} entidades para cobertura 100%`
                : "Cubierto 100% en 1 entidad (≤ $50M)"}
            </p>
          </div>
        )}
      </div>

      {/* Presets 1-clic */}
      <div className="space-y-2">
        <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
          Escenarios rápidos en Colombia (1 clic)
        </p>
        <div className="flex flex-wrap gap-2">
          {EMERGENCY_FUND_PRESETS.map((preset) => (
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <div className="space-y-1.5">
          <label
            htmlFor="fogafin-gastos-mensuales"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Gastos básicos mensuales (COP)
          </label>
          <input
            id="fogafin-gastos-mensuales"
            type="text"
            inputMode="numeric"
            value={expensesInput}
            onChange={(e) =>
              handleNumericChange(e.target.value, setExpensesInput, "expenses_change")
            }
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-agrandir font-bold text-secondary uppercase">
            Meses de cobertura
          </span>
          <div className="flex flex-wrap gap-1.5">
            {TARGET_MONTH_OPTIONS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setTargetMonths(m);
                  trackInteract("months_change", { target_months: m });
                }}
                className={`rounded-xl px-3 py-2.5 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                  targetMonths === m
                    ? "bg-secondary text-white"
                    : "border border-secondary/20 bg-primary-foreground text-tertiary hover:border-secondary"
                }`}
              >
                {m} meses
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="fogafin-ahorro-actual"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Ahorro actual disponible (COP)
          </label>
          <input
            id="fogafin-ahorro-actual"
            type="text"
            inputMode="numeric"
            value={currentSavingsInput}
            onChange={(e) =>
              handleNumericChange(
                e.target.value,
                setCurrentSavingsInput,
                "savings_change",
              )
            }
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="fogafin-aporte-mensual"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Aporte mensual proyectado (COP)
          </label>
          <input
            id="fogafin-aporte-mensual"
            type="text"
            inputMode="numeric"
            value={monthlyContributionInput}
            onChange={(e) =>
              handleNumericChange(
                e.target.value,
                setMonthlyContributionInput,
                "contribution_change",
              )
            }
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-secondary/15 bg-tertiary-foreground/60 px-4 py-2.5">
        <span className="text-xs font-canva-sans text-tertiary">
          Simular descuento de 4x1000 (0,4%) al retirar el fondo en 12 meses
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={applyGmf4x1000}
          onClick={() => {
            const next = !applyGmf4x1000;
            setApplyGmf4x1000(next);
            trackInteract("gmf_toggle", { apply_gmf: next });
          }}
          className={`rounded-xl px-3.5 py-1.5 text-xs font-agrandir font-bold transition-colors cursor-pointer ${
            applyGmf4x1000
              ? "bg-secondary text-white"
              : "border border-secondary/25 bg-white text-secondary"
          }`}
        >
          {applyGmf4x1000 ? "Con 4x1000 aplicado" : "Sin 4x1000 (cuenta exenta)"}
        </button>
      </div>

      {plan ? (
        <div className="space-y-4">
          {plan.exceedsSingleFogafinLimit && (
            <div
              data-testid="fogafin-diversification-alert"
              role="status"
              className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs md:text-sm font-canva-sans text-amber-900"
            >
              <ShieldAlert
                className="size-4 shrink-0 mt-0.5 text-amber-700"
                aria-hidden="true"
              />
              <p>
                <strong>Diversificación Fogafín activa:</strong> tu meta supera el límite de{" "}
                <strong>{formatCOP(FOGAFIN_COVERAGE_LIMIT_COP)}</strong> en un solo banco. Repartimos el capital en{" "}
                <strong>{plan.recommendedEntitiesCount} entidades</strong> para evitar dejar{" "}
                <strong>{formatCOP(plan.singleBankUnprotectedCop)}</strong> sin seguro de depósito.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-secondary/20 bg-primary-foreground p-4 space-y-1">
              <p className="text-[11px] font-agrandir font-bold uppercase text-secondary">
                Avance y brecha actual
              </p>
              <p className="font-agrandir font-bold text-2xl text-secondary">
                {plan.progressPercent.toFixed(1)}% cubierto
              </p>
              <p className="font-canva-sans text-xs text-tertiary/80">
                {plan.gapCop > 0
                  ? `Faltan ${formatCOP(plan.gapCop)}${
                      plan.estimatedMonthsToGoal !== null
                        ? ` (~${plan.estimatedMonthsToGoal} meses a ${formatCOP(plan.monthlyContributionCop)}/mes)`
                        : ""
                    }`
                  : "¡Meta de fondo de emergencia completada!"}
              </p>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-4 space-y-1">
              <p className="text-[11px] font-agrandir font-bold uppercase text-secondary">
                Capital protegido por Fogafín
              </p>
              <p className="font-agrandir font-bold text-2xl text-tertiary">
                {formatCOP(plan.totalFogafinProtectedCop)}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/80">
                {plan.fogafinProtectedPercent.toFixed(1)}% de cobertura en{" "}
                {plan.recommendedEntitiesCount}{" "}
                {plan.recommendedEntitiesCount === 1 ? "entidad" : "entidades"}
              </p>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-4 space-y-1">
              <p className="text-[11px] font-agrandir font-bold uppercase text-secondary">
                Ganancia neta anual del fondo
              </p>
              <p className="font-agrandir font-bold text-2xl text-tertiary">
                +{formatCOP(plan.totalEstimatedAnnualNetGainCop)}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/80">
                Rendimiento neto ponderado:{" "}
                <strong>{plan.weightedNetYieldPercent.toFixed(2)}% EA</strong>
              </p>
            </div>
          </div>

          {plan.allocations.length > 0 && (
            <div className="rounded-2xl border border-secondary/15 bg-tertiary-foreground/40 p-4 md:p-5 space-y-3">
              <h3 className="font-agrandir font-bold text-sm md:text-base text-secondary uppercase">
                Distribución sugerida (máximo $50M Fogafín por entidad)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {plan.allocations.map((item) => {
                  const affiliate = getBankAffiliateConfig(item.key);
                  return (
                    <div
                      key={item.key}
                      className="rounded-2xl border border-secondary/15 bg-white p-4 flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-block rounded-full bg-secondary/10 px-2 py-0.5 text-[10px] font-agrandir font-bold text-secondary">
                              #{item.rank} · {item.sharePercent.toFixed(0)}%
                            </span>
                            {item.isExempt4x1000Candidate && (
                              <span className="inline-block rounded-full bg-primary/30 px-2 py-0.5 text-[10px] font-agrandir font-bold text-secondary">
                                Sugerida exenta 4x1000
                              </span>
                            )}
                          </div>
                          <h4 className="font-agrandir font-bold text-base text-tertiary mt-1">
                            {item.label} ({item.topRateLabel} EA)
                          </h4>
                        </div>
                        <span className="font-agrandir font-bold text-base text-secondary shrink-0">
                          {formatCOP(item.allocatedCop)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-canva-sans text-tertiary/85 border-t border-secondary/10 pt-2">
                        <span>
                          Ganancia neta 12m:{" "}
                          <strong className="text-secondary">
                            +{formatCOP(item.estimatedAnnualNetGainCop)}
                          </strong>
                        </span>
                        <div className="flex items-center gap-2">
                          <Link
                            href={item.href}
                            className="font-agrandir font-bold text-secondary hover:underline"
                          >
                            Simular →
                          </Link>
                          {affiliate && (
                            <a
                              href={affiliate.url}
                              target="_blank"
                              rel="noopener noreferrer sponsored"
                              onClick={() =>
                                trackEvent("affiliate_click", {
                                  partner: item.key,
                                  placement: "fogafin_simulator",
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2 py-1 text-[11px] font-agrandir font-bold text-white hover:bg-secondary/90"
                            >
                              {affiliate.ctaLabel}
                              <ExternalLink className="size-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {plan.uncoveredOverflowCop > 0 && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs md:text-sm font-canva-sans text-amber-900"
            >
              <ShieldAlert
                className="size-4 shrink-0 mt-0.5 text-amber-700"
                aria-hidden="true"
              />
              <p>
                Los {formatCOP(plan.uncoveredOverflowCop)} excedentes superan la cobertura combinada de estas {plan.recommendedEntitiesCount} cuentas; evalúa CDTs en entidades adicionales vigiladas por Superfinanciera o FICs conservadores.
              </p>
            </div>
          )}

          <div className="rounded-2xl bg-secondary/5 border border-secondary/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
              Proyecta tus aportes mensuales en la{" "}
              <Link
                href="/calculadoras/calculadora-de-ahorro"
                className="font-agrandir font-bold text-secondary hover:underline"
              >
                Calculadora de Ahorro
              </Link>{" "}
              o lleva tus cuentas y control de 4x1000 en la{" "}
              <strong>Plantilla Maestra Finanzas PRO</strong>.
            </p>
            <Link
              href={
                plan.exceedsSingleFogafinLimit
                  ? "/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1"
                  : "/recursos?producto=plantilla-finanzas-colombia#plantilla-finanzas-colombia"
              }
              onClick={() =>
                trackEvent("product_cta_click", {
                  product_id: plan.exceedsSingleFogafinLimit
                    ? "diagnostico-financiero-1a1"
                    : "plantilla-finanzas-colombia",
                  source: "emergency_fund_fogafin_sim",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors shrink-0 self-start sm:self-auto"
            >
              <FileSpreadsheet className="size-3.5" aria-hidden="true" />
              {plan.exceedsSingleFogafinLimit
                ? "Diagnóstico 1-a-1 ($110.000 COP)"
                : "Plantilla PRO ($39.000 COP)"}
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/75">
          Ingresa tus gastos básicos mensuales para simular tu fondo de emergencia y cobertura Fogafín.
        </p>
      )}
    </section>
  );
}
