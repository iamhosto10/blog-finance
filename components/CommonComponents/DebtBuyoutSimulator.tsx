"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  TrendingDown,
} from "lucide-react";
import { simulateDebtBuyout } from "@/lib/creditAndHousingHelpers";
import { trackEvent } from "@/lib/gtag";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface DebtPreset {
  id: string;
  label: string;
  saldo: string;
  tasaActual: string;
  tasaNueva: string;
  plazo: number;
  costoActual: string;
}

const DEBT_PRESETS: DebtPreset[] = [
  {
    id: "tarjeta",
    label: "Tarjeta de crédito ($6M @ 28,5%)",
    saldo: "6,000,000",
    tasaActual: "28.5",
    tasaNueva: "16.9",
    plazo: 24,
    costoActual: "29,900",
  },
  {
    id: "consumo",
    label: "Libre inversión ($15M @ 22%)",
    saldo: "15,000,000",
    tasaActual: "22.0",
    tasaNueva: "14.5",
    plazo: 36,
    costoActual: "15,000",
  },
  {
    id: "consolidacion",
    label: "Consolidar deudas ($25M @ 25%)",
    saldo: "25,000,000",
    tasaActual: "25.0",
    tasaNueva: "15.8",
    plazo: 36,
    costoActual: "35,000",
  },
];

const PLAZO_OPTIONS = [12, 18, 24, 36, 48, 60];

export default function DebtBuyoutSimulator() {
  const [saldoInput, setSaldoInput] = useState("8,000,000");
  const [tasaActualInput, setTasaActualInput] = useState("28.5");
  const [tasaNuevaInput, setTasaNuevaInput] = useState("16.9");
  const [plazoMeses, setPlazoMeses] = useState(24);
  const [costoActualInput, setCostoActualInput] = useState("29,900");
  const [costoNuevoInput, setCostoNuevoInput] = useState("10,000");

  const saldoActualCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(saldoInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [saldoInput]);

  const tasaActualEaPercent = useMemo(() => {
    const parsed = Number(tasaActualInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 100) : 0;
  }, [tasaActualInput]);

  const tasaNuevaEaPercent = useMemo(() => {
    const parsed = Number(tasaNuevaInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 100) : 0;
  }, [tasaNuevaInput]);

  const costoMensualActualCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(costoActualInput));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [costoActualInput]);

  const costoMensualNuevoCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(costoNuevoInput));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [costoNuevoInput]);

  const comparison = useMemo(
    () =>
      simulateDebtBuyout({
        saldoActualCop,
        tasaActualEaPercent,
        tasaNuevaEaPercent,
        plazoMeses,
        costoMensualActualCop,
        costoMensualNuevoCop,
      }),
    [
      saldoActualCop,
      tasaActualEaPercent,
      tasaNuevaEaPercent,
      plazoMeses,
      costoMensualActualCop,
      costoMensualNuevoCop,
    ],
  );

  function trackInteraction(action: string, extra?: Record<string, string | number | boolean>) {
    trackEvent("debt_buyout_sim_interact", {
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

  function handleRateChange(
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
  ) {
    const cleaned = value.replace(",", ".");
    if (cleaned === "" || /^\d{0,2}(?:\.\d{0,2})?$/.test(cleaned)) {
      setter(cleaned);
    }
  }

  function applyPreset(preset: DebtPreset) {
    setSaldoInput(preset.saldo);
    setTasaActualInput(preset.tasaActual);
    setTasaNuevaInput(preset.tasaNueva);
    setPlazoMeses(preset.plazo);
    setCostoActualInput(preset.costoActual);
    trackInteraction("preset_click", { preset_id: preset.id });
  }

  return (
    <section
      id="simulador-compra-cartera"
      aria-labelledby="compra-cartera-titulo"
      className="rounded-2xl border border-secondary/20 bg-white p-5 md:p-7 shadow-md space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-secondary/10 pb-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
            <TrendingDown className="size-3.5" />
            Compra de cartera en Colombia
          </span>
          <h2
            id="compra-cartera-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            Simulador: ¿cuánto te ahorras con una compra de cartera?
          </h2>
          <p className="font-canva-sans text-xs md:text-sm text-tertiary/85 max-w-3xl">
            Compara la tasa EA de tu tarjeta o crédito actual frente a una oferta de compra de cartera (incluyendo cuota de manejo o seguro mensual) para saber si realmente bajas tu pago total.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {DEBT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className="rounded-xl border border-secondary/20 bg-primary-foreground/60 px-3 py-1.5 text-xs font-agrandir font-bold text-secondary hover:border-primary hover:bg-primary/20 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="buyout-saldo"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Saldo actual a trasladar (COP)
          </label>
          <input
            id="buyout-saldo"
            type="text"
            inputMode="numeric"
            value={saldoInput}
            onChange={(e) => {
              handleNumericChange(e.target.value, setSaldoInput);
              trackInteraction("saldo_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="buyout-tasa-actual"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Tasa EA actual (%)
          </label>
          <input
            id="buyout-tasa-actual"
            type="text"
            inputMode="decimal"
            value={tasaActualInput}
            onChange={(e) => {
              handleRateChange(e.target.value, setTasaActualInput);
              trackInteraction("tasa_actual_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="buyout-tasa-nueva"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Tasa EA compra de cartera (%)
          </label>
          <input
            id="buyout-tasa-nueva"
            type="text"
            inputMode="decimal"
            value={tasaNuevaInput}
            onChange={(e) => {
              handleRateChange(e.target.value, setTasaNuevaInput);
              trackInteraction("tasa_nueva_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="buyout-plazo"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Plazo restante / pactado
          </label>
          <select
            id="buyout-plazo"
            value={plazoMeses}
            onChange={(e) => {
              const months = Number(e.target.value);
              setPlazoMeses(months);
              trackInteraction("plazo_change", { plazo_meses: months });
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {PLAZO_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m} meses ({Math.round((m / 12) * 10) / 10} {m === 12 ? "año" : "años"})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="buyout-costo-actual"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Cuota de manejo / seguro actual (mes)
          </label>
          <input
            id="buyout-costo-actual"
            type="text"
            inputMode="numeric"
            value={costoActualInput}
            onChange={(e) => {
              handleNumericChange(e.target.value, setCostoActualInput);
              trackInteraction("costo_actual_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="buyout-costo-nuevo"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Seguro / cuota nueva mensual (COP)
          </label>
          <input
            id="buyout-costo-nuevo"
            type="text"
            inputMode="numeric"
            value={costoNuevoInput}
            onChange={(e) => {
              handleNumericChange(e.target.value, setCostoNuevoInput);
              trackInteraction("costo_nuevo_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {comparison ? (
        <div className="space-y-4">
          {/* Veredicto */}
          <div
            data-testid="debt-buyout-verdict"
            className={`rounded-2xl border p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              comparison.convieneCompraCartera
                ? "border-emerald-300 bg-emerald-50/70"
                : "border-amber-300 bg-amber-50/70"
            }`}
          >
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                <CheckCircle2 className="size-4 text-emerald-700" />
                {comparison.convieneCompraCartera
                  ? `Ahorro estimado al trasladar tu deuda (${comparison.reduccionTasaPuntos.toFixed(1)} pts EA menos)`
                  : "Con estas condiciones no conviene trasladar el saldo"}
              </p>
              <p className="font-agrandir font-bold text-2xl md:text-3xl text-secondary">
                {comparison.ahorroNetoTotalCop >= 0
                  ? `Ahorras ${formatCOP(comparison.ahorroNetoTotalCop)} en total`
                  : `Pagarías ${formatCOP(Math.abs(comparison.ahorroNetoTotalCop))} adicionales`}
              </p>
              <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
                {comparison.ahorroInteresesCop > 0
                  ? `Solo en intereses reduces ${formatCOP(comparison.ahorroInteresesCop)} (${comparison.porcentajeAhorroIntereses}% menos) y tu cuota mensual baja en ${formatCOP(comparison.ahorroMensualCuotaCop)}.`
                  : "Verifica si los seguros o cuota de manejo del nuevo banco anulan la rebaja de tasa o si te conviene negociar un abono extraordinario directo."}
              </p>
            </div>

            <Link
              href="/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1"
              onClick={() =>
                trackEvent("product_cta_click", {
                  product_id: "diagnostico-financiero-1a1",
                  source: "debt_buyout_simulator",
                })
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-4 py-3 text-xs md:text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors shrink-0"
            >
              Armar mi plan de salida 1-a-1
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {/* Tarjetas comparativas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              data-testid="debt-buyout-current-card"
              className="rounded-xl border border-secondary/15 bg-primary-foreground/40 p-4 space-y-2"
            >
              <p className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
                Escenario 1 · Tu crédito / tarjeta actual ({comparison.tasaActualEaPercent.toFixed(1)}% EA)
              </p>
              <p className="font-agrandir font-bold text-xl text-secondary">
                Cuota: {formatCOP(comparison.cuotaActualMensualCop)}/mes
              </p>
              <div className="text-xs font-canva-sans text-tertiary space-y-1">
                <p>Intereses totales en {comparison.plazoMeses} meses: {formatCOP(comparison.interesTotalActualCop)}</p>
                <p className="font-semibold text-secondary">
                  Total desembolsado (capital + intereses + costos): {formatCOP(comparison.totalPagadoActualCop)}
                </p>
              </div>
            </div>

            <div
              data-testid="debt-buyout-new-card"
              className="rounded-xl border-2 border-primary/50 bg-primary-foreground/80 p-4 space-y-2"
            >
              <p className="text-xs font-agrandir font-bold uppercase text-secondary">
                Escenario 2 · Con compra de cartera ({comparison.tasaNuevaEaPercent.toFixed(1)}% EA)
              </p>
              <p className="font-agrandir font-bold text-xl text-secondary">
                Cuota: {formatCOP(comparison.cuotaNuevaMensualCop)}/mes
              </p>
              <div className="text-xs font-canva-sans text-tertiary space-y-1">
                <p>Intereses totales en {comparison.plazoMeses} meses: {formatCOP(comparison.interesTotalNuevoCop)}</p>
                <p className="font-semibold text-secondary">
                  Total desembolsado (capital + intereses + costos): {formatCOP(comparison.totalPagadoNuevoCop)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-primary-foreground/40 px-4 py-3 text-xs font-canva-sans text-tertiary">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-secondary shrink-0" />
              Consejo: conserva el mismo plazo o menor al trasladar la deuda para no diluir el ahorro en intereses.
            </span>
            <Link
              href="/calculadoras/comparador-de-tarjetas"
              onClick={() =>
                trackEvent("debt_buyout_cta_click", {
                  target: "/calculadoras/comparador-de-tarjetas",
                })
              }
              className="inline-flex items-center gap-1 font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary/80"
            >
              <CreditCard className="size-3.5" />
              Ver tarjetas con $0 cuota de manejo
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/80">
          Ingresa un saldo válido y las dos tasas EA para calcular tu ahorro exacto.
        </p>
      )}
    </section>
  );
}
