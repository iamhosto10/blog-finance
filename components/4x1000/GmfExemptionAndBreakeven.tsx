"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  FileSpreadsheet,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import {
  DEFAULT_UVT_2026,
  EXEMPT_UVT_LIMIT,
  UVT_PRESETS,
  calculateGmfBreakeven,
  calculateGmfExemption,
} from "@/lib/gmf4x1000Helpers";
import {
  convertNumbertoString,
  convertStringtoNumber,
  validarNumero,
} from "@/lib/utils";

const MOVEMENTS_PRESETS = [
  { label: "$8M", value: 8_000_000 },
  { label: "$15M", value: 15_000_000 },
  { label: "$22M", value: 22_000_000 },
  { label: "$35M", value: 35_000_000 },
];

const CAPITAL_PRESETS = [
  { label: "$5M", value: 5_000_000 },
  { label: "$10M", value: 10_000_000 },
  { label: "$25M", value: 25_000_000 },
  { label: "$50M", value: 50_000_000 },
];

const HORIZON_PRESETS = [30, 60, 90, 180, 365];

function formatCopComma(value: number): string {
  const absFormatted = convertNumbertoString(Math.round(Math.abs(value)));
  return value < 0 ? `-$${absFormatted}` : `$${absFormatted}`;
}

export default function GmfExemptionAndBreakeven() {
  // Estado sección 1: Exención 350 UVT
  const [uvtYear, setUvtYear] = useState<number>(2026);
  const [uvtValueCop, setUvtValueCop] = useState<number>(DEFAULT_UVT_2026);
  const [movementsInput, setMovementsInput] = useState<string>("15,000,000");
  const [isMarkedExempt, setIsMarkedExempt] = useState<boolean>(true);

  // Estado sección 2: Punto de equilibrio entre cuentas
  const [capitalInput, setCapitalInput] = useState<string>("15,000,000");
  const [currentEaInput, setCurrentEaInput] = useState<string>("0.5");
  const [targetEaInput, setTargetEaInput] = useState<string>("10.5");
  const [horizonDays, setHorizonDays] = useState<number>(90);
  const [payGmfOnExitToo, setPayGmfOnExitToo] = useState<boolean>(false);

  const monthlyMovementsCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(movementsInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [movementsInput]);

  const exemptionResult = useMemo(
    () =>
      calculateGmfExemption({
        monthlyMovementsCop,
        uvtValueCop,
        isMarkedExempt,
      }),
    [monthlyMovementsCop, uvtValueCop, isMarkedExempt],
  );

  const capitalCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(capitalInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [capitalInput]);

  const currentEaPercent = useMemo(() => {
    const parsed = Number(currentEaInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 60) : 0;
  }, [currentEaInput]);

  const targetEaPercent = useMemo(() => {
    const parsed = Number(targetEaInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 60) : 0;
  }, [targetEaInput]);

  const breakevenResult = useMemo(
    () =>
      calculateGmfBreakeven({
        capitalCop,
        currentEaPercent,
        targetEaPercent,
        horizonDays,
        payGmfOnExitToo,
        applyRetention7Percent: true,
      }),
    [
      capitalCop,
      currentEaPercent,
      targetEaPercent,
      horizonDays,
      payGmfOnExitToo,
    ],
  );

  function handleCurrencyChange(
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
  ) {
    if (!validarNumero(value)) return;
    const normalized = convertStringtoNumber(value);
    setter(normalized ? convertNumbertoString(normalized) : "");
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

  return (
    <section
      id="exencion-350-uvt-y-equilibrio"
      aria-labelledby="simulador-350-uvt-titulo"
      className="rounded-2xl border border-secondary/20 bg-white p-5 md:p-6 shadow-md space-y-6"
    >
      <div className="space-y-1.5 border-b border-secondary/10 pb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
          <Scale className="size-3.5" aria-hidden="true" />
          Planificador GMF (4x1000) · Regla {EXEMPT_UVT_LIMIT} UVT
        </span>
        <h2
          id="simulador-350-uvt-titulo"
          className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
        >
          Exención de 350 UVT y punto de equilibrio entre cuentas
        </h2>
        <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
          Revisa cuántos millones mensuales quedan exentos del 4x1000 en tu
          cuenta principal y cuántos días necesitas para recuperar el impuesto
          al mover tu dinero hacia una cuenta remunerada con mayor tasa EA.
        </p>
      </div>

      {/* Bloque 1: Simulador de exención 350 UVT */}
      <div className="space-y-4">
        <h3 className="font-agrandir font-bold text-base md:text-lg text-secondary">
          1. Simulador mensual de exención ({EXEMPT_UVT_LIMIT} UVT)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5 space-y-2">
            <label
              htmlFor="gmf-monthly-movements"
              className="block text-xs font-agrandir font-bold uppercase text-secondary"
            >
              Retiros y transferencias mensuales (COP)
            </label>
            <div className="flex items-center gap-2 rounded-xl border-2 border-secondary/20 bg-background px-3 py-2 focus-within:border-secondary">
              <span className="font-agrandir font-bold text-secondary">$</span>
              <input
                id="gmf-monthly-movements"
                type="text"
                inputMode="numeric"
                value={movementsInput}
                onChange={(e) =>
                  handleCurrencyChange(e.target.value, setMovementsInput)
                }
                placeholder="15,000,000"
                className="w-full bg-transparent font-agrandir font-bold text-secondary focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MOVEMENTS_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => {
                    setMovementsInput(
                      convertNumbertoString(String(preset.value)),
                    );
                    trackEvent("gmf_uvt_sim_interact", {
                      action: "movements_preset",
                      amount_cop: preset.value,
                    });
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-agrandir font-bold border cursor-pointer ${
                    monthlyMovementsCop === preset.value
                      ? "bg-secondary text-white border-secondary"
                      : "bg-background text-secondary border-secondary/20"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-4 space-y-2">
            <span className="block text-xs font-agrandir font-bold uppercase text-secondary">
              Año tributario (valor UVT)
            </span>
            <div className="flex flex-wrap gap-2">
              {UVT_PRESETS.map((preset) => (
                <button
                  key={preset.year}
                  type="button"
                  onClick={() => {
                    setUvtYear(preset.year);
                    setUvtValueCop(preset.valueCop);
                    trackEvent("gmf_uvt_sim_interact", {
                      action: "uvt_year",
                      uvt_year: preset.year,
                    });
                  }}
                  className={`rounded-lg px-3 py-2 text-xs font-agrandir font-bold border cursor-pointer ${
                    uvtYear === preset.year
                      ? "bg-secondary text-white border-secondary"
                      : "bg-background text-secondary border-secondary/20"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 flex items-center justify-between md:justify-start gap-3 rounded-xl border border-secondary/15 bg-background px-3.5 py-2.5">
            <span className="text-xs font-canva-sans font-semibold text-tertiary">
              Cuenta marcada exenta
            </span>
            <button
              id="gmf-exempt-switch"
              type="button"
              role="switch"
              aria-checked={isMarkedExempt}
              aria-label="¿Cuenta marcada como exenta del 4x1000?"
              onClick={() => {
                const next = !isMarkedExempt;
                setIsMarkedExempt(next);
                trackEvent("gmf_uvt_sim_interact", {
                  action: "toggle_exempt",
                  is_marked_exempt: next,
                });
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                isMarkedExempt ? "bg-secondary" : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block size-5 transform rounded-full bg-white shadow transition-transform ${
                  isMarkedExempt ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>

        {exemptionResult ? (
          <div
            data-testid="gmf-exemption-verdict"
            className="grid grid-cols-1 md:grid-cols-3 gap-3.5"
          >
            <div className="rounded-xl border border-secondary/15 bg-primary-foreground p-4 space-y-1">
              <p className="text-xs font-agrandir font-bold uppercase text-secondary">
                Tope exento ({EXEMPT_UVT_LIMIT} UVT)
              </p>
              <p className="font-agrandir font-bold text-2xl text-secondary">
                {formatCopComma(exemptionResult.exemptCapCop)}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85">
                {isMarkedExempt
                  ? exemptionResult.remainingExemptCop > 0
                    ? `Te quedan ${formatCopComma(exemptionResult.remainingExemptCop)} libres este mes.`
                    : "Superaste el tope exento este mes."
                  : "Al no estar marcada exenta, pagas desde $1."}
              </p>
            </div>

            <div className="rounded-xl border border-secondary/15 bg-background p-4 space-y-1">
              <p className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
                4x1000 a pagar
              </p>
              <p className="font-agrandir font-bold text-2xl text-secondary">
                {formatCopComma(exemptionResult.gmfToPayMonthlyCop)} / mes
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85">
                Monto gravado:{" "}
                {formatCopComma(exemptionResult.taxableAmountCop)} (
                {formatCopComma(exemptionResult.gmfToPayAnnualCop)}/año).
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-1">
              <p className="text-xs font-agrandir font-bold uppercase text-emerald-900">
                Ahorro mensual por exención
              </p>
              <p className="font-agrandir font-bold text-2xl text-emerald-950">
                {formatCopComma(exemptionResult.gmfSavedMonthlyCop)}
              </p>
              <p className="font-canva-sans text-xs text-emerald-900">
                {formatCopComma(exemptionResult.gmfSavedMonthlyCop * 12)}/año
                protegidos del GMF.
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm font-canva-sans text-tertiary/80">
            Ingresa tus movimientos mensuales para calcular el tope exento de
            350 UVT.
          </p>
        )}
      </div>

      {/* Bloque 2: Punto de equilibrio entre cuentas */}
      <div className="space-y-4 border-t border-secondary/10 pt-5">
        <h3 className="font-agrandir font-bold text-base md:text-lg text-secondary">
          2. Punto de equilibrio: ¿conviene mover tu dinero a una cuenta con
          mejor tasa EA?
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-4 space-y-2">
            <label
              htmlFor="gmf-switch-capital"
              className="block text-xs font-agrandir font-bold uppercase text-secondary"
            >
              Capital a trasladar (COP)
            </label>
            <div className="flex items-center gap-2 rounded-xl border-2 border-secondary/20 bg-background px-3 py-2 focus-within:border-secondary">
              <span className="font-agrandir font-bold text-secondary">$</span>
              <input
                id="gmf-switch-capital"
                type="text"
                inputMode="numeric"
                value={capitalInput}
                onChange={(e) =>
                  handleCurrencyChange(e.target.value, setCapitalInput)
                }
                placeholder="15,000,000"
                className="w-full bg-transparent font-agrandir font-bold text-secondary focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CAPITAL_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => {
                    setCapitalInput(
                      convertNumbertoString(String(preset.value)),
                    );
                    trackEvent("gmf_breakeven_sim_interact", {
                      action: "capital_preset",
                      capital_cop: preset.value,
                    });
                  }}
                  className={`rounded-md px-2 py-0.5 text-xs font-agrandir font-bold border cursor-pointer ${
                    capitalCop === preset.value
                      ? "bg-secondary text-white border-secondary"
                      : "bg-background text-secondary border-secondary/20"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label
              htmlFor="gmf-current-ea"
              className="block text-xs font-agrandir font-bold uppercase text-secondary"
            >
              Tasa actual (% EA)
            </label>
            <input
              id="gmf-current-ea"
              type="text"
              inputMode="decimal"
              value={currentEaInput}
              onChange={(e) =>
                handleRateChange(e.target.value, setCurrentEaInput)
              }
              className="w-full rounded-xl border-2 border-secondary/20 bg-background px-3 py-2 font-agrandir font-bold text-secondary focus:border-secondary focus:outline-none"
            />
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label
              htmlFor="gmf-target-ea"
              className="block text-xs font-agrandir font-bold uppercase text-secondary"
            >
              Nueva tasa (% EA)
            </label>
            <input
              id="gmf-target-ea"
              type="text"
              inputMode="decimal"
              value={targetEaInput}
              onChange={(e) =>
                handleRateChange(e.target.value, setTargetEaInput)
              }
              className="w-full rounded-xl border-2 border-secondary/20 bg-background px-3 py-2 font-agrandir font-bold text-secondary focus:border-secondary focus:outline-none"
            />
          </div>

          <div className="md:col-span-4 space-y-2">
            <span className="block text-xs font-agrandir font-bold uppercase text-secondary">
              Plazo estimado
            </span>
            <div className="flex flex-wrap gap-1.5">
              {HORIZON_PRESETS.map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => {
                    setHorizonDays(days);
                    trackEvent("gmf_breakeven_sim_interact", {
                      action: "horizon_days",
                      horizon_days: days,
                    });
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-agrandir font-bold border cursor-pointer ${
                    horizonDays === days
                      ? "bg-secondary text-white border-secondary"
                      : "bg-background text-secondary border-secondary/20"
                  }`}
                >
                  {days} días
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-xs font-canva-sans text-tertiary cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={payGmfOnExitToo}
                onChange={(e) => setPayGmfOnExitToo(e.target.checked)}
                className="rounded border-secondary/30 text-secondary focus:ring-secondary"
              />
              Incluir 4x1000 también al retirar de la nueva cuenta (ida y
              vuelta 0,8%)
            </label>
          </div>
        </div>

        {breakevenResult ? (
          <div className="space-y-3">
            <div
              data-testid="gmf-breakeven-verdict"
              className={`rounded-xl border p-4 space-y-1 ${
                breakevenResult.worthMovingAtHorizon
                  ? "border-emerald-200 bg-emerald-50/75"
                  : "border-amber-300 bg-amber-50/75"
              }`}
            >
              <p className="font-agrandir font-bold text-base md:text-lg text-secondary flex items-center gap-2">
                <ShieldCheck className="size-5 shrink-0" aria-hidden="true" />
                {breakevenResult.worthMovingAtHorizon
                  ? `Sí conviene mover tu dinero: ganas ${formatCopComma(breakevenResult.netAdvantageCop)} netos adicionales`
                  : `No compensa en ${horizonDays} días: quedas ${formatCopComma(Math.abs(breakevenResult.netAdvantageCop))} por debajo`}
              </p>
              <p className="font-canva-sans text-xs md:text-sm text-tertiary">
                {breakevenResult.breakevenDays !== null
                  ? `Punto de equilibrio: en ${breakevenResult.breakevenDays} días recuperas el 4x1000 (${formatCopComma(breakevenResult.gmfDragCop)}) frente a tu cuenta actual.`
                  : "Con una tasa igual o menor a tu cuenta actual, no recuperas el costo del 4x1000."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-xl border border-secondary/15 bg-background p-3.5">
                <p className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
                  Ganancia neta cuenta actual
                </p>
                <p className="font-agrandir font-bold text-xl text-secondary">
                  {formatCopComma(breakevenResult.currentNetGainCop)}
                </p>
              </div>
              <div className="rounded-xl border border-secondary/15 bg-background p-3.5">
                <p className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
                  Costo 4x1000 ({breakevenResult.gmfRateTotalPercent.toFixed(1)}%)
                </p>
                <p className="font-agrandir font-bold text-xl text-amber-900">
                  -{formatCopComma(breakevenResult.gmfDragCop)}
                </p>
              </div>
              <div className="rounded-xl border border-secondary/20 bg-primary-foreground p-3.5">
                <p className="text-xs font-agrandir font-bold uppercase text-secondary">
                  Ganancia neta nueva cuenta
                </p>
                <p className="font-agrandir font-bold text-xl text-secondary">
                  {formatCopComma(breakevenResult.newNetGainCop)}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* CTAs de conversión */}
      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-3 border-t border-secondary/10 pt-4">
        <Link
          href="/calculadoras/calculadora-de-rentabilidad"
          onClick={() =>
            trackEvent("gmf_cta_click", {
              target: "calculadora_de_rentabilidad",
            })
          }
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-secondary px-4 py-2.5 text-xs md:text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
        >
          <Calculator className="size-3.5" aria-hidden="true" />
          Comparar tasas reales (Nu, Lulo, Pibank, Bold)
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>

        <Link
          href="/recursos?producto=plantilla-finanzas-colombia#plantilla-finanzas-colombia"
          onClick={() =>
            trackEvent("product_cta_click", {
              product_id: "plantilla-finanzas-colombia",
              source: "4x1000_uvt_planner",
            })
          }
          className="inline-flex items-center gap-1.5 text-xs md:text-sm font-canva-sans font-semibold text-secondary underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary/80"
        >
          <FileSpreadsheet className="size-3.5" aria-hidden="true" />
          Controla tu tope UVT en Plantilla Finanzas PRO
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
