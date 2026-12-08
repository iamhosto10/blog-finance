"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Home, Scale } from "lucide-react";
import {
  comparePesosVsUvr,
  INFLATION_SCENARIOS_CO,
} from "@/lib/creditAndHousingHelpers";
import { trackEvent } from "@/lib/gtag";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

const HOUSING_LOAN_YEARS = [10, 15, 20, 25];

export default function PesosVsUvrComparator() {
  const [montoInput, setMontoInput] = useState("180,000,000");
  const [plazoAnios, setPlazoAnios] = useState(20);
  const [tasaPesosInput, setTasaPesosInput] = useState("12.2");
  const [tasaUvrSpreadInput, setTasaUvrSpreadInput] = useState("6.5");
  const [inflacionAnualPercent, setInflacionAnualPercent] = useState(5.0);

  const montoFinanciarCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(montoInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [montoInput]);

  const tasaPesosEaPercent = useMemo(() => {
    const parsed = Number(tasaPesosInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 45) : 0;
  }, [tasaPesosInput]);

  const tasaUvrSpreadPercent = useMemo(() => {
    const parsed = Number(tasaUvrSpreadInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 30) : 0;
  }, [tasaUvrSpreadInput]);

  const comparison = useMemo(
    () =>
      comparePesosVsUvr({
        montoFinanciarCop,
        plazoAnios,
        tasaPesosEaPercent,
        tasaUvrSpreadPercent,
        inflacionAnualPercent,
      }),
    [
      montoFinanciarCop,
      plazoAnios,
      tasaPesosEaPercent,
      tasaUvrSpreadPercent,
      inflacionAnualPercent,
    ],
  );

  return (
    <section
      id="comparativa-pesos-vs-uvr"
      aria-labelledby="pesos-vs-uvr-titulo"
      className="my-8 rounded-3xl border-2 border-primary/40 bg-primary-foreground p-5 md:p-8 shadow-sm flex flex-col gap-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <Scale className="size-3.5" />
            Decisión Hipotecaria Colombia
          </span>
          <h2
            id="pesos-vs-uvr-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            Comparativa: Pesos Cuota Fija vs. UVR según inflación (IPC)
          </h2>
          <p className="font-canva-sans text-sm text-tertiary/85 max-w-3xl">
            En UVR arrancas con cuota más baja, pero tanto la cuota como la deuda
            crecen con la inflación. Comprueba en qué año la cuota UVR supera a la
            cuota fija en pesos y cuál cuesta menos al final.
          </p>
        </div>

        <Link
          href="/recursos?producto=kit-comprador-vivienda#kit-comprador-vivienda"
          onClick={() =>
            trackEvent("product_cta_click", {
              product_id: "kit-comprador-vivienda",
              source: "pesos_vs_uvr_header",
            })
          }
          className="inline-flex items-center gap-1.5 text-xs md:text-sm font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary/80 shrink-0"
        >
          Simular en Kit Comprador de Vivienda
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {/* Selector de IPC */}
      <div
        role="tablist"
        aria-label="Escenarios de inflación IPC para crédito UVR"
        className="flex flex-wrap items-center gap-2"
      >
        <span className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
          Escenario de inflación (IPC):
        </span>
        {INFLATION_SCENARIOS_CO.map((scenario) => {
          const active = inflacionAnualPercent === scenario.inflacionAnualPercent;
          return (
            <button
              key={scenario.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setInflacionAnualPercent(scenario.inflacionAnualPercent);
                trackEvent("pesos_vs_uvr_interact", {
                  action: "ipc_scenario",
                  ipc_percent: scenario.inflacionAnualPercent,
                });
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-agrandir font-bold transition-colors cursor-pointer ${
                active
                  ? "bg-secondary text-background"
                  : "bg-background text-tertiary border border-secondary/25 hover:border-secondary"
              }`}
            >
              {scenario.label}
            </button>
          );
        })}
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="uvr-monto-financiar"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Monto a financiar (COP)
          </label>
          <input
            id="uvr-monto-financiar"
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
              trackEvent("pesos_vs_uvr_interact", {
                action: "monto_change",
                monto_cop: montoFinanciarCop,
              })
            }
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="uvr-plazo-anios"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Plazo del crédito
          </label>
          <select
            id="uvr-plazo-anios"
            value={plazoAnios}
            onChange={(e) => {
              const years = Number(e.target.value);
              setPlazoAnios(years);
              trackEvent("pesos_vs_uvr_interact", {
                action: "term_change",
                plazo_anios: years,
              });
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {HOUSING_LOAN_YEARS.map((years) => (
              <option key={years} value={years}>
                {years} años ({years * 12} cuotas)
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="uvr-tasa-pesos"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Tasa en Pesos (% EA)
          </label>
          <input
            id="uvr-tasa-pesos"
            type="number"
            min="0"
            max="45"
            step="0.1"
            value={tasaPesosInput}
            onChange={(e) => setTasaPesosInput(e.target.value)}
            onBlur={() =>
              trackEvent("pesos_vs_uvr_interact", {
                action: "pesos_rate_change",
                tasa_pesos_ea: tasaPesosEaPercent,
              })
            }
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="uvr-spread"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Tasa UVR + puntos (% real)
          </label>
          <input
            id="uvr-spread"
            type="number"
            min="0"
            max="30"
            step="0.1"
            value={tasaUvrSpreadInput}
            onChange={(e) => setTasaUvrSpreadInput(e.target.value)}
            onBlur={() =>
              trackEvent("pesos_vs_uvr_interact", {
                action: "uvr_spread_change",
                uvr_spread: tasaUvrSpreadPercent,
              })
            }
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Comparativa lado a lado */}
      {comparison ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              data-testid="pesos-vs-uvr-pesos-card"
              className={`rounded-2xl p-5 flex flex-col gap-2 ${
                comparison.convienePesosEnTotal
                  ? "bg-primary/15 border-2 border-primary"
                  : "bg-background border border-border"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                  <Home className="size-4" />
                  Pesos Cuota Fija ({comparison.tasaPesosEaPercent}% EA)
                </span>
                {comparison.convienePesosEnTotal && (
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-background">
                    Menor costo total
                  </span>
                )}
              </div>

              <p className="font-agrandir font-bold text-2xl md:text-3xl text-secondary">
                {formatCOP(comparison.cuotaPesosCop)}
                <span className="text-xs font-canva-sans font-normal text-tertiary/75">
                  {" "}
                  /mes constante
                </span>
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Cuota año 1, año 5 y año {comparison.plazoAnios}: siempre{" "}
                <strong>{formatCOP(comparison.cuotaPesosCop)}</strong>
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                Total pagado estimado:{" "}
                <strong>{formatCOP(comparison.totalPagadoPesosCop)}</strong>
              </p>
            </div>

            <div
              data-testid="pesos-vs-uvr-uvr-card"
              className={`rounded-2xl p-5 flex flex-col gap-2 ${
                !comparison.convienePesosEnTotal
                  ? "bg-primary/15 border-2 border-primary"
                  : "bg-background border border-border"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                  UVR + {comparison.tasaUvrSpreadPercent}% (≈{" "}
                  {comparison.tasaUvrCombinadaEaPercent}% EA con IPC{" "}
                  {comparison.inflacionAnualPercent}%)
                </span>
                {!comparison.convienePesosEnTotal && (
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-background">
                    Menor costo total
                  </span>
                )}
              </div>

              <p className="font-agrandir font-bold text-2xl md:text-3xl text-tertiary">
                {formatCOP(comparison.cuotaMes1UvrCop)}
                <span className="text-xs font-canva-sans font-normal text-tertiary/75">
                  {" "}
                  mes 1 (sube con IPC)
                </span>
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Año 5: <strong>{formatCOP(comparison.cuotaAnio5UvrCop)}</strong>{" "}
                · Año {comparison.plazoAnios}:{" "}
                <strong>{formatCOP(comparison.cuotaFinalUvrCop)}</strong>
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                Total pagado estimado:{" "}
                <strong>{formatCOP(comparison.totalPagadoUvrCop)}</strong>
              </p>
            </div>
          </div>

          <div
            data-testid="pesos-vs-uvr-verdict"
            className="rounded-2xl bg-background border border-secondary/20 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="size-5 text-secondary shrink-0 mt-0.5" />
              <p className="font-canva-sans text-sm text-tertiary">
                {comparison.ahorroInicialMes1UvrCop > 0 ? (
                  <>
                    En el mes 1, UVR inicia{" "}
                    <strong>
                      {formatCOP(comparison.ahorroInicialMes1UvrCop)}/mes
                    </strong>{" "}
                    más barata que Pesos
                    {comparison.mesCruceCuota !== null
                      ? `, pero la cuota UVR supera a Pesos en el mes ${comparison.mesCruceCuota} (año ${Math.ceil(comparison.mesCruceCuota / 12)})`
                      : ""}
                    .{" "}
                  </>
                ) : (
                  "Pesos ofrece una cuota inicial más competitiva desde el mes 1. "
                )}
                {comparison.convienePesosEnTotal ? (
                  <>
                    Con IPC de {comparison.inflacionAnualPercent}%,{" "}
                    <strong className="text-secondary">
                      Pesos Cuota Fija cuesta{" "}
                      {formatCOP(comparison.diferenciaTotalPagadoCop)} menos
                    </strong>{" "}
                    en desembolso total nominal.
                  </>
                ) : (
                  <>
                    Con IPC bajo de {comparison.inflacionAnualPercent}%,{" "}
                    <strong className="text-secondary">
                      UVR cuesta{" "}
                      {formatCOP(Math.abs(comparison.diferenciaTotalPagadoCop))}{" "}
                      menos
                    </strong>{" "}
                    en total nominal, aunque asumes el riesgo si la inflación sube.
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/recursos?producto=kit-comprador-vivienda#kit-comprador-vivienda"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "kit-comprador-vivienda",
                    source: "pesos_vs_uvr_verdict",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-background hover:bg-secondary/90 transition-colors"
              >
                Ver Kit Comprador de Vivienda
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href="/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "diagnostico-financiero-1a1",
                    source: "pesos_vs_uvr_verdict",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-secondary px-4 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/10 transition-colors"
              >
                Evaluar mi caso 1-a-1
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/80">
          Ingresa un monto válido para comparar Pesos Cuota Fija frente a UVR.
        </p>
      )}
    </section>
  );
}
