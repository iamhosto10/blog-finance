"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, FileSpreadsheet, ShieldCheck } from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import {
  calculateNetYieldImpact,
  type NetYieldProductType,
} from "@/lib/netYieldImpact";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

const CAPITAL_PRESETS = [
  { label: "$2M", value: 2_000_000 },
  { label: "$5M", value: 5_000_000 },
  { label: "$10M", value: 10_000_000 },
  { label: "$25M", value: 25_000_000 },
];

const RATE_PRESETS = [9.0, 10.0, 11.0, 12.0];
const MONTH_PRESETS = [3, 6, 12, 24];

interface NetYieldMiniSimulatorProps {
  variant?: "article" | "calculator";
  contextSlug?: string;
}

export default function NetYieldMiniSimulator({
  variant = "article",
  contextSlug = "general",
}: NetYieldMiniSimulatorProps) {
  const [amountInput, setAmountInput] = useState("10,000,000");
  const [rateInput, setRateInput] = useState("10.5");
  const [months, setMonths] = useState(12);
  const [productType, setProductType] = useState<NetYieldProductType>("cuenta");
  const [applyGmf4x1000, setApplyGmf4x1000] = useState(false);

  const capitalCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(amountInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [amountInput]);

  const eaPercent = useMemo(() => {
    const parsed = Number(rateInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 60) : 0;
  }, [rateInput]);

  const impact = useMemo(
    () =>
      calculateNetYieldImpact({
        capitalCop,
        eaPercent,
        months,
        productType,
        applyGmf4x1000,
      }),
    [capitalCop, eaPercent, months, productType, applyGmf4x1000],
  );

  function trackInteraction(action: string, extra?: Record<string, unknown>) {
    trackEvent("net_impact_sim_interact", {
      variant,
      context_slug: contextSlug,
      action,
      product_type: productType,
      months,
      apply_4x1000: applyGmf4x1000,
      ...extra,
    });
  }

  function handleAmountChange(value: string) {
    if (!validarNumero(value)) return;
    const normalized = convertStringtoNumber(value);
    setAmountInput(normalized ? convertNumbertoString(normalized) : "");
  }

  function handleRateChange(value: string) {
    const cleaned = value.replace(",", ".");
    if (cleaned === "" || /^\d{0,2}(?:\.\d{0,2})?$/.test(cleaned)) {
      setRateInput(cleaned);
    }
  }

  const headingText =
    variant === "calculator"
      ? "¿Cuánto te queda neto tras retención en la fuente y 4x1000?"
      : "Mini-simulador: tu ganancia neta real tras retención y 4x1000";

  return (
    <section
      id="mini-simulador-impacto-neto"
      aria-labelledby="mini-simulador-impacto-titulo"
      className="my-8 rounded-2xl border border-secondary/20 bg-white p-5 md:p-6 shadow-md space-y-5"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-secondary/10 pb-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
            <Calculator className="size-3.5" />
            Impacto neto en Colombia
          </span>
          <h2
            id="mini-simulador-impacto-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            {headingText}
          </h2>
          <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
            Comprueba en segundos cuánto se llevan la retención (7% en cuentas sobre umbral UVT diario o 4% en CDT) y el 4x1000 (0,4%) si tu cuenta no está exenta.
          </p>
        </div>
      </div>

      {/* Controles */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        <div className="md:col-span-4 space-y-2">
          <label
            htmlFor="net-impact-capital-input"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Capital (COP)
          </label>
          <div className="flex items-center gap-2 rounded-xl border-2 border-secondary/20 bg-background px-3 py-2 focus-within:border-secondary">
            <span className="font-agrandir font-bold text-secondary">$</span>
            <input
              id="net-impact-capital-input"
              type="text"
              inputMode="numeric"
              value={amountInput}
              onChange={(e) => handleAmountChange(e.target.value)}
              className="w-full bg-transparent font-agrandir font-bold text-secondary focus:outline-none"
              placeholder="10,000,000"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CAPITAL_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => {
                  setAmountInput(convertNumbertoString(String(preset.value)));
                  trackInteraction("capital_preset", { capital: preset.value });
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-agrandir font-bold border transition-colors cursor-pointer ${
                  capitalCop === preset.value
                    ? "bg-secondary text-white border-secondary"
                    : "bg-primary-foreground text-secondary border-secondary/20 hover:border-secondary"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-3 space-y-2">
          <label
            htmlFor="net-impact-rate-input"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Tasa ofrecida (% EA)
          </label>
          <div className="flex items-center gap-2 rounded-xl border-2 border-secondary/20 bg-background px-3 py-2 focus-within:border-secondary">
            <input
              id="net-impact-rate-input"
              type="text"
              inputMode="decimal"
              value={rateInput}
              onChange={(e) => handleRateChange(e.target.value)}
              className="w-full bg-transparent font-agrandir font-bold text-secondary focus:outline-none"
              placeholder="10.5"
            />
            <span className="font-agrandir font-bold text-xs text-secondary">
              % EA
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {RATE_PRESETS.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => {
                  setRateInput(String(rate));
                  trackInteraction("rate_preset", { ea_percent: rate });
                }}
                className={`rounded-lg px-2 py-1 text-xs font-agrandir font-bold border transition-colors cursor-pointer ${
                  eaPercent === rate
                    ? "bg-secondary text-white border-secondary"
                    : "bg-primary-foreground text-secondary border-secondary/20 hover:border-secondary"
                }`}
              >
                {rate}%
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-5 space-y-2.5">
          <div>
            <span className="block text-xs font-agrandir font-bold uppercase text-secondary mb-1.5">
              Tipo de producto y plazo
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={productType === "cuenta"}
                onClick={() => {
                  setProductType("cuenta");
                  trackInteraction("product_type", { product_type: "cuenta" });
                }}
                className={`rounded-xl px-3 py-2 text-xs font-agrandir font-bold border transition-colors cursor-pointer ${
                  productType === "cuenta"
                    ? "bg-secondary text-white border-secondary"
                    : "bg-primary-foreground text-secondary border-secondary/20 hover:border-secondary"
                }`}
              >
                Cuenta remunerada (7%)
              </button>
              <button
                type="button"
                aria-pressed={productType === "cdt"}
                onClick={() => {
                  setProductType("cdt");
                  trackInteraction("product_type", { product_type: "cdt" });
                }}
                className={`rounded-xl px-3 py-2 text-xs font-agrandir font-bold border transition-colors cursor-pointer ${
                  productType === "cdt"
                    ? "bg-secondary text-white border-secondary"
                    : "bg-primary-foreground text-secondary border-secondary/20 hover:border-secondary"
                }`}
              >
                CDT tradicional (4%)
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {MONTH_PRESETS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMonths(m);
                    trackInteraction("months_preset", { months: m });
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-agrandir font-bold border transition-colors cursor-pointer ${
                    months === m
                      ? "bg-primary text-secondary border-secondary"
                      : "bg-white text-tertiary border-secondary/20 hover:border-secondary"
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={applyGmf4x1000}
              onClick={() => {
                const next = !applyGmf4x1000;
                setApplyGmf4x1000(next);
                trackInteraction("toggle_4x1000", { apply_4x1000: next });
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-agrandir font-bold border transition-colors cursor-pointer ${
                applyGmf4x1000
                  ? "bg-secondary text-white border-secondary"
                  : "bg-primary-foreground text-secondary border-secondary/20 hover:border-secondary"
              }`}
            >
              4x1000: {applyGmf4x1000 ? "Sí (0,4%)" : "Exenta"}
            </button>
          </div>
        </div>
      </div>

      {/* Resultado */}
      {impact ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-primary-foreground/70 border border-secondary/15 p-3">
              <p className="text-[11px] font-agrandir font-bold uppercase text-tertiary/75">
                Interés bruto
              </p>
              <p
                data-testid="net-impact-gross"
                className="font-agrandir font-bold text-base md:text-lg text-secondary mt-0.5"
              >
                {formatCOP(impact.grossInterestCop)}
              </p>
            </div>

            <div className="rounded-xl bg-primary-foreground/70 border border-secondary/15 p-3">
              <p className="text-[11px] font-agrandir font-bold uppercase text-tertiary/75">
                Retención ({impact.retentionRatePercent}%) + 4x1000
              </p>
              <p
                data-testid="net-impact-discounts"
                className="font-agrandir font-bold text-base md:text-lg text-tertiary mt-0.5"
              >
                -{formatCOP(impact.totalDiscountCop)}
              </p>
              <p className="text-[11px] font-canva-sans text-tertiary/75">
                Ret: {formatCOP(impact.retentionCop)} · GMF: {formatCOP(impact.gmf4x1000Cop)}
              </p>
            </div>

            <div className="rounded-xl bg-primary/15 border border-primary/50 p-3">
              <p className="text-[11px] font-agrandir font-bold uppercase text-secondary">
                Ganancia neta real
              </p>
              <p
                data-testid="net-impact-net-gain"
                className="font-agrandir font-bold text-base md:text-lg text-secondary mt-0.5"
              >
                {formatCOP(impact.netGainCop)}
              </p>
              <p className="text-[11px] font-canva-sans text-tertiary/85">
                Recibes {formatCOP(impact.netFinalCop)}
              </p>
            </div>

            <div className="rounded-xl bg-secondary text-white p-3">
              <p className="text-[11px] font-agrandir font-bold uppercase text-primary">
                Tasa neta efectiva
              </p>
              <p
                data-testid="net-impact-effective-ea"
                className="font-agrandir font-bold text-base md:text-lg mt-0.5"
              >
                {impact.effectiveNetEaPercent.toFixed(2)}% EA
              </p>
              <p className="text-[11px] font-canva-sans text-white/85">
                {impact.dragEaPercent > 0.01
                  ? `Pierdes ${impact.dragEaPercent.toFixed(2)} pts EA`
                  : "Sin desgaste tributario"}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-primary-foreground border border-secondary/15 px-4 py-3">
            <p className="flex items-start gap-2 text-xs md:text-sm font-canva-sans text-tertiary">
              <ShieldCheck className="size-4 shrink-0 text-secondary mt-0.5" />
              <span>
                {impact.isDailyRetentionExempt
                  ? "Con este monto, tu ganancia diaria estimada está por debajo del umbral UVT y no aplica retención del 7% en cuenta remunerada."
                  : impact.netGainCop <= 0
                    ? "En plazos cortos, el 4x1000 (0,4%) supera los intereses generados. Marca tu cuenta exenta hasta 350 UVT o amplía el plazo."
                    : `De ${formatCOP(impact.grossInterestCop)} brutos, conservas el ${Math.max(
                        0,
                        Math.round(
                          (impact.netGainCop / Math.max(1, impact.grossInterestCop)) *
                            100,
                        ),
                      )}% limpio en tu bolsillo.`}
              </span>
            </p>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/calculadoras/calculadora-de-rentabilidad#cdt-vs-cuenta-remunerada"
                onClick={() =>
                  trackEvent("net_impact_cta_click", {
                    target: "comparador_rentabilidad",
                    variant,
                    context_slug: contextSlug,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/90 transition-colors"
              >
                Comparar bancos reales
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href="/recursos#plantilla-finanzas-colombia"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "plantilla-finanzas-colombia",
                    source: `net_impact_${variant}_${contextSlug}`,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/25 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/5 transition-colors"
              >
                <FileSpreadsheet className="size-3.5" />
                Plantilla PRO 4x1000
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/80">
          Ingresa un capital y una tasa EA válidos para calcular tu rendimiento neto real en Colombia.
        </p>
      )}
    </section>
  );
}
