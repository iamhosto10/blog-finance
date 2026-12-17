"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Landmark,
  PiggyBank,
  Wallet,
} from "lucide-react";
import {
  BUDGET_50_30_20_PRESETS,
  BUDGET_RULES,
  calculateBudget503020,
  GMF_EXEMPT_CAP_2026_COP,
  type BudgetPayFrequency,
  type BudgetRuleId,
} from "@/lib/budget503020Helpers";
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

interface Budget503020CalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function Budget503020Calculator({
  profitability,
}: Budget503020CalculatorProps) {
  const [incomeInput, setIncomeInput] = useState("2,000,000");
  const [payFrequency, setPayFrequency] =
    useState<BudgetPayFrequency>("quincenal");
  const [ruleId, setRuleId] = useState<BudgetRuleId>("50_30_20");
  const [customNeedsPct, setCustomNeedsPct] = useState("50");
  const [customWantsPct, setCustomWantsPct] = useState("30");
  const [customSavingsPct, setCustomSavingsPct] = useState("20");
  const [actualNeedsInput, setActualNeedsInput] = useState("2,050,000");
  const [actualWantsInput, setActualWantsInput] = useState("1,100,000");
  const [actualDebtInput, setActualDebtInput] = useState("350,000");
  const [hasHighInterestDebt, setHasHighInterestDebt] = useState(true);

  const topBank = useMemo(() => {
    const ranked = rankProfitabilityBanks({
      profitability,
      capitalCop: 5_000_000,
      months: 12,
      applyGmf4x1000: false,
    });
    return ranked[0] ?? null;
  }, [profitability]);

  const topBankEaPercent = topBank ? topBank.topRateDecimal * 100 : 9.5;

  const result = useMemo(
    () =>
      calculateBudget503020({
        netIncomeCop: parseCopInput(incomeInput),
        payFrequency,
        ruleId,
        customNeedsPct: Number(customNeedsPct) || 50,
        customWantsPct: Number(customWantsPct) || 30,
        customSavingsPct: Number(customSavingsPct) || 20,
        actualNeedsMonthlyCop: parseCopInput(actualNeedsInput),
        actualWantsMonthlyCop: parseCopInput(actualWantsInput),
        actualDebtPaymentMonthlyCop: parseCopInput(actualDebtInput),
        hasHighInterestDebt,
        accountEaPercent: topBankEaPercent,
      }),
    [
      incomeInput,
      payFrequency,
      ruleId,
      customNeedsPct,
      customWantsPct,
      customSavingsPct,
      actualNeedsInput,
      actualWantsInput,
      actualDebtInput,
      hasHighInterestDebt,
      topBankEaPercent,
    ],
  );

  function trackInteract(action: string, extra?: Record<string, unknown>) {
    trackEvent("budget_50_30_20_interact", {
      action,
      pay_frequency: payFrequency,
      rule_id: ruleId,
      monthly_income_cop: result?.monthlyIncomeCop ?? 0,
      ...extra,
    });
  }

  function handleCopChange(
    raw: string,
    setter: (val: string) => void,
    action: string,
  ) {
    if (!validarNumero(raw)) return;
    const cleaned = convertStringtoNumber(raw);
    setter(cleaned ? convertNumbertoString(cleaned) : "");
    trackInteract(action);
  }

  function applyPreset(presetId: string) {
    const preset = BUDGET_50_30_20_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setIncomeInput(convertNumbertoString(String(preset.netIncomeCop)));
    setPayFrequency(preset.payFrequency);
    setRuleId(preset.ruleId);
    setActualNeedsInput(
      convertNumbertoString(String(preset.actualNeedsMonthlyCop)),
    );
    setActualWantsInput(
      convertNumbertoString(String(preset.actualWantsMonthlyCop)),
    );
    setActualDebtInput(
      preset.actualDebtPaymentMonthlyCop > 0
        ? convertNumbertoString(String(preset.actualDebtPaymentMonthlyCop))
        : "0",
    );
    setHasHighInterestDebt(preset.hasHighInterestDebt);
    trackInteract("apply_preset", { preset_id: preset.id });
  }

  return (
    <section
      aria-labelledby="simulador-presupuesto-titulo"
      className="bg-cream border-2 border-quaternary rounded-2xl p-6 md:p-8 shadow-sm space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-primary/25 text-secondary font-agrandir font-bold text-xs px-3 py-1 rounded-full">
            <Wallet className="w-4 h-4" />
            <span>Presupuesto Colombia 2026 · Quincenal o Mensual</span>
          </div>
          <h2
            id="simulador-presupuesto-titulo"
            className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
          >
            Calculadora de Presupuesto 50/30/20 y Reparto en Cajitas
          </h2>
          <p className="text-sm md:text-base text-tertiary font-canva-sans">
            Divide tu ingreso neto quincenal o mensual entre necesidades, estilo
            de vida y ahorro/deudas, detecta fugas frente a tu gasto real y
            proyecta tus cajitas en la cuenta remunerada líder de hoy.
          </p>
        </div>

        <div className="bg-white border border-quaternary/70 rounded-xl px-4 py-3 text-xs font-canva-sans text-tertiary shrink-0 space-y-0.5">
          <p className="font-agrandir font-bold text-secondary">
            Tope exento 4x1000 (350 UVT)
          </p>
          <p>{formatCOP(GMF_EXEMPT_CAP_2026_COP)} / mes</p>
        </div>
      </div>

      {/* Presets 1-clic */}
      <div className="flex flex-wrap gap-2">
        {BUDGET_50_30_20_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset.id)}
            className="text-xs font-agrandir font-bold px-3 py-1.5 rounded-full border border-quaternary bg-white text-secondary hover:bg-beige transition-colors"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Controles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-white border border-quaternary/60 rounded-xl p-4 md:p-5">
        <div className="space-y-1.5">
          <label
            htmlFor="budget-frecuencia"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            ¿Cómo recibes tu ingreso?
          </label>
          <select
            id="budget-frecuencia"
            value={payFrequency}
            onChange={(e) => {
              const next = e.target.value as BudgetPayFrequency;
              setPayFrequency(next);
              trackInteract("change_frequency", { pay_frequency: next });
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            <option value="quincenal">Quincenal (cada 15 días)</option>
            <option value="mensual">Mensual (1 pago al mes)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="budget-ingreso"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            {payFrequency === "quincenal"
              ? "Ingreso neto por quincena (COP)"
              : "Ingreso neto mensual (COP)"}
          </label>
          <input
            id="budget-ingreso"
            type="text"
            inputMode="numeric"
            value={incomeInput}
            onChange={(e) =>
              handleCopChange(e.target.value, setIncomeInput, "edit_income")
            }
            placeholder="2,000,000"
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="budget-regla"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Regla de distribución
          </label>
          <select
            id="budget-regla"
            value={ruleId}
            onChange={(e) => {
              const next = e.target.value as BudgetRuleId;
              setRuleId(next);
              trackInteract("change_rule", { rule_id: next });
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            <option value="50_30_20">{BUDGET_RULES["50_30_20"].label}</option>
            <option value="60_20_20">{BUDGET_RULES["60_20_20"].label}</option>
            <option value="50_20_30">{BUDGET_RULES["50_20_30"].label}</option>
            <option value="personalizado">Personalizado (% propio)</option>
          </select>
        </div>

        {ruleId === "personalizado" && (
          <>
            <div className="space-y-1.5">
              <label
                htmlFor="budget-pct-needs"
                className="block text-xs font-agrandir font-bold text-secondary uppercase"
              >
                % Necesidades
              </label>
              <input
                id="budget-pct-needs"
                type="number"
                min={10}
                max={85}
                value={customNeedsPct}
                onChange={(e) => {
                  setCustomNeedsPct(e.target.value);
                  trackInteract("edit_custom_pct");
                }}
                className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="budget-pct-wants"
                className="block text-xs font-agrandir font-bold text-secondary uppercase"
              >
                % Estilo de vida
              </label>
              <input
                id="budget-pct-wants"
                type="number"
                min={5}
                max={60}
                value={customWantsPct}
                onChange={(e) => {
                  setCustomWantsPct(e.target.value);
                  trackInteract("edit_custom_pct");
                }}
                className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="budget-pct-savings"
                className="block text-xs font-agrandir font-bold text-secondary uppercase"
              >
                % Ahorro y deudas
              </label>
              <input
                id="budget-pct-savings"
                type="number"
                min={5}
                max={70}
                value={customSavingsPct}
                onChange={(e) => {
                  setCustomSavingsPct(e.target.value);
                  trackInteract("edit_custom_pct");
                }}
                className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary"
              />
            </div>
          </>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="budget-real-needs"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Tu gasto mensual en necesidades
          </label>
          <input
            id="budget-real-needs"
            type="text"
            inputMode="numeric"
            value={actualNeedsInput}
            onChange={(e) =>
              handleCopChange(
                e.target.value,
                setActualNeedsInput,
                "edit_actual_needs",
              )
            }
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="budget-real-wants"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Tu gasto mensual en estilo de vida
          </label>
          <input
            id="budget-real-wants"
            type="text"
            inputMode="numeric"
            value={actualWantsInput}
            onChange={(e) =>
              handleCopChange(
                e.target.value,
                setActualWantsInput,
                "edit_actual_wants",
              )
            }
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="budget-real-debt"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Cuotas mensuales de deudas (COP)
          </label>
          <input
            id="budget-real-debt"
            type="text"
            inputMode="numeric"
            value={actualDebtInput}
            onChange={(e) =>
              handleCopChange(
                e.target.value,
                setActualDebtInput,
                "edit_actual_debt",
              )
            }
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-sm font-canva-sans text-secondary cursor-pointer">
        <input
          type="checkbox"
          checked={hasHighInterestDebt}
          onChange={(e) => {
            setHasHighInterestDebt(e.target.checked);
            trackInteract("toggle_high_debt", { enabled: e.target.checked });
          }}
          className="h-4 w-4 rounded border-quaternary text-secondary focus:ring-secondary"
        />
        <span>
          Tengo tarjeta o crédito con tasa superior al 15% EA (priorizar abono
          extra en el reparto de cajitas)
        </span>
      </label>

      {result && (
        <div className="space-y-5">
          {result.exceedsGmfExemptCap && (
            <div
              data-testid="budget-gmf-alert"
              className="rounded-xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3"
            >
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs md:text-sm font-canva-sans text-amber-950 space-y-1">
                <p>
                  Tu ingreso mensual ({formatCOP(result.monthlyIncomeCop)})
                  supera el tope exento del{" "}
                  <strong>
                    4x1000 (350 UVT = {formatCOP(result.gmfExemptCapCop)})
                  </strong>
                  . Si mueves todo desde una sola cuenta marcada exenta, el
                  excedente pagará GMF del 0,4%.
                </p>
                <Link
                  href="/calculadoras/4x1000"
                  className="inline-flex items-center gap-1 font-agrandir font-bold text-secondary underline"
                >
                  Simular impacto en la Calculadora 4x1000
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}

          {/* 3 Bloques 50/30/20 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-quaternary bg-white p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-agrandir font-bold uppercase text-tertiary">
                  Necesidades ({result.rulePct.needs}%)
                </span>
                <span
                  className={`text-[11px] font-agrandir font-bold px-2 py-0.5 rounded-full ${
                    result.needs.withinTarget
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  Actual: {result.needs.actualPctOfIncome}%
                </span>
              </div>
              <p
                data-testid="budget-needs-target"
                className="text-2xl font-agrandir font-bold text-secondary"
              >
                {formatCOP(result.needs.monthlyTargetCop)}
                <span className="text-xs font-canva-sans font-normal text-tertiary">
                  /mes
                </span>
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Por quincena:{" "}
                <strong>{formatCOP(result.needs.biweeklyTargetCop)}</strong> ·{" "}
                {result.needs.deltaMonthlyCop >= 0
                  ? `Dentro del tope (${formatCOP(result.needs.deltaMonthlyCop)} de margen)`
                  : `Excedido en ${formatCOP(Math.abs(result.needs.deltaMonthlyCop))}`}
              </p>
            </div>

            <div className="rounded-xl border border-quaternary bg-white p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-agrandir font-bold uppercase text-tertiary">
                  Estilo de vida ({result.rulePct.wants}%)
                </span>
                <span
                  className={`text-[11px] font-agrandir font-bold px-2 py-0.5 rounded-full ${
                    result.wants.withinTarget
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  Actual: {result.wants.actualPctOfIncome}%
                </span>
              </div>
              <p
                data-testid="budget-wants-target"
                className="text-2xl font-agrandir font-bold text-secondary"
              >
                {formatCOP(result.wants.monthlyTargetCop)}
                <span className="text-xs font-canva-sans font-normal text-tertiary">
                  /mes
                </span>
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Por quincena:{" "}
                <strong>{formatCOP(result.wants.biweeklyTargetCop)}</strong> ·{" "}
                {result.wants.deltaMonthlyCop >= 0
                  ? `Margen disponible de ${formatCOP(result.wants.deltaMonthlyCop)}`
                  : `Excedido en ${formatCOP(Math.abs(result.wants.deltaMonthlyCop))}`}
              </p>
            </div>

            <div className="rounded-xl border-2 border-secondary bg-primary/15 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                  Ahorro y Deudas ({result.rulePct.savings}%)
                </span>
                <span className="text-[11px] font-agrandir font-bold px-2 py-0.5 rounded-full bg-white text-secondary">
                  Meta quincenal
                </span>
              </div>
              <p
                data-testid="budget-savings-target"
                className="text-2xl font-agrandir font-bold text-secondary"
              >
                {formatCOP(result.savingsAndDebt.monthlyTargetCop)}
                <span className="text-xs font-canva-sans font-normal text-secondary">
                  /mes
                </span>
              </p>
              <p className="text-xs font-canva-sans text-secondary">
                Aparta apenas te paguen:{" "}
                <strong>
                  {formatCOP(result.savingsAndDebt.biweeklyTargetCop)}/quincena
                </strong>
                .
              </p>
            </div>
          </div>

          {/* Reparto en cajitas + Proyección en cuenta líder */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-quaternary bg-white p-5 space-y-3">
              <div className="flex items-center gap-2 text-secondary font-agrandir font-bold text-base">
                <PiggyBank className="w-5 h-5" />
                <h3>Reparto automático cada quincena en cajitas</h3>
              </div>
              <dl className="divide-y divide-quaternary/40 text-sm font-canva-sans">
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-tertiary">
                    Cajita 1 · Fondo de emergencia líquido
                  </dt>
                  <dd className="font-bold text-secondary text-right">
                    {formatCOP(result.cajitasAllocation.emergencyBiweeklyCop)}
                    /qna{" "}
                    <span className="text-xs font-normal text-tertiary">
                      ({formatCOP(result.cajitasAllocation.emergencyMonthlyCop)}
                      /mes)
                    </span>
                  </dd>
                </div>
                {result.cajitasAllocation.debtExtraMonthlyCop > 0 && (
                  <div className="py-2 flex justify-between gap-2">
                    <dt className="text-tertiary">
                      Cajita 2 · Abono extra deuda cara (Avalancha)
                    </dt>
                    <dd className="font-bold text-secondary text-right">
                      {formatCOP(result.cajitasAllocation.debtExtraBiweeklyCop)}
                      /qna{" "}
                      <span className="text-xs font-normal text-tertiary">
                        ({formatCOP(result.cajitasAllocation.debtExtraMonthlyCop)}
                        /mes)
                      </span>
                    </dd>
                  </div>
                )}
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-tertiary">
                    Cajita {result.cajitasAllocation.debtExtraMonthlyCop > 0 ? "3" : "2"}{" "}
                    · Metas / CDT / Inversión
                  </dt>
                  <dd className="font-bold text-secondary text-right">
                    {formatCOP(result.cajitasAllocation.investmentBiweeklyCop)}
                    /qna{" "}
                    <span className="text-xs font-normal text-tertiary">
                      (
                      {formatCOP(result.cajitasAllocation.investmentMonthlyCop)}
                      /mes)
                    </span>
                  </dd>
                </div>
              </dl>

              <div className="rounded-lg bg-beige/60 p-3 text-xs font-canva-sans text-secondary flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                <span>
                  Saldo real libre hoy tras tus gastos ingresados:{" "}
                  <strong>{formatCOP(result.actualRemainingCashCop)}/mes</strong>
                  {result.actualRemainingCashCop < 0
                    ? " (déficit mensual: recorta estilo de vida o reestructura deudas)."
                    : " (listo para automatizar tus cajitas el día de pago)."}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-secondary/25 bg-white p-5 space-y-4">
              <div className="flex items-center gap-2 text-secondary font-agrandir font-bold text-base">
                <Landmark className="w-5 h-5" />
                <h3>Proyección a 12 meses en cuenta remunerada</h3>
              </div>
              <div
                data-testid="budget-12m-projection"
                className="rounded-xl bg-primary-foreground border border-secondary/20 p-4 space-y-1.5"
              >
                <p className="text-xs font-agrandir font-bold uppercase text-tertiary">
                  {topBank?.label ?? "Cuenta remunerada líder"} (
                  {result.accountNetEaPercent}% EA neta)
                </p>
                <p className="text-2xl font-agrandir font-bold text-secondary">
                  {formatCOP(result.projected12MonthsBalanceCop)}
                </p>
                <p className="text-xs font-canva-sans text-tertiary">
                  Aportes:{" "}
                  {formatCOP(result.projected12MonthsContributionsCop)} +{" "}
                  <strong>
                    {formatCOP(result.projected12MonthsInterestCop)} en
                    rendimientos netos
                  </strong>{" "}
                  en 1 año sin tocar tus cajitas.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Link
                  href="/calculadoras/calculadora-de-rentabilidad"
                  onClick={() =>
                    trackInteract("cross_click", {
                      target: "calculadora-de-rentabilidad",
                    })
                  }
                  className="inline-flex items-center justify-between gap-2 rounded-xl border border-secondary/25 bg-primary-foreground px-3.5 py-2.5 text-xs font-agrandir font-bold text-secondary hover:border-secondary transition-colors"
                >
                  <span>Comparar tasas EA hoy</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
                <Link
                  href="/calculadoras/calculadora-de-credito#planificador-salida-deudas"
                  onClick={() =>
                    trackInteract("cross_click", {
                      target: "planificador-salida-deudas",
                    })
                  }
                  className="inline-flex items-center justify-between gap-2 rounded-xl border border-secondary/25 bg-primary-foreground px-3.5 py-2.5 text-xs font-agrandir font-bold text-secondary hover:border-secondary transition-colors"
                >
                  <span>Plan salida de deudas</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
              </div>

              <Link
                href="/recursos#plantilla-finanzas-colombia"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "plantilla-finanzas-colombia",
                    source: "budget_50_30_20_calculator",
                  })
                }
                className="inline-flex w-full items-center justify-between gap-2 rounded-xl bg-secondary px-4 py-3 text-xs md:text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
              >
                <span>
                  Llevar Plantilla Maestra Finanzas PRO ($39.000 COP)
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
