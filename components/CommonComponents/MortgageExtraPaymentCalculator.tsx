"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Home,
  Landmark,
  TrendingDown,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import {
  calculateMortgageExtraPayments,
  MORTGAGE_EXTRA_PRESETS,
  type MortgageExtraPreset,
  type MortgageModality,
} from "@/lib/mortgageExtraPaymentHelpers";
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

interface MortgageExtraPaymentCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function MortgageExtraPaymentCalculator({
  profitability,
}: MortgageExtraPaymentCalculatorProps) {
  const initial = MORTGAGE_EXTRA_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [modality, setModality] = useState<MortgageModality>(initial.modality);
  const [loanInput, setLoanInput] = useState(
    convertNumbertoString(String(initial.loanAmountCop)),
  );
  const [yearsInput, setYearsInput] = useState(String(initial.remainingYears));
  const [rateInput, setRateInput] = useState(String(initial.annualRatePercent));
  const [inflationInput, setInflationInput] = useState(
    String(initial.annualInflationPercent),
  );
  const [insuranceInput, setInsuranceInput] = useState(
    convertNumbertoString(String(initial.monthlyInsuranceCop)),
  );
  const [extraMonthlyInput, setExtraMonthlyInput] = useState(
    convertNumbertoString(String(initial.extraMonthlyCop)),
  );
  const [annualExtraInput, setAnnualExtraInput] = useState(
    convertNumbertoString(String(initial.annualExtraCop)),
  );
  const [showFullTable, setShowFullTable] = useState(false);

  const topBank = useMemo(() => {
    const ranked = rankProfitabilityBanks({
      profitability,
      capitalCop: 30_000_000,
      months: 12,
      applyGmf4x1000: false,
    });
    return ranked[0] ?? null;
  }, [profitability]);

  const topBankEaPercent = topBank ? topBank.topRateDecimal * 100 : 9.5;

  const applyPreset = (preset: MortgageExtraPreset) => {
    setActivePresetId(preset.id);
    setModality(preset.modality);
    setLoanInput(convertNumbertoString(String(preset.loanAmountCop)));
    setYearsInput(String(preset.remainingYears));
    setRateInput(String(preset.annualRatePercent));
    setInflationInput(String(preset.annualInflationPercent));
    setInsuranceInput(
      convertNumbertoString(String(preset.monthlyInsuranceCop)),
    );
    setExtraMonthlyInput(convertNumbertoString(String(preset.extraMonthlyCop)));
    setAnnualExtraInput(convertNumbertoString(String(preset.annualExtraCop)));
    trackEvent("mortgage_extra_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      calculateMortgageExtraPayments({
        modality,
        loanAmountCop: parseCopInput(loanInput),
        remainingYears: Number(yearsInput) || 1,
        annualRatePercent: Number(rateInput) || 0,
        annualInflationPercent: Number(inflationInput) || 0,
        monthlyInsuranceCop: parseCopInput(insuranceInput),
        extraMonthlyCop: parseCopInput(extraMonthlyInput),
        annualExtraCop: parseCopInput(annualExtraInput),
        savingsAccountEaPercent: topBankEaPercent,
      }),
    [
      modality,
      loanInput,
      yearsInput,
      rateInput,
      inflationInput,
      insuranceInput,
      extraMonthlyInput,
      annualExtraInput,
      topBankEaPercent,
    ],
  );

  const tableRows = useMemo(() => {
    if (!result) return [];
    if (showFullTable || result.yearlySeries.length <= 6) {
      return result.yearlySeries;
    }
    return result.yearlySeries.filter(
      (row, idx) =>
        idx === 0 ||
        row.year % 3 === 0 ||
        idx === result.yearlySeries.length - 1,
    );
  }, [result, showFullTable]);

  return (
    <section
      id="simulador-abonos-extra-hipoteca"
      aria-labelledby="simulador-abonos-extra-hipoteca-titulo"
      className="rounded-3xl border-2 border-secondary/20 bg-tertiary-foreground/85 p-5 md:p-8 flex flex-col gap-6 shadow-sm"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <Home className="size-3.5" />
            Pesos o UVR · Reducir Plazo vs. Cuota · Ley de Vivienda
          </span>
          <h2
            id="simulador-abonos-extra-hipoteca-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            Simulador de Abonos Extra a Hipoteca o Leasing en Colombia
          </h2>
          <p className="font-canva-sans text-sm text-tertiary/85 max-w-2xl">
            Calcula cuántos años, intereses y seguros ahorras al abonar mensual
            o anualmente (prima y cesantías) frente a invertir ese excedente en
            una cuenta remunerada EA.
          </p>
        </div>

        <Link
          href="/calculadoras/simulador-de-leasing-y-vivienda"
          className="inline-flex items-center gap-1.5 text-xs md:text-sm font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary/80 shrink-0"
        >
          Simular compra de vivienda
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {/* Presets 1-clic */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
          Escenarios típicos:
        </span>
        {MORTGAGE_EXTRA_PRESETS.map((preset) => (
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

      {/* Modalidad */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-agrandir font-bold uppercase text-tertiary/75 mr-1">
          Sistema de amortización:
        </span>
        <button
          type="button"
          aria-pressed={modality === "pesos"}
          onClick={() => {
            setActivePresetId("custom");
            setModality("pesos");
            if (Number(rateInput) < 8) setRateInput("11.5");
          }}
          className={`rounded-xl px-4 py-2 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
            modality === "pesos"
              ? "bg-secondary text-background"
              : "border border-secondary/25 bg-background text-secondary hover:bg-primary/15"
          }`}
        >
          Crédito / Leasing en Pesos (Cuota Fija)
        </button>
        <button
          type="button"
          aria-pressed={modality === "uvr"}
          onClick={() => {
            setActivePresetId("custom");
            setModality("uvr");
            if (Number(rateInput) > 9) setRateInput("6.5");
          }}
          className={`rounded-xl px-4 py-2 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
            modality === "uvr"
              ? "bg-secondary text-background"
              : "border border-secondary/25 bg-background text-secondary hover:bg-primary/15"
          }`}
        >
          Crédito en UVR (UVR + Spread % + IPC)
        </button>
      </div>

      {/* Entradas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="mortgage-balance"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Saldo actual del crédito (COP)
          </label>
          <input
            id="mortgage-balance"
            type="text"
            inputMode="numeric"
            value={loanInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setActivePresetId("custom");
                setLoanInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="mortgage-years"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Plazo restante (años)
          </label>
          <input
            id="mortgage-years"
            type="number"
            min={1}
            max={30}
            value={yearsInput}
            onChange={(e) => {
              setActivePresetId("custom");
              setYearsInput(e.target.value);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="mortgage-rate"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            {modality === "uvr"
              ? "Tasa real sobre UVR (% EA)"
              : "Tasa del crédito (% EA)"}
          </label>
          <input
            id="mortgage-rate"
            type="number"
            step="0.1"
            min={0}
            max={40}
            value={rateInput}
            onChange={(e) => {
              setActivePresetId("custom");
              setRateInput(e.target.value);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {modality === "uvr" ? (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="mortgage-inflation"
              className="text-xs font-agrandir font-bold uppercase text-tertiary"
            >
              Inflación anual esperada (IPC %)
            </label>
            <input
              id="mortgage-inflation"
              type="number"
              step="0.1"
              min={0}
              max={25}
              value={inflationInput}
              onChange={(e) => {
                setActivePresetId("custom");
                setInflationInput(e.target.value);
              }}
              className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="mortgage-insurance"
              className="text-xs font-agrandir font-bold uppercase text-tertiary"
            >
              Seguros mensuales (vida + incendio)
            </label>
            <input
              id="mortgage-insurance"
              type="text"
              inputMode="numeric"
              value={insuranceInput}
              onChange={(e) => {
                if (validarNumero(e.target.value)) {
                  setActivePresetId("custom");
                  setInsuranceInput(
                    convertNumbertoString(
                      convertStringtoNumber(e.target.value),
                    ),
                  );
                }
              }}
              className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        )}

        {modality === "uvr" && (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="mortgage-insurance-uvr"
              className="text-xs font-agrandir font-bold uppercase text-tertiary"
            >
              Seguros mensuales (vida + incendio)
            </label>
            <input
              id="mortgage-insurance-uvr"
              type="text"
              inputMode="numeric"
              value={insuranceInput}
              onChange={(e) => {
                if (validarNumero(e.target.value)) {
                  setActivePresetId("custom");
                  setInsuranceInput(
                    convertNumbertoString(
                      convertStringtoNumber(e.target.value),
                    ),
                  );
                }
              }}
              className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="mortgage-extra-monthly"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Abono extra mensual a capital (COP)
          </label>
          <input
            id="mortgage-extra-monthly"
            type="text"
            inputMode="numeric"
            value={extraMonthlyInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setActivePresetId("custom");
                setExtraMonthlyInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="mortgage-extra-annual"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Abono anual (prima / cesantías COP)
          </label>
          <input
            id="mortgage-extra-annual"
            type="text"
            inputMode="numeric"
            value={annualExtraInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setActivePresetId("custom");
                setAnnualExtraInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {result ? (
        <>
          {/* Veredicto principal */}
          <div
            data-testid="mortgage-extra-verdict"
            className="rounded-2xl border-2 border-secondary/30 bg-background p-4 md:p-5 flex flex-col gap-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm md:text-base font-agrandir font-bold text-secondary">
                <CheckCircle2 className="size-5 shrink-0" />
                Reduciendo plazo ahorras{" "}
                {formatCOP(result.reduceTerm.totalSavingsCop)} y terminas{" "}
                {result.reduceTerm.yearsSaved} años antes (
                {result.reduceTerm.monthsSaved} cuotas menos)
              </span>
              <span className="rounded-full bg-primary/35 px-3 py-1 text-xs font-agrandir font-bold text-secondary">
                Costo efectivo deuda: {result.effectiveDebtEaPercent}% EA
              </span>
            </div>
            <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
              De ese ahorro total,{" "}
              <strong>
                {formatCOP(result.reduceTerm.interestSavedCop)}
              </strong>{" "}
              corresponden a intereses evitados (
              {result.reduceTerm.percentInterestSaved}% menos intereses) y{" "}
              <strong>
                {formatCOP(result.reduceTerm.insuranceSavedCop)}
              </strong>{" "}
              a seguros de vida e incendio que dejas de pagar al cancelar la
              deuda antes.
            </p>
          </div>

          {/* 3 Tarjetas comparativas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Base */}
            <div className="rounded-2xl border border-secondary/20 bg-background p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
                  Sin abonos extra
                </span>
                <CalendarClock className="size-4 text-tertiary/60" />
              </div>
              <p
                data-testid="mortgage-base-payment"
                className="font-agrandir font-bold text-xl text-tertiary"
              >
                {formatCOP(result.base.firstMonthTotalCop)} / mes
              </p>
              <div className="space-y-1 text-xs font-canva-sans text-tertiary/85">
                <p>
                  Plazo total: <strong>{result.base.months} meses</strong> (
                  {result.remainingYears} años)
                </p>
                <p>
                  Intereses totales:{" "}
                  <strong>{formatCOP(result.base.totalInterestCop)}</strong>
                </p>
                <p>
                  Seguros acumulados:{" "}
                  <strong>{formatCOP(result.base.totalInsuranceCop)}</strong>
                </p>
              </div>
            </div>

            {/* Reducir plazo */}
            <div className="rounded-2xl border-2 border-secondary bg-primary-foreground p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                  Opción 1 · Reducir plazo (Recomendada)
                </span>
                <TrendingDown className="size-4 text-secondary" />
              </div>
              <p
                data-testid="mortgage-reduce-term-savings"
                className="font-agrandir font-bold text-xl text-secondary"
              >
                Ahorras {formatCOP(result.reduceTerm.totalSavingsCop)}
              </p>
              <div className="space-y-1 text-xs font-canva-sans text-tertiary/90">
                <p>
                  Nuevo plazo:{" "}
                  <strong>
                    {result.reduceTerm.months} meses (
                    {result.reduceTerm.yearsSaved} años menos)
                  </strong>
                </p>
                <p>
                  Desembolso mes 1 con extra:{" "}
                  <strong>
                    {formatCOP(result.reduceTerm.firstMonthWithExtraCop)}
                  </strong>
                </p>
                <p>
                  Intereses restantes:{" "}
                  <strong>
                    {formatCOP(result.reduceTerm.totalInterestCop)}
                  </strong>{" "}
                  (-{result.reduceTerm.percentInterestSaved}%)
                </p>
              </div>
            </div>

            {/* Reducir cuota */}
            <div className="rounded-2xl border border-secondary/20 bg-background p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                  Opción 2 · Reducir cuota
                </span>
                <Home className="size-4 text-secondary" />
              </div>
              <p
                data-testid="mortgage-reduce-installment-savings"
                className="font-agrandir font-bold text-xl text-secondary"
              >
                Ahorras {formatCOP(result.reduceInstallment.totalSavingsCop)}
              </p>
              <div className="space-y-1 text-xs font-canva-sans text-tertiary/85">
                <p>
                  Cuota base al mes 12:{" "}
                  <strong>
                    {formatCOP(
                      result.reduceInstallment.month12BaseInstallmentCop,
                    )}
                  </strong>
                </p>
                <p>
                  Cuota base al mes 36:{" "}
                  <strong>
                    {formatCOP(
                      result.reduceInstallment.month36BaseInstallmentCop,
                    )}
                  </strong>
                </p>
                <p>
                  Intereses ahorrados:{" "}
                  <strong>
                    {formatCOP(result.reduceInstallment.interestSavedCop)}
                  </strong>{" "}
                  (-{result.reduceInstallment.percentInterestSaved}%)
                </p>
              </div>
            </div>
          </div>

          {/* Comparativa Abonar vs Invertir en cuenta EA líder */}
          <div
            data-testid="mortgage-opportunity-card"
            className="rounded-2xl border border-secondary/20 bg-background p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                <Landmark className="size-4" />
                ¿Abonar a la hipoteca o invertir en cuenta remunerada?
              </p>
              <p className="font-canva-sans text-sm text-tertiary">
                {result.opportunityComparison.betterToPrepayDebt ? (
                  <>
                    <strong>Conviene abonar a capital</strong>: tu crédito
                    cuesta{" "}
                    <strong>{result.effectiveDebtEaPercent}% EA</strong> frente a{" "}
                    <strong>{result.savingsAccountNetEaPercent}% EA neto</strong>{" "}
                    {topBank ? `en ${topBank.label}` : "en cuenta líder"} tras
                    retención del 7% (ventaja de{" "}
                    <strong>
                      {formatCOP(
                        result.opportunityComparison.netAdvantagePrepayingCop,
                      )}
                    </strong>
                    ).
                  </>
                ) : (
                  <>
                    <strong>Conviene evaluar invertir en cuenta EA</strong>: la
                    cuenta{" "}
                    {topBank
                      ? `${topBank.label} (${result.savingsAccountNetEaPercent}% EA neto tras 7%)`
                      : `${result.savingsAccountNetEaPercent}% EA neto`}{" "}
                    supera el costo de tu deuda subsidiada (
                    {result.effectiveDebtEaPercent}% EA) y te deja{" "}
                    <strong>
                      {formatCOP(
                        Math.abs(
                          result.opportunityComparison.netAdvantagePrepayingCop,
                        ),
                      )}
                    </strong>{" "}
                    adicionales con liquidez inmediata.
                  </>
                )}
              </p>
            </div>

            <Link
              href="/calculadoras/calculadora-de-rentabilidad"
              className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2.5 text-xs font-agrandir font-bold text-background hover:bg-secondary/90 transition-colors shrink-0"
            >
              Ver ranking cuentas EA hoy
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {/* Tabla anual */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-agrandir font-bold text-base text-secondary">
                Evolución anual del saldo pendiente
              </h3>
              {result.yearlySeries.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowFullTable((prev) => !prev)}
                  className="text-xs font-agrandir font-bold text-secondary underline cursor-pointer"
                >
                  {showFullTable
                    ? "Ver resumen cada 3 años"
                    : `Ver todos los ${result.yearlySeries.length} años`}
                </button>
              )}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-secondary/20 bg-background">
              <table className="w-full text-left text-xs md:text-sm font-canva-sans">
                <thead className="bg-primary-foreground text-secondary font-agrandir">
                  <tr>
                    <th className="px-3 py-2.5">Año</th>
                    <th className="px-3 py-2.5">Saldo sin extra</th>
                    <th className="px-3 py-2.5">Saldo reduciendo plazo</th>
                    <th className="px-3 py-2.5">Saldo reduciendo cuota</th>
                    <th className="px-3 py-2.5">Abonos extra acum.</th>
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((row) => (
                    <tr
                      key={row.year}
                      className="border-t border-secondary/10 hover:bg-primary-foreground/40"
                    >
                      <td className="px-3 py-2 font-bold text-secondary">
                        Año {row.year}
                      </td>
                      <td className="px-3 py-2">
                        {formatCOP(row.baseRemainingBalanceCop)}
                      </td>
                      <td className="px-3 py-2 font-semibold text-secondary">
                        {formatCOP(row.reduceTermBalanceCop)}
                      </td>
                      <td className="px-3 py-2">
                        {formatCOP(row.reduceInstallmentBalanceCop)}
                      </td>
                      <td className="px-3 py-2 text-tertiary/80">
                        {formatCOP(row.cumulativeExtraCop)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <p className="text-sm text-tertiary/80 font-canva-sans">
          Ingresa un saldo y plazo válidos para simular tus abonos
          extraordinarios.
        </p>
      )}
    </section>
  );
}
