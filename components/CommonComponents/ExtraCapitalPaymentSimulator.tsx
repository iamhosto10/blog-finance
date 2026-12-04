"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  PiggyBank,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import { simulateExtraCapitalPayments } from "@/lib/creditAndHousingHelpers";
import { trackEvent } from "@/lib/gtag";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface ExtraPaymentPreset {
  id: string;
  label: string;
  monto: string;
  tasaEa: string;
  plazoMeses: number;
  abonoExtra: string;
}

const PRESETS_BY_CONTEXT: Record<"credito" | "vivienda", ExtraPaymentPreset[]> = {
  credito: [
    {
      id: "libre-15m",
      label: "Libre inversión ($15M · 36m · +$250k)",
      monto: "15,000,000",
      tasaEa: "21.0",
      plazoMeses: 36,
      abonoExtra: "250,000",
    },
    {
      id: "consolidacion-30m",
      label: "Consolidación ($30M · 48m · +$400k)",
      monto: "30,000,000",
      tasaEa: "18.0",
      plazoMeses: 48,
      abonoExtra: "400,000",
    },
    {
      id: "tarjeta-8m",
      label: "Tarjeta ($8M · 24m · +$150k)",
      monto: "8,000,000",
      tasaEa: "25.0",
      plazoMeses: 24,
      abonoExtra: "150,000",
    },
  ],
  vivienda: [
    {
      id: "vis-140m",
      label: "Vivienda VIS ($140M · 20a · +$400k)",
      monto: "140,000,000",
      tasaEa: "11.5",
      plazoMeses: 240,
      abonoExtra: "400,000",
    },
    {
      id: "novis-220m",
      label: "No VIS ($220M · 20a · +$800k)",
      monto: "220,000,000",
      tasaEa: "11.5",
      plazoMeses: 240,
      abonoExtra: "800,000",
    },
    {
      id: "leasing-300m",
      label: "Leasing ($300M · 15a · +$1.2M)",
      monto: "300,000,000",
      tasaEa: "11.0",
      plazoMeses: 180,
      abonoExtra: "1,200,000",
    },
  ],
};

const TERM_OPTIONS_BY_CONTEXT: Record<"credito" | "vivienda", number[]> = {
  credito: [12, 18, 24, 36, 48, 60, 72],
  vivienda: [60, 120, 180, 240, 300, 360],
};

interface ExtraCapitalPaymentSimulatorProps {
  context: "credito" | "vivienda";
}

export default function ExtraCapitalPaymentSimulator({
  context,
}: ExtraCapitalPaymentSimulatorProps) {
  const presets = PRESETS_BY_CONTEXT[context];
  const initialPreset = presets[0];

  const [montoInput, setMontoInput] = useState(initialPreset.monto);
  const [tasaEaInput, setTasaEaInput] = useState(initialPreset.tasaEa);
  const [plazoMeses, setPlazoMeses] = useState(initialPreset.plazoMeses);
  const [abonoExtraInput, setAbonoExtraInput] = useState(
    initialPreset.abonoExtra,
  );

  const montoPrestamoCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(montoInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [montoInput]);

  const tasaEaPercent = useMemo(() => {
    const parsed = Number(tasaEaInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 100) : 0;
  }, [tasaEaInput]);

  const abonoExtraMensualCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(abonoExtraInput));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [abonoExtraInput]);

  const simulation = useMemo(
    () =>
      simulateExtraCapitalPayments({
        montoPrestamoCop,
        tasaEaPercent,
        plazoMeses,
        abonoExtraMensualCop,
      }),
    [montoPrestamoCop, tasaEaPercent, plazoMeses, abonoExtraMensualCop],
  );

  function trackInteraction(
    action: string,
    extra?: Record<string, string | number>,
  ) {
    trackEvent("extra_payment_sim_interact", {
      context,
      action,
      plazo_meses: plazoMeses,
      ...extra,
    });
  }

  function handleNumericChange(
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
  ) {
    if (!validarNumero(value)) return;
    if (value.trim() === "") {
      setter("");
      return;
    }
    const normalized = convertStringtoNumber(value);
    setter(convertNumbertoString(normalized));
  }

  function handleRateChange(value: string) {
    const cleaned = value.replace(",", ".");
    if (cleaned === "" || /^\d{0,2}(?:\.\d{0,2})?$/.test(cleaned)) {
      setTasaEaInput(cleaned);
    }
  }

  const ctaConfig =
    context === "vivienda"
      ? {
          productId: "kit-comprador-vivienda",
          href: "/recursos?producto=kit-comprador-vivienda#kit-comprador-vivienda",
          text: "Quieres simular abonos puntuales (prima y cesantías) mes a mes?",
          buttonLabel: "Ver Kit Comprador de Vivienda ($39.000)",
        }
      : {
          productId: "plantilla-finanzas-colombia",
          href: "/recursos?producto=plantilla-finanzas-colombia#plantilla-finanzas-colombia",
          text: "¿Quieres organizar tus abonos extra y presupuesto mensual en un solo tablero?",
          buttonLabel: "Ver Plantilla Finanzas PRO ($29.000)",
        };

  return (
    <section
      id="simulador-abonos-extra"
      aria-labelledby="abonos-extra-titulo"
      className="rounded-2xl border border-secondary/20 bg-white p-5 md:p-7 shadow-md space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-secondary/10 pb-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
            <PiggyBank className="size-3.5" />
            {context === "vivienda"
              ? "Acelera el pago de tu vivienda"
              : "Ahorra intereses con abonos a capital"}
          </span>
          <h2
            id="abonos-extra-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            Simulador de abonos extraordinarios a capital (Plazo vs. Cuota)
          </h2>
          <p className="font-canva-sans text-xs md:text-sm text-tertiary/85 max-w-3xl">
            En Colombia puedes pedirle a tu banco que cada abono extra a capital
            aplique a <strong>reducción de plazo</strong> o a{" "}
            <strong>reducción de cuota</strong>. Compara cuánto tiempo e
            intereses ahorras en ambos escenarios.
          </p>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => {
              setMontoInput(preset.monto);
              setTasaEaInput(preset.tasaEa);
              setPlazoMeses(preset.plazoMeses);
              setAbonoExtraInput(preset.abonoExtra);
              trackInteraction("preset_select", { preset: preset.id });
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-secondary/25 bg-primary-foreground px-3.5 py-1.5 text-xs font-agrandir font-bold text-secondary hover:bg-primary/25 transition-colors cursor-pointer"
          >
            <Sparkles className="size-3.5" />
            {preset.label}
          </button>
        ))}
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor={`extra-monto-${context}`}
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Saldo / monto del crédito (COP)
          </label>
          <input
            id={`extra-monto-${context}`}
            type="text"
            inputMode="numeric"
            value={montoInput}
            onChange={(e) => {
              handleNumericChange(e.target.value, setMontoInput);
              trackInteraction("monto_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`extra-tasa-${context}`}
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Tasa efectiva anual (% EA)
          </label>
          <input
            id={`extra-tasa-${context}`}
            type="text"
            inputMode="decimal"
            value={tasaEaInput}
            onChange={(e) => {
              handleRateChange(e.target.value);
              trackInteraction("tasa_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`extra-plazo-${context}`}
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Plazo pactado
          </label>
          <select
            id={`extra-plazo-${context}`}
            value={plazoMeses}
            onChange={(e) => {
              const months = Number(e.target.value);
              setPlazoMeses(months);
              trackInteraction("plazo_change", { plazo_meses: months });
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {TERM_OPTIONS_BY_CONTEXT[context].map((months) => (
              <option key={months} value={months}>
                {months >= 60 && months % 12 === 0
                  ? `${months / 12} años (${months} meses)`
                  : `${months} meses`}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`extra-abono-${context}`}
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Abono extra mensual (COP)
          </label>
          <input
            id={`extra-abono-${context}`}
            type="text"
            inputMode="numeric"
            value={abonoExtraInput}
            onChange={(e) => {
              handleNumericChange(e.target.value, setAbonoExtraInput);
              trackInteraction("abono_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {simulation ? (
        <div className="space-y-4">
          {/* Veredicto */}
          <div
            data-testid={`extra-payment-verdict-${context}`}
            className="rounded-xl border-2 border-primary/50 bg-primary/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                <TrendingDown className="size-4" />
                Impacto de abonar {formatCOP(simulation.abonoExtraMensualCop)}
                /mes extra
              </p>
              <p className="font-agrandir font-bold text-lg md:text-xl text-secondary">
                {simulation.abonoExtraMensualCop > 0
                  ? `Reduciendo plazo ahorras ${formatCOP(simulation.reduccionPlazo.ahorroInteresesCop)} en intereses y terminas ${simulation.reduccionPlazo.mesesAhorrados} meses (${simulation.reduccionPlazo.aniosAhorrados} años) antes.`
                  : "Ingresa un abono mensual extra mayor a $0 para calcular tu ahorro."}
              </p>
            </div>
            <div className="rounded-xl bg-white px-4 py-2.5 border border-secondary/15 shrink-0 text-left sm:text-right">
              <p className="text-[11px] font-canva-sans text-tertiary/75">
                Cuota base sin abonos
              </p>
              <p className="font-agrandir font-bold text-lg text-secondary">
                {formatCOP(simulation.cuotaBaseMensualCop)}/mes
              </p>
            </div>
          </div>

          {/* Escenarios */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              data-testid={`extra-payment-term-card-${context}`}
              className="rounded-xl border-2 border-secondary bg-primary-foreground/65 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                  <CalendarClock className="size-4" />
                  Opción 1: Reducción de plazo
                </p>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-white">
                  Mayor ahorro
                </span>
              </div>
              <p className="font-agrandir font-bold text-2xl text-secondary">
                {simulation.reduccionPlazo.mesesReales} meses
                <span className="text-sm font-canva-sans font-semibold text-tertiary/80 ml-2">
                  (vs. {simulation.plazoOriginalMeses} originales)
                </span>
              </p>
              <dl className="grid grid-cols-2 gap-2 text-xs font-canva-sans pt-1">
                <div>
                  <dt className="text-tertiary/75">Ahorro en intereses</dt>
                  <dd className="font-agrandir font-bold text-sm text-secondary">
                    {formatCOP(simulation.reduccionPlazo.ahorroInteresesCop)} (
                    {simulation.reduccionPlazo.porcentajeAhorroIntereses}%)
                  </dd>
                </div>
                <div>
                  <dt className="text-tertiary/75">Desembolso mensual</dt>
                  <dd className="font-agrandir font-bold text-sm text-tertiary">
                    {formatCOP(simulation.reduccionPlazo.desembolsoMensualCop)}
                  </dd>
                </div>
                <div>
                  <dt className="text-tertiary/75">Intereses totales</dt>
                  <dd className="font-semibold text-tertiary">
                    {formatCOP(simulation.reduccionPlazo.interesTotalCop)}
                  </dd>
                </div>
                <div>
                  <dt className="text-tertiary/75">Sin abono pagarías</dt>
                  <dd className="font-semibold text-tertiary">
                    {formatCOP(simulation.interesTotalBaseCop)}
                  </dd>
                </div>
              </dl>
            </div>

            <div
              data-testid={`extra-payment-quota-card-${context}`}
              className="rounded-xl border border-secondary/20 bg-primary-foreground/35 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-agrandir font-bold uppercase text-secondary">
                  Opción 2: Reducción de cuota
                </p>
                <span className="rounded-full bg-primary/30 px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-secondary">
                  Más flujo mensual
                </span>
              </div>
              <p className="font-agrandir font-bold text-2xl text-secondary">
                {formatCOP(simulation.reduccionCuota.ahorroInteresesCop)}
                <span className="text-sm font-canva-sans font-semibold text-tertiary/80 ml-2">
                  ahorrados ({simulation.reduccionCuota.porcentajeAhorroIntereses}%)
                </span>
              </p>
              <dl className="grid grid-cols-2 gap-2 text-xs font-canva-sans pt-1">
                <div>
                  <dt className="text-tertiary/75">Cuota obligatoria Mes 1</dt>
                  <dd className="font-agrandir font-bold text-sm text-tertiary">
                    {formatCOP(simulation.reduccionCuota.cuotaMes1Cop)}
                  </dd>
                </div>
                <div>
                  <dt className="text-tertiary/75">Cuota mitad del plazo</dt>
                  <dd className="font-agrandir font-bold text-sm text-secondary">
                    {formatCOP(simulation.reduccionCuota.cuotaMitadPlazoCop)}
                  </dd>
                </div>
                <div>
                  <dt className="text-tertiary/75">Intereses totales</dt>
                  <dd className="font-semibold text-tertiary">
                    {formatCOP(simulation.reduccionCuota.interesTotalCop)}
                  </dd>
                </div>
                <div>
                  <dt className="text-tertiary/75">
                    Diferencia vs. reducir plazo
                  </dt>
                  <dd className="font-semibold text-secondary">
                    +{formatCOP(simulation.ventajaPlazoSobreCuotaCop)} a favor
                    de plazo
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-secondary/15 bg-primary-foreground/50 px-4 py-3.5">
            <p className="font-canva-sans text-xs md:text-sm text-tertiary">
              {ctaConfig.text}
            </p>
            <Link
              href={ctaConfig.href}
              onClick={() =>
                trackEvent("product_cta_click", {
                  product_id: ctaConfig.productId,
                  source: `extra_payment_sim_${context}`,
                })
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-4 py-2.5 text-xs md:text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors shrink-0"
            >
              {ctaConfig.buttonLabel}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/80">
          Ingresa un monto, tasa EA y plazo válidos para comparar abonos extra a
          capital.
        </p>
      )}
    </section>
  );
}
