"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  FileSpreadsheet,
  Home,
  PiggyBank,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import {
  AUXILIO_TRANSPORTE_2026_COP,
  AUXILIO_TRANSPORTE_TOPE_COP,
  calculatePrimaAndCesantias,
  PRIMA_CESANTIAS_PRESETS,
} from "@/lib/primaAndCesantiasHelpers";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

const PRIMA_DAY_PRESETS = [30, 90, 150, 180];
const CESANTIAS_DAY_PRESETS = [90, 180, 270, 360];
const ACCOUNT_RATE_PRESETS = [8.5, 9.5, 10.5, 11.5];

export default function PrimaCesantiasCalculator() {
  const [salaryInput, setSalaryInput] = useState("2,500,000");
  const [variableInput, setVariableInput] = useState("0");
  const [includeTransport, setIncludeTransport] = useState(true);
  const [daysPrima, setDaysPrima] = useState(180);
  const [daysCesantias, setDaysCesantias] = useState(360);
  const [accountRateInput, setAccountRateInput] = useState("9.5");

  const salaryCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(salaryInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [salaryInput]);

  const variableSalaryCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(variableInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [variableInput]);

  const accountEaPercent = useMemo(() => {
    const parsed = Number(accountRateInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 40) : 9.5;
  }, [accountRateInput]);

  const result = useMemo(
    () =>
      calculatePrimaAndCesantias({
        salaryCop,
        variableSalaryCop,
        includeTransportAllowance: includeTransport,
        transportAllowanceCop: AUXILIO_TRANSPORTE_2026_COP,
        daysWorkedPrima: daysPrima,
        daysWorkedCesantias: daysCesantias,
        accountEaPercent,
      }),
    [
      salaryCop,
      variableSalaryCop,
      includeTransport,
      daysPrima,
      daysCesantias,
      accountEaPercent,
    ],
  );

  function trackInteract(action: string, extra?: Record<string, unknown>) {
    trackEvent("prima_cesantias_interact", {
      action,
      days_prima: daysPrima,
      days_cesantias: daysCesantias,
      include_transport: includeTransport,
      ...extra,
    });
  }

  function handleSalaryChange(value: string) {
    if (!validarNumero(value)) return;
    const normalized = convertStringtoNumber(value);
    setSalaryInput(normalized ? convertNumbertoString(normalized) : "");
    const numeric = Number(normalized || 0);
    if (numeric > AUXILIO_TRANSPORTE_TOPE_COP) {
      setIncludeTransport(false);
    } else if (numeric > 0) {
      setIncludeTransport(true);
    }
    trackInteract("salary_change");
  }

  function handleVariableChange(value: string) {
    if (!validarNumero(value)) return;
    const normalized = convertStringtoNumber(value);
    setVariableInput(normalized ? convertNumbertoString(normalized) : "");
    trackInteract("variable_change");
  }

  function applyPreset(presetId: string) {
    const preset = PRIMA_CESANTIAS_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setSalaryInput(convertNumbertoString(preset.salaryCop));
    setVariableInput(convertNumbertoString(preset.variableSalaryCop));
    setIncludeTransport(preset.includeTransportAllowance);
    setDaysPrima(preset.daysWorkedPrima);
    setDaysCesantias(preset.daysWorkedCesantias);
    trackInteract("preset_select", { preset_id: presetId });
  }

  const exceedsTransportCap = salaryCop > AUXILIO_TRANSPORTE_TOPE_COP;

  return (
    <section
      id="simulador-prima-cesantias"
      aria-labelledby="simulador-prima-cesantias-titulo"
      className="rounded-3xl border border-secondary/20 bg-white p-5 md:p-8 shadow-lg space-y-6"
    >
      <div className="flex flex-col gap-2 border-b border-secondary/10 pb-4">
        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
          <Briefcase className="size-3.5" />
          Reglas laborales Colombia 2026 (CST + Ley 52/1975)
        </span>
        <h2
          id="simulador-prima-cesantias-titulo"
          className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
        >
          Liquida tu Prima de Servicios, Cesantías e Intereses al instante
        </h2>
        <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
          Calculado con el SMMLV 2026 ($1.750.905 COP) y el Auxilio de Transporte 2026 ($249.095 COP para salarios hasta 2 SMMLV = $3.501.810 COP).
        </p>
      </div>

      {/* Presets 1-clic */}
      <div className="space-y-2">
        <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
          Ejemplos rápidos en Colombia (1 clic)
        </p>
        <div className="flex flex-wrap gap-2">
          {PRIMA_CESANTIAS_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-1.5 text-xs font-agrandir font-bold text-secondary hover:bg-primary/25 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="prima-salario-base"
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Salario mensual básico (COP)
          </label>
          <input
            id="prima-salario-base"
            type="text"
            inputMode="numeric"
            value={salaryInput}
            onChange={(e) => handleSalaryChange(e.target.value)}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="prima-salario-variable"
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Promedio comisiones / extras (COP)
          </label>
          <input
            id="prima-salario-variable"
            type="text"
            inputMode="numeric"
            value={variableInput}
            onChange={(e) => handleVariableChange(e.target.value)}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="prima-dias-semestre"
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Días trabajados semestre (Prima)
          </label>
          <input
            id="prima-dias-semestre"
            type="number"
            min={0}
            max={180}
            value={daysPrima}
            onChange={(e) => {
              const next = Math.max(0, Math.min(180, Number(e.target.value) || 0));
              setDaysPrima(next);
              trackInteract("days_prima_change", { days_prima: next });
            }}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="flex flex-wrap gap-1 pt-0.5">
            {PRIMA_DAY_PRESETS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setDaysPrima(d);
                  trackInteract("days_prima_preset", { days_prima: d });
                }}
                className={`rounded-lg px-2 py-0.5 text-[11px] font-agrandir font-bold cursor-pointer transition-colors ${
                  daysPrima === d
                    ? "bg-secondary text-white"
                    : "bg-primary/20 text-secondary hover:bg-primary/35"
                }`}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cesantias-dias-anio"
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Días trabajados año (Cesantías)
          </label>
          <input
            id="cesantias-dias-anio"
            type="number"
            min={0}
            max={360}
            value={daysCesantias}
            onChange={(e) => {
              const next = Math.max(0, Math.min(360, Number(e.target.value) || 0));
              setDaysCesantias(next);
              trackInteract("days_cesantias_change", { days_cesantias: next });
            }}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="flex flex-wrap gap-1 pt-0.5">
            {CESANTIAS_DAY_PRESETS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setDaysCesantias(d);
                  trackInteract("days_cesantias_preset", { days_cesantias: d });
                }}
                className={`rounded-lg px-2 py-0.5 text-[11px] font-agrandir font-bold cursor-pointer transition-colors ${
                  daysCesantias === d
                    ? "bg-secondary text-white"
                    : "bg-primary/20 text-secondary hover:bg-primary/35"
                }`}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Switch auxilio de transporte */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-tertiary-foreground/80 border border-secondary/15 px-4 py-3">
        <div className="space-y-0.5">
          <p className="text-xs md:text-sm font-agrandir font-bold text-secondary">
            Incluir Auxilio de Transporte 2026 ({formatCOP(AUXILIO_TRANSPORTE_2026_COP)}) en la base
          </p>
          <p className="text-xs font-canva-sans text-tertiary/80">
            {exceedsTransportCap
              ? "Tu salario básico supera 2 SMMLV ($3.501.810 COP): por regla general no aplica auxilio de transporte."
              : "Tu salario básico aplica al auxilio de transporte legal, que suma a la base de prima y cesantías."}
          </p>
        </div>
        <button
          id="prima-auxilio-switch"
          type="button"
          role="switch"
          aria-checked={includeTransport}
          onClick={() => {
            const next = !includeTransport;
            setIncludeTransport(next);
            trackInteract("transport_toggle", { include_transport: next });
          }}
          className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
            includeTransport
              ? "bg-secondary border-secondary"
              : "bg-white border-secondary/30"
          }`}
        >
          <span className="sr-only">Incluir auxilio de transporte en la liquidación</span>
          <span
            className={`inline-block size-5 transform rounded-full transition-transform ${
              includeTransport
                ? "translate-x-8 bg-primary"
                : "translate-x-1 bg-secondary/40"
            }`}
          />
        </button>
      </div>

      {/* Resultados */}
      {result ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border-2 border-primary bg-primary-foreground p-5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                  Prima de Servicios
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-secondary">
                  <CalendarDays className="size-3" />
                  Jun 30 / Dic 20
                </span>
              </div>
              <p
                data-testid="prima-servicios-value"
                className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
              >
                {formatCOP(result.primaServiciosCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                Calculada sobre base de {formatCOP(result.liquidationBaseCop)} ×{" "}
                {result.daysWorkedPrima} días ÷ 360.
              </p>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                  Cesantías al Fondo
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-secondary">
                  <CalendarDays className="size-3" />
                  Hasta 14 Feb
                </span>
              </div>
              <p
                data-testid="cesantias-value"
                className="font-agrandir font-bold text-2xl md:text-3xl text-tertiary"
              >
                {formatCOP(result.cesantiasCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                Se consignan en tu fondo (Porvenir, Protección, Colfondos, Skandia o FNA) para vivienda, educación o cesante.
              </p>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                  Intereses Cesantías (12%)
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-secondary">
                  <CalendarDays className="size-3" />
                  Hasta 31 Ene
                </span>
              </div>
              <p
                data-testid="intereses-cesantias-value"
                className="font-agrandir font-bold text-2xl md:text-3xl text-tertiary"
              >
                {formatCOP(result.interesesCesantiasCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                Pago directo a tu nómina antes del 31 de enero sobre {result.daysWorkedCesantias} días del año.
              </p>
            </div>
          </div>

          {/* Resumen + puente hacia rentabilidad */}
          <div className="rounded-2xl border border-secondary/20 bg-primary/15 p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                  <PiggyBank className="size-4" />
                  Haz rendir tu efectivo directo ({formatCOP(result.directCashPocketCop)})
                </div>
                <p className="font-canva-sans text-sm text-tertiary">
                  Recibes en efectivo{" "}
                  <strong>{formatCOP(result.directCashPocketCop)}</strong> (Prima + Intereses de cesantías), más{" "}
                  <strong>{formatCOP(result.cesantiasCop)}</strong> en tu fondo (Total:{" "}
                  <strong>{formatCOP(result.totalPrestacionesCop)}</strong>).
                </p>
                <p className="font-canva-sans text-xs md:text-sm text-secondary font-semibold">
                  Si guardas esos {formatCOP(result.directCashPocketCop)} en una cuenta remunerada al{" "}
                  {result.accountEaPercent}% EA, ganarías neto aprox.{" "}
                  <strong>{formatCOP(result.primaSixMonthsNetGainCop)}</strong> en 6 meses o{" "}
                  <strong>{formatCOP(result.primaTwelveMonthsNetGainCop)}</strong> en 12 meses (descontando retención).
                </p>
              </div>

              <div className="flex flex-col gap-1.5 shrink-0">
                <span className="text-[11px] font-agrandir font-bold uppercase text-secondary">
                  Proyectar con tasa EA:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ACCOUNT_RATE_PRESETS.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => {
                        setAccountRateInput(String(rate));
                        trackInteract("yield_rate_preset", { rate_ea: rate });
                      }}
                      className={`rounded-lg px-2.5 py-1 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                        Math.abs(accountEaPercent - rate) < 0.01
                          ? "bg-secondary text-white"
                          : "bg-white border border-secondary/25 text-secondary hover:bg-primary/25"
                      }`}
                    >
                      {rate}% EA
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/calculadoras/calculadora-de-rentabilidad"
                className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs md:text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
              >
                Comparar qué banco paga más por tu prima
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/calculadoras/simulador-de-leasing-y-vivienda#guia-cuota-inicial-vivienda"
                className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
              >
                <Home className="size-3.5" />
                Usar cesantías para vivienda
              </Link>
              <Link
                href="/recursos?producto=plantilla-finanzas-colombia#plantilla-finanzas-colombia"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "plantilla-finanzas-colombia",
                    source: "calculadora_prima_cesantias",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
              >
                <FileSpreadsheet className="size-3.5" />
                Plantilla Maestra Finanzas PRO ($39.000)
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/80">
          Ingresa tu salario mensual básico en COP para calcular prima de servicios, cesantías e intereses.
        </p>
      )}
    </section>
  );
}
