"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Calculator,
  CalendarClock,
  CheckCircle2,
  Home,
  Scale,
  TrendingUp,
} from "lucide-react";
import {
  BUY_VS_RENT_PRESETS,
  getTopBankForBuyVsRent,
  simulateBuyVsRent,
  type BuyVsRentInput,
} from "@/lib/buyVsRentHelpers";
import { trackEvent } from "@/lib/gtag";
import type { ProfitabilityRatesMap } from "@/lib/profitabilityRanking";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface BuyVsRentCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

const WITHHOLDING_OPTIONS = [
  { label: "7% (Cuenta remunerada)", value: 7 },
  { label: "4% (CDT tradicional)", value: 4 },
  { label: "0% (Exento / referencia bruta)", value: 0 },
];

export default function BuyVsRentCalculator({
  profitability,
}: BuyVsRentCalculatorProps) {
  const topBank = useMemo(
    () => getTopBankForBuyVsRent(profitability),
    [profitability],
  );

  const defaultPreset = BUY_VS_RENT_PRESETS[1];

  const [activePresetId, setActivePresetId] = useState<string>(defaultPreset.id);
  const [propertyPriceInput, setPropertyPriceInput] = useState<string>(
    convertNumbertoString(defaultPreset.input.propertyPriceCop),
  );
  const [downPaymentPercent, setDownPaymentPercent] = useState<string>(
    String(defaultPreset.input.downPaymentPercent),
  );
  const [mortgageRateEa, setMortgageRateEa] = useState<string>(
    String(defaultPreset.input.mortgageRateEaPercent),
  );
  const [termYears, setTermYears] = useState<string>(
    String(defaultPreset.input.termYears),
  );
  const [closingCostsPercent, setClosingCostsPercent] = useState<string>(
    String(defaultPreset.input.closingCostsPercent),
  );
  const [maintenancePercent, setMaintenancePercent] = useState<string>(
    String(defaultPreset.input.annualPropertyMaintenancePercent),
  );
  const [appreciationPercent, setAppreciationPercent] = useState<string>(
    String(defaultPreset.input.annualAppreciationPercent),
  );

  const [monthlyRentInput, setMonthlyRentInput] = useState<string>(
    convertNumbertoString(defaultPreset.input.monthlyRentCop),
  );
  const [rentIncreasePercent, setRentIncreasePercent] = useState<string>(
    String(defaultPreset.input.annualRentIncreasePercent),
  );
  const [investmentYieldEa, setInvestmentYieldEa] = useState<string>(
    String(topBank.ratePercent),
  );
  const [withholdingRate, setWithholdingRate] = useState<number>(7);
  const [horizonYears, setHorizonYears] = useState<string>(
    String(defaultPreset.input.horizonYears),
  );
  const [showAllYears, setShowAllYears] = useState<boolean>(false);

  function handlePresetSelect(presetId: string) {
    const preset = BUY_VS_RENT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setPropertyPriceInput(convertNumbertoString(preset.input.propertyPriceCop));
    setDownPaymentPercent(String(preset.input.downPaymentPercent));
    setMortgageRateEa(String(preset.input.mortgageRateEaPercent));
    setTermYears(String(preset.input.termYears));
    setClosingCostsPercent(String(preset.input.closingCostsPercent));
    setMaintenancePercent(String(preset.input.annualPropertyMaintenancePercent));
    setAppreciationPercent(String(preset.input.annualAppreciationPercent));
    setMonthlyRentInput(convertNumbertoString(preset.input.monthlyRentCop));
    setRentIncreasePercent(String(preset.input.annualRentIncreasePercent));
    setHorizonYears(String(preset.input.horizonYears));

    trackEvent("buy_vs_rent_sim_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  }

  function handleMoneyChange(
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
  ) {
    if (!validarNumero(value)) return;
    const raw = convertStringtoNumber(value);
    setter(raw ? convertNumbertoString(raw) : "");
    setActivePresetId("custom");
  }

  function handleDecimalChange(
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
  ) {
    if (/^\d*([.,]\d{0,2})?$/.test(value)) {
      setter(value.replace(",", "."));
      setActivePresetId("custom");
    }
  }

  function handleIntegerChange(
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
  ) {
    if (/^\d*$/.test(value)) {
      setter(value);
      setActivePresetId("custom");
    }
  }

  const parsedInput: BuyVsRentInput = useMemo(
    () => ({
      propertyPriceCop: Number(convertStringtoNumber(propertyPriceInput)) || 350_000_000,
      downPaymentPercent: Number(downPaymentPercent) || 30,
      mortgageRateEaPercent: Number(mortgageRateEa) || 11.8,
      termYears: Number(termYears) || 15,
      closingCostsPercent: Number(closingCostsPercent) || 2.5,
      annualPropertyMaintenancePercent: Number(maintenancePercent) || 1.2,
      annualAppreciationPercent: Number(appreciationPercent) || 5.0,
      monthlyRentCop: Number(convertStringtoNumber(monthlyRentInput)) || 1_900_000,
      annualRentIncreasePercent: Number(rentIncreasePercent) || 5.0,
      investmentYieldEaPercent: Number(investmentYieldEa) || topBank.ratePercent,
      withholdingRatePercent: withholdingRate,
      horizonYears: Number(horizonYears) || 10,
    }),
    [
      propertyPriceInput,
      downPaymentPercent,
      mortgageRateEa,
      termYears,
      closingCostsPercent,
      maintenancePercent,
      appreciationPercent,
      monthlyRentInput,
      rentIncreasePercent,
      investmentYieldEa,
      withholdingRate,
      horizonYears,
      topBank.ratePercent,
    ],
  );

  const result = useMemo(() => simulateBuyVsRent(parsedInput), [parsedInput]);

  const displayedSnapshots = useMemo(() => {
    if (showAllYears || result.yearlySnapshots.length <= 6) {
      return result.yearlySnapshots;
    }
    const total = result.yearlySnapshots.length;
    const keyIndexes = new Set<number>([0, 2, 4, Math.floor((total - 1) / 2), total - 1]);
    return result.yearlySnapshots.filter((_, idx) => keyIndexes.has(idx));
  }, [result.yearlySnapshots, showAllYears]);

  const verdictTitle =
    result.winner === "buy"
      ? "Conviene más COMPRAR vivienda en este horizonte"
      : result.winner === "rent"
        ? "Conviene más ARRENDAR e invertir la diferencia"
        : "Resultado prácticamente empatado en patrimonio neto";

  return (
    <section
      id="simulador-comprar-vs-arrendar"
      aria-labelledby="comprar-vs-arrendar-titulo"
      className="rounded-3xl border-2 border-secondary/20 bg-white p-5 md:p-8 shadow-md space-y-6"
    >
      {/* Cabecera y presets */}
      <div className="flex flex-col gap-4 border-b border-secondary/10 pb-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
              <Scale className="size-3.5" />
              Paridad de flujo de caja · Colombia
            </span>
            <h2
              id="comprar-vs-arrendar-titulo"
              className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
            >
              Compara tu patrimonio neto: Comprar vs. Arrendar
            </h2>
          </div>

          <Link
            href={topBank.href}
            onClick={() =>
              trackEvent("buy_vs_rent_cross_click", {
                target: "top_bank_rate",
                bank: topBank.label,
              })
            }
            className="inline-flex items-center gap-2 self-start rounded-2xl bg-primary-foreground border border-secondary/20 px-4 py-2 text-xs font-canva-sans text-secondary hover:bg-primary/20 transition-colors"
          >
            <TrendingUp className="size-4 shrink-0" />
            <span>
              Tasa referencia hoy: <strong>{topBank.label} ({topBank.ratePercent}% EA)</strong>
            </span>
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
            Escenarios rápidos:
          </span>
          {BUY_VS_RENT_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetSelect(preset.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-agrandir font-bold transition-colors cursor-pointer ${
                  active
                    ? "bg-secondary text-white"
                    : "bg-primary-foreground text-secondary border border-secondary/20 hover:bg-primary/20"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Formulario en 2 columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Columna Comprar */}
        <div className="rounded-2xl bg-tertiary-foreground p-5 border border-secondary/15 space-y-4">
          <div className="flex items-center gap-2">
            <Home className="size-5 text-secondary" />
            <h3 className="font-agrandir font-bold text-lg text-secondary">
              Escenario A · Comprar Vivienda
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2 space-y-1">
              <label
                htmlFor="bvr-property-price"
                className="block text-xs font-agrandir font-bold uppercase text-tertiary"
              >
                Valor del inmueble (COP)
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-secondary/25 bg-white px-3 py-2">
                <span className="font-agrandir font-bold text-secondary">$</span>
                <input
                  id="bvr-property-price"
                  type="text"
                  inputMode="numeric"
                  value={propertyPriceInput}
                  onChange={(e) => handleMoneyChange(e.target.value, setPropertyPriceInput)}
                  className="w-full font-agrandir font-bold text-tertiary outline-none bg-transparent"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="bvr-down-payment"
                className="block text-xs font-agrandir font-bold uppercase text-tertiary"
              >
                Cuota inicial (%)
              </label>
              <input
                id="bvr-down-payment"
                type="text"
                inputMode="decimal"
                value={downPaymentPercent}
                onChange={(e) => handleDecimalChange(e.target.value, setDownPaymentPercent)}
                className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-agrandir font-bold text-tertiary"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="bvr-mortgage-rate"
                className="block text-xs font-agrandir font-bold uppercase text-tertiary"
              >
                Tasa crédito (% EA)
              </label>
              <input
                id="bvr-mortgage-rate"
                type="text"
                inputMode="decimal"
                value={mortgageRateEa}
                onChange={(e) => handleDecimalChange(e.target.value, setMortgageRateEa)}
                className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-agrandir font-bold text-tertiary"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="bvr-term-years"
                className="block text-xs font-agrandir font-bold uppercase text-tertiary"
              >
                Plazo del crédito (años)
              </label>
              <input
                id="bvr-term-years"
                type="text"
                inputMode="numeric"
                value={termYears}
                onChange={(e) => handleIntegerChange(e.target.value, setTermYears)}
                className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-agrandir font-bold text-tertiary"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="bvr-closing-costs"
                className="block text-xs font-agrandir font-bold uppercase text-tertiary"
              >
                Escrituración y cierre (%)
              </label>
              <input
                id="bvr-closing-costs"
                type="text"
                inputMode="decimal"
                value={closingCostsPercent}
                onChange={(e) => handleDecimalChange(e.target.value, setClosingCostsPercent)}
                className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-agrandir font-bold text-tertiary"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="bvr-appreciation"
                className="block text-xs font-agrandir font-bold uppercase text-tertiary"
              >
                Valorización anual (%)
              </label>
              <input
                id="bvr-appreciation"
                type="text"
                inputMode="decimal"
                value={appreciationPercent}
                onChange={(e) => handleDecimalChange(e.target.value, setAppreciationPercent)}
                className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-agrandir font-bold text-tertiary"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="bvr-maintenance"
                className="block text-xs font-agrandir font-bold uppercase text-tertiary"
              >
                Predial + mant./admon (% anual)
              </label>
              <input
                id="bvr-maintenance"
                type="text"
                inputMode="decimal"
                value={maintenancePercent}
                onChange={(e) => handleDecimalChange(e.target.value, setMaintenancePercent)}
                className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-agrandir font-bold text-tertiary"
              />
            </div>
          </div>
        </div>

        {/* Columna Arrendar e Invertir */}
        <div className="rounded-2xl bg-primary-foreground p-5 border border-primary/40 space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="size-5 text-secondary" />
            <h3 className="font-agrandir font-bold text-lg text-secondary">
              Escenario B · Arrendar e Invertir
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2 space-y-1">
              <label
                htmlFor="bvr-monthly-rent"
                className="block text-xs font-agrandir font-bold uppercase text-tertiary"
              >
                Arriendo mensual equivalente (COP)
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-secondary/25 bg-white px-3 py-2">
                <span className="font-agrandir font-bold text-secondary">$</span>
                <input
                  id="bvr-monthly-rent"
                  type="text"
                  inputMode="numeric"
                  value={monthlyRentInput}
                  onChange={(e) => handleMoneyChange(e.target.value, setMonthlyRentInput)}
                  className="w-full font-agrandir font-bold text-tertiary outline-none bg-transparent"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="bvr-rent-increase"
                className="block text-xs font-agrandir font-bold uppercase text-tertiary"
              >
                Aumento anual arriendo (% IPC)
              </label>
              <input
                id="bvr-rent-increase"
                type="text"
                inputMode="decimal"
                value={rentIncreasePercent}
                onChange={(e) => handleDecimalChange(e.target.value, setRentIncreasePercent)}
                className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-agrandir font-bold text-tertiary"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="bvr-invest-yield"
                className="block text-xs font-agrandir font-bold uppercase text-tertiary"
              >
                Rentabilidad inversión (% EA)
              </label>
              <input
                id="bvr-invest-yield"
                type="text"
                inputMode="decimal"
                value={investmentYieldEa}
                onChange={(e) => handleDecimalChange(e.target.value, setInvestmentYieldEa)}
                className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-agrandir font-bold text-tertiary"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="bvr-withholding"
                className="block text-xs font-agrandir font-bold uppercase text-tertiary"
              >
                Retención sobre rendimientos
              </label>
              <select
                id="bvr-withholding"
                value={withholdingRate}
                onChange={(e) => {
                  setWithholdingRate(Number(e.target.value));
                  trackEvent("buy_vs_rent_sim_interact", {
                    action: "withholding_change",
                    withholding: Number(e.target.value),
                  });
                }}
                className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-agrandir font-bold text-tertiary"
              >
                {WITHHOLDING_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="bvr-horizon-years"
                className="block text-xs font-agrandir font-bold uppercase text-tertiary"
              >
                Horizonte a comparar (años)
              </label>
              <input
                id="bvr-horizon-years"
                type="text"
                inputMode="numeric"
                value={horizonYears}
                onChange={(e) => handleIntegerChange(e.target.value, setHorizonYears)}
                className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-agrandir font-bold text-tertiary"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setInvestmentYieldEa(String(topBank.ratePercent));
                  setWithholdingRate(7);
                }}
                className="rounded-lg border border-secondary/25 bg-white px-2.5 py-1 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 cursor-pointer"
              >
                Usar {topBank.label} ({topBank.ratePercent}% EA)
              </button>
              <button
                type="button"
                onClick={() => {
                  setInvestmentYieldEa("10.0");
                  setWithholdingRate(4);
                }}
                className="rounded-lg border border-secondary/25 bg-white px-2.5 py-1 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 cursor-pointer"
              >
                Usar CDT 10% EA (ret. 4%)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Veredicto principal */}
      <div
        data-testid="buy-vs-rent-verdict"
        className="rounded-2xl bg-primary-background text-background p-5 md:p-6 space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase tracking-wide text-primary">
              <CheckCircle2 className="size-4" />
              Veredicto a {parsedInput.horizonYears} años
            </span>
            <h3 className="font-agrandir font-bold text-xl md:text-2xl">
              {verdictTitle}
            </h3>
            <p className="font-canva-sans text-sm text-background/90">
              Diferencia patrimonial estimada:{" "}
              <strong>{formatCOP(result.netAdvantageCop)}</strong>{" "}
              {result.winner === "buy"
                ? "a favor de comprar inmueble."
                : result.winner === "rent"
                  ? "a favor de arrendar e invertir la diferencia."
                  : "entre ambas alternativas."}
            </p>
          </div>

          <div className="rounded-xl bg-background/10 border border-background/20 px-4 py-3 text-sm font-canva-sans shrink-0">
            <div className="flex items-center gap-1.5 font-agrandir font-bold text-primary text-xs uppercase">
              <CalendarClock className="size-4" />
              Punto de equilibrio
            </div>
            <p className="font-agrandir font-bold text-base mt-0.5">
              {result.breakEvenYear
                ? `Año ${result.breakEvenYear}`
                : `Mayor a ${parsedInput.horizonYears} años`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div
            data-testid="buy-vs-rent-buy-card"
            className="rounded-xl bg-white text-tertiary p-4 space-y-1"
          >
            <p className="text-xs font-agrandir font-bold uppercase text-secondary">
              Patrimonio neto Comprar
            </p>
            <p className="font-agrandir font-bold text-xl text-secondary">
              {formatCOP(result.netWorthBuyCop)}
            </p>
            <p className="text-xs font-canva-sans text-tertiary/80">
              Efectivo inicial: {formatCOP(result.initialCashRequiredCop)}
            </p>
          </div>

          <div
            data-testid="buy-vs-rent-rent-card"
            className="rounded-xl bg-white text-tertiary p-4 space-y-1"
          >
            <p className="text-xs font-agrandir font-bold uppercase text-secondary">
              Patrimonio neto Arrendar
            </p>
            <p className="font-agrandir font-bold text-xl text-secondary">
              {formatCOP(result.netWorthRentCop)}
            </p>
            <p className="text-xs font-canva-sans text-tertiary/80">
              Tasa neta inv.: {result.effectiveNetInvestmentYieldEaPercent}% EA
            </p>
          </div>

          <div className="rounded-xl bg-white/95 text-tertiary p-4 space-y-1">
            <p className="text-xs font-agrandir font-bold uppercase text-secondary">
              Egreso mensual inicial (Comprar)
            </p>
            <p className="font-agrandir font-bold text-lg text-tertiary">
              {formatCOP(result.initialMonthlyBuyOutflowCop)}
            </p>
            <p className="text-xs font-canva-sans text-tertiary/80">
              Cuota crédito: {formatCOP(result.monthlyMortgageCop)}
            </p>
          </div>

          <div className="rounded-xl bg-white/95 text-tertiary p-4 space-y-1">
            <p className="text-xs font-agrandir font-bold uppercase text-secondary">
              Arriendo inicial (Mes 1)
            </p>
            <p className="font-agrandir font-bold text-lg text-tertiary">
              {formatCOP(result.initialMonthlyRentCop)}
            </p>
            <p className="text-xs font-canva-sans text-tertiary/80">
              Diferencia invertida cada mes
            </p>
          </div>
        </div>
      </div>

      {/* Evolución anual */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-agrandir font-bold text-lg text-secondary">
            Evolución patrimonial año a año
          </h3>
          {result.yearlySnapshots.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllYears((prev) => !prev)}
              className="text-xs font-agrandir font-bold text-secondary underline hover:opacity-80 cursor-pointer"
            >
              {showAllYears
                ? "Ver solo hitos clave"
                : `Ver todos los ${result.yearlySnapshots.length} años`}
            </button>
          )}
        </div>

        <div className="overflow-x-auto rounded-2xl border border-secondary/15">
          <table className="w-full text-left border-collapse text-xs md:text-sm font-canva-sans">
            <thead>
              <tr className="bg-primary-foreground text-secondary font-agrandir">
                <th className="p-3 border-b border-secondary/15">Año</th>
                <th className="p-3 border-b border-secondary/15">Valor inmueble</th>
                <th className="p-3 border-b border-secondary/15">Saldo crédito</th>
                <th className="p-3 border-b border-secondary/15">Arriendo mes</th>
                <th className="p-3 border-b border-secondary/15">Patrimonio Comprar</th>
                <th className="p-3 border-b border-secondary/15">Patrimonio Arrendar</th>
              </tr>
            </thead>
            <tbody>
              {displayedSnapshots.map((row) => (
                <tr
                  key={row.year}
                  className="border-b border-secondary/10 odd:bg-white even:bg-tertiary-foreground/40"
                >
                  <td className="p-3 font-agrandir font-bold text-secondary">
                    Año {row.year}
                  </td>
                  <td className="p-3">{formatCOP(row.propertyValueCop)}</td>
                  <td className="p-3">{formatCOP(row.remainingLoanCop)}</td>
                  <td className="p-3">{formatCOP(row.monthlyRentCop)}</td>
                  <td className="p-3 font-semibold text-secondary">
                    {formatCOP(row.netWorthBuyCop)}
                  </td>
                  <td className="p-3 font-semibold text-tertiary">
                    {formatCOP(row.netWorthRentCop)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Puentes de conversión contextuales */}
      <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-4 md:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-agrandir font-bold text-sm md:text-base text-secondary">
            Da el siguiente paso según tu resultado
          </p>
          <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
            {result.winner === "buy"
              ? "Calcula tu cuota exacta en Pesos vs. UVR o evita gastos ocultos de escrituración con el Kit Comprador de Vivienda."
              : "Compara qué cuenta remunerada paga más hoy para invertir tu cuota inicial o agenda un Diagnóstico 1-a-1 para evaluar tu caso."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/calculadoras/simulador-de-leasing-y-vivienda"
            onClick={() =>
              trackEvent("buy_vs_rent_cross_click", {
                target: "simulador_leasing_vivienda",
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/25 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
          >
            <Calculator className="size-3.5" />
            Simular crédito / leasing
          </Link>

          <Link
            href="/calculadoras/calculadora-de-rentabilidad"
            onClick={() =>
              trackEvent("buy_vs_rent_cross_click", {
                target: "calculadora_rentabilidad",
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/25 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
          >
            <TrendingUp className="size-3.5" />
            Ranking cuentas EA
          </Link>

          <Link
            href={
              result.winner === "buy"
                ? "/recursos?producto=kit-comprador-vivienda#kit-comprador-vivienda"
                : "/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1"
            }
            onClick={() =>
              trackEvent("product_cta_click", {
                product_id:
                  result.winner === "buy"
                    ? "kit-comprador-vivienda"
                    : "diagnostico-financiero-1a1",
                source: "calc_comprar_vs_arrendar",
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
          >
            {result.winner === "buy"
              ? "Kit Comprador Vivienda ($39.000)"
              : "Diagnóstico 1-a-1 ($110.000)"}
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
