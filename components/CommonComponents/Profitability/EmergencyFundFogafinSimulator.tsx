"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  FileSpreadsheet,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import { getBankAffiliateConfig } from "@/lib/affiliates";
import {
  calculateEmergencyFundAndFogafinPlan,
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
  const [expensesInput, setExpensesInput] = useState("5,000,000");
  const [targetMonths, setTargetMonths] = useState(6);
  const [customCapitalInput, setCustomCapitalInput] = useState("");
  const [applyGmf4x1000, setApplyGmf4x1000] = useState(false);

  const monthlyExpensesCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(expensesInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [expensesInput]);

  const capitalToDistributeCop = useMemo(() => {
    if (!customCapitalInput.trim()) return undefined;
    const parsed = Number(convertStringtoNumber(customCapitalInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
  }, [customCapitalInput]);

  const plan = useMemo(
    () =>
      calculateEmergencyFundAndFogafinPlan({
        profitability,
        monthlyExpensesCop,
        targetMonths,
        capitalToDistributeCop,
        applyGmf4x1000,
      }),
    [
      profitability,
      monthlyExpensesCop,
      targetMonths,
      capitalToDistributeCop,
      applyGmf4x1000,
    ],
  );

  function trackInteract(action: string, extra?: Record<string, string | number | boolean>) {
    trackEvent("emergency_fund_sim_interact", {
      action,
      target_months: targetMonths,
      ...extra,
    });
  }

  function handleExpensesChange(value: string) {
    if (!validarNumero(value)) return;
    const normalized = convertStringtoNumber(value);
    setExpensesInput(normalized ? convertNumbertoString(normalized) : "");
    trackInteract("expenses_change");
  }

  function handleCustomCapitalChange(value: string) {
    if (!value.trim()) {
      setCustomCapitalInput("");
      return;
    }
    if (!validarNumero(value)) return;
    const normalized = convertStringtoNumber(value);
    setCustomCapitalInput(normalized ? convertNumbertoString(normalized) : "");
    trackInteract("capital_override_change");
  }

  function applyPreset(presetId: string) {
    const preset = EMERGENCY_FUND_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setExpensesInput(convertNumbertoString(preset.monthlyExpensesCop));
    setTargetMonths(preset.targetMonths);
    setCustomCapitalInput("");
    trackInteract("preset_select", {
      preset_id: presetId,
      recommended_fund: preset.monthlyExpensesCop * preset.targetMonths,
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
            Fondo de Emergencia + Cobertura Fogafín ($50M / banco)
          </span>
          <h2
            id="fondo-emergencia-fogafin-titulo"
            className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
          >
            Calcula tu Fondo de Emergencia y diversifica sin exceder Fogafín
          </h2>
          <p className="font-canva-sans text-sm text-tertiary/85">
            En Colombia el seguro de depósitos de <strong>Fogafín</strong> cubre hasta{" "}
            <strong>{formatCOP(FOGAFIN_COVERAGE_LIMIT_COP)} COP</strong> por depositante en cada entidad vigilada. Si tu meta o liquidez supera ese monto, repartimos tu capital entre las cuentas mejor ubicadas del ranking.
          </p>
        </div>

        {plan && (
          <div className="rounded-2xl bg-primary-background text-background px-4 py-3 shrink-0 space-y-0.5">
            <p className="text-[11px] font-agrandir uppercase tracking-wide text-primary font-bold">
              Meta sugerida ({plan.targetMonths} meses)
            </p>
            <p
              data-testid="emergency-fund-target"
              className="font-agrandir font-bold text-lg md:text-xl"
            >
              {formatCOP(plan.recommendedFundCop)}
            </p>
            <p className="font-canva-sans text-xs text-background/90">
              {plan.exceedsSingleBankFogafin
                ? `Requiere ${plan.entitiesNeededCount} cuentas para cobertura 100%`
                : "Cabe en 1 cuenta con cobertura Fogafín 100%"}
            </p>
          </div>
        )}
      </div>

      {/* Presets 1-clic */}
      <div className="space-y-2">
        <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
          Escenarios de hogar en Colombia (1 clic)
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
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-4 space-y-1.5">
          <label
            htmlFor="emergency-monthly-expenses"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Gastos básicos mensuales (COP)
          </label>
          <input
            id="emergency-monthly-expenses"
            type="text"
            inputMode="numeric"
            value={expensesInput}
            onChange={(e) => handleExpensesChange(e.target.value)}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="md:col-span-4 space-y-1.5">
          <span className="block text-xs font-agrandir font-bold text-secondary uppercase">
            Meses de tranquilidad
          </span>
          <div className="flex flex-wrap gap-2">
            {TARGET_MONTH_OPTIONS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setTargetMonths(m);
                  trackInteract("months_change", { target_months: m });
                }}
                className={`rounded-xl px-3.5 py-2.5 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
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

        <div className="md:col-span-4 space-y-1.5">
          <label
            htmlFor="emergency-custom-capital"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Capital a diversificar hoy (opcional)
          </label>
          <input
            id="emergency-custom-capital"
            type="text"
            inputMode="numeric"
            value={customCapitalInput}
            onChange={(e) => handleCustomCapitalChange(e.target.value)}
            placeholder={plan ? convertNumbertoString(plan.recommendedFundCop) : "30,000,000"}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-secondary/15 bg-tertiary-foreground/60 px-4 py-2.5">
        <span className="text-xs font-canva-sans text-tertiary">
          Descontar 4x1000 (0,4%) estimado en el retiro anual del fondo de emergencia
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

      {/* Resultado y distribución automática Fogafín */}
      {plan ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-secondary/20 bg-primary-foreground p-4 space-y-1">
              <p className="text-[11px] font-agrandir font-bold uppercase text-secondary">
                Capital distribuido en el plan
              </p>
              <p className="font-agrandir font-bold text-2xl text-secondary">
                {formatCOP(plan.targetCapitalCop)}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/80">
                Cubre <strong>{plan.monthsCoveredByCapital.toFixed(1)} meses</strong> de tus gastos básicos
              </p>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-4 space-y-1">
              <p className="text-[11px] font-agrandir font-bold uppercase text-secondary">
                Cobertura Fogafín del plan
              </p>
              <p
                data-testid="fogafin-protected-value"
                className="font-agrandir font-bold text-2xl text-tertiary"
              >
                {formatCOP(plan.totalProtectedByPlanCop)}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/80">
                {plan.exceedsSingleBankFogafin
                  ? `Evita dejar ${formatCOP(plan.singleBankUnprotectedCop)} sin seguro en 1 solo banco`
                  : "100% cubierto bajo el tope de $50M por banco"}
              </p>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-4 space-y-1">
              <p className="text-[11px] font-agrandir font-bold uppercase text-secondary">
                Ganancia neta anual estimada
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
            <div
              data-testid="fogafin-allocation-list"
              className="rounded-2xl border border-secondary/15 bg-tertiary-foreground/40 p-4 md:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-agrandir font-bold text-sm md:text-base text-secondary uppercase">
                  Distribución sugerida por entidad (máx. $50M Fogafín c/u)
                </h3>
                <span className="text-xs font-canva-sans text-tertiary/80">
                  {plan.entitiesNeededCount}{" "}
                  {plan.entitiesNeededCount === 1 ? "entidad" : "entidades"} según ranking EA hoy
                </span>
              </div>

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
                          <span className="inline-block rounded-full bg-secondary/10 px-2 py-0.5 text-[10px] font-agrandir font-bold text-secondary">
                            Tramo #{item.rank} · {item.sharePercent.toFixed(0)}% del fondo
                          </span>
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
                            onClick={() =>
                              trackEvent("fogafin_diversification_click", {
                                bank_key: item.key,
                                allocated_cop: item.allocatedCop,
                              })
                            }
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
              <ShieldAlert className="size-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
              <p>
                Tu capital supera los {formatCOP(plan.totalProtectedByPlanCop)} cubiertos por estas {plan.entitiesNeededCount} entidades. Los{" "}
                <strong>{formatCOP(plan.uncoveredOverflowCop)} restantes</strong> conviene diversificarlos en CDTs de otros bancos vigilados por Superfinanciera o FICs conservadores.
              </p>
            </div>
          )}

          <div className="rounded-2xl bg-secondary/5 border border-secondary/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
              {plan.exceedsSingleBankFogafin
                ? "¿Manejas más de $50M COP y quieres estructurar liquidez, CDTs y exención de 4x1000 sin errores?"
                : "Registra tus cajitas, presupuesto 50/30/20 y meta de fondo de emergencia en una sola hoja automatizada."}
            </p>
            <Link
              href={
                plan.exceedsSingleBankFogafin
                  ? "/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1"
                  : "/recursos?producto=plantilla-finanzas-colombia#plantilla-finanzas-colombia"
              }
              onClick={() =>
                trackEvent("product_cta_click", {
                  product_id: plan.exceedsSingleBankFogafin
                    ? "diagnostico-financiero-1a1"
                    : "plantilla-finanzas-colombia",
                  source: "emergency_fund_fogafin_sim",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors shrink-0 self-start sm:self-auto"
            >
              <FileSpreadsheet className="size-3.5" aria-hidden="true" />
              {plan.exceedsSingleBankFogafin
                ? "Diagnóstico 1-a-1 ($110.000 COP)"
                : "Plantilla Maestra PRO ($39.000 COP)"}
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/75">
          Ingresa tus gastos básicos mensuales para calcular tu fondo de emergencia y distribución Fogafín.
        </p>
      )}
    </section>
  );
}
