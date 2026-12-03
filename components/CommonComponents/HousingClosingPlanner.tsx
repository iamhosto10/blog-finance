"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, Home, Wallet } from "lucide-react";
import {
  calculateHousingClosingPlan,
  type HousingModality,
} from "@/lib/creditAndHousingHelpers";
import { trackEvent } from "@/lib/gtag";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

const MODALITY_OPTIONS: Array<{
  id: HousingModality;
  label: string;
  defaultInitialPct: string;
  description: string;
}> = [
  {
    id: "hipotecario",
    label: "Crédito Hipotecario (30% inicial)",
    defaultInitialPct: "30",
    description: "Escritura a tu nombre desde el día 1; financiación habitual hasta 70%.",
  },
  {
    id: "leasing",
    label: "Leasing Habitacional (20% inicial)",
    defaultInitialPct: "20",
    description: "Menor cuota inicial (15%-20%) con opción de compra pactada al finalizar.",
  },
  {
    id: "vis",
    label: "Vivienda VIS / Subsidio",
    defaultInitialPct: "20",
    description: "Permite sumar subsidio de Caja de Compensación o Mi Casa Ya y cesantías.",
  },
];

const SUBSIDY_PRESETS = [
  { label: "Sin subsidio", value: "0" },
  { label: "20 SMMLV aprox. ($28M)", value: "28,000,000" },
  { label: "30 SMMLV aprox. ($42M)", value: "42,000,000" },
];

export default function HousingClosingPlanner() {
  const [modalidad, setModalidad] = useState<HousingModality>("hipotecario");
  const [valorViviendaInput, setValorViviendaInput] = useState("220,000,000");
  const [cuotaInicialPctInput, setCuotaInicialPctInput] = useState("30");
  const [subsidioInput, setSubsidioInput] = useState("0");
  const [cesantiasInput, setCesantiasInput] = useState("18,000,000");
  const [gastosCierrePctInput, setGastosCierrePctInput] = useState("2.5");
  const [tasaAnualInput, setTasaAnualInput] = useState("11.5");
  const [plazoAnios, setPlazoAnios] = useState(20);
  const [ahorroMensualInput, setAhorroMensualInput] = useState("2,000,000");

  const valorViviendaCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(valorViviendaInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [valorViviendaInput]);

  const cuotaInicialPorcentaje = useMemo(() => {
    const parsed = Number(cuotaInicialPctInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 5 ? Math.min(parsed, 90) : 0;
  }, [cuotaInicialPctInput]);

  const subsidioCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(subsidioInput));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [subsidioInput]);

  const cesantiasYAhorroCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(cesantiasInput));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [cesantiasInput]);

  const porcentajeGastosCierre = useMemo(() => {
    const parsed = Number(gastosCierrePctInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 10) : 2.5;
  }, [gastosCierrePctInput]);

  const tasaInteresAnualPercent = useMemo(() => {
    const parsed = Number(tasaAnualInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 45) : 0;
  }, [tasaAnualInput]);

  const ahorroMensualCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(ahorroMensualInput));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [ahorroMensualInput]);

  const plan = useMemo(
    () =>
      calculateHousingClosingPlan({
        valorViviendaCop,
        modalidad,
        cuotaInicialPorcentaje,
        subsidioCop,
        cesantiasYAhorroCop,
        porcentajeGastosCierre,
        tasaInteresAnualPercent,
        plazoAnios,
        ahorroMensualCop,
      }),
    [
      valorViviendaCop,
      modalidad,
      cuotaInicialPorcentaje,
      subsidioCop,
      cesantiasYAhorroCop,
      porcentajeGastosCierre,
      tasaInteresAnualPercent,
      plazoAnios,
      ahorroMensualCop,
    ],
  );

  function trackInteraction(action: string, extra?: Record<string, string | number>) {
    trackEvent("housing_planner_interact", {
      action,
      modalidad,
      plazo_anios: plazoAnios,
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

  function handleDecimalChange(
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
  ) {
    const cleaned = value.replace(",", ".");
    if (cleaned === "" || /^\d{0,2}(?:\.\d{0,2})?$/.test(cleaned)) {
      setter(cleaned);
    }
  }

  function handleSelectModality(nextModality: HousingModality) {
    setModalidad(nextModality);
    const opt = MODALITY_OPTIONS.find((item) => item.id === nextModality);
    if (opt) {
      setCuotaInicialPctInput(opt.defaultInitialPct);
      if (nextModality === "vis" && subsidioCop === 0) {
        setSubsidioInput("28,000,000");
      }
    }
    trackInteraction("modality_change", { next_modality: nextModality });
  }

  return (
    <section
      id="guia-cuota-inicial-vivienda"
      aria-labelledby="cuota-inicial-titulo"
      className="rounded-2xl border border-secondary/20 bg-white p-5 md:p-7 shadow-md space-y-6"
    >
      <div className="space-y-2 border-b border-secondary/10 pb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
          <Home className="size-3.5" />
          Planificador de cierre inmobiliario
        </span>
        <h2
          id="cuota-inicial-titulo"
          className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
        >
          Guía interactiva: cuota inicial, subsidio y gastos de escrituración
        </h2>
        <p className="font-canva-sans text-xs md:text-sm text-tertiary/85 max-w-3xl">
          Antes de separar tu inmueble en Colombia, calcula cuánto efectivo real necesitas sumando cuota inicial menos subsidios y cesantías más gastos de notaría, registro y avalúo, y valida la regla del 30% sobre tu ingreso familiar.
        </p>
      </div>

      {/* Modalidades */}
      <div
        role="tablist"
        aria-label="Modalidad de financiación de vivienda"
        className="grid grid-cols-1 md:grid-cols-3 gap-3"
      >
        {MODALITY_OPTIONS.map((item) => {
          const active = modalidad === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectModality(item.id)}
              className={`text-left rounded-xl border p-3.5 transition-all cursor-pointer ${
                active
                  ? "border-secondary bg-primary/20 shadow-sm"
                  : "border-secondary/15 bg-primary-foreground/40 hover:border-primary"
              }`}
            >
              <p className="font-agrandir font-bold text-sm text-secondary">
                {item.label}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/80 mt-1">
                {item.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="planner-valor-vivienda"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Valor del inmueble (COP)
          </label>
          <input
            id="planner-valor-vivienda"
            type="text"
            inputMode="numeric"
            value={valorViviendaInput}
            onChange={(e) => {
              handleNumericChange(e.target.value, setValorViviendaInput);
              trackInteraction("valor_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="planner-inicial-pct"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Cuota inicial (%)
          </label>
          <input
            id="planner-inicial-pct"
            type="text"
            inputMode="decimal"
            value={cuotaInicialPctInput}
            onChange={(e) => {
              handleDecimalChange(e.target.value, setCuotaInicialPctInput);
              trackInteraction("inicial_pct_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="planner-subsidio"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Subsidio estimado (COP)
          </label>
          <input
            id="planner-subsidio"
            type="text"
            inputMode="numeric"
            value={subsidioInput}
            onChange={(e) => {
              handleNumericChange(e.target.value, setSubsidioInput);
              trackInteraction("subsidio_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="flex flex-wrap gap-1 pt-0.5">
            {SUBSIDY_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setSubsidioInput(preset.value);
                  trackInteraction("subsidy_preset", { preset: preset.label });
                }}
                className="rounded-md bg-primary-foreground px-2 py-0.5 text-[11px] font-canva-sans font-semibold text-secondary hover:bg-primary/25 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="planner-cesantias"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Cesantías + ahorro actual (COP)
          </label>
          <input
            id="planner-cesantias"
            type="text"
            inputMode="numeric"
            value={cesantiasInput}
            onChange={(e) => {
              handleNumericChange(e.target.value, setCesantiasInput);
              trackInteraction("cesantias_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="planner-gastos-cierre"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Gastos escrituración y cierre (%)
          </label>
          <input
            id="planner-gastos-cierre"
            type="text"
            inputMode="decimal"
            value={gastosCierrePctInput}
            onChange={(e) => {
              handleDecimalChange(e.target.value, setGastosCierrePctInput);
              trackInteraction("gastos_cierre_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="planner-tasa"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Tasa crédito anual (%)
          </label>
          <input
            id="planner-tasa"
            type="text"
            inputMode="decimal"
            value={tasaAnualInput}
            onChange={(e) => {
              handleDecimalChange(e.target.value, setTasaAnualInput);
              trackInteraction("tasa_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="planner-plazo"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Plazo del crédito
          </label>
          <select
            id="planner-plazo"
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
                {years} años ({years * 12} meses)
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="planner-ahorro-mensual"
            className="block text-xs font-agrandir font-bold uppercase text-secondary"
          >
            Ahorro mensual para meta (COP)
          </label>
          <input
            id="planner-ahorro-mensual"
            type="text"
            inputMode="numeric"
            value={ahorroMensualInput}
            onChange={(e) => {
              handleNumericChange(e.target.value, setAhorroMensualInput);
              trackInteraction("ahorro_mensual_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {plan ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div
              data-testid="housing-planner-cash-needed"
              className="rounded-xl border-2 border-primary/50 bg-primary-foreground/75 p-4 space-y-1.5"
            >
              <p className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                <Wallet className="size-3.5" />
                Efectivo total por completar
              </p>
              <p className="font-agrandir font-bold text-2xl text-secondary">
                {formatCOP(plan.efectivoTotalNecesarioCop)}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85">
                Inicial pendiente ({formatCOP(plan.cuotaInicialPendienteCop)}) + gastos de cierre estimados ({formatCOP(plan.gastosCierreEstimadosCop)}).
              </p>
            </div>

            <div
              data-testid="housing-planner-loan"
              className="rounded-xl border border-secondary/15 bg-primary-foreground/40 p-4 space-y-1.5"
            >
              <p className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                <Building2 className="size-3.5" />
                Monto a financiar ({plan.porcentajeFinanciacion}%)
              </p>
              <p className="font-agrandir font-bold text-2xl text-secondary">
                {formatCOP(plan.montoAFinanciarCop)}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85">
                Cuota base estimada: {formatCOP(plan.cuotaMensualEstimadaCop)}/mes (sin seguros de vida e incendio).
              </p>
            </div>

            <div
              data-testid="housing-planner-income"
              className="rounded-xl border border-secondary/15 bg-primary-foreground/40 p-4 space-y-1.5"
            >
              <p className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                <CheckCircle2 className="size-3.5" />
                Ingreso hogar sugerido (regla 30%)
              </p>
              <p className="font-agrandir font-bold text-2xl text-secondary">
                {formatCOP(plan.ingresoHogarRecomendadoCop)}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85">
                {plan.mesesParaCompletarMeta === 0
                  ? "Ya cubres la cuota inicial y gastos de cierre con tus recursos actuales."
                  : plan.mesesParaCompletarMeta !== null
                    ? `Ahorrando ${formatCOP(ahorroMensualCop)}/mes completas el cierre en aprox. ${plan.mesesParaCompletarMeta} meses.`
                    : "Ingresa cuánto puedes ahorrar al mes para estimar los meses hasta la entrega."}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-secondary/15 bg-primary-foreground/50 px-4 py-3.5">
            <p className="font-canva-sans text-xs md:text-sm text-tertiary">
              ¿Quieres comparar en una sola hoja <strong>Pesos vs. UVR vs. Leasing</strong> incluyendo notaría, registro y abonos a capital?
            </p>
            <Link
              href="/recursos?producto=kit-comprador-vivienda#kit-comprador-vivienda"
              onClick={() =>
                trackEvent("product_cta_click", {
                  product_id: "kit-comprador-vivienda",
                  source: "housing_closing_planner",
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
          Ingresa un valor de inmueble, porcentaje de cuota inicial y plazo válidos para ver tu ruta de compra.
        </p>
      )}
    </section>
  );
}
