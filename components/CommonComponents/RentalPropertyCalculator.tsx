"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Home,
  KeyRound,
  Landmark,
  TrendingUp,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import {
  rankProfitabilityBanks,
  type ProfitabilityRatesMap,
} from "@/lib/profitabilityRanking";
import {
  calculateRentalPropertyInvestment,
  RENTAL_PROPERTY_PRESETS,
  type RentalPropertyPreset,
} from "@/lib/rentalPropertyHelpers";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface RentalPropertyCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function RentalPropertyCalculator({
  profitability,
}: RentalPropertyCalculatorProps) {
  const initial = RENTAL_PROPERTY_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [priceInput, setPriceInput] = useState(
    convertNumbertoString(String(initial.input.propertyPriceCop)),
  );
  const [downPaymentInput, setDownPaymentInput] = useState(
    String(initial.input.downPaymentPercent),
  );
  const [closingInput, setClosingInput] = useState(
    String(initial.input.closingCostsPercent),
  );
  const [rateInput, setRateInput] = useState(
    String(initial.input.mortgageRateEaPercent),
  );
  const [termYearsInput, setTermYearsInput] = useState(
    String(initial.input.termYears),
  );
  const [tradRentInput, setTradRentInput] = useState(
    convertNumbertoString(String(initial.input.traditionalMonthlyRentCop)),
  );
  const [tradVacancyInput, setTradVacancyInput] = useState(
    String(initial.input.traditionalVacancyPercent),
  );
  const [nightlyRateInput, setNightlyRateInput] = useState(
    convertNumbertoString(String(initial.input.shortTermNightlyRateCop)),
  );
  const [occupancyInput, setOccupancyInput] = useState(
    String(initial.input.shortTermOccupancyPercent),
  );
  const [platformFeeInput, setPlatformFeeInput] = useState(
    String(initial.input.shortTermPlatformAndMgmtPercent),
  );
  const [shortTermOpsInput, setShortTermOpsInput] = useState(
    convertNumbertoString(String(initial.input.shortTermExtraMonthlyOpsCop)),
  );
  const [furnishingInput, setFurnishingInput] = useState(
    convertNumbertoString(String(initial.input.shortTermExtraFurnishingCop)),
  );
  const [hoaInput, setHoaInput] = useState(
    convertNumbertoString(String(initial.input.monthlyHoaAdminCop)),
  );
  const [predialInput, setPredialInput] = useState(
    convertNumbertoString(String(initial.input.annualPredialAndInsuranceCop)),
  );
  const [maintenanceInput, setMaintenanceInput] = useState(
    String(initial.input.annualMaintenancePercent),
  );
  const [taxRateInput, setTaxRateInput] = useState(
    String(initial.input.incomeTaxRatePercent),
  );
  const [appreciationInput, setAppreciationInput] = useState(
    String(initial.input.annualAppreciationPercent),
  );
  const [horizonInput, setHorizonInput] = useState(
    String(initial.input.horizonYears),
  );
  const [cdtEaInput, setCdtEaInput] = useState("10.2");
  const [showTable, setShowTable] = useState(false);

  const topBank = useMemo(() => {
    const ranked = rankProfitabilityBanks({
      profitability,
      capitalCop: 80_000_000,
      months: 12,
      applyGmf4x1000: false,
    });
    return ranked[0] ?? null;
  }, [profitability]);

  const topBankEaPercent = topBank ? topBank.topRateDecimal * 100 : 9.5;

  const applyPreset = (preset: RentalPropertyPreset) => {
    setActivePresetId(preset.id);
    setPriceInput(convertNumbertoString(String(preset.input.propertyPriceCop)));
    setDownPaymentInput(String(preset.input.downPaymentPercent));
    setClosingInput(String(preset.input.closingCostsPercent));
    setRateInput(String(preset.input.mortgageRateEaPercent));
    setTermYearsInput(String(preset.input.termYears));
    setTradRentInput(
      convertNumbertoString(String(preset.input.traditionalMonthlyRentCop)),
    );
    setTradVacancyInput(String(preset.input.traditionalVacancyPercent));
    setNightlyRateInput(
      convertNumbertoString(String(preset.input.shortTermNightlyRateCop)),
    );
    setOccupancyInput(String(preset.input.shortTermOccupancyPercent));
    setPlatformFeeInput(String(preset.input.shortTermPlatformAndMgmtPercent));
    setShortTermOpsInput(
      convertNumbertoString(String(preset.input.shortTermExtraMonthlyOpsCop)),
    );
    setFurnishingInput(
      convertNumbertoString(String(preset.input.shortTermExtraFurnishingCop)),
    );
    setHoaInput(convertNumbertoString(String(preset.input.monthlyHoaAdminCop)));
    setPredialInput(
      convertNumbertoString(String(preset.input.annualPredialAndInsuranceCop)),
    );
    setMaintenanceInput(String(preset.input.annualMaintenancePercent));
    setTaxRateInput(String(preset.input.incomeTaxRatePercent));
    setAppreciationInput(String(preset.input.annualAppreciationPercent));
    setHorizonInput(String(preset.input.horizonYears));
    trackEvent("rental_property_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      calculateRentalPropertyInvestment({
        propertyPriceCop: parseCopInput(priceInput),
        downPaymentPercent: Number(downPaymentInput) || 30,
        closingCostsPercent: Number(closingInput) || 0,
        mortgageRateEaPercent: Number(rateInput) || 0,
        termYears: Number(termYearsInput) || 15,
        traditionalMonthlyRentCop: parseCopInput(tradRentInput),
        traditionalVacancyPercent: Number(tradVacancyInput) || 0,
        shortTermNightlyRateCop: parseCopInput(nightlyRateInput),
        shortTermOccupancyPercent: Number(occupancyInput) || 0,
        shortTermPlatformAndMgmtPercent: Number(platformFeeInput) || 0,
        shortTermExtraMonthlyOpsCop: parseCopInput(shortTermOpsInput),
        shortTermExtraFurnishingCop: parseCopInput(furnishingInput),
        monthlyHoaAdminCop: parseCopInput(hoaInput),
        annualPredialAndInsuranceCop: parseCopInput(predialInput),
        annualMaintenancePercent: Number(maintenanceInput) || 0,
        incomeTaxRatePercent: Number(taxRateInput) || 0,
        annualAppreciationPercent: Number(appreciationInput) || 0,
        horizonYears: Number(horizonInput) || 10,
        savingsAccountEaPercent: topBankEaPercent,
        cdtEaPercent: Number(cdtEaInput) || 10.2,
      }),
    [
      priceInput,
      downPaymentInput,
      closingInput,
      rateInput,
      termYearsInput,
      tradRentInput,
      tradVacancyInput,
      nightlyRateInput,
      occupancyInput,
      platformFeeInput,
      shortTermOpsInput,
      furnishingInput,
      hoaInput,
      predialInput,
      maintenanceInput,
      taxRateInput,
      appreciationInput,
      horizonInput,
      topBankEaPercent,
      cdtEaInput,
    ],
  );

  const winnerLabel =
    result.winner === "short_term"
      ? "Renta Corta (Airbnb / Booking)"
      : result.winner === "traditional"
        ? "Arriendo Tradicional"
        : result.winner === "cdt"
          ? "CDT a 360 días"
          : `Cuenta Remunerada (${topBank ? topBank.label : "EA líder"})`;

  return (
    <section
      id="simulador-inversion-inmueble"
      aria-labelledby="simulador-inversion-inmueble-titulo"
      className="my-8 rounded-2xl border border-secondary/20 bg-white p-5 shadow-sm md:p-7"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-xs font-agrandir font-bold text-secondary">
            <Building2 className="size-3.5" />
            Inversión Inmobiliaria Colombia · Cap Rate & Cash-on-Cash
          </span>
          <h2
            id="simulador-inversion-inmueble-titulo"
            className="font-agrandir text-xl font-bold text-tertiary md:text-2xl"
          >
            Arriendo Tradicional vs. Renta Corta (Airbnb) vs. Cuenta EA / CDT
          </h2>
          <p className="max-w-3xl font-canva-sans text-sm text-tertiary/80">
            Calcula tu rentabilidad neta real descontando administración PH,
            predial, vacancia, mantenimiento, impuestos, crédito hipotecario y
            amoblamiento, frente a la mejor cuenta EA en vivo ({topBankEaPercent.toFixed(2)}% EA).
          </p>
        </div>

        <Link
          href="/calculadoras/gastos-notariales-y-escrituracion"
          className="inline-flex items-center gap-1.5 rounded-lg border border-secondary/25 bg-primary/40 px-3 py-1.5 text-xs font-agrandir font-bold text-secondary transition-colors hover:bg-primary"
        >
          Ver gastos de escrituración <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Presets */}
      <div className="mb-6 flex flex-wrap gap-2">
        {RENTAL_PROPERTY_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-agrandir font-bold transition-colors ${
                isActive
                  ? "border-secondary bg-secondary text-white"
                  : "border-gray-200 bg-primary/40 text-tertiary hover:border-secondary/40"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Formulario en 3 bloques */}
      <div className="space-y-4">
        <div className="grid gap-4 rounded-xl border border-gray-200 bg-primary/30 p-4 md:grid-cols-4">
          <div>
            <label
              htmlFor="rental-property-price"
              className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
            >
              Precio del inmueble (COP)
            </label>
            <input
              id="rental-property-price"
              type="text"
              inputMode="numeric"
              value={priceInput}
              onChange={(e) => {
                if (validarNumero(e.target.value)) {
                  setPriceInput(
                    convertNumbertoString(convertStringtoNumber(e.target.value)),
                  );
                }
              }}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="rental-down-payment"
              className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
            >
              Cuota inicial (% · 100% = contado)
            </label>
            <input
              id="rental-down-payment"
              type="number"
              min="10"
              max="100"
              step="5"
              value={downPaymentInput}
              onChange={(e) => setDownPaymentInput(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="rental-mortgage-rate"
              className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
            >
              Tasa crédito (% EA) y plazo (años)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                id="rental-mortgage-rate"
                type="number"
                min="0"
                max="25"
                step="0.2"
                value={rateInput}
                onChange={(e) => setRateInput(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
              />
              <input
                id="rental-term-years"
                type="number"
                min="1"
                max="30"
                value={termYearsInput}
                onChange={(e) => setTermYearsInput(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="rental-closing-appreciation"
              className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
            >
              Cierre (%) / Valorización (% anual)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                id="rental-closing-appreciation"
                type="number"
                min="0"
                max="8"
                step="0.5"
                value={closingInput}
                onChange={(e) => setClosingInput(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
              />
              <input
                aria-label="Valorización anual esperada"
                type="number"
                min="-2"
                max="15"
                step="0.5"
                value={appreciationInput}
                onChange={(e) => setAppreciationInput(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Arriendo tradicional vs Renta corta + costos fijos */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">
            <p className="flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary">
              <Home className="size-3.5" /> Arriendo Tradicional
            </p>
            <div>
              <label
                htmlFor="rental-trad-rent"
                className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
              >
                Canon mensual (COP)
              </label>
              <input
                id="rental-trad-rent"
                type="text"
                inputMode="numeric"
                value={tradRentInput}
                onChange={(e) => {
                  if (validarNumero(e.target.value)) {
                    setTradRentInput(
                      convertNumbertoString(convertStringtoNumber(e.target.value)),
                    );
                  }
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="rental-trad-vacancy"
                className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
              >
                Vacancia anual estimada (%)
              </label>
              <input
                id="rental-trad-vacancy"
                type="number"
                min="0"
                max="50"
                step="1"
                value={tradVacancyInput}
                onChange={(e) => setTradVacancyInput(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">
            <p className="flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary">
              <KeyRound className="size-3.5" /> Renta Corta (Airbnb / Booking)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="rental-nightly-rate"
                  className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
                >
                  Tarifa noche (COP)
                </label>
                <input
                  id="rental-nightly-rate"
                  type="text"
                  inputMode="numeric"
                  value={nightlyRateInput}
                  onChange={(e) => {
                    if (validarNumero(e.target.value)) {
                      setNightlyRateInput(
                        convertNumbertoString(convertStringtoNumber(e.target.value)),
                      );
                    }
                  }}
                  className="w-full rounded-lg border border-gray-300 px-2.5 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="rental-occupancy"
                  className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
                >
                  Ocupación (%)
                </label>
                <input
                  id="rental-occupancy"
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={occupancyInput}
                  onChange={(e) => setOccupancyInput(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-2.5 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="rental-platform-fee"
                  className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
                >
                  Plataforma/Op. (%)
                </label>
                <input
                  id="rental-platform-fee"
                  type="number"
                  min="0"
                  max="45"
                  step="1"
                  value={platformFeeInput}
                  onChange={(e) => setPlatformFeeInput(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-2.5 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="rental-extra-ops"
                  className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
                >
                  Servicios/aseo mes
                </label>
                <input
                  id="rental-extra-ops"
                  type="text"
                  inputMode="numeric"
                  value={shortTermOpsInput}
                  onChange={(e) => {
                    if (validarNumero(e.target.value)) {
                      setShortTermOpsInput(
                        convertNumbertoString(convertStringtoNumber(e.target.value)),
                      );
                    }
                  }}
                  className="w-full rounded-lg border border-gray-300 px-2.5 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="rental-furnishing"
                className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
              >
                Amoblamiento extra renta corta (COP)
              </label>
              <input
                id="rental-furnishing"
                type="text"
                inputMode="numeric"
                value={furnishingInput}
                onChange={(e) => {
                  if (validarNumero(e.target.value)) {
                    setFurnishingInput(
                      convertNumbertoString(convertStringtoNumber(e.target.value)),
                    );
                  }
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">
            <p className="flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary">
              <Landmark className="size-3.5" /> Costos del Inmueble y Horizonte
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="rental-hoa"
                  className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
                >
                  Admin PH / mes
                </label>
                <input
                  id="rental-hoa"
                  type="text"
                  inputMode="numeric"
                  value={hoaInput}
                  onChange={(e) => {
                    if (validarNumero(e.target.value)) {
                      setHoaInput(
                        convertNumbertoString(convertStringtoNumber(e.target.value)),
                      );
                    }
                  }}
                  className="w-full rounded-lg border border-gray-300 px-2.5 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="rental-predial"
                  className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
                >
                  Predial+seguro/año
                </label>
                <input
                  id="rental-predial"
                  type="text"
                  inputMode="numeric"
                  value={predialInput}
                  onChange={(e) => {
                    if (validarNumero(e.target.value)) {
                      setPredialInput(
                        convertNumbertoString(convertStringtoNumber(e.target.value)),
                      );
                    }
                  }}
                  className="w-full rounded-lg border border-gray-300 px-2.5 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="rental-maintenance"
                  className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
                >
                  Mant. anual (%)
                </label>
                <input
                  id="rental-maintenance"
                  type="number"
                  min="0"
                  max="4"
                  step="0.1"
                  value={maintenanceInput}
                  onChange={(e) => setMaintenanceInput(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-2.5 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="rental-tax-rate"
                  className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
                >
                  Renta efectiva (%)
                </label>
                <input
                  id="rental-tax-rate"
                  type="number"
                  min="0"
                  max="39"
                  step="1"
                  value={taxRateInput}
                  onChange={(e) => setTaxRateInput(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-2.5 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="rental-horizon"
                  className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
                >
                  Horizonte (años)
                </label>
                <input
                  id="rental-horizon"
                  type="number"
                  min="1"
                  max="25"
                  value={horizonInput}
                  onChange={(e) => setHorizonInput(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-2.5 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="rental-cdt-ea"
                  className="mb-1 block text-xs font-agrandir font-bold text-tertiary"
                >
                  Tasa CDT 360d (% EA)
                </label>
                <input
                  id="rental-cdt-ea"
                  type="number"
                  min="1"
                  max="20"
                  step="0.2"
                  value={cdtEaInput}
                  onChange={(e) => setCdtEaInput(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-2.5 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Veredicto */}
      <div
        data-testid="rental-verdict"
        className="mt-6 rounded-xl border border-secondary/30 bg-secondary/5 p-4"
      >
        <p className="font-agrandir text-base font-bold text-tertiary">
          Mejor patrimonio proyectado a {horizonInput || 10} años:{" "}
          <span className="text-secondary">{winnerLabel}</span>
        </p>
        <p className="mt-1.5 font-canva-sans text-sm text-tertiary/85">
          Efectivo inicial en arriendo tradicional:{" "}
          <strong>{formatCOP(result.traditionalInitialCashCop)}</strong> (cuota
          hipotecaria:{" "}
          <strong>{formatCOP(result.monthlyMortgageCop)}/mes</strong>).{" "}
          {result.breakevenShortTermOccupancyPercent !== null
            ? `La renta corta necesita al menos ${result.breakevenShortTermOccupancyPercent}% de ocupación mensual para igualar el flujo operativo neto del arriendo tradicional.`
            : "Con la tarifa por noche actual, la renta corta no logra igualar al arriendo tradicional ni al 100% de ocupación."}
        </p>
      </div>

      {/* 4 Cards Comparativas */}
      <div className="mt-5 grid gap-4 md:grid-cols-4">
        <div
          data-testid="rental-traditional-card"
          className="rounded-xl border border-gray-200 bg-white p-4"
        >
          <p className="text-xs font-agrandir font-bold text-secondary">
            Arriendo Tradicional
          </p>
          <p className="mt-1 font-agrandir text-lg font-bold text-tertiary">
            {formatCOP(result.traditional.finalNetWorthCop)}
          </p>
          <p className="text-[11px] text-tertiary/70">
            Patrimonio neto a {horizonInput || 10} años
          </p>
          <div className="mt-2 space-y-1 text-xs text-tertiary/85">
            <p>
              Flujo Año 1:{" "}
              <strong>
                {formatCOP(result.traditional.netMonthlyCashFlowYear1Cop)}/mes
              </strong>
            </p>
            <p>
              Cap Rate neto:{" "}
              <strong>{result.traditional.netCapRatePercent}%</strong> (Bruto:{" "}
              {result.traditional.grossCapRatePercent}%)
            </p>
            <p>
              Cash-on-Cash:{" "}
              <strong>{result.traditional.cashOnCashYear1Percent}%</strong> ·
              CAGR: {result.traditional.annualizedReturnPercent}% EA
            </p>
          </div>
        </div>

        <div
          data-testid="rental-short-term-card"
          className="rounded-xl border border-gray-200 bg-white p-4"
        >
          <p className="text-xs font-agrandir font-bold text-secondary">
            Renta Corta (Airbnb)
          </p>
          <p className="mt-1 font-agrandir text-lg font-bold text-tertiary">
            {formatCOP(result.shortTerm.finalNetWorthCop)}
          </p>
          <p className="text-[11px] text-tertiary/70">
            Patrimonio neto (incl. dotación {formatCOP(parseCopInput(furnishingInput))})
          </p>
          <div className="mt-2 space-y-1 text-xs text-tertiary/85">
            <p>
              Flujo Año 1:{" "}
              <strong>
                {formatCOP(result.shortTerm.netMonthlyCashFlowYear1Cop)}/mes
              </strong>
            </p>
            <p>
              Cap Rate neto:{" "}
              <strong>{result.shortTerm.netCapRatePercent}%</strong> (Bruto:{" "}
              {result.shortTerm.grossCapRatePercent}%)
            </p>
            <p>
              Cash-on-Cash:{" "}
              <strong>{result.shortTerm.cashOnCashYear1Percent}%</strong> ·
              CAGR: {result.shortTerm.annualizedReturnPercent}% EA
            </p>
          </div>
        </div>

        <div
          data-testid="rental-savings-ea-card"
          className="rounded-xl border border-gray-200 bg-primary/25 p-4"
        >
          <p className="text-xs font-agrandir font-bold text-tertiary">
            {topBank ? topBank.label : "Cuenta EA"} ({topBankEaPercent.toFixed(2)}% EA)
          </p>
          <p className="mt-1 font-agrandir text-lg font-bold text-tertiary">
            {formatCOP(result.savingsAccount.finalNetWorthCop)}
          </p>
          <p className="text-[11px] text-tertiary/70">
            Neto tras 7% retención ({result.savingsAccountNetEaPercent}% EA)
          </p>
          <div className="mt-2 space-y-1 text-xs text-tertiary/85">
            <p>
              Capital inicial:{" "}
              <strong>{formatCOP(result.savingsAccount.initialCashCop)}</strong>
            </p>
            <p>
              CAGR efectivo:{" "}
              <strong>{result.savingsAccount.annualizedReturnPercent}% EA</strong>
            </p>
            <Link
              href={topBank?.href ?? "/calculadoras/calculadora-de-rentabilidad"}
              className="inline-block font-agrandir font-bold text-secondary hover:underline"
            >
              Ver banco líder →
            </Link>
          </div>
        </div>

        <div
          data-testid="rental-cdt-card"
          className="rounded-xl border border-gray-200 bg-primary/25 p-4"
        >
          <p className="text-xs font-agrandir font-bold text-tertiary">
            CDT 360 días ({cdtEaInput || "10.2"}% EA)
          </p>
          <p className="mt-1 font-agrandir text-lg font-bold text-tertiary">
            {formatCOP(result.cdt.finalNetWorthCop)}
          </p>
          <p className="text-[11px] text-tertiary/70">
            Neto tras 4% retención ({result.cdtNetEaPercent}% EA)
          </p>
          <div className="mt-2 space-y-1 text-xs text-tertiary/85">
            <p>
              Capital inicial:{" "}
              <strong>{formatCOP(result.cdt.initialCashCop)}</strong>
            </p>
            <p>
              CAGR efectivo:{" "}
              <strong>{result.cdt.annualizedReturnPercent}% EA</strong>
            </p>
            <Link
              href="/calculadoras/cdt-escalera-colombia"
              className="inline-block font-agrandir font-bold text-secondary hover:underline"
            >
              Simular escalera CDT →
            </Link>
          </div>
        </div>
      </div>

      {/* Tabla anual colapsable */}
      <div className="mt-5">
        <button
          type="button"
          onClick={() => setShowTable((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary hover:underline"
        >
          <TrendingUp className="size-4" />
          {showTable
            ? "Ocultar evolución año a año"
            : "Ver evolución patrimonial año a año"}
        </button>

        {showTable && (
          <div className="mt-3 overflow-x-auto rounded-xl border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
              <thead className="bg-primary/50 font-agrandir font-bold text-tertiary">
                <tr>
                  <th className="px-3 py-2">Año</th>
                  <th className="px-3 py-2">Valor inmueble</th>
                  <th className="px-3 py-2">Patrimonio Tradicional</th>
                  <th className="px-3 py-2">Patrimonio Renta Corta</th>
                  <th className="px-3 py-2">Cuenta EA</th>
                  <th className="px-3 py-2">CDT 360d</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white font-canva-sans text-tertiary">
                {result.yearlySeries.map((row) => (
                  <tr key={row.year}>
                    <td className="px-3 py-2 font-bold">Año {row.year}</td>
                    <td className="px-3 py-2">{formatCOP(row.propertyValueCop)}</td>
                    <td className="px-3 py-2 font-bold text-secondary">
                      {formatCOP(row.traditionalNetWorthCop)}
                    </td>
                    <td className="px-3 py-2 font-bold text-tertiary">
                      {formatCOP(row.shortTermNetWorthCop)}
                    </td>
                    <td className="px-3 py-2">{formatCOP(row.savingsEaNetWorthCop)}</td>
                    <td className="px-3 py-2">{formatCOP(row.cdtNetWorthCop)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
