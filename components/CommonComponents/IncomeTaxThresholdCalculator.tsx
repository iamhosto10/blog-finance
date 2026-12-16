"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  Receipt,
  ShieldAlert,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import {
  evaluateIncomeTaxThresholds,
  INCOME_TAX_PRESETS,
  type IncomeTaxYearMode,
  UVT_BY_TAX_YEAR,
} from "@/lib/incomeTaxThresholdsHelpers";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

type FieldKey =
  | "grossWealth"
  | "grossAnnualIncome"
  | "creditCardSpend"
  | "totalPurchases"
  | "bankDeposits";

const INPUT_FIELDS: Array<{
  key: FieldKey;
  id: string;
  label: string;
  uvtBadge: string;
}> = [
  {
    key: "grossWealth",
    id: "renta-patrimonio",
    label: "Patrimonio bruto a 31 de dic (COP)",
    uvtBadge: "Tope: 4.500 UVT",
  },
  {
    key: "grossAnnualIncome",
    id: "renta-ingresos",
    label: "Ingresos brutos del año (COP)",
    uvtBadge: "Tope: 1.400 UVT",
  },
  {
    key: "creditCardSpend",
    id: "renta-tarjetas",
    label: "Consumos anuales con tarjeta (COP)",
    uvtBadge: "Tope: 1.400 UVT",
  },
  {
    key: "totalPurchases",
    id: "renta-compras",
    label: "Total compras y consumos (COP)",
    uvtBadge: "Tope: 1.400 UVT",
  },
  {
    key: "bankDeposits",
    id: "renta-consignaciones",
    label: "Consignaciones e inversiones (COP)",
    uvtBadge: "Tope: 1.400 UVT",
  },
];

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function IncomeTaxThresholdCalculator() {
  const [taxYear, setTaxYear] = useState<IncomeTaxYearMode>("2025_en_2026");
  const [values, setValues] = useState<Record<FieldKey, string>>({
    grossWealth: "140,000,000",
    grossAnnualIncome: "84,000,000",
    creditCardSpend: "28,000,000",
    totalPurchases: "45,000,000",
    bankDeposits: "86,000,000",
  });
  const [isVatResponsible, setIsVatResponsible] = useState(false);

  const result = useMemo(
    () =>
      evaluateIncomeTaxThresholds({
        taxYear,
        grossWealthCop: parseCopInput(values.grossWealth),
        grossAnnualIncomeCop: parseCopInput(values.grossAnnualIncome),
        creditCardSpendCop: parseCopInput(values.creditCardSpend),
        totalPurchasesCop: parseCopInput(values.totalPurchases),
        bankDepositsCop: parseCopInput(values.bankDeposits),
        isVatResponsible,
      }),
    [taxYear, values, isVatResponsible],
  );

  function trackInteraction(action: string, extra?: Record<string, unknown>) {
    trackEvent("income_tax_threshold_interact", {
      action,
      tax_year: taxYear,
      must_file: result.mustFile,
      triggered_count: result.triggeredCount,
      ...extra,
    });
  }

  function handleFieldChange(key: FieldKey, raw: string) {
    if (!validarNumero(raw)) return;
    const normalized = convertStringtoNumber(raw);
    setValues((prev) => ({
      ...prev,
      [key]: normalized ? convertNumbertoString(normalized) : "",
    }));
    trackInteraction("input_change", { field: key });
  }

  function applyPreset(presetId: string) {
    const preset = INCOME_TAX_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setTaxYear(preset.taxYear);
    setValues({
      grossWealth: convertNumbertoString(preset.grossWealthCop),
      grossAnnualIncome: convertNumbertoString(preset.grossAnnualIncomeCop),
      creditCardSpend: convertNumbertoString(preset.creditCardSpendCop),
      totalPurchases: convertNumbertoString(preset.totalPurchasesCop),
      bankDeposits: convertNumbertoString(preset.bankDepositsCop),
    });
    setIsVatResponsible(preset.isVatResponsible);
    trackInteraction("preset_select", { preset_id: presetId });
  }

  const yearMeta = UVT_BY_TAX_YEAR[taxYear];

  return (
    <section
      id="verificador-declaracion-renta"
      aria-labelledby="verificador-renta-titulo"
      className="rounded-3xl border border-secondary/20 bg-white p-5 md:p-8 shadow-lg space-y-6"
    >
      <div className="flex flex-col gap-2 border-b border-secondary/10 pb-4">
        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
          <Receipt className="size-3.5" />
          Topes DIAN Personas Naturales · Colombia
        </span>
        <h2
          id="verificador-renta-titulo"
          className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
        >
          Verifica en 30 segundos si debes declarar renta en Colombia
        </h2>
        <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
          Valida los 5 topes oficiales en UVT (4.500 UVT en patrimonio bruto y 1.400 UVT en ingresos, tarjetas, compras y consignaciones) para <strong>{yearMeta.filingWindowLabel}</strong>.
        </p>
      </div>

      {/* Selector de año gravable */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-tertiary-foreground/80 border border-secondary/15 p-3.5">
        <div className="space-y-0.5">
          <p className="text-xs font-agrandir font-bold uppercase text-secondary">
            Año gravable a evaluar
          </p>
          <p className="text-xs font-canva-sans text-tertiary/80">
            {yearMeta.resolutionNote}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(UVT_BY_TAX_YEAR) as IncomeTaxYearMode[]).map((mode) => {
            const active = taxYear === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setTaxYear(mode);
                  trackInteraction("tax_year_change", { next_year: mode });
                }}
                className={`rounded-xl px-3 py-2 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                  active
                    ? "bg-secondary text-white shadow-sm"
                    : "bg-white border border-secondary/25 text-secondary hover:bg-primary/20"
                }`}
              >
                {UVT_BY_TAX_YEAR[mode].shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Presets 1-clic */}
      <div className="space-y-2">
        <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
          Escenarios típicos en Colombia (1 clic)
        </p>
        <div className="flex flex-wrap gap-2">
          {INCOME_TAX_PRESETS.map((preset) => (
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

      {/* Entradas de los 5 topes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {INPUT_FIELDS.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={field.id}
                className="block text-xs font-agrandir font-bold uppercase text-tertiary"
              >
                {field.label}
              </label>
              <span className="text-[10px] font-agrandir font-bold text-secondary bg-primary/20 px-2 py-0.5 rounded-full shrink-0">
                {field.uvtBadge}
              </span>
            </div>
            <input
              id={field.id}
              type="text"
              inputMode="numeric"
              value={values[field.key]}
              onChange={(e) => handleFieldChange(field.key, e.target.value)}
              className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        ))}

        {/* Switch responsable de IVA */}
        <div className="rounded-xl border border-secondary/20 bg-tertiary-foreground/80 px-3.5 py-2.5 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-agrandir font-bold text-secondary">
              ¿Eres responsable de IVA?
            </p>
            <p className="text-[11px] font-canva-sans text-tertiary/80">
              Si eres responsable de IVA a 31 de dic, debes declarar renta sin importar topes.
            </p>
          </div>
          <button
            id="renta-iva-switch"
            type="button"
            role="switch"
            aria-checked={isVatResponsible}
            onClick={() => {
              const next = !isVatResponsible;
              setIsVatResponsible(next);
              trackInteraction("vat_toggle", { is_vat_responsible: next });
            }}
            className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
              isVatResponsible
                ? "bg-secondary border-secondary"
                : "bg-white border-secondary/30"
            }`}
          >
            <span className="sr-only">Responsable de IVA a 31 de diciembre</span>
            <span
              className={`inline-block size-5 transform rounded-full transition-transform ${
                isVatResponsible
                  ? "translate-x-8 bg-primary"
                  : "translate-x-1 bg-secondary/40"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Veredicto principal */}
      <div
        data-testid="renta-verdict"
        className={`rounded-2xl border-2 p-5 space-y-2 ${
          result.mustFile
            ? "border-secondary bg-primary-foreground"
            : "border-primary bg-primary/15"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2">
            {result.mustFile ? (
              <ShieldAlert className="size-5 text-secondary shrink-0" />
            ) : (
              <CheckCircle2 className="size-5 text-secondary shrink-0" />
            )}
            <h3 className="font-agrandir font-bold text-lg md:text-xl text-secondary">
              {result.mustFile
                ? "SÍ estás obligado a presentar Declaración de Renta"
                : "NO superas ninguno de los 5 topes cuantitativos DIAN"}
            </h3>
          </div>
          <span
            data-testid="renta-triggered-count"
            className="inline-flex items-center self-start rounded-full bg-white border border-secondary/20 px-3 py-1 text-xs font-agrandir font-bold text-secondary"
          >
            {result.triggeredCount}{" "}
            {result.triggeredCount === 1 ? "tope superado" : "topes superados"}
          </span>
        </div>

        <p className="font-canva-sans text-xs md:text-sm text-tertiary leading-relaxed">
          {result.mustFile
            ? "Importante: estar obligado a declarar renta NO significa automáticamente que debas pagar impuesto. Muchas personas presentan su declaración en $0 o con saldo a favor al descontar aportes, retenciones practicadas, dependientes, prepagada o intereses de vivienda."
            : result.nearLimitCount > 0
              ? `Estás cerca del límite en ${result.nearLimitCount} criterio(s) (≥85% del tope). Revisa movimientos entre tus propias cuentas bancarias y billeteras digitales, porque también suman como consignaciones para la DIAN.`
              : "Según los valores ingresados para residentes fiscales en Colombia, no superas los topes de la DIAN. Aun así, puedes revisar si te conviene declarar voluntariamente para solicitar devolución de retenciones practicadas."}
        </p>
      </div>

      {/* Detalle por cada uno de los 5 topes */}
      <div className="space-y-3">
        <h3 className="font-agrandir font-bold text-sm md:text-base text-secondary uppercase">
          Radiografía frente a los 5 topes DIAN ({yearMeta.shortLabel})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {result.checks.map((item) => {
            const barWidth = Math.min(100, Math.max(2, item.percentOfLimit));
            return (
              <div
                key={item.id}
                data-testid={`renta-check-${item.id}`}
                className={`rounded-2xl border p-4 space-y-2 ${
                  item.exceeded
                    ? "border-secondary/40 bg-primary-foreground/70"
                    : item.nearLimit
                      ? "border-amber-400 bg-amber-50/60"
                      : "border-secondary/15 bg-tertiary-foreground/60"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-agrandir font-bold text-sm text-secondary">
                      {item.label}
                    </p>
                    <p className="font-canva-sans text-xs text-tertiary/80">
                      Tope ({item.uvtLimit.toLocaleString("es-CO")} UVT):{" "}
                      <strong>{formatCOP(item.limitCop)}</strong>
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-agrandir font-bold shrink-0 ${
                      item.exceeded
                        ? "bg-secondary text-white"
                        : item.nearLimit
                          ? "bg-amber-200 text-amber-950"
                          : "bg-white border border-secondary/20 text-secondary"
                    }`}
                  >
                    {item.exceeded
                      ? "Superado"
                      : item.nearLimit
                        ? "Cerca del tope"
                        : "Bajo tope"}
                  </span>
                </div>

                <div className="h-2.5 w-full rounded-full bg-white border border-secondary/15 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      item.exceeded
                        ? "bg-secondary"
                        : item.nearLimit
                          ? "bg-amber-500"
                          : "bg-primary"
                    }`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-canva-sans">
                  <span className="font-bold text-tertiary">
                    Tu valor: {formatCOP(item.enteredCop)} ({item.percentOfLimit}%)
                  </span>
                  <span className="text-secondary font-semibold">
                    {item.exceeded
                      ? `+${formatCOP(item.deltaCop)} sobre el tope`
                      : `Margen: ${formatCOP(Math.abs(item.deltaCop))}`}
                  </span>
                </div>

                <p className="font-canva-sans text-[11px] text-tertiary/75 leading-snug">
                  {item.hint}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Checklist de documentos y puentes de conversión */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-5 space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
            <ClipboardCheck className="size-4" />
            Checklist de documentos sugeridos
          </div>
          <ul className="space-y-2 text-xs md:text-sm font-canva-sans text-tertiary">
            {result.recommendedDocuments.map((doc) => (
              <li key={doc} className="flex items-start gap-2">
                <AlertTriangle className="size-3.5 text-secondary shrink-0 mt-0.5" />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-secondary/20 bg-primary/15 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-agrandir font-bold text-base text-secondary">
              Reduce tu impuesto legalmente y ordena tus soportes
            </p>
            <p className="font-canva-sans text-xs md:text-sm text-tertiary/90">
              {result.mustFile
                ? "Si superaste topes, simula cómo bajar retención e impuesto con dependientes, medicina prepagada, intereses de vivienda o AFC, o agenda una revisión 1-a-1 de tu flujo anual."
                : "Lleva control mes a mes de tus consignaciones, exención de 4x1000 (350 UVT) y compras con tarjeta antes de cerrar el año fiscal."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/calculadoras/calculadora-retencion-y-salario"
              className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
            >
              <Calculator className="size-3.5" />
              Simular retención y deducciones
            </Link>
            <Link
              href="/calculadoras/4x1000"
              className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
            >
              Revisar topes 4x1000 (350 UVT)
            </Link>
            <Link
              href="/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1"
              onClick={() =>
                trackEvent("product_cta_click", {
                  product_id: "diagnostico-financiero-1a1",
                  source: "verificador_declaracion_renta",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
            >
              Diagnóstico Financiero 1-a-1 ($110.000)
              <ArrowRight className="size-3.5" />
            </Link>
            <Link
              href="/recursos?producto=plantilla-finanzas-colombia#plantilla-finanzas-colombia"
              onClick={() =>
                trackEvent("product_cta_click", {
                  product_id: "plantilla-finanzas-colombia",
                  source: "verificador_declaracion_renta",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
            >
              <FileSpreadsheet className="size-3.5" />
              Plantilla Maestra PRO ($39.000)
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
