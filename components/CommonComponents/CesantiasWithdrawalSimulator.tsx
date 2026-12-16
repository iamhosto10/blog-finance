"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Home,
  Landmark,
  ShieldCheck,
} from "lucide-react";
import {
  CESANTIAS_PURPOSE_META,
  CESANTIAS_WITHDRAWAL_PRESETS,
  simulateCesantiasWithdrawal,
  type CesantiasWithdrawalPurpose,
} from "@/lib/cesantiasWithdrawalHelpers";
import { trackEvent } from "@/lib/gtag";
import type { ProfitabilityRatesMap } from "@/lib/profitabilityRanking";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface CesantiasWithdrawalSimulatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

const PURPOSES: Array<{
  id: CesantiasWithdrawalPurpose;
  icon: React.ReactNode;
}> = [
  { id: "vivienda", icon: <Home className="size-4" /> },
  { id: "educacion", icon: <GraduationCap className="size-4" /> },
  { id: "desempleo", icon: <Briefcase className="size-4" /> },
];

const HORIZON_PRESETS = [12, 24, 60, 120];

function parsePositiveCop(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

function parsePercent(raw: string, fallback: number): number {
  const num = Number(raw.replace(",", "."));
  return Number.isFinite(num) && num >= 0 ? num : fallback;
}

export default function CesantiasWithdrawalSimulator({
  profitability,
}: CesantiasWithdrawalSimulatorProps) {
  const [purpose, setPurpose] = useState<CesantiasWithdrawalPurpose>("vivienda");
  const [balanceInput, setBalanceInput] = useState("22,000,000");
  const [withdrawalInput, setWithdrawalInput] = useState("18,000,000");
  const [fundEaInput, setFundEaInput] = useState("7.5");
  const [loanEaInput, setLoanEaInput] = useState("12.5");
  const [horizonMonths, setHorizonMonths] = useState(120);
  const [expensesInput, setExpensesInput] = useState("3,000,000");

  const result = useMemo(
    () =>
      simulateCesantiasWithdrawal({
        purpose,
        cesantiasBalanceCop: parsePositiveCop(balanceInput),
        withdrawalAmountCop: parsePositiveCop(withdrawalInput),
        fundEaPercent: parsePercent(fundEaInput, 7.5),
        alternativeLoanEaPercent: parsePercent(loanEaInput, 12.5),
        horizonMonths,
        monthlyExpensesCop: parsePositiveCop(expensesInput),
        profitability: profitability ?? null,
      }),
    [
      purpose,
      balanceInput,
      withdrawalInput,
      fundEaInput,
      loanEaInput,
      horizonMonths,
      expensesInput,
      profitability,
    ],
  );

  function trackInteract(action: string, extra?: Record<string, unknown>) {
    trackEvent("cesantias_withdrawal_interact", {
      action,
      purpose,
      horizon_months: horizonMonths,
      ...extra,
    });
  }

  function handleCopChange(
    raw: string,
    setter: (val: string) => void,
    field: string,
  ) {
    if (!validarNumero(raw)) return;
    const normalized = convertStringtoNumber(raw);
    setter(normalized ? convertNumbertoString(normalized) : "");
    trackInteract("input_change", { field });
  }

  function applyPreset(presetId: string) {
    const preset = CESANTIAS_WITHDRAWAL_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setPurpose(preset.purpose);
    setBalanceInput(convertNumbertoString(preset.cesantiasBalanceCop));
    setWithdrawalInput(convertNumbertoString(preset.withdrawalAmountCop));
    setFundEaInput(String(preset.fundEaPercent));
    setLoanEaInput(String(preset.alternativeLoanEaPercent));
    setHorizonMonths(preset.horizonMonths);
    setExpensesInput(convertNumbertoString(preset.monthlyExpensesCop));
    trackInteract("preset_select", { preset_id: presetId, purpose: preset.purpose });
  }

  const purposeMeta = CESANTIAS_PURPOSE_META[purpose];

  return (
    <section
      id="simulador-retiro-cesantias"
      aria-labelledby="simulador-retiro-cesantias-titulo"
      className="rounded-3xl border border-secondary/20 bg-white p-5 md:p-8 shadow-lg space-y-6"
    >
      <div className="flex flex-col gap-2 border-b border-secondary/10 pb-4">
        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
          <ShieldCheck className="size-3.5" />
          Retiro Parcial o Total de Cesantías · Ley 50/1990
        </span>
        <h2
          id="simulador-retiro-cesantias-titulo"
          className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
        >
          Simulador de Retiro de Cesantías: Vivienda, Educación o Desempleo
        </h2>
        <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
          Compara cuánto ahorras en intereses de crédito o ganas en una cuenta remunerada EA en vivo frente a dejar tu saldo en el fondo de cesantías.
        </p>
      </div>

      {/* Presets rápidos */}
      <div className="space-y-2">
        <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
          Escenarios frecuentes en Colombia (1 clic)
        </p>
        <div className="flex flex-wrap gap-2">
          {CESANTIAS_WITHDRAWAL_PRESETS.map((preset) => (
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

      {/* Selector de causal legal */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {PURPOSES.map((item) => {
          const meta = CESANTIAS_PURPOSE_META[item.id];
          const active = purpose === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPurpose(item.id);
                if (item.id === "desempleo") {
                  setHorizonMonths(12);
                }
                trackInteract("purpose_select", { next_purpose: item.id });
              }}
              className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                active
                  ? "border-secondary bg-secondary text-white shadow-sm"
                  : "border-secondary/20 bg-tertiary-foreground text-secondary hover:bg-primary/20"
              }`}
            >
              {item.icon}
              <div>
                <p className="font-agrandir font-bold text-xs md:text-sm">
                  {meta.shortTitle}
                </p>
                <p
                  className={`font-canva-sans text-[11px] ${
                    active ? "text-white/85" : "text-tertiary/75"
                  }`}
                >
                  {item.id === "desempleo" ? "Retiro total" : "Retiro parcial o total"}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Entradas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="cesantias-saldo-fondo"
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Saldo actual en fondo (COP)
          </label>
          <input
            id="cesantias-saldo-fondo"
            type="text"
            inputMode="numeric"
            value={balanceInput}
            onChange={(e) =>
              handleCopChange(e.target.value, setBalanceInput, "balance")
            }
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cesantias-monto-retiro"
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Monto a retirar (COP)
          </label>
          <input
            id="cesantias-monto-retiro"
            type="text"
            inputMode="numeric"
            value={withdrawalInput}
            onChange={(e) =>
              handleCopChange(e.target.value, setWithdrawalInput, "withdrawal")
            }
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cesantias-tasa-fondo"
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Rentabilidad fondo (% EA)
          </label>
          <input
            id="cesantias-tasa-fondo"
            type="text"
            inputMode="decimal"
            value={fundEaInput}
            onChange={(e) => {
              setFundEaInput(e.target.value);
              trackInteract("fund_rate_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {purpose === "desempleo" ? (
          <div className="space-y-1.5">
            <label
              htmlFor="cesantias-gastos-mes"
              className="block text-xs font-agrandir font-bold uppercase text-tertiary"
            >
              Gastos básicos mensuales (COP)
            </label>
            <input
              id="cesantias-gastos-mes"
              type="text"
              inputMode="numeric"
              value={expensesInput}
              onChange={(e) =>
                handleCopChange(e.target.value, setExpensesInput, "expenses")
              }
              className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        ) : (
          <div className="space-y-1.5">
            <label
              htmlFor="cesantias-tasa-credito"
              className="block text-xs font-agrandir font-bold uppercase text-tertiary"
            >
              {purposeMeta.defaultLoanLabel}
            </label>
            <input
              id="cesantias-tasa-credito"
              type="text"
              inputMode="decimal"
              value={loanEaInput}
              onChange={(e) => {
                setLoanEaInput(e.target.value);
                trackInteract("loan_rate_change");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        )}
      </div>

      {/* Selector de horizonte */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-tertiary-foreground/80 border border-secondary/15 px-4 py-3">
        <span className="text-xs font-agrandir font-bold uppercase text-secondary">
          Horizonte de comparación ({horizonMonths} meses):
        </span>
        <div className="flex flex-wrap gap-1.5">
          {HORIZON_PRESETS.map((months) => (
            <button
              key={months}
              type="button"
              onClick={() => {
                setHorizonMonths(months);
                trackInteract("horizon_select", { horizon_months: months });
              }}
              className={`rounded-lg px-3 py-1 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                horizonMonths === months
                  ? "bg-secondary text-white"
                  : "bg-white border border-secondary/25 text-secondary hover:bg-primary/25"
              }`}
            >
              {months} meses ({months / 12} {months === 12 ? "año" : "años"})
            </button>
          ))}
        </div>
      </div>

      {/* Resultados */}
      {result ? (
        <div className="space-y-5">
          <div
            data-testid="cesantias-withdrawal-verdict"
            className="rounded-2xl border-2 border-primary bg-primary-foreground p-5 space-y-1.5"
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
              <CheckCircle2 className="size-4" />
              {purposeMeta.label}
            </div>
            <h3 className="font-agrandir font-bold text-lg md:text-xl text-secondary">
              {result.recommendationHeadline}
            </h3>
            <p className="font-canva-sans text-xs md:text-sm text-tertiary">
              {result.recommendationDetail}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-4 space-y-1">
              <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                Monto efectivo retirado
              </span>
              <p className="font-agrandir font-bold text-2xl text-tertiary">
                {formatCOP(result.withdrawalAmountCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/80">
                Te quedan en el fondo: <strong>{formatCOP(result.remainingInFundCop)}</strong>
              </p>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-4 space-y-1">
              <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                {purpose === "desempleo"
                  ? `En ${result.bestBankName} (${result.bestBankEaPercent.toFixed(2)}% EA)`
                  : `Intereses evitados (${result.alternativeLoanEaPercent.toFixed(1)}% EA)`}
              </span>
              <p
                data-testid="cesantias-withdrawal-advantage"
                className="font-agrandir font-bold text-2xl text-secondary"
              >
                {purpose === "desempleo"
                  ? `${result.monthsOfExpensesCovered} meses`
                  : formatCOP(result.avoidedLoanInterestCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/80">
                {purpose === "desempleo"
                  ? `Rendimiento neto estimado: ${formatCOP(result.remuneratedAccountNetGainCop)} en ${result.horizonMonths} meses.`
                  : `Cuota mensual evitada aprox.: ${formatCOP(result.monthlyInstallmentAvoidedCop)} / mes.`}
              </p>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-4 space-y-1">
              <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                {purpose === "desempleo"
                  ? "Si siguiera en fondo de cesantías"
                  : "Balance neto vs. dejar en fondo"}
              </span>
              <p className="font-agrandir font-bold text-2xl text-tertiary">
                {purpose === "desempleo"
                  ? formatCOP(result.fundProjectedGainCop)
                  : `${result.netAdvantageVsFundCop >= 0 ? "+" : ""}${formatCOP(
                      result.netAdvantageVsFundCop,
                    )}`}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/80">
                Rendimiento proyectado en fondo ({result.fundEaPercent}% EA):{" "}
                <strong>{formatCOP(result.fundProjectedGainCop)}</strong>.
              </p>
            </div>
          </div>

          {/* Requisitos legales + Puentes de conversión */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-secondary/15 bg-tertiary-foreground/80 p-4 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                <ClipboardList className="size-4" />
                Requisitos legales para retirar ({purposeMeta.shortTitle})
              </div>
              <ul className="space-y-1.5 text-xs font-canva-sans text-tertiary">
                {purposeMeta.requirements.map((req) => (
                  <li key={req} className="flex items-start gap-2">
                    <span className="font-bold text-secondary">•</span>
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-primary/15 p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <p className="font-agrandir font-bold text-sm md:text-base text-secondary">
                  Lleva tu decisión al siguiente nivel
                </p>
                <p className="font-canva-sans text-xs text-tertiary/85">
                  {purpose === "vivienda"
                    ? "Simula si conviene usar tus cesantías para comprar vivienda hoy o arrendar e invertir, y revisa los gastos ocultos de escrituración."
                    : "Compara cuentas remuneradas con tasas vigentes o agenda un Diagnóstico 1-a-1 para organizar tu liquidez y deudas."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {purpose === "vivienda" ? (
                  <>
                    <Link
                      href="/calculadoras/comprar-o-arrendar-vivienda"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
                    >
                      <Home className="size-3.5" />
                      Comprar vs. Arrendar Vivienda
                    </Link>
                    <Link
                      href="/recursos?producto=kit-comprador-vivienda#kit-comprador-vivienda"
                      onClick={() =>
                        trackEvent("product_cta_click", {
                          product_id: "kit-comprador-vivienda",
                          source: "simulador_retiro_cesantias",
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
                    >
                      Kit Comprador Vivienda ($39.000)
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href={`/calculadoras/${result.bestBankSlug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
                    >
                      <Landmark className="size-3.5" />
                      Ver {result.bestBankName} ({result.bestBankEaPercent.toFixed(2)}% EA)
                    </Link>
                    <Link
                      href="/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1"
                      onClick={() =>
                        trackEvent("product_cta_click", {
                          product_id: "diagnostico-financiero-1a1",
                          source: "simulador_retiro_cesantias",
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
                    >
                      Diagnóstico 1-a-1 ($110.000)
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/80">
          Ingresa tu saldo actual en el fondo de cesantías y el monto a retirar para comparar escenarios.
        </p>
      )}
    </section>
  );
}
