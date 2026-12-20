"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Car,
  CheckCircle2,
  Landmark,
  ShieldCheck,
  TrendingUp,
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
  calculateVehiclePurchase,
  estimateColombiaVehicleTaxRatePercent,
  VEHICLE_PURCHASE_PRESETS,
  type VehicleCondition,
  type VehicleType,
} from "@/lib/vehiclePurchaseHelpers";

interface VehiclePurchaseCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function VehiclePurchaseCalculator({
  profitability,
}: VehiclePurchaseCalculatorProps) {
  const initialPreset = VEHICLE_PURCHASE_PRESETS[0];

  const [vehicleType, setVehicleType] = useState<VehicleType>(
    initialPreset.vehicleType,
  );
  const [condition, setCondition] = useState<VehicleCondition>(
    initialPreset.vehicleCondition,
  );
  const [priceInput, setPriceInput] = useState(
    convertNumbertoString(String(initialPreset.vehiclePriceCop)),
  );
  const [downPaymentPercentInput, setDownPaymentPercentInput] = useState(
    String(initialPreset.downPaymentPercent),
  );
  const [loanTermMonthsInput, setLoanTermMonthsInput] = useState(
    String(initialPreset.loanTermMonths),
  );
  const [loanEaInput, setLoanEaInput] = useState(
    String(initialPreset.loanEaPercent),
  );
  const [creditLifeInput, setCreditLifeInput] = useState(
    convertNumbertoString(String(initialPreset.creditLifeInsuranceMonthlyCop)),
  );
  const [soatInput, setSoatInput] = useState(
    convertNumbertoString(String(initialPreset.soatAnnualCop)),
  );
  const [todoRiesgoInput, setTodoRiesgoInput] = useState(
    convertNumbertoString(
      String(initialPreset.comprehensiveInsuranceAnnualCop),
    ),
  );
  const [taxRateInput, setTaxRateInput] = useState(
    String(initialPreset.vehicleTaxRatePercent),
  );
  const [maintenanceInput, setMaintenanceInput] = useState(
    convertNumbertoString(String(initialPreset.annualMaintenanceCop)),
  );
  const [fuelParkingInput, setFuelParkingInput] = useState(
    convertNumbertoString(String(initialPreset.monthlyFuelAndParkingCop)),
  );
  const [depreciationInput, setDepreciationInput] = useState(
    String(initialPreset.annualDepreciationPercent),
  );
  const [horizonMonthsInput, setHorizonMonthsInput] = useState(
    String(initialPreset.horizonMonths),
  );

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

  const result = useMemo(
    () =>
      calculateVehiclePurchase({
        vehicleType,
        vehicleCondition: condition,
        vehiclePriceCop: parseCopInput(priceInput),
        downPaymentPercent: Number(downPaymentPercentInput) || 0,
        loanTermMonths: Number(loanTermMonthsInput) || 48,
        loanEaPercent: Number(loanEaInput) || 0,
        creditLifeInsuranceMonthlyCop: parseCopInput(creditLifeInput),
        soatAnnualCop: parseCopInput(soatInput),
        comprehensiveInsuranceAnnualCop: parseCopInput(todoRiesgoInput),
        vehicleTaxRatePercent: Number(taxRateInput) || 0,
        annualMaintenanceCop: parseCopInput(maintenanceInput),
        monthlyFuelAndParkingCop: parseCopInput(fuelParkingInput),
        annualDepreciationPercent: Number(depreciationInput) || 0,
        horizonMonths: Number(horizonMonthsInput) || 60,
        opportunityEaPercent: topBankEaPercent,
      }),
    [
      vehicleType,
      condition,
      priceInput,
      downPaymentPercentInput,
      loanTermMonthsInput,
      loanEaInput,
      creditLifeInput,
      soatInput,
      todoRiesgoInput,
      taxRateInput,
      maintenanceInput,
      fuelParkingInput,
      depreciationInput,
      horizonMonthsInput,
      topBankEaPercent,
    ],
  );

  function trackInteract(action: string, extra?: Record<string, unknown>) {
    trackEvent("vehicle_purchase_interact", {
      action,
      vehicle_type: vehicleType,
      condition,
      preferred_mode: result?.preferredPaymentMode ?? "contado",
      monthly_outflow_cop: result?.monthlyTotalOutflowWithLoanCop ?? 0,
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
    const preset = VEHICLE_PURCHASE_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setVehicleType(preset.vehicleType);
    setCondition(preset.vehicleCondition);
    setPriceInput(convertNumbertoString(String(preset.vehiclePriceCop)));
    setDownPaymentPercentInput(String(preset.downPaymentPercent));
    setLoanTermMonthsInput(String(preset.loanTermMonths));
    setLoanEaInput(String(preset.loanEaPercent));
    setCreditLifeInput(
      convertNumbertoString(String(preset.creditLifeInsuranceMonthlyCop)),
    );
    setSoatInput(convertNumbertoString(String(preset.soatAnnualCop)));
    setTodoRiesgoInput(
      convertNumbertoString(String(preset.comprehensiveInsuranceAnnualCop)),
    );
    setTaxRateInput(String(preset.vehicleTaxRatePercent));
    setMaintenanceInput(
      convertNumbertoString(String(preset.annualMaintenanceCop)),
    );
    setFuelParkingInput(
      convertNumbertoString(String(preset.monthlyFuelAndParkingCop)),
    );
    setDepreciationInput(String(preset.annualDepreciationPercent));
    setHorizonMonthsInput(String(preset.horizonMonths));
    trackInteract("apply_preset", { preset_id: presetId });
  }

  return (
    <section
      id="simulador-vehiculo"
      aria-labelledby="simulador-vehiculo-titulo"
      className="rounded-2xl border-2 border-secondary/20 bg-primary-foreground p-5 md:p-7 shadow-md space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <Car className="size-3.5" />
            Vehículo Colombia 2026 · Crédito vs. Contado
          </span>
          <h2
            id="simulador-vehiculo-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            Simula cuota, seguros, SOAT, impuesto y costo de oportunidad real
          </h2>
        </div>

        {topBank && (
          <div className="rounded-xl border border-secondary/20 bg-white px-3.5 py-2 text-xs font-canva-sans text-tertiary shrink-0">
            Referencia oportunidad:{" "}
            <strong className="text-secondary">
              {topBank.label} ({topBank.topRateLabel})
            </strong>
          </div>
        )}
      </div>

      {/* Presets 1-clic */}
      <div className="space-y-2">
        <p className="text-xs font-agrandir font-bold uppercase tracking-wide text-tertiary/80">
          Escenarios rápidos en Colombia:
        </p>
        <div className="flex flex-wrap gap-2">
          {VEHICLE_PURCHASE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="rounded-xl border border-secondary/25 bg-white px-3 py-1.5 text-xs font-agrandir font-bold text-secondary hover:border-secondary hover:bg-primary/20 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controles principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-agrandir font-bold text-secondary uppercase">
            Tipo y estado del vehículo
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(["carro", "moto"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setVehicleType(t);
                  const autoTax = estimateColombiaVehicleTaxRatePercent(
                    parseCopInput(priceInput),
                    t,
                    false,
                  );
                  setTaxRateInput(String(autoTax));
                  trackInteract("select_vehicle_type", { type: t });
                }}
                className={`rounded-lg border px-3 py-2 text-xs font-agrandir font-bold transition-colors cursor-pointer ${
                  vehicleType === t
                    ? "border-secondary bg-secondary text-white"
                    : "border-quaternary bg-white text-secondary hover:border-secondary"
                }`}
              >
                {t === "carro" ? "Carro" : "Moto"}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            {(["nuevo", "usado"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCondition(c);
                  trackInteract("select_condition", { condition: c });
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-canva-sans font-semibold transition-colors cursor-pointer ${
                  condition === c
                    ? "border-secondary bg-primary/35 text-secondary"
                    : "border-quaternary bg-white text-tertiary hover:border-secondary"
                }`}
              >
                {c === "nuevo" ? "Nuevo (matrícula)" : "Usado (traspaso)"}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="vehicle-price-input"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Precio del vehículo (COP)
          </label>
          <input
            id="vehicle-price-input"
            type="text"
            inputMode="numeric"
            value={priceInput}
            onChange={(e) => {
              handleCopChange(e.target.value, setPriceInput, "edit_price");
              const num = parseCopInput(e.target.value);
              if (num > 0) {
                setTaxRateInput(
                  String(
                    estimateColombiaVehicleTaxRatePercent(num, vehicleType, false),
                  ),
                );
              }
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
          <p className="text-[11px] font-canva-sans text-tertiary/80">
            Matrícula/traspaso estimado:{" "}
            {result ? formatCOP(result.registrationTransferCop) : "$0"}
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="vehicle-downpayment-input"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Cuota inicial (%) y plazo crédito
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              id="vehicle-downpayment-input"
              type="number"
              min={0}
              max={95}
              value={downPaymentPercentInput}
              onChange={(e) => {
                setDownPaymentPercentInput(e.target.value);
                trackInteract("edit_downpayment");
              }}
              aria-label="Porcentaje de cuota inicial"
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            <select
              aria-label="Plazo del crédito en meses"
              value={loanTermMonthsInput}
              onChange={(e) => {
                setLoanTermMonthsInput(e.target.value);
                setHorizonMonthsInput(e.target.value);
                trackInteract("edit_loan_term");
              }}
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            >
              {[24, 36, 48, 60, 72].map((m) => (
                <option key={m} value={m}>
                  {m} meses
                </option>
              ))}
            </select>
          </div>
          <p className="text-[11px] font-canva-sans text-tertiary/80">
            Financiado: {result ? formatCOP(result.financedAmountCop) : "$0"}
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="vehicle-loan-ea"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Tasa crédito vehicular (% EA)
          </label>
          <input
            id="vehicle-loan-ea"
            type="number"
            step="0.1"
            min={0}
            max={45}
            value={loanEaInput}
            onChange={(e) => {
              setLoanEaInput(e.target.value);
              trackInteract("edit_loan_ea");
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
          <p className="text-[11px] font-canva-sans text-tertiary/80">
            Seguro vida deudor/mes: ${creditLifeInput || "0"}
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="vehicle-soat-input"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            SOAT anual (COP)
          </label>
          <input
            id="vehicle-soat-input"
            type="text"
            inputMode="numeric"
            value={soatInput}
            onChange={(e) =>
              handleCopChange(e.target.value, setSoatInput, "edit_soat")
            }
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="vehicle-todoriesgo-input"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Seguro Todo Riesgo anual (COP)
          </label>
          <input
            id="vehicle-todoriesgo-input"
            type="text"
            inputMode="numeric"
            value={todoRiesgoInput}
            onChange={(e) =>
              handleCopChange(
                e.target.value,
                setTodoRiesgoInput,
                "edit_todo_riesgo",
              )
            }
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="vehicle-maintenance-input"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Mantenimiento + tecnomecánica / año
          </label>
          <input
            id="vehicle-maintenance-input"
            type="text"
            inputMode="numeric"
            value={maintenanceInput}
            onChange={(e) =>
              handleCopChange(
                e.target.value,
                setMaintenanceInput,
                "edit_maintenance",
              )
            }
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="vehicle-fuel-input"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Gasolina, peajes y parqueadero / mes
          </label>
          <input
            id="vehicle-fuel-input"
            type="text"
            inputMode="numeric"
            value={fuelParkingInput}
            onChange={(e) =>
              handleCopChange(e.target.value, setFuelParkingInput, "edit_fuel")
            }
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="vehicle-tax-rate"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Impuesto anual (%) y depreciación (%/año)
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              id="vehicle-tax-rate"
              type="number"
              step="0.1"
              min={0}
              max={5}
              value={taxRateInput}
              onChange={(e) => {
                setTaxRateInput(e.target.value);
                trackInteract("edit_tax_rate");
              }}
              aria-label="Tarifa impuesto vehicular anual"
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            <input
              type="number"
              step="0.5"
              min={0}
              max={30}
              value={depreciationInput}
              onChange={(e) => {
                setDepreciationInput(e.target.value);
                trackInteract("edit_depreciation");
              }}
              aria-label="Depreciación anual estimada"
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
          </div>
          <p className="text-[11px] font-canva-sans text-tertiary/80">
            Impuesto anual: {result ? formatCOP(result.annualTaxCop) : "$0"}
          </p>
        </div>
      </div>

      {result && (
        <div className="space-y-5">
          {/* Veredicto principal */}
          <div
            data-testid="vehicle-verdict"
            className={`rounded-xl border p-4 flex items-start gap-3 ${
              result.preferredPaymentMode === "contado"
                ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                : "border-primary bg-primary/15 text-secondary"
            }`}
          >
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-sm font-canva-sans space-y-1">
              {result.preferredPaymentMode === "contado" ? (
                <p>
                  <strong>Conviene pagar de contado:</strong> financiar al{" "}
                  <strong>{loanEaInput}% EA</strong> cuesta{" "}
                  <strong>
                    {formatCOP(Math.abs(result.creditVsCashDifferenceCop))} más
                  </strong>{" "}
                  en {result.horizonMonths} meses frente a comprar de contado,
                  incluso si mantuvieras el capital financiado rindiendo al{" "}
                  <strong>{result.opportunityNetEaPercent}% EA neto</strong>.
                </p>
              ) : (
                <p>
                  <strong>Conviene financiar con tasa promocional:</strong> como
                  tu crédito ({loanEaInput}% EA) está por debajo del rendimiento
                  neto de tu cuenta remunerada ({result.opportunityNetEaPercent}%
                  EA), invertir el capital no entregado te deja una ventaja de{" "}
                  <strong>{formatCOP(result.creditVsCashDifferenceCop)}</strong>.
                </p>
              )}
              <p className="text-xs opacity-90">
                Regla saludable (máximo 20% del ingreso neto en transporte):
                recomendado ganar al menos{" "}
                <strong>
                  {formatCOP(result.recommendedMinMonthlyNetIncomeCop)}/mes
                </strong>{" "}
                si financias este vehículo.
              </p>
            </div>
          </div>

          {/* 3 KPIs clave */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-quaternary bg-white p-4 space-y-1.5">
              <span className="text-xs font-agrandir font-bold uppercase text-tertiary">
                Flujo mensual total con crédito
              </span>
              <p
                data-testid="vehicle-monthly-outflow"
                className="text-2xl font-agrandir font-bold text-secondary"
              >
                {formatCOP(result.monthlyTotalOutflowWithLoanCop)}
                <span className="text-xs font-canva-sans font-normal text-tertiary">
                  /mes
                </span>
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Cuota crédito: {formatCOP(result.monthlyLoanPaymentCop)} +
                gastos fijos/uso: {formatCOP(result.monthlyFixedAndOperatingCop)}
              </p>
            </div>

            <div className="rounded-xl border border-quaternary bg-white p-4 space-y-1.5">
              <span className="text-xs font-agrandir font-bold uppercase text-tertiary">
                Intereses + depreciación ({result.horizonMonths} m)
              </span>
              <p
                data-testid="vehicle-interest-cost"
                className="text-2xl font-agrandir font-bold text-secondary"
              >
                {formatCOP(
                  result.totalLoanInterestInHorizonCop +
                    result.estimatedDepreciationLossCop,
                )}
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Intereses: {formatCOP(result.totalLoanInterestInHorizonCop)} ·
                Reventa estimada: {formatCOP(result.estimatedResaleValueCop)}
              </p>
            </div>

            <div className="rounded-xl border border-quaternary bg-white p-4 space-y-1.5">
              <span className="text-xs font-agrandir font-bold uppercase text-tertiary">
                Costo de oportunidad si lo inviertes
              </span>
              <p
                data-testid="vehicle-opportunity-portfolio"
                className="text-2xl font-agrandir font-bold text-secondary"
              >
                {formatCOP(result.opportunityPortfolioIfNotBoughtCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Capital acumulado en {result.horizonMonths} meses al{" "}
                {result.opportunityNetEaPercent}% EA neto si invirtieras inicial
                + flujo mensual.
              </p>
            </div>
          </div>

          {/* Tabla comparativa Contado vs. Crédito */}
          <div className="rounded-xl border border-quaternary bg-white p-4 md:p-5 space-y-3">
            <h3 className="font-agrandir font-bold text-base text-secondary flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              Comparativa económica en {result.horizonMonths} meses (Contado vs.
              Crédito)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs md:text-sm font-canva-sans border-collapse">
                <thead>
                  <tr className="border-b border-quaternary text-tertiary">
                    <th className="py-2 pr-3 font-agrandir">Concepto</th>
                    <th className="py-2 px-3 font-agrandir">De Contado</th>
                    <th className="py-2 pl-3 font-agrandir">Con Crédito</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-quaternary/60 text-secondary">
                  <tr>
                    <td className="py-2 pr-3">Desembolso inicial + matrícula</td>
                    <td className="py-2 px-3 font-semibold">
                      {formatCOP(
                        result.vehiclePriceCop + result.registrationTransferCop,
                      )}
                    </td>
                    <td className="py-2 pl-3 font-semibold">
                      {formatCOP(
                        result.downPaymentCop + result.registrationTransferCop,
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3">Intereses + seguro vida crédito</td>
                    <td className="py-2 px-3">$0</td>
                    <td className="py-2 pl-3">
                      {formatCOP(
                        result.totalLoanInterestInHorizonCop +
                          result.totalCreditLifeInHorizonCop,
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3">
                      SOAT, todo riesgo, impuesto, mantenimiento y uso
                    </td>
                    <td className="py-2 px-3">
                      {formatCOP(result.totalFixedAndOperatingInHorizonCop)}
                    </td>
                    <td className="py-2 pl-3">
                      {formatCOP(result.totalFixedAndOperatingInHorizonCop)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3">
                      Valor de reventa recuperado al final
                    </td>
                    <td className="py-2 px-3 text-emerald-700 font-semibold">
                      - {formatCOP(result.estimatedResaleValueCop)}
                    </td>
                    <td className="py-2 pl-3 text-emerald-700 font-semibold">
                      - {formatCOP(result.estimatedResaleValueCop)}
                    </td>
                  </tr>
                  <tr className="bg-primary-foreground/60 font-bold">
                    <td className="py-2.5 pr-3">
                      Costo económico neto mensual real
                    </td>
                    <td className="py-2.5 px-3">
                      {formatCOP(result.monthlyTrueEconomicCostCashCop)}/mes
                    </td>
                    <td className="py-2.5 pl-3">
                      {formatCOP(result.monthlyTrueEconomicCostCreditCop)}/mes
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Puentes de conversión */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-secondary/20 bg-white p-4">
            <div className="flex flex-wrap gap-3 text-xs md:text-sm font-agrandir font-bold">
              <Link
                href="/calculadoras/calculadora-de-credito"
                className="inline-flex items-center gap-1.5 text-secondary hover:underline"
              >
                <Landmark className="w-4 h-4" />
                Simular abonos extra a tu crédito
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/calculadoras/calculadora-de-rentabilidad"
                className="inline-flex items-center gap-1.5 text-secondary hover:underline"
              >
                <TrendingUp className="w-4 h-4" />
                Comparar cuentas EA para tu cuota inicial
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <Link
              href="/recursos#plantilla-finanzas-colombia"
              onClick={() =>
                trackEvent("product_cta_click", {
                  product_id: "plantilla-finanzas-colombia",
                  source: "vehicle_calculator_bridge",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
            >
              Controlar gastos del vehículo en Plantilla PRO
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
