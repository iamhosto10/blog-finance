"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  PiggyBank,
  ShieldAlert,
} from "lucide-react";
import {
  calculateCreditCardRealCost,
  CREDIT_CARD_COST_PRESETS,
  type CreditCardCostPreset,
} from "@/lib/creditCardCostHelpers";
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

interface CreditCardRealCostCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

const TERM_QUICK_OPTIONS = [6, 12, 18, 24, 36];

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function CreditCardRealCostCalculator({
  profitability,
}: CreditCardRealCostCalculatorProps) {
  const initialPreset = CREDIT_CARD_COST_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initialPreset.id);
  const [amountInput, setAmountInput] = useState(
    convertNumbertoString(String(initialPreset.amountCop)),
  );
  const [termMonths, setTermMonths] = useState(initialPreset.termMonths);
  const [cardEaInput, setCardEaInput] = useState(
    String(initialPreset.cardEaPercent),
  );
  const [cardFeeInput, setCardFeeInput] = useState(
    convertNumbertoString(String(initialPreset.cardMonthlyFeeCop)),
  );
  const [cardInsuranceInput, setCardInsuranceInput] = useState(
    convertNumbertoString(String(initialPreset.cardMonthlyInsuranceCop)),
  );
  const [advanceFeeInput, setAdvanceFeeInput] = useState(
    convertNumbertoString(String(initialPreset.cashAdvanceFeeCop)),
  );
  const [includeAdvance4x1000, setIncludeAdvance4x1000] = useState(
    initialPreset.includeAdvance4x1000,
  );
  const [daysToCutoffInput, setDaysToCutoffInput] = useState(
    String(initialPreset.daysToStatementCutoff),
  );
  const [loanEaInput, setLoanEaInput] = useState(
    String(initialPreset.personalLoanEaPercent),
  );
  const [loanInsuranceInput, setLoanInsuranceInput] = useState(
    convertNumbertoString(String(initialPreset.personalLoanMonthlyInsuranceCop)),
  );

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

  const applyPreset = (preset: CreditCardCostPreset) => {
    setActivePresetId(preset.id);
    setAmountInput(convertNumbertoString(String(preset.amountCop)));
    setTermMonths(preset.termMonths);
    setCardEaInput(String(preset.cardEaPercent));
    setCardFeeInput(convertNumbertoString(String(preset.cardMonthlyFeeCop)));
    setCardInsuranceInput(
      convertNumbertoString(String(preset.cardMonthlyInsuranceCop)),
    );
    setAdvanceFeeInput(convertNumbertoString(String(preset.cashAdvanceFeeCop)));
    setIncludeAdvance4x1000(preset.includeAdvance4x1000);
    setDaysToCutoffInput(String(preset.daysToStatementCutoff));
    setLoanEaInput(String(preset.personalLoanEaPercent));
    setLoanInsuranceInput(
      convertNumbertoString(String(preset.personalLoanMonthlyInsuranceCop)),
    );
    trackEvent("card_real_cost_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      calculateCreditCardRealCost({
        amountCop: parseCopInput(amountInput),
        termMonths,
        cardEaPercent: Number(cardEaInput) || 0,
        cardMonthlyFeeCop: parseCopInput(cardFeeInput),
        cardMonthlyInsuranceCop: parseCopInput(cardInsuranceInput),
        cashAdvanceFeeCop: parseCopInput(advanceFeeInput),
        includeAdvance4x1000,
        daysToStatementCutoff: Number(daysToCutoffInput) || 0,
        personalLoanEaPercent: Number(loanEaInput) || 0,
        personalLoanMonthlyInsuranceCop: parseCopInput(loanInsuranceInput),
        savingsAccountEaPercent: topBankEaPercent,
      }),
    [
      amountInput,
      termMonths,
      cardEaInput,
      cardFeeInput,
      cardInsuranceInput,
      advanceFeeInput,
      includeAdvance4x1000,
      daysToCutoffInput,
      loanEaInput,
      loanInsuranceInput,
      topBankEaPercent,
    ],
  );

  return (
    <section
      id="simulador-costo-real-tarjeta"
      aria-labelledby="simulador-costo-real-tarjeta-titulo"
      className="rounded-3xl border-2 border-secondary/20 bg-tertiary-foreground/85 p-5 md:p-8 flex flex-col gap-6 shadow-sm"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <CreditCard className="size-3.5" />
            Tasa de Usura SFC · Cuotas vs. Avance vs. Libre Inversión
          </span>
          <h2
            id="simulador-costo-real-tarjeta-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            Costo real de financiar con tarjeta de crédito en Colombia
          </h2>
          <p className="font-canva-sans text-sm text-tertiary/85 max-w-2xl">
            Descubre cuánto terminas pagando realmente con intereses cercanos a
            la usura, cuota de manejo, seguro de deudores e intereses desde el
            día 1 en avances frente a un crédito de libre inversión o ahorro
            previo.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/calculadoras/comparador-de-tarjetas"
            className="inline-flex items-center gap-1 text-xs md:text-sm font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary/80"
          >
            Comparar tarjetas $0 cuota
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/calculadoras/compra-de-cartera-colombia"
            className="inline-flex items-center gap-1 text-xs md:text-sm font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary/80"
          >
            Simular compra de cartera
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      {/* Presets 1-clic */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
          Casos frecuentes:
        </span>
        {CREDIT_CARD_COST_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset)}
            className={`rounded-full px-3 py-1.5 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
              activePresetId === preset.id
                ? "bg-secondary text-background"
                : "border border-secondary/25 bg-background text-secondary hover:bg-primary/15"
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Plazos rápidos + monto */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cc-cost-amount"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Monto compra / avance (COP)
          </label>
          <input
            id="cc-cost-amount"
            type="text"
            inputMode="numeric"
            value={amountInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setActivePresetId("custom");
                setAmountInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5 lg:col-span-2">
          <span className="text-xs font-agrandir font-bold uppercase text-tertiary">
            Plazo en cuotas ({termMonths} meses)
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {TERM_QUICK_OPTIONS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setActivePresetId("custom");
                  setTermMonths(term);
                  trackEvent("card_real_cost_interact", {
                    action: "term_select",
                    months: term,
                  });
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                  termMonths === term
                    ? "bg-secondary text-background"
                    : "border border-secondary/25 bg-background text-secondary hover:bg-primary/15"
                }`}
              >
                {term} cuotas
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cc-cost-ea"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Tasa tarjeta (% EA)
          </label>
          <input
            id="cc-cost-ea"
            type="number"
            step="0.1"
            min={0}
            max={60}
            value={cardEaInput}
            onChange={(e) => {
              setActivePresetId("custom");
              setCardEaInput(e.target.value);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cc-cost-fee"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Cuota de manejo / mes (COP)
          </label>
          <input
            id="cc-cost-fee"
            type="text"
            inputMode="numeric"
            value={cardFeeInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setActivePresetId("custom");
                setCardFeeInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cc-cost-insurance"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Seguro tarjeta / mes (COP)
          </label>
          <input
            id="cc-cost-insurance"
            type="text"
            inputMode="numeric"
            value={cardInsuranceInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setActivePresetId("custom");
                setCardInsuranceInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cc-advance-fee"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Comisión avance (COP)
          </label>
          <input
            id="cc-advance-fee"
            type="text"
            inputMode="numeric"
            value={advanceFeeInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setActivePresetId("custom");
                setAdvanceFeeInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cc-days-cutoff"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Días hasta próximo corte
          </label>
          <input
            id="cc-days-cutoff"
            type="number"
            min={0}
            max={45}
            value={daysToCutoffInput}
            onChange={(e) => {
              setActivePresetId("custom");
              setDaysToCutoffInput(e.target.value);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Alternativa Libre Inversión + 4x1000 en avance */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-2xl border border-secondary/15 bg-background/80 p-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cc-loan-ea"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Tasa Libre Inversión (% EA)
          </label>
          <input
            id="cc-loan-ea"
            type="number"
            step="0.1"
            min={0}
            max={60}
            value={loanEaInput}
            onChange={(e) => {
              setActivePresetId("custom");
              setLoanEaInput(e.target.value);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cc-loan-insurance"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Seguro Libre Inversión / mes (COP)
          </label>
          <input
            id="cc-loan-insurance"
            type="text"
            inputMode="numeric"
            value={loanInsuranceInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setActivePresetId("custom");
                setLoanInsuranceInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <label className="flex items-start gap-2.5 cursor-pointer pt-2">
          <input
            type="checkbox"
            checked={includeAdvance4x1000}
            onChange={(e) => {
              setActivePresetId("custom");
              setIncludeAdvance4x1000(e.target.checked);
            }}
            className="mt-1 size-4 accent-secondary"
          />
          <span className="text-xs font-canva-sans text-tertiary/90">
            Incluir <strong>4x1000 (0,4%)</strong> al retirar o trasladar el
            avance desde cuenta no exenta.
          </span>
        </label>
      </div>

      {/* Resultados */}
      {result && (
        <div className="space-y-5">
          {/* Alertas principales */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div
              data-testid="card-cost-verdict"
              className="rounded-2xl border-2 border-primary bg-primary/15 p-4 md:p-5 flex items-start gap-3"
            >
              <CheckCircle2 className="size-6 text-secondary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-agrandir font-bold text-base md:text-lg text-secondary">
                  {result.savingsVsCardInstallmentsWithLoanCop > 0
                    ? `Ahorras ${formatCOP(result.savingsVsCardInstallmentsWithLoanCop)} con Libre Inversión`
                    : "La opción de menor costo sigue siendo pagar a 1 cuota"}
                </p>
                <p className="font-canva-sans text-sm text-tertiary/90">
                  Diferir a {result.termMonths} cuotas cuesta{" "}
                  <strong>
                    {formatCOP(result.cardInstallments.extraCostVsPrincipalCop)}
                  </strong>{" "}
                  extra ({result.cardInstallments.surchargePercent}% de
                  recargo;{" "}
                  <strong>
                    {result.cardInstallments.allInEffectiveEaPercent}% EA real
                  </strong>{" "}
                  todo incluido). Frente al avance en efectivo, un crédito de
                  libre inversión ahorra{" "}
                  <strong>
                    {formatCOP(result.savingsVsCashAdvanceWithLoanCop)}
                  </strong>
                  .
                </p>
              </div>
            </div>

            <div
              className={`rounded-2xl border p-4 md:p-5 flex items-start gap-3 ${
                result.nearOrAboveUsury
                  ? "border-rose-300 bg-rose-50"
                  : "border-amber-300 bg-amber-50"
              }`}
            >
              {result.nearOrAboveUsury ? (
                <ShieldAlert className="size-6 text-rose-700 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="size-6 text-amber-700 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <p
                  data-testid="card-cost-advance-alert"
                  className="font-agrandir font-bold text-sm md:text-base text-secondary"
                >
                  Avance en efectivo: +{formatCOP(result.advanceExtraOverInstallmentsCop)}{" "}
                  extra frente a compra diferida
                </p>
                <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
                  A diferencia de una compra normal, el avance cobra{" "}
                  <strong>
                    {formatCOP(result.advanceDayOneInterestCop)} en intereses
                    desde el día 1
                  </strong>{" "}
                  antes del primer corte +{" "}
                  <strong>
                    {formatCOP(result.cashAdvance.upfrontCostCop)}
                  </strong>{" "}
                  en comisión y 4x1000.{" "}
                  {result.nearOrAboveUsury &&
                    `Además tu tasa está cerca del techo de usura SFC de referencia (~${result.usuryReferenceEaPercent}% EA).`}
                </p>
              </div>
            </div>
          </div>

          {/* 4 Tarjetas comparativas */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              result.oneShot,
              result.personalLoan,
              result.cardInstallments,
              result.cashAdvance,
            ].map((option) => {
              const isMostExpensive = option.id === "cash_advance";
              const isCheapestFinanced = option.id === "personal_loan";
              return (
                <div
                  key={option.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                    isMostExpensive
                      ? "border-rose-300 bg-rose-50/60"
                      : isCheapestFinanced
                        ? "border-2 border-secondary bg-background shadow-sm"
                        : "border-secondary/20 bg-background/90"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-agrandir font-bold text-sm text-secondary">
                        {option.label}
                      </span>
                      {isCheapestFinanced && (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-agrandir font-bold uppercase text-secondary shrink-0">
                          Menor costo financiado
                        </span>
                      )}
                      {isMostExpensive && (
                        <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-agrandir font-bold uppercase text-white shrink-0">
                          Más caro
                        </span>
                      )}
                    </div>
                    <p className="font-agrandir font-bold text-xl text-secondary">
                      {formatCOP(option.totalPaidCop)}
                    </p>
                    <p className="text-xs font-canva-sans text-tertiary/80">
                      Sobrecosto:{" "}
                      <strong className="text-secondary">
                        +{formatCOP(option.extraCostVsPrincipalCop)}
                      </strong>{" "}
                      ({option.surchargePercent}%)
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 gap-x-2 gap-y-1 border-t border-secondary/10 pt-3 text-xs font-canva-sans">
                    <dt className="text-tertiary/75">Cuota mensual:</dt>
                    <dd className="text-right font-semibold text-tertiary">
                      {formatCOP(option.monthlyPaymentCop)}
                    </dd>
                    <dt className="text-tertiary/75">Intereses:</dt>
                    <dd className="text-right font-semibold text-tertiary">
                      {formatCOP(option.totalInterestCop)}
                    </dd>
                    <dt className="text-tertiary/75">Cuota/seguro/avance:</dt>
                    <dd className="text-right font-semibold text-tertiary">
                      {formatCOP(
                        option.totalFeesAndInsuranceCop + option.upfrontCostCop,
                      )}
                    </dd>
                    <dt className="text-tertiary/75">TEA todo incluido:</dt>
                    <dd className="text-right font-bold text-secondary">
                      {option.allInEffectiveEaPercent}% EA
                    </dd>
                  </dl>
                </div>
              );
            })}
          </div>

          {/* Alternativa Ahorro previo en cuenta remunerada Sanity */}
          <div className="rounded-2xl border border-secondary/15 bg-background/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <PiggyBank className="size-5 text-secondary shrink-0 mt-0.5" />
              <div className="text-xs md:text-sm font-canva-sans text-tertiary/90">
                <strong>¿Y si lo ahorras primero?</strong> Guardando la misma
                cuota mensual de tarjeta (
                <strong>
                  {formatCOP(result.cardInstallments.monthlyPaymentCop)}
                </strong>
                ) en{" "}
                <strong>
                  {topBank
                    ? `${topBank.label} (${topBank.topRateLabel} EA)`
                    : `una cuenta al ${result.saveFirstAccountEaPercent}% EA`}
                </strong>
                , reúnes el dinero en{" "}
                <strong className="text-secondary">
                  {result.saveFirstMonthsNeeded} meses
                </strong>{" "}
                y <strong>ganas</strong>{" "}
                <strong className="text-secondary">
                  {formatCOP(result.saveFirstEarnedInterestCop)}
                </strong>{" "}
                en intereses netos en lugar de pagarlos.
              </div>
            </div>
            <Link
              href="/calculadoras/calculadora-de-rentabilidad"
              className="inline-flex items-center gap-1 text-xs font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 shrink-0"
            >
              Ver cuentas remuneradas
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
