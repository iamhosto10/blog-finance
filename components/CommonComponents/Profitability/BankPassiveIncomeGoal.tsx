"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Scale, Sparkles, Target } from "lucide-react";
import { getBankAffiliateConfig } from "@/lib/affiliates";
import {
  calculateRequiredCapitalForMonthlyIncome,
  MONTHLY_GOAL_PRESETS_COP,
  resolveSelectedAnnualRate,
} from "@/lib/bankPassiveIncomeGoal";
import { trackEvent } from "@/lib/gtag";
import type { ProfitabilityBankKey } from "@/lib/profitabilityCopy";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface BankPassiveIncomeGoalProps {
  bankKey: ProfitabilityBankKey;
  bankDisplayName: string;
  profitabilityData: number[] | undefined;
  selectedRateIndex: number;
}

function formatPresetShort(amountCop: number): string {
  if (amountCop >= 1_000_000) {
    const millions = amountCop / 1_000_000;
    return `$${millions % 1 === 0 ? millions : millions.toFixed(1)}M/mes`;
  }
  return `$${Math.round(amountCop / 1_000)} mil/mes`;
}

export default function BankPassiveIncomeGoal({
  bankKey,
  bankDisplayName,
  profitabilityData,
  selectedRateIndex,
}: BankPassiveIncomeGoalProps) {
  const [goalInput, setGoalInput] = useState("500,000");

  const activeRate = useMemo(
    () => resolveSelectedAnnualRate(profitabilityData, selectedRateIndex),
    [profitabilityData, selectedRateIndex],
  );

  const monthlyNetGoalCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(goalInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [goalInput]);

  const result = useMemo(() => {
    if (!activeRate || monthlyNetGoalCop <= 0) return null;
    return calculateRequiredCapitalForMonthlyIncome({
      monthlyNetGoalCop,
      annualRateDecimal: activeRate,
    });
  }, [activeRate, monthlyNetGoalCop]);

  const affiliate = getBankAffiliateConfig(bankKey);

  if (!activeRate) return null;

  function handleGoalInputChange(value: string) {
    if (!validarNumero(value)) return;
    const normalized = convertStringtoNumber(value);
    setGoalInput(normalized ? convertNumbertoString(normalized) : "");
  }

  function handlePresetSelect(presetCop: number) {
    setGoalInput(convertNumbertoString(presetCop));
    trackEvent("bank_passive_goal_interact", {
      bank_key: bankKey,
      monthly_goal_cop: presetCop,
      rate_percent: Number((activeRate! * 100).toFixed(2)),
    });
  }

  return (
    <section
      id="meta-ingreso-mensual"
      aria-labelledby="meta-ingreso-mensual-titulo"
      className="rounded-2xl border-2 border-secondary/15 bg-white p-5 md:p-6 shadow-sm space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-secondary/10 pb-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <Target className="size-3.5" />
            Calculadora inversa de meta
          </span>
          <h2
            id="meta-ingreso-mensual-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            ¿Cuánto necesito en {bankDisplayName} para ganar un ingreso mensual?
          </h2>
          <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
            Calcula el saldo exacto requerido al{" "}
            <strong>{(activeRate * 100).toFixed(2)}% EA</strong> descontando retención en la
            fuente (7% sobre el tope diario UVT).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 space-y-3">
          <label
            htmlFor={`bank-goal-input-${bankKey}`}
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Meta neta mensual que quieres recibir (COP)
          </label>
          <div className="flex items-center gap-2 rounded-xl border-2 border-secondary/20 bg-background px-3 py-2.5 focus-within:border-secondary">
            <span className="font-agrandir font-bold text-secondary">$</span>
            <input
              id={`bank-goal-input-${bankKey}`}
              type="text"
              inputMode="numeric"
              value={goalInput}
              onChange={(e) => handleGoalInputChange(e.target.value)}
              placeholder="500,000"
              className="w-full bg-transparent font-agrandir font-bold text-tertiary outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Metas mensuales rápidas">
            {MONTHLY_GOAL_PRESETS_COP.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handlePresetSelect(preset)}
                className={`rounded-lg px-2.5 py-1 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                  monthlyNetGoalCop === preset
                    ? "bg-secondary text-white"
                    : "bg-secondary/10 text-secondary hover:bg-secondary/20"
                }`}
              >
                {formatPresetShort(preset)}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          {result ? (
            <div className="rounded-2xl bg-primary-foreground border border-secondary/15 p-4 md:p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                  Capital necesario en {bankDisplayName}
                </span>
                <span
                  data-testid="bank-goal-capital"
                  className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
                >
                  {formatCOP(result.requiredCapitalCop)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs font-canva-sans">
                <div className="rounded-xl bg-white p-3 border border-secondary/10">
                  <p className="text-tertiary/75">Interés bruto / mes</p>
                  <p className="font-agrandir font-bold text-sm text-tertiary mt-0.5">
                    {formatCOP(result.monthlyGrossInterestCop)}
                  </p>
                </div>

                <div
                  data-testid="bank-goal-retention"
                  className="rounded-xl bg-white p-3 border border-secondary/10"
                >
                  <p className="text-tertiary/75">Retención estimada (7%)</p>
                  <p className="font-agrandir font-bold text-sm text-tertiary mt-0.5">
                    {result.retentionApplied
                      ? `${formatCOP(result.monthlyRetentionCop)} / mes`
                      : "$0 (bajo tope UVT)"}
                  </p>
                </div>

                <div className="rounded-xl bg-white p-3 border border-secondary/10">
                  <p className="text-tertiary/75">4x1000 al trasladar (0,4%)</p>
                  <p className="font-agrandir font-bold text-sm text-tertiary mt-0.5">
                    {formatCOP(result.gmf4x1000EntryCop)} ({result.daysToRecoverGmf} días)
                  </p>
                </div>
              </div>

              <p className="font-canva-sans text-xs text-tertiary/80 leading-relaxed">
                Con ese saldo al <strong>{result.annualRatePercent.toFixed(2)}% EA</strong>{" "}
                generarías aproximadamente{" "}
                <strong>{formatCOP(result.annualNetProjectionCop)} netos al año</strong>. Si
                trasladas desde una cuenta marcada exenta de 4x1000 (tope 350 UVT), evitas pagar{" "}
                {formatCOP(result.gmf4x1000EntryCop)} de entrada.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-primary-foreground border border-secondary/15 p-4 text-sm font-canva-sans text-tertiary/80">
              Ingresa una meta mensual mayor a $0 COP para calcular el capital requerido en{" "}
              {bankDisplayName}.
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        {affiliate && (
          <a
            href={affiliate.url}
            target="_blank"
            rel="noopener noreferrer sponsored nofollow"
            onClick={() =>
              trackEvent("affiliate_click", {
                item_type: "savings_account",
                item_name: bankDisplayName,
                bank_key: bankKey,
                placement: `bank_goal_${bankKey}`,
                destination_url: affiliate.url,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs md:text-sm font-agrandir font-bold text-secondary hover:bg-primary/90 transition-colors"
          >
            {affiliate.ctaLabel}
            <ExternalLink className="size-3.5" />
          </a>
        )}

        <Link
          href="/calculadoras/calculadora-de-rentabilidad"
          onClick={() =>
            trackEvent("bank_goal_compare_click", {
              bank_key: bankKey,
              monthly_goal_cop: monthlyNetGoalCop,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/25 bg-primary-foreground px-4 py-2 text-xs md:text-sm font-agrandir font-bold text-secondary hover:bg-secondary/5 transition-colors"
        >
          <Scale className="size-3.5" />
          Comparar dónde necesitas menos capital
        </Link>

        <Link
          href="/recursos?producto=plantilla-finanzas-colombia#plantilla-finanzas-colombia"
          onClick={() =>
            trackEvent("product_cta_click", {
              product_id: "plantilla-finanzas-colombia",
              source: `bank_goal_${bankKey}`,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs md:text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
        >
          <Sparkles className="size-3.5" />
          Planear meta en Plantilla PRO
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </section>
  );
}
