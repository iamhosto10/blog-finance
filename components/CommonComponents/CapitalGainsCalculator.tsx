"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Landmark,
  Receipt,
} from "lucide-react";
import {
  CAPITAL_GAINS_PRESETS,
  calculateCapitalGainsColombia,
  type CapitalGainAssetType,
  type CapitalGainsPreset,
} from "@/lib/capitalGainsHelpers";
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
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface CapitalGainsCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function CapitalGainsCalculator({
  profitability,
}: CapitalGainsCalculatorProps) {
  const initial = CAPITAL_GAINS_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [taxYear, setTaxYear] = useState<IncomeTaxYearMode>(initial.taxYear);
  const [assetType, setAssetType] = useState<CapitalGainAssetType>(
    initial.assetType,
  );
  const [salePriceInput, setSalePriceInput] = useState(
    convertNumbertoString(String(initial.salePriceCop)),
  );
  const [costBasisInput, setCostBasisInput] = useState(
    convertNumbertoString(String(initial.adjustedCostBasisCop)),
  );
  const [expensesInput, setExpensesInput] = useState(
    convertNumbertoString(String(initial.sellingExpensesCop)),
  );
  const [holdingYearsInput, setHoldingYearsInput] = useState(
    String(initial.holdingYears),
  );
  const [marginalRateInput, setMarginalRateInput] = useState(
    String(initial.ordinaryMarginalTaxPercent),
  );
  const [useArt311Exemption, setUseArt311Exemption] = useState(
    initial.useArt311Exemption,
  );
  const [applyNotarial1Percent, setApplyNotarial1Percent] = useState(
    initial.applyNotarial1PercentWithholding,
  );
  const [useArt36Exemption, setUseArt36Exemption] = useState(
    initial.useArt36Exemption,
  );
  const [apply4x1000, setApply4x1000] = useState(initial.apply4x1000OnProceeds);

  const topBank = useMemo(() => {
    const ranked = rankProfitabilityBanks({
      profitability,
      capitalCop: 50_000_000,
      months: 12,
      applyGmf4x1000: false,
    });
    return ranked[0] ?? null;
  }, [profitability]);

  const topBankEaPercent = topBank ? topBank.topRateDecimal * 100 : 9.5;

  const applyPreset = (preset: CapitalGainsPreset) => {
    setActivePresetId(preset.id);
    setTaxYear(preset.taxYear);
    setAssetType(preset.assetType);
    setSalePriceInput(convertNumbertoString(String(preset.salePriceCop)));
    setCostBasisInput(
      convertNumbertoString(String(preset.adjustedCostBasisCop)),
    );
    setExpensesInput(convertNumbertoString(String(preset.sellingExpensesCop)));
    setHoldingYearsInput(String(preset.holdingYears));
    setMarginalRateInput(String(preset.ordinaryMarginalTaxPercent));
    setUseArt311Exemption(preset.useArt311Exemption);
    setApplyNotarial1Percent(preset.applyNotarial1PercentWithholding);
    setUseArt36Exemption(preset.useArt36Exemption);
    setApply4x1000(preset.apply4x1000OnProceeds);
    trackEvent("capital_gains_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      calculateCapitalGainsColombia({
        taxYear,
        assetType,
        salePriceCop: parseCopInput(salePriceInput),
        adjustedCostBasisCop: parseCopInput(costBasisInput),
        sellingExpensesCop: parseCopInput(expensesInput),
        holdingYears: Number(holdingYearsInput) || 0,
        ordinaryMarginalTaxPercent: Number(marginalRateInput) || 0,
        useArt311Exemption,
        applyNotarial1PercentWithholding: applyNotarial1Percent,
        useArt36Exemption,
        apply4x1000OnProceeds: apply4x1000,
        reinvestAccountEaPercent: topBankEaPercent,
      }),
    [
      taxYear,
      assetType,
      salePriceInput,
      costBasisInput,
      expensesInput,
      holdingYearsInput,
      marginalRateInput,
      useArt311Exemption,
      applyNotarial1Percent,
      useArt36Exemption,
      apply4x1000,
      topBankEaPercent,
    ],
  );

  return (
    <section
      id="simulador-ganancia-ocasional"
      aria-labelledby="simulador-ganancia-ocasional-titulo"
      className="rounded-3xl border-2 border-secondary/20 bg-tertiary-foreground/85 p-5 md:p-8 flex flex-col gap-6 shadow-sm"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <Receipt className="size-3.5" />
            Ganancia Ocasional 15% · Retención 1% · Art. 311-1 y 36-1 ET
          </span>
          <h2
            id="simulador-ganancia-ocasional-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            Calculadora de Ganancia Ocasional e Impuesto en Venta de Activos
          </h2>
          <p className="font-canva-sans text-sm text-tertiary/85 max-w-2xl">
            Estima el impuesto al vender casa, apartamento, lote o acciones/ETFs
            en Colombia: retención del 1% en notaría, exención de 5.000 UVT
            (Art. 311-1 ET), tope de patrimonio y saldo libre neto.
          </p>
        </div>

        <Link
          href="/calculadoras/topes-declarar-renta"
          className="inline-flex items-center gap-1.5 text-xs md:text-sm font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary/80 shrink-0"
        >
          Ver topes declaración de renta
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {/* Presets 1-clic */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
          Casos frecuentes:
        </span>
        {CAPITAL_GAINS_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset)}
            className={`rounded-full px-3 py-1.5 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
              activePresetId === preset.id
                ? "bg-secondary text-background"
                : "border border-secondary/25 bg-background text-secondary hover:bg-primary/15"
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Entradas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cg-tax-year"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Año gravable / UVT
          </label>
          <select
            id="cg-tax-year"
            value={taxYear}
            onChange={(e) => {
              setActivePresetId("custom");
              setTaxYear(e.target.value as IncomeTaxYearMode);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="2026_en_2027">
              {UVT_BY_TAX_YEAR["2026_en_2027"].shortLabel}
            </option>
            <option value="2025_en_2026">
              {UVT_BY_TAX_YEAR["2025_en_2026"].shortLabel}
            </option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cg-asset-type"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Tipo de activo vendido
          </label>
          <select
            id="cg-asset-type"
            value={assetType}
            onChange={(e) => {
              const next = e.target.value as CapitalGainAssetType;
              setActivePresetId("custom");
              setAssetType(next);
              setApplyNotarial1Percent(next !== "acciones_etf");
              if (next !== "vivienda_habitacion") setUseArt311Exemption(false);
              if (next !== "acciones_etf") setUseArt36Exemption(false);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="vivienda_habitacion">
              Casa o apto de habitación (Art. 311-1)
            </option>
            <option value="otro_inmueble">
              Lote, oficina o segunda vivienda
            </option>
            <option value="acciones_etf">Acciones o ETFs (BVC / Exterior)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cg-sale-price"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Precio de venta (COP)
          </label>
          <input
            id="cg-sale-price"
            type="text"
            inputMode="numeric"
            value={salePriceInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setActivePresetId("custom");
                setSalePriceInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cg-cost-basis"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Costo fiscal ajustado (COP)
          </label>
          <input
            id="cg-cost-basis"
            type="text"
            inputMode="numeric"
            value={costBasisInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setActivePresetId("custom");
                setCostBasisInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cg-expenses"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Comisión venta / gastos vendedor (COP)
          </label>
          <input
            id="cg-expenses"
            type="text"
            inputMode="numeric"
            value={expensesInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setActivePresetId("custom");
                setExpensesInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cg-holding-years"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Tiempo de tenencia (años)
          </label>
          <input
            id="cg-holding-years"
            type="number"
            step="0.2"
            min={0}
            max={80}
            value={holdingYearsInput}
            onChange={(e) => {
              setActivePresetId("custom");
              setHoldingYearsInput(e.target.value);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {Number(holdingYearsInput) < 2 && (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="cg-marginal-rate"
              className="text-xs font-agrandir font-bold uppercase text-tertiary"
            >
              Tarifa renta ordinaria estimada (%)
            </label>
            <input
              id="cg-marginal-rate"
              type="number"
              min={0}
              max={39}
              value={marginalRateInput}
              onChange={(e) => {
                setActivePresetId("custom");
                setMarginalRateInput(e.target.value);
              }}
              className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        )}
      </div>

      {/* Toggles legales */}
      <div className="flex flex-wrap gap-3">
        {assetType === "vivienda_habitacion" && (
          <button
            type="button"
            role="switch"
            aria-checked={useArt311Exemption}
            onClick={() => {
              setActivePresetId("custom");
              setUseArt311Exemption((prev) => !prev);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
              useArt311Exemption
                ? "bg-secondary text-background"
                : "border border-secondary/25 bg-background text-secondary"
            }`}
          >
            Exención Art. 311-1 ET (5.000 UVT vía AFC/FPV/Hipoteca):{" "}
            {useArt311Exemption ? "Activa" : "No"}
          </button>
        )}

        {assetType !== "acciones_etf" && (
          <button
            type="button"
            role="switch"
            aria-checked={applyNotarial1Percent}
            onClick={() => {
              setActivePresetId("custom");
              setApplyNotarial1Percent((prev) => !prev);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
              applyNotarial1Percent
                ? "bg-secondary text-background"
                : "border border-secondary/25 bg-background text-secondary"
            }`}
          >
            Retención notarial 1% (Art. 398 ET):{" "}
            {applyNotarial1Percent ? "Sí" : "No"}
          </button>
        )}

        {assetType === "acciones_etf" && (
          <button
            type="button"
            role="switch"
            aria-checked={useArt36Exemption}
            onClick={() => {
              setActivePresetId("custom");
              setUseArt36Exemption((prev) => !prev);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
              useArt36Exemption
                ? "bg-secondary text-background"
                : "border border-secondary/25 bg-background text-secondary"
            }`}
          >
            Negociado en BVC / MGC (Exención Art. 36-1 ET):{" "}
            {useArt36Exemption ? "Sí" : "No"}
          </button>
        )}

        <button
          type="button"
          role="switch"
          aria-checked={apply4x1000}
          onClick={() => {
            setActivePresetId("custom");
            setApply4x1000((prev) => !prev);
          }}
          className={`rounded-xl px-3.5 py-2 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
            apply4x1000
              ? "bg-secondary text-background"
              : "border border-secondary/25 bg-background text-secondary"
          }`}
        >
          Incluir 4x1000 al mover liquidez: {apply4x1000 ? "Sí" : "No"}
        </button>
      </div>

      {result ? (
        <>
          {/* Veredicto */}
          <div
            data-testid="capital-gains-verdict"
            className="rounded-2xl border-2 border-secondary/30 bg-background p-4 md:p-5 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm md:text-base font-agrandir font-bold text-secondary">
                <CheckCircle2 className="size-5 shrink-0" />
                Saldo libre neto tras impuestos y gastos:{" "}
                {formatCOP(result.netCashAfterTaxAndClosingCop)}
              </span>
              <span className="rounded-full bg-primary/35 px-3 py-1 text-xs font-agrandir font-bold text-secondary">
                Tarifa aplicada: {result.appliedTaxRatePercent}%
              </span>
            </div>
            <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
              Utilidad neta de la venta:{" "}
              <strong>{formatCOP(result.netGainCop)}</strong> ·{" "}
              {result.exemptionAppliedLabel}.
              {result.art311SavingsCop > 0 && (
                <>
                  {" "}
                  La exención Art. 311-1 ET te ahorra{" "}
                  <strong>{formatCOP(result.art311SavingsCop)}</strong> en
                  impuesto de ganancia ocasional.
                </>
              )}
            </p>
          </div>

          {/* Alerta < 2 años */}
          {!result.isLongTermCapitalGain && result.lessThanTwoYearsPenaltyCop > 0 && (
            <div
              data-testid="capital-gains-short-term-alert"
              className="rounded-2xl border border-amber-400/60 bg-amber-50 p-4 flex items-start gap-3"
            >
              <AlertTriangle className="size-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs md:text-sm font-canva-sans text-amber-950 space-y-1">
                <p className="font-agrandir font-bold">
                  Alerta por venta antes de 2 años de tenencia
                </p>
                <p>
                  Al vender con menos de 2 años en tu patrimonio, la utilidad no
                  califica como ganancia ocasional (15%) sino como renta líquida
                  ordinaria ({result.appliedTaxRatePercent}%), lo que aumenta tu
                  impuesto estimado en{" "}
                  <strong>
                    {formatCOP(result.lessThanTwoYearsPenaltyCop)}
                  </strong>
                  .
                </p>
              </div>
            </div>
          )}

          {/* 3 Tarjetas de desglose */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-secondary/20 bg-background p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
                  Impuesto total estimado
                </span>
                <Receipt className="size-4 text-secondary" />
              </div>
              <p
                data-testid="capital-gains-tax"
                className="font-agrandir font-bold text-xl text-secondary"
              >
                {formatCOP(result.estimatedTaxPayableCop)}
              </p>
              <div className="space-y-1 text-xs font-canva-sans text-tertiary/85">
                <p>
                  Base gravable:{" "}
                  <strong>{formatCOP(result.taxableGainCop)}</strong>
                </p>
                <p>
                  Porción exenta:{" "}
                  <strong>{formatCOP(result.exemptGainCop)}</strong>
                </p>
                <p>
                  Carga efectiva sobre venta:{" "}
                  <strong>{result.effectiveTaxOnSalePercent}%</strong>
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-background p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
                  Retención notarial (1%) y saldo DIAN
                </span>
                <Building2 className="size-4 text-secondary" />
              </div>
              <p
                data-testid="capital-gains-withholding"
                className="font-agrandir font-bold text-xl text-tertiary"
              >
                {formatCOP(result.notarialWithholding1PctCop)}
              </p>
              <div className="space-y-1 text-xs font-canva-sans text-tertiary/85">
                {result.taxCreditSurplusCop > 0 ? (
                  <p>
                    Anticipo cubre el impuesto y deja saldo a favor estimado de{" "}
                    <strong>{formatCOP(result.taxCreditSurplusCop)}</strong>.
                  </p>
                ) : (
                  <p>
                    Saldo adicional estimado al declarar renta:{" "}
                    <strong>{formatCOP(result.balanceDueAtFilingCop)}</strong>.
                  </p>
                )}
                <p>
                  4x1000 estimado:{" "}
                  <strong>{formatCOP(result.gmf4x1000Cop)}</strong>
                </p>
              </div>
            </div>

            <div className="rounded-2xl border-2 border-secondary bg-primary-foreground p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                  Liquidez neta y renta anual
                </span>
                <Landmark className="size-4 text-secondary" />
              </div>
              <p
                data-testid="capital-gains-net-cash"
                className="font-agrandir font-bold text-xl text-secondary"
              >
                {formatCOP(result.netCashAfterTaxAndClosingCop)}
              </p>
              <div className="space-y-1 text-xs font-canva-sans text-tertiary/90">
                <p>
                  En cuenta EA líder{" "}
                  {topBank
                    ? `(${topBank.label} · ${result.reinvestAccountEaPercent.toFixed(2)}% EA)`
                    : `(${result.reinvestAccountEaPercent.toFixed(2)}% EA)`}
                  : <strong>+{formatCOP(result.projectedAnnualYieldInBankCop)}</strong>{" "}
                  netos en 12 meses.
                </p>
                <p>
                  {result.exceedsPatrimonyTax72kUvt
                    ? `Supera tope de 72.000 UVT (${formatCOP(result.patrimonyTaxThresholdCop)}) del Impuesto al Patrimonio.`
                    : result.exceedsDeclarationWealth4500Uvt
                      ? "Supera 4.500 UVT de patrimonio bruto para declarar renta."
                      : "Debajo de 4.500 UVT de patrimonio bruto."}
                </p>
              </div>
            </div>
          </div>
        </>
      ) : (
        <p className="text-sm text-tertiary/80 font-canva-sans">
          Ingresa un precio de venta válido para calcular tu impuesto neto en
          Colombia.
        </p>
      )}
    </section>
  );
}
