"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BadgePercent,
  CheckCircle2,
  Landmark,
  ReceiptText,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import {
  UVT_BY_TAX_YEAR,
  type IncomeTaxYearMode,
} from "@/lib/incomeTaxThresholdsHelpers";
import {
  rankProfitabilityBanks,
  type ProfitabilityRatesMap,
} from "@/lib/profitabilityRanking";
import {
  compareSimpleVsOrdinaryTax,
  RST_ACTIVITY_CONFIGS,
  SIMPLE_VS_ORDINARY_PRESETS,
  type RstActivityGroup,
  type SimpleVsOrdinaryPreset,
  type TaxpayerEntityType,
} from "@/lib/simpleTaxRegimeHelpers";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface SimpleVsOrdinaryTaxCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function SimpleVsOrdinaryTaxCalculator({
  profitability,
}: SimpleVsOrdinaryTaxCalculatorProps) {
  const initial = SIMPLE_VS_ORDINARY_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [taxYear, setTaxYear] = useState<IncomeTaxYearMode>(initial.taxYear);
  const [entityType, setEntityType] = useState<TaxpayerEntityType>(
    initial.entityType,
  );
  const [activityGroup, setActivityGroup] = useState<RstActivityGroup>(
    initial.activityGroup,
  );
  const [grossIncomeInput, setGrossIncomeInput] = useState(
    convertNumbertoString(String(initial.annualGrossIncomeCop)),
  );
  const [costsInput, setCostsInput] = useState(
    convertNumbertoString(String(initial.annualDeductibleCostsCop)),
  );
  const [socialSecurityInput, setSocialSecurityInput] = useState(
    convertNumbertoString(String(initial.annualSocialSecurityIncrngoCop)),
  );
  const [employerPensionInput, setEmployerPensionInput] = useState(
    convertNumbertoString(String(initial.annualEmployerPensionPaidCop)),
  );
  const [electronicShareInput, setElectronicShareInput] = useState(
    String(initial.electronicPaymentsSharePercent),
  );
  const [gmfInput, setGmfInput] = useState(
    convertNumbertoString(String(initial.annualGmf4x1000PaidCop)),
  );
  const [withholdingRateInput, setWithholdingRateInput] = useState(
    String(initial.averageWithholdingRatePercent),
  );
  const [icaPerMilInput, setIcaPerMilInput] = useState(
    String(initial.annualIcaRatePerMil),
  );

  const topBank = useMemo(() => {
    const ranked = rankProfitabilityBanks({
      profitability,
      capitalCop: 30_000_000,
      months: 12,
      applyGmf4x1000: false,
    });
    return ranked[0] ?? null;
  }, [profitability]);

  const topBankEaPercent = topBank ? topBank.topRateDecimal * 100 : 9.5;

  const applyPreset = (preset: SimpleVsOrdinaryPreset) => {
    setActivePresetId(preset.id);
    setTaxYear(preset.taxYear);
    setEntityType(preset.entityType);
    setActivityGroup(preset.activityGroup);
    setGrossIncomeInput(
      convertNumbertoString(String(preset.annualGrossIncomeCop)),
    );
    setCostsInput(
      convertNumbertoString(String(preset.annualDeductibleCostsCop)),
    );
    setSocialSecurityInput(
      convertNumbertoString(String(preset.annualSocialSecurityIncrngoCop)),
    );
    setEmployerPensionInput(
      convertNumbertoString(String(preset.annualEmployerPensionPaidCop)),
    );
    setElectronicShareInput(String(preset.electronicPaymentsSharePercent));
    setGmfInput(convertNumbertoString(String(preset.annualGmf4x1000PaidCop)));
    setWithholdingRateInput(String(preset.averageWithholdingRatePercent));
    setIcaPerMilInput(String(preset.annualIcaRatePerMil));

    trackEvent("simple_tax_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      compareSimpleVsOrdinaryTax({
        taxYear,
        entityType,
        activityGroup,
        annualGrossIncomeCop: parseCopInput(grossIncomeInput),
        annualDeductibleCostsCop: parseCopInput(costsInput),
        annualSocialSecurityIncrngoCop: parseCopInput(socialSecurityInput),
        annualEmployerPensionPaidCop: parseCopInput(employerPensionInput),
        electronicPaymentsSharePercent: Number(electronicShareInput) || 0,
        annualGmf4x1000PaidCop: parseCopInput(gmfInput),
        averageWithholdingRatePercent: Number(withholdingRateInput) || 0,
        annualIcaRatePerMil: Number(icaPerMilInput) || 0,
        savingsAccountEaPercent: topBankEaPercent,
      }),
    [
      taxYear,
      entityType,
      activityGroup,
      grossIncomeInput,
      costsInput,
      socialSecurityInput,
      employerPensionInput,
      electronicShareInput,
      gmfInput,
      withholdingRateInput,
      icaPerMilInput,
      topBankEaPercent,
    ],
  );

  const uvtLabel = UVT_BY_TAX_YEAR[taxYear].shortLabel;

  return (
    <section
      id="simulador-regimen-simple"
      aria-labelledby="simulador-regimen-simple-titulo"
      className="my-8 rounded-2xl border border-secondary/20 bg-white p-5 shadow-sm md:p-7"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-xs font-agrandir font-bold text-secondary">
            <ReceiptText className="size-3.5" />
            Régimen Simple (RST) vs. Ordinario · Colombia
          </span>
          <h2
            id="simulador-regimen-simple-titulo"
            className="font-agrandir text-xl font-bold text-tertiary md:text-2xl"
          >
            Compara Impuesto Anual, Retenciones y Anticipos Bimestrales
          </h2>
          <p className="max-w-3xl font-canva-sans text-sm text-tertiary/80">
            Evalúa si te conviene pasarte al{" "}
            <strong>Régimen Simple de Tributación (Art. 908 ET)</strong> o
            quedarte en el <strong>Régimen Ordinario</strong> según tus costos
            con factura electrónica, aportes a pensión, 0,5% en pagos
            electrónicos y retenciones mensuales ({uvtLabel}).
          </p>
        </div>

        <Link
          href="/calculadoras/tarifa-freelance-independientes"
          className="inline-flex items-center gap-1.5 rounded-lg border border-secondary/25 bg-primary/40 px-3 py-1.5 text-xs font-agrandir font-bold text-secondary transition-colors hover:bg-primary"
        >
          Calcular PILA 40% <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Presets */}
      <div className="mb-6 flex flex-wrap gap-2">
        {SIMPLE_VS_ORDINARY_PRESETS.map((preset) => {
          const isSelected = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`rounded-full border px-3 py-1.5 text-xs font-agrandir font-bold transition-colors ${
                isSelected
                  ? "border-secondary bg-secondary text-white"
                  : "border-secondary/25 bg-primary-foreground text-secondary hover:bg-primary/40"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Controles principales */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div>
          <label
            htmlFor="rst-tax-year"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Año gravable / UVT
          </label>
          <select
            id="rst-tax-year"
            value={taxYear}
            onChange={(e) => {
              setActivePresetId("");
              setTaxYear(e.target.value as IncomeTaxYearMode);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          >
            <option value="2026_en_2027">
              {UVT_BY_TAX_YEAR["2026_en_2027"].label}
            </option>
            <option value="2025_en_2026">
              {UVT_BY_TAX_YEAR["2025_en_2026"].label}
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="rst-entity-type"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Tipo de contribuyente
          </label>
          <select
            id="rst-entity-type"
            value={entityType}
            onChange={(e) => {
              setActivePresetId("");
              setEntityType(e.target.value as TaxpayerEntityType);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          >
            <option value="persona_natural">
              Persona Natural (tabla Art. 241 ET)
            </option>
            <option value="sas">Sociedad SAS (tarifa 35% + ICA)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="rst-activity-group"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Grupo de actividad RST (Art. 908 ET)
          </label>
          <select
            id="rst-activity-group"
            value={activityGroup}
            onChange={(e) => {
              setActivePresetId("");
              setActivityGroup(e.target.value as RstActivityGroup);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          >
            {Object.values(RST_ACTIVITY_CONFIGS).map((cfg) => (
              <option key={cfg.id} value={cfg.id}>
                {cfg.shortLabel}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="rst-gross-income"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Ingresos brutos anuales (COP)
          </label>
          <input
            id="rst-gross-income"
            type="text"
            inputMode="numeric"
            value={grossIncomeInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value) && e.target.value !== "") return;
              setActivePresetId("");
              setGrossIncomeInput(convertNumbertoString(e.target.value));
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <span className="mt-1 block text-[11px] text-tertiary/70">
            Equivale a {Math.round(result.annualGrossIncomeUvt).toLocaleString("es-CO")} UVT
            (tope RST: 100.000 UVT).
          </span>
        </div>

        <div>
          <label
            htmlFor="rst-deductible-costs"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Costos y gastos procedentes anuales (COP)
          </label>
          <input
            id="rst-deductible-costs"
            type="text"
            inputMode="numeric"
            value={costsInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value) && e.target.value !== "") return;
              setActivePresetId("");
              setCostsInput(convertNumbertoString(e.target.value));
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <span className="mt-1 block text-[11px] text-tertiary/70">
            Soportados con factura electrónica y relación de causalidad.
          </span>
        </div>

        {entityType === "persona_natural" ? (
          <div>
            <label
              htmlFor="rst-social-security"
              className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
            >
              PILA propia anual (salud + pensión, INCRNGO)
            </label>
            <input
              id="rst-social-security"
              type="text"
              inputMode="numeric"
              value={socialSecurityInput}
              onChange={(e) => {
                if (!validarNumero(e.target.value) && e.target.value !== "") return;
                setActivePresetId("");
                setSocialSecurityInput(convertNumbertoString(e.target.value));
              }}
              className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
            />
          </div>
        ) : (
          <div>
            <label
              htmlFor="rst-employer-pension"
              className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
            >
              Aporte pensión empleador por nómina (12%)
            </label>
            <input
              id="rst-employer-pension"
              type="text"
              inputMode="numeric"
              value={employerPensionInput}
              onChange={(e) => {
                if (!validarNumero(e.target.value) && e.target.value !== "") return;
                setActivePresetId("");
                setEmployerPensionInput(convertNumbertoString(e.target.value));
              }}
              className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
            />
          </div>
        )}

        {entityType === "persona_natural" && (
          <div>
            <label
              htmlFor="rst-employer-pension-pn"
              className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
            >
              Aporte pensión empleador por empleados (anual)
            </label>
            <input
              id="rst-employer-pension-pn"
              type="text"
              inputMode="numeric"
              value={employerPensionInput}
              onChange={(e) => {
                if (!validarNumero(e.target.value) && e.target.value !== "") return;
                setActivePresetId("");
                setEmployerPensionInput(convertNumbertoString(e.target.value));
              }}
              className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="rst-electronic-share"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            % ingresos por medios electrónicos (descuento 0,5%)
          </label>
          <input
            id="rst-electronic-share"
            type="number"
            min={0}
            max={100}
            step={5}
            value={electronicShareInput}
            onChange={(e) => {
              setActivePresetId("");
              setElectronicShareInput(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="rst-gmf-paid"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            4x1000 (GMF) certificado al año (COP)
          </label>
          <input
            id="rst-gmf-paid"
            type="text"
            inputMode="numeric"
            value={gmfInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value) && e.target.value !== "") return;
              setActivePresetId("");
              setGmfInput(convertNumbertoString(e.target.value));
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="rst-withholding-rate"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Retefuente promedio de clientes en Ordinario (%)
          </label>
          <input
            id="rst-withholding-rate"
            type="number"
            min={0}
            max={35}
            step={0.5}
            value={withholdingRateInput}
            onChange={(e) => {
              setActivePresetId("");
              setWithholdingRateInput(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="rst-ica-rate"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Tarifa ICA municipal promedio en Ordinario (x 1.000)
          </label>
          <input
            id="rst-ica-rate"
            type="number"
            min={0}
            max={20}
            step={0.1}
            value={icaPerMilInput}
            onChange={(e) => {
              setActivePresetId("");
              setIcaPerMilInput(e.target.value);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>
      </div>

      {/* Veredicto */}
      <div
        data-testid="rst-verdict"
        className={`mt-6 rounded-2xl border p-4 md:p-5 ${
          !result.rst.eligible
            ? "border-amber-300 bg-amber-50/70"
            : result.winner === "rst"
              ? "border-emerald-300 bg-emerald-50/70"
              : "border-secondary/30 bg-primary-foreground"
        }`}
      >
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-2.5">
            {!result.rst.eligible ? (
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-700" />
            ) : (
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-secondary" />
            )}
            <div>
              <p className="font-agrandir text-base font-bold text-secondary md:text-lg">
                {!result.rst.eligible
                  ? "Superas el tope legal de 100.000 UVT para el Régimen Simple"
                  : result.winner === "rst"
                    ? `Conviene más el Régimen Simple (RST): ahorras ${formatCOP(result.annualTaxSavingsCop)} al año`
                    : result.winner === "ordinario"
                      ? `Conviene más el Régimen Ordinario: ahorras ${formatCOP(result.annualTaxSavingsCop)} al año`
                      : "Ambos regímenes arrojan un impuesto anual equivalente"}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85 md:text-sm">
                {!result.rst.eligible
                  ? `El límite máximo para pertenecer al RST es 100.000 UVT (${formatCOP(result.rst.maxEligibleIncomeCop)}). Debes tributar en Régimen Ordinario.`
                  : result.breakevenCostsRatioPercent !== null
                    ? `Punto de equilibrio: con costos procedentes superiores al ${result.breakevenCostsRatioPercent}% de tus ingresos, el Régimen Ordinario suele volverse más barato.`
                    : `Además del ahorro o diferencia tributaria, en RST evitas ${formatCOP(result.rst.monthlyWithholdingAvoidedCop)}/mes en retenciones en la fuente.`}
              </p>
            </div>
          </div>

          {result.cashflowYieldOnAvoidedWithholdingCop > 0 && (
            <div className="shrink-0 rounded-xl border border-secondary/20 bg-white px-3.5 py-2 text-xs">
              <span className="block font-agrandir font-bold text-secondary">
                Flujo extra en {topBank?.label ?? "Cuenta EA"} ({topBankEaPercent.toFixed(2)}% EA)
              </span>
              <span className="font-canva-sans text-tertiary/85">
                +{formatCOP(result.cashflowYieldOnAvoidedWithholdingCop)}/año netos al no tener retefuente
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Comparativa lado a lado */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div
          data-testid="rst-regime-card"
          className={`rounded-2xl border p-4 md:p-5 ${
            result.winner === "rst" && result.rst.eligible
              ? "border-secondary bg-primary-foreground shadow-sm"
              : "border-secondary/20 bg-white"
          }`}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-agrandir text-sm font-bold text-secondary">
              <BadgePercent className="size-4" />
              Régimen Simple (RST)
            </span>
            <span className="rounded-full bg-secondary/10 px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-secondary">
              Tarifa {result.rst.appliedRatePercent.toFixed(1)}% sobre ingresos
            </span>
          </div>

          <p
            data-testid="rst-annual-tax"
            className="font-agrandir text-2xl font-bold text-secondary"
          >
            {formatCOP(result.rst.netAnnualTaxCop)}
            <span className="ml-1.5 text-xs font-normal text-tertiary/75">
              / año ({result.rst.effectiveRateOnGrossPercent.toFixed(2)}% efectivo)
            </span>
          </p>

          <dl className="mt-4 space-y-2 border-t border-secondary/15 pt-3 text-xs font-canva-sans text-tertiary">
            <div className="flex justify-between">
              <dt>Impuesto consolidado bruto (incluye ICA):</dt>
              <dd className="font-bold">
                {formatCOP(result.rst.grossConsolidatedTaxCop)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Descuento pensión empleador:</dt>
              <dd className="font-bold text-emerald-700">
                -{formatCOP(result.rst.employerPensionCreditCop)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Mejor descuento ({result.rst.bestAlternativeCreditLabel}):</dt>
              <dd className="font-bold text-emerald-700">
                -{formatCOP(result.rst.bestAlternativeCreditCop)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Anticipo bimestral estimado (6 recibos):</dt>
              <dd
                data-testid="rst-bimonthly-advance"
                className="font-bold text-secondary"
              >
                {formatCOP(result.rst.bimonthlyAdvanceCop)} / bimestre
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Retención en la fuente que te practican:</dt>
              <dd className="font-bold text-emerald-700">$ 0 (Art. 911 ET)</dd>
            </div>
          </dl>
        </div>

        <div
          data-testid="ordinary-regime-card"
          className={`rounded-2xl border p-4 md:p-5 ${
            result.winner === "ordinario"
              ? "border-secondary bg-primary-foreground shadow-sm"
              : "border-secondary/20 bg-white"
          }`}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-agrandir text-sm font-bold text-secondary">
              <Landmark className="size-4" />
              Régimen Ordinario
            </span>
            <span className="rounded-full bg-tertiary/10 px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-tertiary">
              {entityType === "sas" ? "Tarifa 35% + ICA" : "Tabla Art. 241 + ICA"}
            </span>
          </div>

          <p
            data-testid="ordinary-annual-tax"
            className="font-agrandir text-2xl font-bold text-tertiary"
          >
            {formatCOP(result.ordinary.totalAnnualTaxCop)}
            <span className="ml-1.5 text-xs font-normal text-tertiary/75">
              / año ({result.ordinary.effectiveRateOnGrossPercent.toFixed(2)}% efectivo)
            </span>
          </p>

          <dl className="mt-4 space-y-2 border-t border-secondary/15 pt-3 text-xs font-canva-sans text-tertiary">
            <div className="flex justify-between gap-2">
              <dt>Depuración óptima aplicada:</dt>
              <dd className="text-right font-bold">
                {result.ordinary.strategyLabel}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Base gravable anual:</dt>
              <dd className="font-bold">
                {formatCOP(result.ordinary.taxableBaseCop)} (
                {Math.round(result.ordinary.taxableBaseUvt).toLocaleString("es-CO")} UVT)
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Impuesto de renta anual:</dt>
              <dd className="font-bold">{formatCOP(result.ordinary.incomeTaxCop)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>ICA municipal estimado ({icaPerMilInput}‰):</dt>
              <dd className="font-bold">{formatCOP(result.ordinary.icaTaxCop)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Retefuente practicada en el año:</dt>
              <dd className="font-bold">
                {formatCOP(result.ordinary.withheldDuringYearCop)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>
                {result.ordinary.balanceDueOrRefundCop >= 0
                  ? "Saldo adicional a pagar en renta:"
                  : "Saldo a favor estimado en renta:"}
              </dt>
              <dd className="font-bold text-secondary">
                {formatCOP(Math.abs(result.ordinary.balanceDueOrRefundCop))}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Nota normativa */}
      <p className="mt-4 text-[11px] leading-relaxed text-tertiary/70 font-canva-sans">
        Nota: Simulación educativa bajo Art. 241 y Arts. 903–916 del Estatuto
        Tributario (incluyendo tarifas de profesiones liberales restablecidas por
        Sentencia C-540 de 2023). En personas naturales en Régimen Ordinario,
        la Ley 2277 exige escoger entre costos procedentes o renta exenta del 25%
        (tope 790 UVT); el simulador elige automáticamente la opción que menor
        impuesto genera. No contempla avisos y tableros ni sobretasa bomberil
        municipal específica; valida siempre con tu contador antes de inscribirte
        al RST (plazo general hasta el último día hábil de febrero).
      </p>
    </section>
  );
}
