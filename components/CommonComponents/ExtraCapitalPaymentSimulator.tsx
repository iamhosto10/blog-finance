"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  PiggyBank,
  TrendingDown,
} from "lucide-react";
import {
  EXTRA_PAYMENT_PRESETS,
  simulateExtraCapitalPayments,
} from "@/lib/creditAndHousingHelpers";
import { trackEvent } from "@/lib/gtag";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface ExtraCapitalPaymentSimulatorProps {
  context?: "credito" | "vivienda";
}

const TERM_OPTIONS_CREDITO = [12, 24, 36, 48, 60];
const TERM_OPTIONS_VIVIENDA = [60, 120, 180, 240, 300];

export default function ExtraCapitalPaymentSimulator({
  context = "credito",
}: ExtraCapitalPaymentSimulatorProps) {
  const isHousing = context === "vivienda";

  const [montoInput, setMontoInput] = useState(
    isHousing ? "180,000,000" : "25,000,000",
  );
  const [tasaEaInput, setTasaEaInput] = useState(isHousing ? "12.0" : "19.5");
  const [plazoMeses, setPlazoMeses] = useState(isHousing ? 240 : 48);
  const [abonoExtraInput, setAbonoExtraInput] = useState(
    isHousing ? "450,000" : "300,000",
  );

  const montoCop = useMemo(() => {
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
        montoCop,
        tasaEaPercent,
        plazoMeses,
        abonoExtraMensualCop,
      }),
    [montoCop, tasaEaPercent, plazoMeses, abonoExtraMensualCop],
  );

  const termOptions = isHousing ? TERM_OPTIONS_VIVIENDA : TERM_OPTIONS_CREDITO;
  const primaryProductId = isHousing
    ? "kit-comprador-vivienda"
    : "plantilla-finanzas-colombia";
  const primaryProductHref = isHousing
    ? "/recursos?producto=kit-comprador-vivienda#kit-comprador-vivienda"
    : "/recursos?producto=plantilla-finanzas-colombia#plantilla-finanzas-colombia";
  const primaryProductLabel = isHousing
    ? "Abrir Kit Comprador de Vivienda"
    : "Planificar abonos en Plantilla PRO";

  function handlePreset(presetId: string) {
    const preset = EXTRA_PAYMENT_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;

    setMontoInput(convertNumbertoString(String(preset.montoCop)));
    setTasaEaInput(String(preset.tasaEaPercent));
    setPlazoMeses(preset.plazoMeses);
    setAbonoExtraInput(
      convertNumbertoString(String(preset.abonoExtraMensualCop)),
    );

    trackEvent("extra_payment_sim_interact", {
      action: "preset",
      preset_id: preset.id,
      context,
    });
  }

  return (
    <section
      id="simulador-abonos-extra"
      aria-labelledby="abonos-extra-titulo"
      className="my-8 rounded-3xl border-2 border-secondary/20 bg-tertiary-foreground/75 p-5 md:p-8 shadow-sm flex flex-col gap-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <PiggyBank className="size-3.5" />
            Estrategia de Abono a Capital
          </span>
          <h2
            id="abonos-extra-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            Abonos extraordinarios a capital: ¿Reducir plazo o reducir cuota?
          </h2>
          <p className="font-canva-sans text-sm text-tertiary/85 max-w-3xl">
            Simula cuánto tiempo y dinero en intereses ahorras al abonar un extra
            mensual directo a capital en tu {isHousing ? "crédito o leasing de vivienda" : "crédito o tarjeta"}.
          </p>
        </div>

        <Link
          href={primaryProductHref}
          onClick={() =>
            trackEvent("product_cta_click", {
              product_id: primaryProductId,
              source: `extra_payment_${context}`,
            })
          }
          className="inline-flex items-center gap-1.5 text-xs md:text-sm font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary/80 shrink-0"
        >
          {primaryProductLabel}
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {/* Presets 1-clic */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
          Escenarios rápidos:
        </span>
        {EXTRA_PAYMENT_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => handlePreset(preset.id)}
            className="rounded-full border border-secondary/25 bg-background px-3 py-1.5 text-xs font-canva-sans font-semibold text-secondary hover:border-secondary hover:bg-primary/15 transition-colors cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Controles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`extra-monto-${context}`}
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Saldo / monto del crédito (COP)
          </label>
          <input
            id={`extra-monto-${context}`}
            type="text"
            inputMode="numeric"
            value={montoInput}
            onChange={(e) => {
              const raw = convertStringtoNumber(e.target.value);
              if (validarNumero(raw) || raw === "") {
                setMontoInput(raw ? convertNumbertoString(raw) : "");
              }
            }}
            onBlur={() =>
              trackEvent("extra_payment_sim_interact", {
                action: "monto_change",
                context,
                monto_cop: montoCop,
              })
            }
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`extra-tasa-${context}`}
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Tasa Efectiva Anual (% EA)
          </label>
          <input
            id={`extra-tasa-${context}`}
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={tasaEaInput}
            onChange={(e) => setTasaEaInput(e.target.value)}
            onBlur={() =>
              trackEvent("extra_payment_sim_interact", {
                action: "rate_change",
                context,
                tasa_ea: tasaEaPercent,
              })
            }
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`extra-plazo-${context}`}
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Plazo restante (meses)
          </label>
          <select
            id={`extra-plazo-${context}`}
            value={plazoMeses}
            onChange={(e) => {
              const next = Number(e.target.value);
              setPlazoMeses(next);
              trackEvent("extra_payment_sim_interact", {
                action: "term_change",
                context,
                plazo_meses: next,
              });
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {!termOptions.includes(plazoMeses) && (
              <option value={plazoMeses}>{plazoMeses} meses</option>
            )}
            {termOptions.map((months) => (
              <option key={months} value={months}>
                {months >= 60
                  ? `${months} meses (${Math.round(months / 12)} años)`
                  : `${months} meses`}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`extra-abono-${context}`}
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Abono extra mensual a capital
          </label>
          <input
            id={`extra-abono-${context}`}
            type="text"
            inputMode="numeric"
            value={abonoExtraInput}
            onChange={(e) => {
              const raw = convertStringtoNumber(e.target.value);
              if (validarNumero(raw) || raw === "") {
                setAbonoExtraInput(raw ? convertNumbertoString(raw) : "");
              }
            }}
            onBlur={() =>
              trackEvent("extra_payment_sim_interact", {
                action: "extra_amount_change",
                context,
                abono_extra_cop: abonoExtraMensualCop,
              })
            }
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Resultados comparativos */}
      {simulation ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-background border border-border p-4 flex flex-col gap-1.5">
              <span className="text-xs font-agrandir font-bold uppercase text-tertiary/70">
                Sin abonos extra (Base)
              </span>
              <p className="font-agrandir font-bold text-2xl text-tertiary">
                {formatCOP(simulation.base.cuotaMensualCop)}
                <span className="text-xs font-canva-sans font-normal text-tertiary/75">
                  {" "}
                  /mes
                </span>
              </p>
              <p className="text-xs font-canva-sans text-tertiary/80">
                Plazo total: <strong>{simulation.base.plazoMeses} meses</strong>
              </p>
              <p className="text-xs font-canva-sans text-tertiary/80">
                Intereses totales:{" "}
                <strong>{formatCOP(simulation.base.totalInteresesCop)}</strong>
              </p>
            </div>

            <div
              data-testid="extra-payment-reduce-term"
              className="rounded-2xl bg-primary/15 border-2 border-primary p-4 flex flex-col gap-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-agrandir font-bold uppercase text-secondary">
                  <CalendarClock className="size-3.5" />
                  Opción A · Reducir plazo
                </span>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-agrandir font-bold text-background">
                  Mayor ahorro
                </span>
              </div>
              <p className="font-agrandir font-bold text-2xl text-secondary">
                -{simulation.reduceTerm.mesesAhorrados} meses
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Nuevo plazo:{" "}
                <strong>{simulation.reduceTerm.plazoMeses} meses</strong> (
                {simulation.reduceTerm.aniosAhorrados} años menos)
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Ahorro en intereses:{" "}
                <strong className="text-secondary">
                  {formatCOP(simulation.reduceTerm.ahorroInteresesCop)} (
                  {simulation.reduceTerm.porcentajeAhorroIntereses}%)
                </strong>
              </p>
            </div>

            <div
              data-testid="extra-payment-reduce-installment"
              className="rounded-2xl bg-background border border-secondary/30 p-4 flex flex-col gap-1.5"
            >
              <span className="inline-flex items-center gap-1 text-xs font-agrandir font-bold uppercase text-secondary">
                <TrendingDown className="size-3.5" />
                Opción B · Reducir cuota
              </span>
              <p className="font-agrandir font-bold text-2xl text-tertiary">
                {formatCOP(simulation.reduceInstallment.cuotaMes12Cop)}
                <span className="text-xs font-canva-sans font-normal text-tertiary/75">
                  {" "}
                  cuota mes 12
                </span>
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                Mantiene plazo máximo ({simulation.reduceInstallment.plazoMeses}{" "}
                meses) bajando la cuota cada mes.
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                Ahorro en intereses:{" "}
                <strong>
                  {formatCOP(simulation.reduceInstallment.ahorroInteresesCop)} (
                  {simulation.reduceInstallment.porcentajeAhorroIntereses}%)
                </strong>
              </p>
            </div>
          </div>

          <div
            data-testid="extra-payment-verdict"
            className="rounded-2xl bg-background border border-secondary/20 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="size-5 text-secondary shrink-0 mt-0.5" />
              <p className="font-canva-sans text-sm text-tertiary">
                {simulation.abonoExtraMensualCop > 0 ? (
                  <>
                    Abonando{" "}
                    <strong>
                      {formatCOP(simulation.abonoExtraMensualCop)}/mes
                    </strong>{" "}
                    con reducción de plazo ahorras{" "}
                    <strong className="text-secondary">
                      {formatCOP(simulation.reduceTerm.ahorroInteresesCop)}
                    </strong>{" "}
                    en intereses y terminas{" "}
                    <strong>{simulation.reduceTerm.mesesAhorrados} meses</strong>{" "}
                    antes (
                    {formatCOP(
                      simulation.reduceTerm.ahorroInteresesCop -
                        simulation.reduceInstallment.ahorroInteresesCop,
                    )}{" "}
                    más de ahorro que reduciendo cuota).
                  </>
                ) : (
                  "Ingresa un abono extra mensual mayor a $0 COP para ver cuánto ahorras en intereses y plazo."
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href={primaryProductHref}
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: primaryProductId,
                    source: `extra_payment_verdict_${context}`,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-background hover:bg-secondary/90 transition-colors"
              >
                {primaryProductLabel}
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href="/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "diagnostico-financiero-1a1",
                    source: `extra_payment_verdict_${context}`,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-secondary px-4 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/10 transition-colors"
              >
                Asesoría 1-a-1
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/80">
          Ingresa un monto y plazo válidos para calcular el impacto de tus abonos
          extraordinarios.
        </p>
      )}
    </section>
  );
}
