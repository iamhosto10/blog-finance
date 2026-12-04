"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Scale, ShieldAlert } from "lucide-react";
import { comparePesosVsUvr } from "@/lib/creditAndHousingHelpers";
import { trackEvent } from "@/lib/gtag";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

const INFLATION_PRESETS = [
  { label: "IPC 3,5% (Meta BanRep)", value: "3.5" },
  { label: "IPC 5,0% (Moderada)", value: "5.0" },
  { label: "IPC 7,0% (Alta)", value: "7.0" },
];

export default function PesosVsUvrComparator() {
  const [montoInput, setMontoInput] = useState("150,000,000");
  const [plazoAnios, setPlazoAnios] = useState(20);
  const [tasaPesosInput, setTasaPesosInput] = useState("11.5");
  const [tasaUvrSpreadInput, setTasaUvrSpreadInput] = useState("6.5");
  const [inflacionInput, setInflacionInput] = useState("5.0");

  const montoPrestamoCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(montoInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [montoInput]);

  const tasaPesosEaPercent = useMemo(() => {
    const parsed = Number(tasaPesosInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 45) : 0;
  }, [tasaPesosInput]);

  const tasaUvrSpreadEaPercent = useMemo(() => {
    const parsed = Number(tasaUvrSpreadInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 35) : 0;
  }, [tasaUvrSpreadInput]);

  const inflacionAnualPercent = useMemo(() => {
    const parsed = Number(inflacionInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 30) : 0;
  }, [inflacionInput]);

  const comparison = useMemo(
    () =>
      comparePesosVsUvr({
        montoPrestamoCop,
        plazoAnios,
        tasaPesosEaPercent,
        tasaUvrSpreadEaPercent,
        inflacionAnualPercent,
      }),
    [
      montoPrestamoCop,
      plazoAnios,
      tasaPesosEaPercent,
      tasaUvrSpreadEaPercent,
      inflacionAnualPercent,
    ],
  );

  function trackInteraction(
    action: string,
    extra?: Record<string, string | number>,
  ) {
    trackEvent("pesos_vs_uvr_interact", {
      action,
      plazo_anios: plazoAnios,
      ...extra,
    });
  }

  function handleNumericChange(value: string) {
    if (!validarNumero(value)) return;
    if (value.trim() === "") {
      setMontoInput("");
      return;
    }
    setMontoInput(convertNumbertoString(convertStringtoNumber(value)));
  }

  function handleDecimalChange(
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
  ) {
    const cleaned = value.replace(",", ".");
    if (cleaned === "" || /^\d{0,2}(?:\.\d{0,2})?$/.test(cleaned)) {
      setter(cleaned);
    }
  }

  return (
    <section
      id="comparativa-pesos-vs-uvr"
      aria-labelledby="pesos-vs-uvr-titulo"
      className="rounded-2xl border border-secondary/20 bg-white p-5 md:p-7 shadow-md space-y-6"
    >
      <div className="space-y-1.5 border-b border-secondary/10 pb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
          <Scale className="size-3.5" />
          Comparativa Pesos vs. UVR
        </span>
        <h2
          id="pesos-vs-uvr-titulo"
          className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
        >
          ¿Pesos Cuota Fija o UVR? Simula el efecto de la inflación en tu deuda
        </h2>
        <p className="font-canva-sans text-xs md:text-sm text-tertiary/85 max-w-3xl">
          En UVR arrancas con una cuota más baja, pero tanto la cuota mensual
          como el capital pendiente en pesos suben cada año al ritmo del IPC.
          Compara el saldo al Año 5 y el total pagado.
        </p>
      </div>

      {/* Presets de inflación */}
      <div className="flex flex-wrap gap-2">
        {INFLATION_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => {
              setInflacionInput(preset.value);
              trackInteraction("inflation_preset", { ipc: preset.value });
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-agrandir font-bold transition-colors cursor-pointer ${
              inflacionInput === preset.value
                ? "bg-secondary text-white"
                : "border border-secondary/25 bg-primary-foreground text-secondary hover:bg-primary/25"
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="uvr-monto"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Monto a financiar (COP)
          </label>
          <input
            id="uvr-monto"
            type="text"
            inputMode="numeric"
            value={montoInput}
            onChange={(e) => {
              handleNumericChange(e.target.value);
              trackInteraction("monto_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="uvr-plazo"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Plazo (años)
          </label>
          <select
            id="uvr-plazo"
            value={plazoAnios}
            onChange={(e) => {
              const years = Number(e.target.value);
              setPlazoAnios(years);
              trackInteraction("plazo_change", { plazo_anios: years });
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {[10, 15, 20, 25, 30].map((years) => (
              <option key={years} value={years}>
                {years} años ({years * 12}m)
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="uvr-tasa-pesos"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Tasa Pesos (% EA)
          </label>
          <input
            id="uvr-tasa-pesos"
            type="text"
            inputMode="decimal"
            value={tasaPesosInput}
            onChange={(e) => {
              handleDecimalChange(e.target.value, setTasaPesosInput);
              trackInteraction("tasa_pesos_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="uvr-tasa-spread"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Tasa UVR + (% EA)
          </label>
          <input
            id="uvr-tasa-spread"
            type="text"
            inputMode="decimal"
            value={tasaUvrSpreadInput}
            onChange={(e) => {
              handleDecimalChange(e.target.value, setTasaUvrSpreadInput);
              trackInteraction("tasa_uvr_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="uvr-inflacion"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Inflación IPC anual (%)
          </label>
          <input
            id="uvr-inflacion"
            type="text"
            inputMode="decimal"
            value={inflacionInput}
            onChange={(e) => {
              handleDecimalChange(e.target.value, setInflacionInput);
              trackInteraction("inflacion_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {comparison ? (
        <div className="space-y-4">
          <div
            data-testid="pesos-vs-uvr-verdict"
            className="rounded-xl border-2 border-primary/50 bg-primary/15 p-4 space-y-1.5"
          >
            <p className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
              <ShieldAlert className="size-4" />
              Tasa real combinada en UVR: {comparison.tasaUvrEfectivaTotalEaPercent}% EA
              vs. {comparison.tasaPesosEaPercent}% EA en Pesos
            </p>
            <p className="font-agrandir font-bold text-base md:text-lg text-secondary">
              {comparison.convienePesosFijos
                ? `Pesos Cuota Fija ahorra ${formatCOP(comparison.diferenciaTotalPagadoCop)} al final del plazo frente a UVR con IPC de ${comparison.inflacionAnualPercent}%.`
                : `Con IPC bajo (${comparison.inflacionAnualPercent}%), UVR termina ${formatCOP(Math.abs(comparison.diferenciaTotalPagadoCop))} por debajo, pero tu cuota sigue indexada a la inflación.`}
            </p>
            <p className="font-canva-sans text-xs text-tertiary/85">
              {comparison.diferenciaCuotaInicialCop > 0
                ? `UVR arranca ${formatCOP(comparison.diferenciaCuotaInicialCop)}/mes más barata en el Mes 1`
                : "Pesos arranca con cuota igual o menor desde el Mes 1"}
              {comparison.mesCruceCuota
                ? `, pero la cuota en UVR supera a la de Pesos en el mes ${comparison.mesCruceCuota} (año ${(comparison.mesCruceCuota / 12).toFixed(1)}).`
                : "."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              data-testid="pesos-fijos-card"
              className="rounded-xl border border-secondary/20 bg-primary-foreground/50 p-4 space-y-2"
            >
              <p className="text-xs font-agrandir font-bold uppercase text-secondary">
                Pesos Cuota Fija ({comparison.tasaPesosEaPercent}% EA)
              </p>
              <p className="font-agrandir font-bold text-2xl text-secondary">
                {formatCOP(comparison.cuotaPesosMensualCop)}/mes
              </p>
              <dl className="grid grid-cols-2 gap-2 text-xs font-canva-sans pt-1">
                <div>
                  <dt className="text-tertiary/75">Cuota último año</dt>
                  <dd className="font-semibold text-tertiary">
                    {formatCOP(comparison.cuotaPesosMensualCop)} (fija)
                  </dd>
                </div>
                <div>
                  <dt className="text-tertiary/75">Saldo al Año 5</dt>
                  <dd className="font-agrandir font-bold text-secondary">
                    {formatCOP(comparison.saldoAno5PesosCop)}
                  </dd>
                </div>
                <div>
                  <dt className="text-tertiary/75">Intereses totales</dt>
                  <dd className="font-semibold text-tertiary">
                    {formatCOP(comparison.interesTotalPesosCop)}
                  </dd>
                </div>
                <div>
                  <dt className="text-tertiary/75">Total pagado</dt>
                  <dd className="font-agrandir font-bold text-tertiary">
                    {formatCOP(comparison.totalPagadoPesosCop)}
                  </dd>
                </div>
              </dl>
            </div>

            <div
              data-testid="uvr-card"
              className="rounded-xl border border-secondary/20 bg-primary-foreground/35 p-4 space-y-2"
            >
              <p className="text-xs font-agrandir font-bold uppercase text-secondary">
                UVR + {comparison.tasaUvrSpreadEaPercent}% EA (IPC{" "}
                {comparison.inflacionAnualPercent}%)
              </p>
              <p className="font-agrandir font-bold text-2xl text-secondary">
                {formatCOP(comparison.cuotaInicialUvrCop)}/mes
                <span className="text-xs font-canva-sans font-semibold text-tertiary/80 ml-2">
                  en el Mes 1
                </span>
              </p>
              <dl className="grid grid-cols-2 gap-2 text-xs font-canva-sans pt-1">
                <div>
                  <dt className="text-tertiary/75">Cuota mitad / final</dt>
                  <dd className="font-semibold text-tertiary">
                    {formatCOP(comparison.cuotaMitadPlazoUvrCop)} →{" "}
                    {formatCOP(comparison.cuotaFinalUvrCop)}
                  </dd>
                </div>
                <div>
                  <dt className="text-tertiary/75">Saldo en pesos Año 5</dt>
                  <dd className="font-agrandir font-bold text-secondary">
                    {formatCOP(comparison.saldoAno5UvrCop)}
                  </dd>
                </div>
                <div>
                  <dt className="text-tertiary/75">Intereses + corrección</dt>
                  <dd className="font-semibold text-tertiary">
                    {formatCOP(comparison.interesTotalUvrCop)}
                  </dd>
                </div>
                <div>
                  <dt className="text-tertiary/75">Total pagado estimado</dt>
                  <dd className="font-agrandir font-bold text-tertiary">
                    {formatCOP(comparison.totalPagadoUvrCop)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-secondary/15 bg-primary-foreground/50 px-4 py-3.5">
            <p className="font-canva-sans text-xs md:text-sm text-tertiary">
              ¿Dudas entre Pesos, UVR o Leasing para tu caso real? Evalúa tu
              crédito antes de firmar escritura.
            </p>
            <Link
              href="/recursos?producto=kit-comprador-vivienda#kit-comprador-vivienda"
              onClick={() =>
                trackEvent("product_cta_click", {
                  product_id: "kit-comprador-vivienda",
                  source: "pesos_vs_uvr_comparator",
                })
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-4 py-2.5 text-xs md:text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors shrink-0"
            >
              Ver Kit Comprador de Vivienda ($39.000)
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/80">
          Ingresa un monto, tasas y plazo válidos para comparar Pesos vs. UVR.
        </p>
      )}
    </section>
  );
}
