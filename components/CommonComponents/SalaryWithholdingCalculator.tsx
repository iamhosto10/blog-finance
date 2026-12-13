"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Calculator,
  FileSpreadsheet,
  Receipt,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import { DEFAULT_UVT_2026 } from "@/lib/gmf4x1000Helpers";
import { SMMLV_2026_COP } from "@/lib/primaAndCesantiasHelpers";
import {
  calculateSalaryWithholding,
  compareOrdinaryVsIntegral,
  INTEGRAL_MIN_SALARY_2026_COP,
  SALARY_WITHHOLDING_PRESETS,
  type SalaryContractType,
} from "@/lib/salaryWithholdingHelpers";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

function parseNumericInput(raw: string): number {
  const parsed = Number(convertStringtoNumber(raw));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export default function SalaryWithholdingCalculator() {
  const [salaryInput, setSalaryInput] = useState("6,000,000");
  const [contractType, setContractType] = useState<SalaryContractType>("ordinario");
  const [hasDependent, setHasDependent] = useState(false);
  const [prepaidInput, setPrepaidInput] = useState("0");
  const [mortgageInput, setMortgageInput] = useState("0");
  const [afcInput, setAfcInput] = useState("0");

  const monthlyGrossSalaryCop = useMemo(() => parseNumericInput(salaryInput), [salaryInput]);
  const prepaidHealthMonthlyCop = useMemo(() => parseNumericInput(prepaidInput), [prepaidInput]);
  const mortgageInterestMonthlyCop = useMemo(() => parseNumericInput(mortgageInput), [mortgageInput]);
  const voluntaryAfcMonthlyCop = useMemo(() => parseNumericInput(afcInput), [afcInput]);

  const result = useMemo(
    () =>
      calculateSalaryWithholding({
        monthlyGrossSalaryCop,
        contractType,
        uvtValueCop: DEFAULT_UVT_2026,
        hasDependent,
        prepaidHealthMonthlyCop,
        mortgageInterestMonthlyCop,
        voluntaryAfcMonthlyCop,
      }),
    [
      monthlyGrossSalaryCop,
      contractType,
      hasDependent,
      prepaidHealthMonthlyCop,
      mortgageInterestMonthlyCop,
      voluntaryAfcMonthlyCop,
    ],
  );

  const comparison = useMemo(
    () =>
      compareOrdinaryVsIntegral({
        monthlyGrossSalaryCop,
        contractType,
        uvtValueCop: DEFAULT_UVT_2026,
        hasDependent,
        prepaidHealthMonthlyCop,
        mortgageInterestMonthlyCop,
        voluntaryAfcMonthlyCop,
      }),
    [
      monthlyGrossSalaryCop,
      contractType,
      hasDependent,
      prepaidHealthMonthlyCop,
      mortgageInterestMonthlyCop,
      voluntaryAfcMonthlyCop,
    ],
  );

  function trackInteract(
    action: string,
    extra?: Record<string, string | number | boolean>,
  ) {
    trackEvent("salary_withholding_interact", {
      action,
      contract_type: contractType,
      has_dependent: hasDependent,
      ...extra,
    });
  }

  function handleNumericChange(
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
    field: string,
  ) {
    if (!validarNumero(value)) return;
    const normalized = convertStringtoNumber(value);
    setter(normalized ? convertNumbertoString(normalized) : "");
    trackInteract(`${field}_change`);
  }

  function applyPreset(presetId: string) {
    const preset = SALARY_WITHHOLDING_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSalaryInput(convertNumbertoString(preset.monthlyGrossSalaryCop));
    setContractType(preset.contractType);
    setHasDependent(preset.hasDependent);
    setPrepaidInput(convertNumbertoString(preset.prepaidHealthMonthlyCop));
    setMortgageInput(convertNumbertoString(preset.mortgageInterestMonthlyCop));
    setAfcInput(convertNumbertoString(preset.voluntaryAfcMonthlyCop));
    trackInteract("preset_select", {
      preset_id: presetId,
      contract_type: preset.contractType,
    });
  }

  const belowIntegralMinimum =
    contractType === "integral" &&
    monthlyGrossSalaryCop > 0 &&
    monthlyGrossSalaryCop < INTEGRAL_MIN_SALARY_2026_COP;

  return (
    <section
      id="simulador-retencion-salario"
      aria-labelledby="simulador-retencion-titulo"
      className="rounded-3xl border border-secondary/20 bg-white p-5 md:p-8 shadow-lg space-y-6"
    >
      <div className="flex flex-col gap-2 border-b border-secondary/10 pb-4">
        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
          <Receipt className="size-3.5" aria-hidden="true" />
          Art. 383 ET · UVT 2026 ({formatCOP(DEFAULT_UVT_2026)})
        </span>
        <h2
          id="simulador-retencion-titulo"
          className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
        >
          Calcula tu Salario Neto, Retención en la Fuente y Salario Integral vs. Ordinario
        </h2>
        <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
          Descuenta salud (4%), pensión (4%), Fondo de Solidaridad Pensional (FSP), deducciones
          imputables (dependientes, medicina prepagada, intereses de vivienda y AFC) y tope global
          de Ley 2277 (40% o 1.340 UVT/año).
        </p>
      </div>

      {/* Selector de modalidad */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Tipo de salario en Colombia"
          className="inline-flex rounded-xl border border-secondary/20 bg-tertiary-foreground p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={contractType === "ordinario"}
            onClick={() => {
              setContractType("ordinario");
              trackInteract("contract_mode", { contract_type: "ordinario" });
            }}
            className={`rounded-lg px-4 py-2 text-xs md:text-sm font-agrandir font-bold cursor-pointer transition-colors ${
              contractType === "ordinario"
                ? "bg-secondary text-white shadow-sm"
                : "text-secondary hover:bg-primary/20"
            }`}
          >
            Salario Ordinario
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={contractType === "integral"}
            onClick={() => {
              setContractType("integral");
              trackInteract("contract_mode", { contract_type: "integral" });
            }}
            className={`rounded-lg px-4 py-2 text-xs md:text-sm font-agrandir font-bold cursor-pointer transition-colors ${
              contractType === "integral"
                ? "bg-secondary text-white shadow-sm"
                : "text-secondary hover:bg-primary/20"
            }`}
          >
            Salario Integral (IBC 70%)
          </button>
        </div>

        <p className="text-xs font-canva-sans text-tertiary/80">
          SMMLV 2026: <strong>{formatCOP(SMMLV_2026_COP)}</strong> · Integral mínimo (13 SMMLV):{" "}
          <strong>{formatCOP(INTEGRAL_MIN_SALARY_2026_COP)}</strong>
        </p>
      </div>

      {/* Presets 1-clic */}
      <div className="space-y-2">
        <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
          Escenarios rápidos en Colombia (1 clic)
        </p>
        <div className="flex flex-wrap gap-2">
          {SALARY_WITHHOLDING_PRESETS.map((preset) => (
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

      {/* Controles principales y deducciones */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="retencion-salario-bruto"
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Salario mensual bruto (COP)
          </label>
          <input
            id="retencion-salario-bruto"
            type="text"
            inputMode="numeric"
            value={salaryInput}
            onChange={(e) => handleNumericChange(e.target.value, setSalaryInput, "salary")}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="retencion-prepagada"
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Medicina prepagada / mes (máx 16 UVT)
          </label>
          <input
            id="retencion-prepagada"
            type="text"
            inputMode="numeric"
            value={prepaidInput}
            onChange={(e) => handleNumericChange(e.target.value, setPrepaidInput, "prepaid")}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="retencion-hipoteca"
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Intereses vivienda / mes (máx 100 UVT)
          </label>
          <input
            id="retencion-hipoteca"
            type="text"
            inputMode="numeric"
            value={mortgageInput}
            onChange={(e) => handleNumericChange(e.target.value, setMortgageInput, "mortgage")}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="retencion-afc"
            className="block text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Aportes AFC / FPV / mes (máx 30%)
          </label>
          <input
            id="retencion-afc"
            type="text"
            inputMode="numeric"
            value={afcInput}
            onChange={(e) => handleNumericChange(e.target.value, setAfcInput, "afc")}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Switch dependientes Art. 387 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-tertiary-foreground/80 border border-secondary/15 px-4 py-3">
        <div className="space-y-0.5">
          <p className="text-xs md:text-sm font-agrandir font-bold text-secondary">
            Aplicar deducción por dependiente económico (Art. 387 ET)
          </p>
          <p className="text-xs font-canva-sans text-tertiary/80">
            Resta hasta el 10% del ingreso bruto mensual con tope de 32 UVT (
            {formatCOP(32 * DEFAULT_UVT_2026)} COP/mes en 2026).
          </p>
        </div>
        <button
          id="retencion-dependiente-switch"
          type="button"
          role="switch"
          aria-checked={hasDependent}
          onClick={() => {
            const next = !hasDependent;
            setHasDependent(next);
            trackInteract("dependent_toggle", { has_dependent: next });
          }}
          className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
            hasDependent
              ? "bg-secondary border-secondary"
              : "bg-white border-secondary/30"
          }`}
        >
          <span className="sr-only">Aplicar deducción por dependiente económico</span>
          <span
            className={`inline-block size-5 transform rounded-full transition-transform ${
              hasDependent
                ? "translate-x-8 bg-primary"
                : "translate-x-1 bg-secondary/40"
            }`}
          />
        </button>
      </div>

      {belowIntegralMinimum && (
        <p className="rounded-xl border border-amber-400/60 bg-amber-50 px-4 py-3 text-xs font-canva-sans text-amber-900">
          <strong>Nota legal:</strong> en 2026 el salario integral mínimo en Colombia equivale a 13
          SMMLV ({formatCOP(INTEGRAL_MIN_SALARY_2026_COP)} COP). Para fines de comparación se
          proyecta el descuento con IBC del 70%, pero legalmente no puede pactarse por debajo de 13
          SMMLV.
        </p>
      )}

      {result && comparison ? (
        <div className="space-y-5">
          {/* Tarjetas de resumen principal */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border-2 border-primary bg-primary-foreground p-5 space-y-1.5">
              <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                Salario neto mensual al bolsillo
              </span>
              <p
                data-testid="salary-net-takehome"
                className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
              >
                {formatCOP(result.netMonthlyTakeHomeCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                {result.transportAllowanceCop > 0
                  ? `Incluye auxilio de transporte (${formatCOP(result.transportAllowanceCop)}).`
                  : `IBC de cotización: ${formatCOP(result.ibcCop)}.`}
              </p>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-5 space-y-1.5">
              <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                Retención en la fuente (Art. 383)
              </span>
              <p
                data-testid="salary-withholding-cop"
                className="font-agrandir font-bold text-2xl md:text-3xl text-tertiary"
              >
                {formatCOP(result.withholdingCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                Base gravable: <strong>{result.taxableBaseUvt} UVT</strong> · Tasa efectiva:{" "}
                <strong>{result.effectiveWithholdingPercent}%</strong>
              </p>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-5 space-y-1.5">
              <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                Salud + Pensión + FSP
              </span>
              <p
                data-testid="salary-social-security"
                className="font-agrandir font-bold text-2xl md:text-3xl text-tertiary"
              >
                {formatCOP(result.totalSocialSecurityCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                Salud {formatCOP(result.healthCop)} · Pensión {formatCOP(result.pensionCop)}
                {result.fspCop > 0
                  ? ` · FSP (${result.fspRatePercent}%) ${formatCOP(result.fspCop)}`
                  : " · FSP $0"}
              </p>
            </div>
          </div>

          {/* Depuración tributaria transparente */}
          <div className="rounded-2xl border border-secondary/15 bg-tertiary-foreground/60 p-4 md:p-5 space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Depuración mensual de retención en la fuente (Ley 2277)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-canva-sans text-tertiary">
              <div>
                <span className="block text-tertiary/70">Ingreso neto (INCRNGO)</span>
                <strong className="font-agrandir text-sm">{formatCOP(result.netBeforeTaxCop)}</strong>
              </div>
              <div>
                <span className="block text-tertiary/70">Renta exenta 25% (topada)</span>
                <strong className="font-agrandir text-sm">{formatCOP(result.exempt25CappedCop)}</strong>
              </div>
              <div>
                <span className="block text-tertiary/70">Alivio total aplicado</span>
                <strong className="font-agrandir text-sm">{formatCOP(result.totalReliefAppliedCop)}</strong>
              </div>
              <div>
                <span className="block text-tertiary/70">Base gravable final</span>
                <strong className="font-agrandir text-sm">
                  {formatCOP(result.taxableBaseCop)} ({result.taxableBaseUvt} UVT)
                </strong>
              </div>
            </div>
          </div>

          {/* Comparativa Salario Ordinario vs Integral */}
          <div
            data-testid="salary-ordinary-vs-integral"
            className="rounded-2xl border border-secondary/20 bg-primary/15 p-5 space-y-4"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                  <Scale className="size-4" aria-hidden="true" />
                  Comparativa: Salario Ordinario vs. Salario Integral (1.30x / piso 13 SMMLV)
                </span>
                <p className="font-canva-sans text-xs md:text-sm text-tertiary">
                  {comparison.isBelowLegalIntegralFloor
                    ? `Como tu salario ordinario es menor a 10 SMMLV, comparamos frente al mínimo legal integral de 13 SMMLV (${formatCOP(comparison.integralComparedSalaryCop)}).`
                    : `Comparamos tu escenario ordinario (${formatCOP(comparison.enteredOrdinarySalaryCop)}) contra un integral equivalente de ${formatCOP(comparison.integralComparedSalaryCop)} (factor 1.30x con IBC al 70%).`}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white border border-secondary/20 p-4 space-y-1.5">
                <p className="text-xs font-agrandir font-bold uppercase text-secondary">
                  Esquema Ordinario · {formatCOP(comparison.ordinary.monthlyGrossSalaryCop)}/mes
                </p>
                <p className="font-agrandir font-bold text-lg text-tertiary">
                  Neto mensual: {formatCOP(comparison.ordinary.netMonthlyTakeHomeCop)}
                </p>
                <p className="text-xs font-canva-sans text-tertiary/80">
                  + Prima, cesantías e intereses anuales:{" "}
                  <strong>{formatCOP(comparison.ordinary.annualOrdinaryBenefitsCop)}</strong>
                </p>
                <p className="text-xs font-agrandir font-bold text-secondary">
                  Paquete anual neto total: {formatCOP(comparison.ordinary.annualTotalNetPackageCop)}
                </p>
              </div>

              <div className="rounded-xl bg-white border border-secondary/20 p-4 space-y-1.5">
                <p className="text-xs font-agrandir font-bold uppercase text-secondary">
                  Esquema Integral · {formatCOP(comparison.integral.monthlyGrossSalaryCop)}/mes
                </p>
                <p className="font-agrandir font-bold text-lg text-tertiary">
                  Neto mensual: {formatCOP(comparison.integral.netMonthlyTakeHomeCop)}
                </p>
                <p className="text-xs font-canva-sans text-tertiary/80">
                  Aportes sociales (IBC 70%):{" "}
                  <strong>{formatCOP(comparison.integral.totalSocialSecurityCop)}/mes</strong> ·
                  Retención: <strong>{formatCOP(comparison.integral.withholdingCop)}/mes</strong>
                </p>
                <p className="text-xs font-agrandir font-bold text-secondary">
                  Paquete anual neto total: {formatCOP(comparison.integral.annualTotalNetPackageCop)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/calculadoras/calculadora-de-rentabilidad"
                className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs md:text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
              >
                Hacer rendir tu ahorro mensual en cuenta EA
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/calculadoras/calculadora-de-prima-y-cesantias"
                className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
              >
                <Briefcase className="size-3.5" aria-hidden="true" />
                Liquidar Prima y Cesantías
              </Link>
              <Link
                href="/calculadoras/4x1000"
                className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
              >
                <Calculator className="size-3.5" aria-hidden="true" />
                Verificar tope 4x1000 (350 UVT)
              </Link>
              <Link
                href="/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "diagnostico-financiero-1a1",
                    source: "calculadora_retencion_salario",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
              >
                <FileSpreadsheet className="size-3.5" aria-hidden="true" />
                Optimizar impuestos en Diagnóstico 1-a-1
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/80">
          Ingresa un salario mensual bruto mayor a $0 COP para calcular aportes, retención en la
          fuente y salario neto.
        </p>
      )}
    </section>
  );
}
