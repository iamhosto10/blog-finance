"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Car,
  CheckCircle2,
  Landmark,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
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
import {
  compareVehicleLeasingVsRenting,
  VEHICLE_LEASING_RENTING_PRESETS,
  type VehicleLeasingRentingPreset,
  type VehicleTaxProfile,
} from "@/lib/vehicleLeasingRentingHelpers";

interface VehicleLeasingRentingCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parsePositiveNumber(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function VehicleLeasingRentingCalculator({
  profitability,
}: VehicleLeasingRentingCalculatorProps) {
  const initial = VEHICLE_LEASING_RENTING_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [priceInput, setPriceInput] = useState(
    convertNumbertoString(String(initial.input.vehiclePriceCop)),
  );
  const [termMonths, setTermMonths] = useState(String(initial.input.termMonths));
  const [downPaymentPct, setDownPaymentPct] = useState(
    String(initial.input.downPaymentPercent),
  );
  const [creditEa, setCreditEa] = useState(String(initial.input.creditEaPercent));
  const [creditMonthlyInsurance, setCreditMonthlyInsurance] = useState(
    convertNumbertoString(String(initial.input.creditMonthlyInsuranceCop)),
  );
  const [leasingEa, setLeasingEa] = useState(
    String(initial.input.leasingEaPercent),
  );
  const [leasingInitialPct, setLeasingInitialPct] = useState(
    String(initial.input.leasingInitialPercent),
  );
  const [leasingOptionPct, setLeasingOptionPct] = useState(
    String(initial.input.leasingOptionPercent),
  );
  const [rentingCanonInput, setRentingCanonInput] = useState(
    convertNumbertoString(String(initial.input.rentingMonthlyCanonBeforeIvaCop)),
  );
  const [rentingIncludesExpenses, setRentingIncludesExpenses] = useState(
    initial.input.rentingIncludesExpenses,
  );
  const [includeIvaOnRenting, setIncludeIvaOnRenting] = useState(
    initial.input.includeIvaOnRenting,
  );
  const [annualSoatSegurosInput, setAnnualSoatSegurosInput] = useState(
    convertNumbertoString(String(initial.input.annualInsuranceSoatCop)),
  );
  const [annualTaxInput, setAnnualTaxInput] = useState(
    convertNumbertoString(String(initial.input.annualVehicleTaxCop)),
  );
  const [annualMaintInput, setAnnualMaintInput] = useState(
    convertNumbertoString(String(initial.input.annualMaintenanceCop)),
  );
  const [depreciationPct, setDepreciationPct] = useState(
    String(initial.input.annualDepreciationPercent),
  );
  const [taxProfile, setTaxProfile] = useState<VehicleTaxProfile>(
    initial.input.taxProfile,
  );
  const [incomeTaxRate, setIncomeTaxRate] = useState(
    String(initial.input.incomeTaxRatePercent),
  );
  const [includeGmf, setIncludeGmf] = useState(initial.input.includeGmf);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const topBank = useMemo(() => {
    const ranked = rankProfitabilityBanks({
      profitability,
      capitalCop: 50_000_000,
      months: 12,
      applyGmf4x1000: false,
    });
    return ranked[0] ?? null;
  }, [profitability]);

  const topBankEaPercent = topBank ? topBank.topRateDecimal * 100 : 9.5;

  const applyPreset = (preset: VehicleLeasingRentingPreset) => {
    setActivePresetId(preset.id);
    setPriceInput(convertNumbertoString(String(preset.input.vehiclePriceCop)));
    setTermMonths(String(preset.input.termMonths));
    setDownPaymentPct(String(preset.input.downPaymentPercent));
    setCreditEa(String(preset.input.creditEaPercent));
    setCreditMonthlyInsurance(
      convertNumbertoString(String(preset.input.creditMonthlyInsuranceCop)),
    );
    setLeasingEa(String(preset.input.leasingEaPercent));
    setLeasingInitialPct(String(preset.input.leasingInitialPercent));
    setLeasingOptionPct(String(preset.input.leasingOptionPercent));
    setRentingCanonInput(
      convertNumbertoString(String(preset.input.rentingMonthlyCanonBeforeIvaCop)),
    );
    setRentingIncludesExpenses(preset.input.rentingIncludesExpenses);
    setIncludeIvaOnRenting(preset.input.includeIvaOnRenting);
    setAnnualSoatSegurosInput(
      convertNumbertoString(String(preset.input.annualInsuranceSoatCop)),
    );
    setAnnualTaxInput(
      convertNumbertoString(String(preset.input.annualVehicleTaxCop)),
    );
    setAnnualMaintInput(
      convertNumbertoString(String(preset.input.annualMaintenanceCop)),
    );
    setDepreciationPct(String(preset.input.annualDepreciationPercent));
    setTaxProfile(preset.input.taxProfile);
    setIncomeTaxRate(String(preset.input.incomeTaxRatePercent));
    setIncludeGmf(preset.input.includeGmf);

    trackEvent("vehicle_leasing_renting_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(() => {
    return compareVehicleLeasingVsRenting({
      vehiclePriceCop: parsePositiveNumber(priceInput) || 120_000_000,
      termMonths: Number(termMonths) || 48,
      downPaymentPercent: Number(downPaymentPct) || 0,
      creditEaPercent: Number(creditEa) || 0,
      creditMonthlyInsuranceCop: parsePositiveNumber(creditMonthlyInsurance),
      leasingEaPercent: Number(leasingEa) || 0,
      leasingInitialPercent: Number(leasingInitialPct) || 0,
      leasingOptionPercent: Number(leasingOptionPct) || 0,
      rentingMonthlyCanonBeforeIvaCop:
        parsePositiveNumber(rentingCanonInput) || 2_500_000,
      rentingIncludesExpenses,
      includeIvaOnRenting,
      annualInsuranceSoatCop: parsePositiveNumber(annualSoatSegurosInput),
      annualVehicleTaxCop: parsePositiveNumber(annualTaxInput),
      annualMaintenanceCop: parsePositiveNumber(annualMaintInput),
      annualDepreciationPercent: Number(depreciationPct) || 10,
      taxProfile,
      incomeTaxRatePercent: Number(incomeTaxRate) || 0,
      includeGmf,
      savingsAccountEaPercent: topBankEaPercent,
    });
  }, [
    priceInput,
    termMonths,
    downPaymentPct,
    creditEa,
    creditMonthlyInsurance,
    leasingEa,
    leasingInitialPct,
    leasingOptionPct,
    rentingCanonInput,
    rentingIncludesExpenses,
    includeIvaOnRenting,
    annualSoatSegurosInput,
    annualTaxInput,
    annualMaintInput,
    depreciationPct,
    taxProfile,
    incomeTaxRate,
    includeGmf,
    topBankEaPercent,
  ]);

  const rentingSummary = result.options.find((o) => o.id === "renting")!;
  const creditoSummary = result.options.find((o) => o.id === "credito")!;
  const leasingSummary = result.options.find((o) => o.id === "leasing")!;

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border-2 border-primary/40 bg-white p-5 md:p-7 shadow-lg space-y-6">
        {/* Presets rápidos */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
              Escenarios de vehículo en Colombia
            </span>
            {topBank && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-canva-sans font-semibold text-secondary">
                <Landmark className="size-3.5" />
                Caja EA líder en Sanity: {topBank.label} (
                {topBankEaPercent.toFixed(2)}% EA)
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {VEHICLE_LEASING_RENTING_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-agrandir font-bold transition-colors cursor-pointer border ${
                    isActive
                      ? "bg-secondary text-white border-secondary"
                      : "bg-primary-foreground text-secondary border-secondary/25 hover:border-secondary"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Inputs principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="vehicle-price-cop"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Precio comercial del vehículo (COP)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-secondary">
                $
              </span>
              <input
                id="vehicle-price-cop"
                type="text"
                inputMode="numeric"
                value={priceInput}
                onChange={(e) => {
                  if (!validarNumero(e.target.value) && e.target.value !== "")
                    return;
                  setPriceInput(convertNumbertoString(e.target.value));
                  setActivePresetId("custom");
                  trackEvent("vehicle_leasing_renting_interact", {
                    action: "edit_price",
                  });
                }}
                className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 pl-8 pr-4 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="vehicle-term-months"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Plazo de comparación (meses)
            </label>
            <select
              id="vehicle-term-months"
              value={termMonths}
              onChange={(e) => {
                setTermMonths(e.target.value);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="24">24 meses (2 años)</option>
              <option value="36">36 meses (3 años)</option>
              <option value="48">48 meses (4 años)</option>
              <option value="60">60 meses (5 años)</option>
              <option value="72">72 meses (6 años)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="vehicle-tax-profile"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Perfil tributario (escudo fiscal)
            </label>
            <select
              id="vehicle-tax-profile"
              value={taxProfile}
              onChange={(e) => {
                const next = e.target.value as VehicleTaxProfile;
                setTaxProfile(next);
                if (next === "persona_natural") setIncomeTaxRate("0");
                if (next === "independiente_renta") setIncomeTaxRate("28");
                if (next === "empresa_sas") setIncomeTaxRate("35");
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="persona_natural">
                Persona Natural (sin deducción)
              </option>
              <option value="independiente_renta">
                Independiente declarante de renta
              </option>
              <option value="empresa_sas">Empresa SAS (Renta 35%)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="renting-canon-before-iva"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Canon renting mensual antes de IVA (COP)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-secondary">
                $
              </span>
              <input
                id="renting-canon-before-iva"
                type="text"
                inputMode="numeric"
                value={rentingCanonInput}
                onChange={(e) => {
                  if (!validarNumero(e.target.value) && e.target.value !== "")
                    return;
                  setRentingCanonInput(convertNumbertoString(e.target.value));
                  setActivePresetId("custom");
                }}
                className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 pl-8 pr-4 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="credit-ea-percent"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Tasa crédito vehicular (% EA)
            </label>
            <input
              id="credit-ea-percent"
              type="number"
              step="0.1"
              min={0}
              max={45}
              value={creditEa}
              onChange={(e) => {
                setCreditEa(e.target.value);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="leasing-ea-percent"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Tasa leasing financiero (% EA)
            </label>
            <input
              id="leasing-ea-percent"
              type="number"
              step="0.1"
              min={0}
              max={45}
              value={leasingEa}
              onChange={(e) => {
                setLeasingEa(e.target.value);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Ajustes avanzados */}
        <div className="border-t border-secondary/15 pt-4 space-y-4">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="inline-flex items-center gap-2 text-xs font-agrandir font-bold text-secondary hover:text-secondary/80 cursor-pointer"
          >
            <SlidersHorizontal className="size-4" />
            {showAdvanced
              ? "Ocultar parámetros de cuota inicial, opción de compra y gastos anuales"
              : "Ajustar cuota inicial, opción de compra leasing, gastos anuales y tasa de renta"}
          </button>

          {showAdvanced && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-2xl bg-primary-foreground/50 p-4 border border-secondary/15">
              <div className="space-y-1">
                <label
                  htmlFor="credit-down-payment"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Cuota inicial crédito (%)
                </label>
                <input
                  id="credit-down-payment"
                  type="number"
                  min={0}
                  max={80}
                  value={downPaymentPct}
                  onChange={(e) => {
                    setDownPaymentPct(e.target.value);
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-xs font-canva-sans"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="leasing-initial-pct"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Canon inicial leasing (%)
                </label>
                <input
                  id="leasing-initial-pct"
                  type="number"
                  min={0}
                  max={60}
                  value={leasingInitialPct}
                  onChange={(e) => {
                    setLeasingInitialPct(e.target.value);
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-xs font-canva-sans"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="leasing-option-pct"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Opción de compra leasing (%)
                </label>
                <input
                  id="leasing-option-pct"
                  type="number"
                  min={0}
                  max={35}
                  value={leasingOptionPct}
                  onChange={(e) => {
                    setLeasingOptionPct(e.target.value);
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-xs font-canva-sans"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="vehicle-tax-rate"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Tarifa renta marginal (%)
                </label>
                <input
                  id="vehicle-tax-rate"
                  type="number"
                  min={0}
                  max={45}
                  disabled={taxProfile === "persona_natural"}
                  value={incomeTaxRate}
                  onChange={(e) => {
                    setIncomeTaxRate(e.target.value);
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-xs font-canva-sans disabled:opacity-50"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="annual-soat-insurance"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  SOAT + Todo Riesgo anual (COP)
                </label>
                <input
                  id="annual-soat-insurance"
                  type="text"
                  inputMode="numeric"
                  value={annualSoatSegurosInput}
                  onChange={(e) => {
                    if (!validarNumero(e.target.value) && e.target.value !== "")
                      return;
                    setAnnualSoatSegurosInput(
                      convertNumbertoString(e.target.value),
                    );
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-xs font-canva-sans"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="annual-vehicle-tax"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Impuesto vehicular anual (COP)
                </label>
                <input
                  id="annual-vehicle-tax"
                  type="text"
                  inputMode="numeric"
                  value={annualTaxInput}
                  onChange={(e) => {
                    if (!validarNumero(e.target.value) && e.target.value !== "")
                      return;
                    setAnnualTaxInput(convertNumbertoString(e.target.value));
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-xs font-canva-sans"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="annual-maintenance"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Mantenimiento anual (COP)
                </label>
                <input
                  id="annual-maintenance"
                  type="text"
                  inputMode="numeric"
                  value={annualMaintInput}
                  onChange={(e) => {
                    if (!validarNumero(e.target.value) && e.target.value !== "")
                      return;
                    setAnnualMaintInput(convertNumbertoString(e.target.value));
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-xs font-canva-sans"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="vehicle-depreciation-pct"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Depreciación comercial anual (%)
                </label>
                <input
                  id="vehicle-depreciation-pct"
                  type="number"
                  min={0}
                  max={25}
                  value={depreciationPct}
                  onChange={(e) => {
                    setDepreciationPct(e.target.value);
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-xs font-canva-sans"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-canva-sans text-tertiary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeIvaOnRenting}
                    onChange={(e) => {
                      setIncludeIvaOnRenting(e.target.checked);
                      setActivePresetId("custom");
                    }}
                    className="rounded border-secondary/40 text-secondary"
                  />
                  Sumar IVA 19% al canon de renting (desactiva si tu SAS lo descuenta)
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-canva-sans text-tertiary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rentingIncludesExpenses}
                    onChange={(e) => {
                      setRentingIncludesExpenses(e.target.checked);
                      setActivePresetId("custom");
                    }}
                    className="rounded border-secondary/40 text-secondary"
                  />
                  Renting incluye SOAT, todo riesgo, impuesto y mantenimiento
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-canva-sans text-tertiary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeGmf}
                    onChange={(e) => {
                      setIncludeGmf(e.target.checked);
                      setActivePresetId("custom");
                    }}
                    className="rounded border-secondary/40 text-secondary"
                  />
                  Incluir 4x1000 (0,4%) en desembolsos iniciales
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Resultado principal */}
        <div className="rounded-2xl bg-secondary p-5 text-white space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase tracking-wide text-primary">
              <CheckCircle2 className="size-4" />
              Menor costo económico real a {result.termMonths} meses
            </span>
            <span className="text-xs font-canva-sans text-white/85">
              Costo de oportunidad evaluado al {result.savingsAccountNetEaPercent}%
              EA neto
            </span>
          </div>
          <p
            data-testid="vehicle-leasing-winner-title"
            className="font-agrandir font-bold text-xl md:text-2xl text-white"
          >
            {result.bestEconomicOption.label} gana en costo económico neto (
            {formatCOP(result.bestEconomicOption.netEconomicCostCop)})
          </p>
          <p className="font-canva-sans text-xs md:text-sm text-white/90">
            En flujo de caja puro (sin costo de oportunidad), el menor desembolso
            neto es{" "}
            <strong className="text-primary">
              {result.bestCashOption.label}
            </strong>{" "}
            ({formatCOP(result.bestCashOption.netCashCostCop)}). Valor residual
            estimado al final del plazo:{" "}
            <strong>{formatCOP(result.residualValueCop)}</strong>.
          </p>
        </div>

        {/* KPIs rápidos */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-secondary/20 bg-primary-foreground/60 p-4 space-y-1">
            <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
              Ganador económico real
            </p>
            <p
              data-testid="vehicle-leasing-best-economic"
              className="font-agrandir font-bold text-xl text-secondary"
            >
              {result.bestEconomicOption.label}
            </p>
            <p className="text-xs font-canva-sans text-tertiary">
              Costo neto:{" "}
              {formatCOP(result.bestEconomicOption.netEconomicCostCop)}
            </p>
          </div>

          <div className="rounded-2xl border border-secondary/20 bg-primary-foreground/60 p-4 space-y-1">
            <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
              Canon renting mensual
            </p>
            <p
              data-testid="vehicle-renting-monthly"
              className="font-agrandir font-bold text-xl text-secondary"
            >
              {formatCOP(rentingSummary.monthlyPaymentCop)}
            </p>
            <p className="text-xs font-canva-sans text-tertiary">
              Cuota inicial: $ 0 ·{" "}
              {includeIvaOnRenting ? "Con IVA 19%" : "Sin IVA (descontable)"}
            </p>
          </div>

          <div className="rounded-2xl border border-secondary/20 bg-primary-foreground/60 p-4 space-y-1">
            <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
              Cuota mensual leasing vs. crédito
            </p>
            <p className="font-agrandir font-bold text-xl text-secondary">
              {formatCOP(leasingSummary.monthlyPaymentCop)}
            </p>
            <p className="text-xs font-canva-sans text-tertiary">
              Crédito mensual: {formatCOP(creditoSummary.monthlyPaymentCop)}
            </p>
          </div>

          <div className="rounded-2xl border border-secondary/20 bg-primary-foreground/60 p-4 space-y-1">
            <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
              Costo oportunidad contado
            </p>
            <p
              data-testid="vehicle-contado-opportunity"
              className="font-agrandir font-bold text-xl text-secondary"
            >
              {formatCOP(result.contadoOpportunityCostCop)}
            </p>
            <p className="text-xs font-canva-sans text-tertiary">
              Rendimiento dejado de ganar en cuenta EA
            </p>
          </div>
        </div>

        {/* Tabla comparativa */}
        <div className="space-y-3">
          <h2 className="font-agrandir font-bold text-lg text-secondary flex items-center gap-2">
            <Car className="size-5" />
            Comparativa integral a {result.termMonths} meses (flujo, impuestos y
            oportunidad)
          </h2>

          <div className="overflow-x-auto rounded-2xl border border-secondary/20">
            <table className="w-full text-left text-xs md:text-sm font-canva-sans">
              <thead className="bg-secondary/10 text-secondary font-agrandir font-bold">
                <tr>
                  <th className="px-4 py-3">Modalidad</th>
                  <th className="px-4 py-3">Desembolso inicial</th>
                  <th className="px-4 py-3">Cuota mensual total</th>
                  <th className="px-4 py-3">Ahorro fiscal renta</th>
                  <th className="px-4 py-3">Valor carro final</th>
                  <th className="px-4 py-3">Costo caja neto</th>
                  <th className="px-4 py-3">Costo económico real</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary/10 bg-white">
                {result.options.map((opt) => {
                  const isWinner = opt.id === result.bestEconomicOption.id;
                  return (
                    <tr
                      key={opt.id}
                      className={isWinner ? "bg-primary/15 font-semibold" : ""}
                    >
                      <td className="px-4 py-3 text-secondary font-agrandir font-bold">
                        {opt.label}
                        {isWinner && (
                          <span className="ml-2 inline-block rounded-full bg-secondary px-2 py-0.5 text-[10px] text-white">
                            Mejor
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {formatCOP(opt.initialOutflowCop)}
                      </td>
                      <td className="px-4 py-3">
                        {formatCOP(opt.monthlyPaymentCop)}
                      </td>
                      <td className="px-4 py-3 text-secondary">
                        {opt.taxShieldSavingsCop > 0
                          ? `- ${formatCOP(opt.taxShieldSavingsCop)}`
                          : "$ 0"}
                      </td>
                      <td className="px-4 py-3">
                        {opt.keepsVehicle
                          ? formatCOP(opt.residualValueCop)
                          : "$ 0 (se devuelve)"}
                      </td>
                      <td className="px-4 py-3">
                        {formatCOP(opt.netCashCostCop)}
                      </td>
                      <td className="px-4 py-3 font-bold text-secondary">
                        {formatCOP(opt.netEconomicCostCop)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Nota de decisión + enlace */}
        <div className="rounded-2xl border border-secondary/20 bg-primary-foreground/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs md:text-sm font-canva-sans text-tertiary">
            <ShieldCheck className="size-5 text-secondary shrink-0 mt-0.5" />
            <p>
              <strong>Clave en Colombia:</strong> El renting suele ganar en
              empresas SAS que deducen el 100% del canon e IVA descontable y
              prefieren mantener su caja rindiendo en cuentas EA. Para persona
              natural sin deducción, conservar el activo vía crédito o leasing
              con opción del 1% suele proteger mejor el patrimonio si rotas el
              carro después de 5 años.
            </p>
          </div>
          <Link
            href="/calculadoras/compra-vehiculo-colombia"
            className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 shrink-0"
          >
            Ver Crédito vs. Contado
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
