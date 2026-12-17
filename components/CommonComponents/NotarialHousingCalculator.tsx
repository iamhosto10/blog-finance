"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  Home,
  Landmark,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import {
  CAJA_SUBSIDY_20_COP,
  CAJA_SUBSIDY_30_COP,
  calculateNotarialAndHousingCosts,
  NOTARIAL_HOUSING_PRESETS,
  VIS_METRO_CAP_COP,
  VIS_STANDARD_CAP_COP,
  type HousingCondition,
  type HousingFinancingMode,
  type HousingSegmentMode,
  type HousingSubsidyType,
} from "@/lib/notarialHousingHelpers";
import {
  rankProfitabilityBanks,
  type ProfitabilityRatesMap,
} from "@/lib/profitabilityRanking";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface NotarialHousingCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function NotarialHousingCalculator({
  profitability,
}: NotarialHousingCalculatorProps) {
  const [priceInput, setPriceInput] = useState(
    convertNumbertoString(String(VIS_STANDARD_CAP_COP)),
  );
  const [financingMode, setFinancingMode] =
    useState<HousingFinancingMode>("hipoteca");
  const [condition, setCondition] = useState<HousingCondition>("nueva");
  const [segmentMode, setSegmentMode] = useState<HousingSegmentMode>("auto");
  const [downPaymentPercentInput, setDownPaymentPercentInput] = useState("30");
  const [beneficenciaRateInput, setBeneficenciaRateInput] = useState("1.0");
  const [subsidyType, setSubsidyType] = useState<HousingSubsidyType>("caja_30");
  const [customSubsidyInput, setCustomSubsidyInput] = useState("0");
  const [cesantiasInput, setCesantiasInput] = useState("12,000,000");
  const [savingsInput, setSavingsInput] = useState("10,000,000");
  const [monthlySavingInput, setMonthlySavingInput] = useState("1,200,000");

  const topBank = useMemo(() => {
    const ranked = rankProfitabilityBanks({
      profitability,
      capitalCop: 20_000_000,
      months: 12,
      applyGmf4x1000: false,
    });
    return ranked[0] ?? null;
  }, [profitability]);

  const topBankEaPercent = topBank ? topBank.topRateDecimal * 100 : 9.5;

  const result = useMemo(
    () =>
      calculateNotarialAndHousingCosts({
        propertyPriceCop: parseCopInput(priceInput),
        financingMode,
        condition,
        segmentMode,
        downPaymentPercent: Number(downPaymentPercentInput) || 30,
        beneficenciaRatePercent: Number(beneficenciaRateInput) || 1.0,
        subsidyType,
        customSubsidyCop: parseCopInput(customSubsidyInput),
        cesantiasAvailableCop: parseCopInput(cesantiasInput),
        savingsAvailableCop: parseCopInput(savingsInput),
        monthlySavingCapacityCop: parseCopInput(monthlySavingInput),
        accountEaPercent: topBankEaPercent,
      }),
    [
      priceInput,
      financingMode,
      condition,
      segmentMode,
      downPaymentPercentInput,
      beneficenciaRateInput,
      subsidyType,
      customSubsidyInput,
      cesantiasInput,
      savingsInput,
      monthlySavingInput,
      topBankEaPercent,
    ],
  );

  function trackInteract(action: string, extra?: Record<string, unknown>) {
    trackEvent("notarial_housing_interact", {
      action,
      financing_mode: financingMode,
      segment: result?.resolvedSegment ?? segmentMode,
      closing_costs_cop: result?.totalClosingCostsCop ?? 0,
      ...extra,
    });
  }

  function handleCopChange(
    raw: string,
    setter: (val: string) => void,
    action: string,
  ) {
    if (!validarNumero(raw)) return;
    const cleaned = convertStringtoNumber(raw);
    setter(cleaned ? convertNumbertoString(cleaned) : "");
    trackInteract(action);
  }

  function applyPreset(presetId: string) {
    const preset = NOTARIAL_HOUSING_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setPriceInput(convertNumbertoString(String(preset.propertyPriceCop)));
    setFinancingMode(preset.financingMode);
    setCondition(preset.condition);
    setSegmentMode(preset.segmentMode);
    setDownPaymentPercentInput(String(preset.downPaymentPercent));
    setBeneficenciaRateInput(preset.beneficenciaRatePercent.toFixed(1));
    setSubsidyType(preset.subsidyType);
    setCustomSubsidyInput(
      preset.customSubsidyCop > 0
        ? convertNumbertoString(String(preset.customSubsidyCop))
        : "0",
    );
    setCesantiasInput(convertNumbertoString(String(preset.cesantiasAvailableCop)));
    setSavingsInput(convertNumbertoString(String(preset.savingsAvailableCop)));
    setMonthlySavingInput(
      convertNumbertoString(String(preset.monthlySavingCapacityCop)),
    );
    trackInteract("apply_preset", { preset_id: preset.id });
  }

  return (
    <section
      aria-labelledby="simulador-notarial-titulo"
      className="bg-cream border-2 border-quaternary rounded-2xl p-6 md:p-8 shadow-sm space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-primary/25 text-secondary font-agrandir font-bold text-xs px-3 py-1 rounded-full">
            <FileCheck2 className="w-4 h-4" />
            <span>Escrituración Colombia 2026 · VIS y No VIS</span>
          </div>
          <h2
            id="simulador-notarial-titulo"
            className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
          >
            Calculadora de Gastos Notariales, Escrituración y Cuota Inicial
          </h2>
          <p className="text-sm md:text-base text-tertiary font-canva-sans">
            Calcula cuánto dinero real necesitas al cierre para comprar vivienda
            en Colombia: derechos notariales, boleta fiscal (beneficencia),
            registro ORIP, avalúo, estudio de títulos y descuento de subsidio o
            cesantías.
          </p>
        </div>

        <div className="bg-white border border-quaternary/70 rounded-xl px-4 py-3 text-xs font-canva-sans text-tertiary shrink-0 space-y-0.5">
          <p className="font-agrandir font-bold text-secondary">
            Topes VIS 2026 (SMMLV $1.750.905)
          </p>
          <p>135 SMMLV: {formatCOP(VIS_STANDARD_CAP_COP)}</p>
          <p>150 SMMLV: {formatCOP(VIS_METRO_CAP_COP)}</p>
        </div>
      </div>

      {/* Presets 1-clic */}
      <div className="flex flex-wrap gap-2">
        {NOTARIAL_HOUSING_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset.id)}
            className="text-xs font-agrandir font-bold px-3 py-1.5 rounded-full border border-quaternary bg-white text-secondary hover:bg-beige transition-colors"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Formulario de entrada */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-white border border-quaternary/60 rounded-xl p-4 md:p-5">
        <div className="space-y-1.5">
          <label
            htmlFor="notarial-precio"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Valor del inmueble (COP)
          </label>
          <input
            id="notarial-precio"
            type="text"
            inputMode="numeric"
            value={priceInput}
            onChange={(e) =>
              handleCopChange(e.target.value, setPriceInput, "edit_price")
            }
            placeholder="236,372,175"
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="notarial-modalidad"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Modalidad de compra
          </label>
          <select
            id="notarial-modalidad"
            value={financingMode}
            onChange={(e) => {
              const next = e.target.value as HousingFinancingMode;
              setFinancingMode(next);
              if (next === "hipoteca") setDownPaymentPercentInput("30");
              if (next === "leasing") setDownPaymentPercentInput("20");
              if (next === "contado") setDownPaymentPercentInput("100");
              trackInteract("change_financing", { financing_mode: next });
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            <option value="hipoteca">Crédito hipotecario (escritura + hipoteca)</option>
            <option value="leasing">Leasing habitacional (inicial desde 20%)</option>
            <option value="contado">Compra de contado (sin hipoteca)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="notarial-segmento"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Tipo de vivienda / Tope VIS
          </label>
          <select
            id="notarial-segmento"
            value={segmentMode}
            onChange={(e) => {
              const next = e.target.value as HousingSegmentMode;
              setSegmentMode(next);
              trackInteract("change_segment", { segment_mode: next });
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            <option value="auto">Detectar automático según precio</option>
            <option value="vis_135">VIS general (hasta 135 SMMLV)</option>
            <option value="vis_150">VIS aglomeraciones (hasta 150 SMMLV)</option>
            <option value="no_vis">No VIS (sin tarifa reducida ni subsidio)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="notarial-estado"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Condición del inmueble
          </label>
          <select
            id="notarial-estado"
            value={condition}
            onChange={(e) => {
              const next = e.target.value as HousingCondition;
              setCondition(next);
              trackInteract("change_condition", { condition: next });
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            <option value="nueva">Vivienda nueva (constructora)</option>
            <option value="usada">Vivienda usada (entre particulares)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="notarial-inicial"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Cuota inicial (%)
          </label>
          <input
            id="notarial-inicial"
            type="number"
            min={10}
            max={100}
            step={1}
            disabled={financingMode === "contado"}
            value={financingMode === "contado" ? "100" : downPaymentPercentInput}
            onChange={(e) => {
              setDownPaymentPercentInput(e.target.value);
              trackInteract("edit_down_payment");
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary disabled:bg-beige/60 focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="notarial-beneficencia"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Boleta fiscal / Beneficencia (%)
          </label>
          <select
            id="notarial-beneficencia"
            value={beneficenciaRateInput}
            onChange={(e) => {
              setBeneficenciaRateInput(e.target.value);
              trackInteract("change_beneficencia");
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            <option value="1.0">1.0% (Bogotá / Cundinamarca / Antioquia / Valle)</option>
            <option value="0.5">0.5% (Departamentos tarifa reducida)</option>
            <option value="1.2">1.2% (Tarifa departamental alta + estampillas)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="notarial-subsidio"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Subsidio de vivienda (VIS)
          </label>
          <select
            id="notarial-subsidio"
            value={subsidyType}
            onChange={(e) => {
              const next = e.target.value as HousingSubsidyType;
              setSubsidyType(next);
              trackInteract("change_subsidy", { subsidy_type: next });
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            <option value="ninguno">Sin subsidio de vivienda</option>
            <option value="caja_30">
              Caja de Compensación 30 SMMLV ({formatCOP(CAJA_SUBSIDY_30_COP)})
            </option>
            <option value="caja_20">
              Caja de Compensación 20 SMMLV ({formatCOP(CAJA_SUBSIDY_20_COP)})
            </option>
            <option value="personalizado">Monto personalizado (Mi Casa Ya / Local)</option>
          </select>
        </div>

        {subsidyType === "personalizado" && (
          <div className="space-y-1.5">
            <label
              htmlFor="notarial-subsidio-custom"
              className="block text-xs font-agrandir font-bold text-secondary uppercase"
            >
              Valor del subsidio (COP)
            </label>
            <input
              id="notarial-subsidio-custom"
              type="text"
              inputMode="numeric"
              value={customSubsidyInput}
              onChange={(e) =>
                handleCopChange(
                  e.target.value,
                  setCustomSubsidyInput,
                  "edit_custom_subsidy",
                )
              }
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="notarial-cesantias"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Cesantías disponibles (COP)
          </label>
          <input
            id="notarial-cesantias"
            type="text"
            inputMode="numeric"
            value={cesantiasInput}
            onChange={(e) =>
              handleCopChange(e.target.value, setCesantiasInput, "edit_cesantias")
            }
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="notarial-ahorro"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Ahorro / AFC actual (COP)
          </label>
          <input
            id="notarial-ahorro"
            type="text"
            inputMode="numeric"
            value={savingsInput}
            onChange={(e) =>
              handleCopChange(e.target.value, setSavingsInput, "edit_savings")
            }
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="notarial-aporte-mensual"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Ahorro mensual para cerrar brecha
          </label>
          <input
            id="notarial-aporte-mensual"
            type="text"
            inputMode="numeric"
            value={monthlySavingInput}
            onChange={(e) =>
              handleCopChange(
                e.target.value,
                setMonthlySavingInput,
                "edit_monthly_saving",
              )
            }
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>
      </div>

      {result && (
        <div className="space-y-5">
          {result.subsidyBlockedBecauseNoVis && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-xs md:text-sm font-canva-sans text-amber-950">
                El inmueble supera el tope VIS seleccionado, por lo que los
                subsidios de Caja de Compensación o vivienda VIS no aplican y
                se descuentan en <strong>$0 COP</strong>.
              </p>
            </div>
          )}

          {/* KPIs principales */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border-2 border-secondary bg-white p-4 space-y-1">
              <p className="text-xs font-agrandir font-bold uppercase text-tertiary">
                Gastos de escrituración y cierre
              </p>
              <p
                data-testid="notarial-closing-total"
                className="text-2xl md:text-3xl font-agrandir font-bold text-secondary"
              >
                {formatCOP(result.totalClosingCostsCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Equivale al{" "}
                <strong>{result.closingCostsPercentOfPrice}%</strong> del valor
                del inmueble ({result.isVis ? "tarifa VIS" : "tarifa No VIS"}).
              </p>
            </div>

            <div className="rounded-xl border border-quaternary bg-white p-4 space-y-1">
              <p className="text-xs font-agrandir font-bold uppercase text-tertiary">
                Cuota inicial neta (tras subsidio)
              </p>
              <p
                data-testid="notarial-net-downpayment"
                className="text-2xl md:text-3xl font-agrandir font-bold text-secondary"
              >
                {formatCOP(result.netDownPaymentAfterSubsidyCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Inicial bruta {result.effectiveDownPaymentPercent}%:{" "}
                {formatCOP(result.grossDownPaymentCop)}
                {result.subsidyAppliedCop > 0
                  ? ` − Subsidio ${formatCOP(result.subsidyAppliedCop)}`
                  : ""}
                .
              </p>
            </div>

            <div className="rounded-xl border border-primary bg-primary/15 p-4 space-y-1">
              <p className="text-xs font-agrandir font-bold uppercase text-secondary">
                Efectivo total necesario al cierre
              </p>
              <p
                data-testid="notarial-total-cash"
                className="text-2xl md:text-3xl font-agrandir font-bold text-secondary"
              >
                {formatCOP(result.totalCashNeededCop)}
              </p>
              <p className="text-xs font-canva-sans text-secondary">
                {result.remainingCashGapCop === 0
                  ? "Cubierto 100% con tus cesantías y ahorros actuales."
                  : `Te faltan ${formatCOP(result.remainingCashGapCop)} por completar.`}
              </p>
            </div>
          </div>

          {/* Desglose detallado + plan de cierre */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-quaternary bg-white p-5 space-y-3">
              <div className="flex items-center gap-2 text-secondary font-agrandir font-bold text-base">
                <Building2 className="w-5 h-5" />
                <h3>Desglose estimado para el comprador</h3>
              </div>
              <dl className="divide-y divide-quaternary/40 text-sm font-canva-sans">
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-tertiary">
                    Notaría compraventa (50% comprador + IVA + copias)
                  </dt>
                  <dd className="font-bold text-secondary">
                    {formatCOP(result.notarialCompraventaCop)}
                  </dd>
                </div>
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-tertiary">
                    Notaría hipoteca (100% comprador + IVA)
                  </dt>
                  <dd className="font-bold text-secondary">
                    {formatCOP(result.notarialHipotecaCop)}
                  </dd>
                </div>
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-tertiary">
                    Beneficencia / Boleta fiscal ({beneficenciaRateInput}%)
                  </dt>
                  <dd className="font-bold text-secondary">
                    {formatCOP(result.beneficenciaCop)}
                  </dd>
                </div>
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-tertiary">
                    Registro Instrumentos Públicos (ORIP)
                  </dt>
                  <dd className="font-bold text-secondary">
                    {formatCOP(result.registroCop)}
                  </dd>
                </div>
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-tertiary">
                    Avalúo comercial + Estudio de títulos
                  </dt>
                  <dd className="font-bold text-secondary">
                    {formatCOP(result.appraisalCop + result.titleStudyCop)}
                  </dd>
                </div>
                <div className="py-2 flex justify-between gap-2 bg-beige/40 px-2 rounded">
                  <dt className="font-agrandir font-bold text-secondary">
                    Total gastos de cierre (comprador)
                  </dt>
                  <dd className="font-agrandir font-bold text-secondary">
                    {formatCOP(result.totalClosingCostsCop)}
                  </dd>
                </div>
              </dl>
              {result.condition === "usada" && (
                <p className="text-xs font-canva-sans text-tertiary/90 bg-beige/50 rounded-lg p-2.5">
                  <strong>Nota vivienda usada:</strong> el vendedor suele asumir
                  el otro 50% de notaría compraventa (~
                  {formatCOP(result.sellerNotarialCop)}) más el 1% de retención
                  en la fuente ({formatCOP(result.sellerWithholdingTaxCop)}) si
                  es persona natural.
                </p>
              )}
            </div>

            <div className="rounded-xl border border-secondary/25 bg-white p-5 space-y-4">
              <div className="flex items-center gap-2 text-secondary font-agrandir font-bold text-base">
                <Landmark className="w-5 h-5" />
                <h3>Cierre de brecha y ruta recomendada</h3>
              </div>

              {result.remainingCashGapCop === 0 ? (
                <div
                  data-testid="notarial-gap-status"
                  className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="text-sm font-canva-sans text-emerald-950 space-y-1">
                    <p className="font-agrandir font-bold">
                      ¡Ya tienes el efectivo total para el cierre!
                    </p>
                    <p>
                      Tus cesantías y ahorros cubren los{" "}
                      <strong>{formatCOP(result.totalCashNeededCop)}</strong> de
                      cuota inicial neta y escrituración. Mantén ese capital en{" "}
                      <strong>{topBank?.label ?? "una cuenta remunerada"}</strong>{" "}
                      ({result.accountNetEaPercent}% EA neto) mientras firmas.
                    </p>
                  </div>
                </div>
              ) : (
                <div
                  data-testid="notarial-gap-status"
                  className="rounded-xl bg-primary-foreground border border-secondary/20 p-4 space-y-2"
                >
                  <p className="text-sm font-agrandir font-bold text-secondary">
                    Brecha restante: {formatCOP(result.remainingCashGapCop)}
                  </p>
                  <p className="text-xs md:text-sm font-canva-sans text-tertiary">
                    Ahorrando{" "}
                    <strong>
                      {formatCOP(parseCopInput(monthlySavingInput))}/mes
                    </strong>{" "}
                    en{" "}
                    <strong>
                      {topBank?.label ?? "la cuenta remunerada líder"}
                    </strong>{" "}
                    ({result.accountNetEaPercent}% EA neto tras retención del 7%),
                    completarías el cierre en{" "}
                    <strong>
                      {result.monthsToCloseGap !== null
                        ? `${result.monthsToCloseGap} meses`
                        : "más de 30 años"}
                    </strong>
                    .
                  </p>
                </div>
              )}

              <div className="space-y-2 pt-1">
                <p className="text-xs font-agrandir font-bold uppercase text-tertiary">
                  Siguientes pasos recomendados en Monopolombiano
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Link
                    href="/calculadoras/simulador-de-leasing-y-vivienda"
                    onClick={() =>
                      trackInteract("cross_click", {
                        target: "simulador-de-leasing-y-vivienda",
                      })
                    }
                    className="inline-flex items-center justify-between gap-2 rounded-xl border border-secondary/25 bg-primary-foreground px-3.5 py-2.5 text-xs font-agrandir font-bold text-secondary hover:border-secondary transition-colors"
                  >
                    <span>
                      <Home className="w-3.5 h-3.5 inline mr-1.5" />
                      Simular cuota crédito / leasing
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                  <Link
                    href="/calculadoras/comprar-o-arrendar-vivienda"
                    onClick={() =>
                      trackInteract("cross_click", {
                        target: "comprar-o-arrendar-vivienda",
                      })
                    }
                    className="inline-flex items-center justify-between gap-2 rounded-xl border border-secondary/25 bg-primary-foreground px-3.5 py-2.5 text-xs font-agrandir font-bold text-secondary hover:border-secondary transition-colors"
                  >
                    <span>Comparar comprar vs. arrendar</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                </div>
                <Link
                  href="/recursos#kit-comprador-vivienda"
                  onClick={() =>
                    trackEvent("product_cta_click", {
                      product_id: "kit-comprador-vivienda",
                      source: "notarial_housing_calculator",
                    })
                  }
                  className="inline-flex w-full items-center justify-between gap-2 rounded-xl bg-secondary px-4 py-3 text-xs md:text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
                >
                  <span>
                    Descargar Kit Comprador de Vivienda PRO ($39.000 COP)
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
