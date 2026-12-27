"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Landmark,
  ReceiptText,
  Scale,
} from "lucide-react";
import {
  calculateDividendTaxColombia,
  DIVIDEND_TAX_PRESETS,
  type DividendOriginType,
  type DividendRecipientType,
  type DividendTaxPreset,
} from "@/lib/dividendTaxHelpers";
import {
  UVT_BY_TAX_YEAR,
  type IncomeTaxYearMode,
} from "@/lib/incomeTaxThresholdsHelpers";
import { trackEvent } from "@/lib/gtag";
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

interface DividendTaxCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parsePositiveNumber(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function DividendTaxCalculator({
  profitability,
}: DividendTaxCalculatorProps) {
  const initial = DIVIDEND_TAX_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [taxYear, setTaxYear] = useState<IncomeTaxYearMode>(initial.taxYear);
  const [recipientType, setRecipientType] = useState<DividendRecipientType>(
    initial.recipientType,
  );
  const [dividendOrigin, setDividendOrigin] = useState<DividendOriginType>(
    initial.dividendOrigin,
  );
  const [grossDividendInput, setGrossDividendInput] = useState(
    convertNumbertoString(String(initial.grossDividendCop)),
  );
  const [otherIncomeInput, setOtherIncomeInput] = useState(
    convertNumbertoString(String(initial.otherTaxableIncomeCop)),
  );
  const [foreignWithholdingPercent, setForeignWithholdingPercent] = useState(
    String(initial.foreignWithholdingPercent),
  );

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

  const applyPreset = (preset: DividendTaxPreset) => {
    setActivePresetId(preset.id);
    setTaxYear(preset.taxYear);
    setRecipientType(preset.recipientType);
    setDividendOrigin(preset.dividendOrigin);
    setGrossDividendInput(
      convertNumbertoString(String(preset.grossDividendCop)),
    );
    setOtherIncomeInput(
      convertNumbertoString(String(preset.otherTaxableIncomeCop)),
    );
    setForeignWithholdingPercent(String(preset.foreignWithholdingPercent));

    trackEvent("dividend_tax_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      calculateDividendTaxColombia({
        taxYear,
        recipientType,
        dividendOrigin,
        grossDividendCop: parsePositiveNumber(grossDividendInput) || 120_000_000,
        otherTaxableIncomeCop: parsePositiveNumber(otherIncomeInput),
        foreignWithholdingPercent: Number(foreignWithholdingPercent) || 0,
        savingsAccountEaPercent: topBankEaPercent,
      }),
    [
      taxYear,
      recipientType,
      dividendOrigin,
      grossDividendInput,
      otherIncomeInput,
      foreignWithholdingPercent,
      topBankEaPercent,
    ],
  );

  if (!result) return null;

  return (
    <section
      id="simulador-impuesto-dividendos"
      aria-labelledby="simulador-impuesto-dividendos-titulo"
      className="my-8 rounded-2xl border border-secondary/20 bg-white p-5 shadow-sm md:p-7"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-xs font-agrandir font-bold text-secondary">
            <ReceiptText className="size-3.5" />
            Ley 2277 · Art. 242 y 254-1 ET
          </span>
          <h2
            id="simulador-impuesto-dividendos-titulo"
            className="font-agrandir text-xl font-bold text-tertiary md:text-2xl"
          >
            Calculadora de Impuesto y Retención por Dividendos en Colombia
          </h2>
          <p className="max-w-3xl font-canva-sans text-sm text-tertiary/80">
            Calcula la retención en la fuente al pago (15% sobre el exceso de
            1.090 UVT), el impuesto definitivo en tu renta (tabla Art. 241 menos
            descuento del 19% Art. 254-1) y cuánto te queda neto en el bolsillo.
          </p>
        </div>

        <Link
          href="/calculadoras/regimen-simple-vs-ordinario-colombia"
          className="inline-flex items-center gap-1.5 rounded-lg border border-secondary/25 bg-primary/40 px-3 py-1.5 text-xs font-agrandir font-bold text-secondary transition-colors hover:bg-primary"
        >
          Comparar Régimen Simple (RST) <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Presets */}
      <div className="mb-6 flex flex-wrap gap-2">
        {DIVIDEND_TAX_PRESETS.map((preset) => {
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

      {/* Inputs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <label className="block space-y-1.5">
          <span className="text-xs font-agrandir font-bold text-tertiary">
            Año gravable y UVT
          </span>
          <select
            value={taxYear}
            onChange={(e) => {
              setActivePresetId("");
              setTaxYear(e.target.value as IncomeTaxYearMode);
            }}
            className="w-full rounded-xl border border-secondary/30 bg-primary-foreground px-3 py-2 text-sm font-canva-sans text-tertiary"
          >
            <option value="2026_en_2027">
              {UVT_BY_TAX_YEAR["2026_en_2027"].shortLabel}
            </option>
            <option value="2025_en_2026">
              {UVT_BY_TAX_YEAR["2025_en_2026"].shortLabel}
            </option>
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-agrandir font-bold text-tertiary">
            Tipo de accionista / receptor
          </span>
          <select
            value={recipientType}
            onChange={(e) => {
              setActivePresetId("");
              setRecipientType(e.target.value as DividendRecipientType);
            }}
            className="w-full rounded-xl border border-secondary/30 bg-primary-foreground px-3 py-2 text-sm font-canva-sans text-tertiary"
          >
            <option value="pn_residente">Persona Natural Residente</option>
            <option value="sociedad_nacional">Sociedad Nacional (SAS/SA)</option>
            <option value="no_residente">No Residente Fiscal</option>
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-agrandir font-bold text-tertiary">
            Origen de los dividendos
          </span>
          <select
            value={dividendOrigin}
            onChange={(e) => {
              setActivePresetId("");
              setDividendOrigin(e.target.value as DividendOriginType);
            }}
            className="w-full rounded-xl border border-secondary/30 bg-primary-foreground px-3 py-2 text-sm font-canva-sans text-tertiary"
          >
            <option value="no_gravados">
              No gravados (Art. 49 num 3 · ya pagaron renta)
            </option>
            <option value="gravados">
              Gravados (Art. 49 par. 2 · sin renta previa 35%)
            </option>
            <option value="exterior">
              Dividendos del exterior (acciones / ETFs USD)
            </option>
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-agrandir font-bold text-tertiary">
            Dividendo bruto decretado / recibido (COP)
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={grossDividendInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value) && e.target.value !== "") return;
              setActivePresetId("");
              setGrossDividendInput(convertNumbertoString(e.target.value));
            }}
            className="w-full rounded-xl border border-secondary/30 bg-primary-foreground px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
          <span className="block text-[11px] text-tertiary/70">
            Equivale a {result.grossDividendUvt.toLocaleString("es-CO")} UVT (umbral
            1.090 UVT = {formatCOP(result.zeroWithholdingThresholdCop)})
          </span>
        </label>

        {recipientType === "pn_residente" && (
          <label className="block space-y-1.5">
            <span className="text-xs font-agrandir font-bold text-tertiary">
              Otra renta líquida gravable anual (COP)
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={otherIncomeInput}
              onChange={(e) => {
                if (!validarNumero(e.target.value) && e.target.value !== "")
                  return;
                setActivePresetId("");
                setOtherIncomeInput(convertNumbertoString(e.target.value));
              }}
              className="w-full rounded-xl border border-secondary/30 bg-primary-foreground px-3 py-2 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
            />
            <span className="block text-[11px] text-tertiary/70">
              Salario/honorarios netos que empujan tu tarifa marginal Art. 241
            </span>
          </label>
        )}

        {dividendOrigin === "exterior" && (
          <label className="block space-y-1.5">
            <span className="text-xs font-agrandir font-bold text-tertiary">
              Retención en el exterior (%)
            </span>
            <input
              type="number"
              min={0}
              max={45}
              step="1"
              value={foreignWithholdingPercent}
              onChange={(e) => {
                setActivePresetId("");
                setForeignWithholdingPercent(e.target.value);
              }}
              className="w-full rounded-xl border border-secondary/30 bg-primary-foreground px-3 py-2 text-sm font-canva-sans text-tertiary"
            />
            <span className="block text-[11px] text-tertiary/70">
              Ej. 30% EE. UU. sin tratado o 15% ETFs irlandeses UCITS
            </span>
          </label>
        )}
      </div>

      {/* KPIs principales */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div
          data-testid="dividend-net-pocket"
          className="rounded-2xl border-2 border-secondary/30 bg-primary-foreground p-4"
        >
          <p className="text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            Dividendo neto en tu bolsillo
          </p>
          <p className="mt-1 font-agrandir text-2xl font-bold text-secondary">
            {formatCOP(result.netPocketDividendCop)}
          </p>
          <p className="mt-1 text-xs font-canva-sans text-tertiary/80">
            Carga tributaria efectiva:{" "}
            <strong>{result.effectiveCombinedTaxRatePercent}%</strong>
          </p>
        </div>

        <div
          data-testid="dividend-withholding-source"
          className="rounded-2xl border border-secondary/20 bg-white p-4"
        >
          <p className="text-xs font-agrandir font-bold uppercase tracking-wide text-tertiary/75">
            Retención en la fuente al pago
          </p>
          <p className="mt-1 font-agrandir text-2xl font-bold text-tertiary">
            {formatCOP(result.withholdingAtSourceCop)}
          </p>
          <p className="mt-1 text-xs font-canva-sans text-tertiary/80">
            {result.exceeds1090Uvt
              ? "Supera 1.090 UVT: aplica retención al pago"
              : "Bajo 1.090 UVT: 0% retención si es PN residente no gravado"}
          </p>
        </div>

        <div
          data-testid="dividend-total-tax"
          className="rounded-2xl border border-secondary/20 bg-white p-4"
        >
          <p className="text-xs font-agrandir font-bold uppercase tracking-wide text-tertiary/75">
            Impuesto total combinado
          </p>
          <p className="mt-1 font-agrandir text-2xl font-bold text-tertiary">
            {formatCOP(result.totalCombinedTaxCop)}
          </p>
          <p className="mt-1 text-xs font-canva-sans text-tertiary/80">
            {result.declarationBalanceCop > 0
              ? `Saldo por pagar en renta: ${formatCOP(result.declarationBalanceCop)}`
              : result.declarationBalanceCop < 0
                ? `Saldo a favor en renta: ${formatCOP(Math.abs(result.declarationBalanceCop))}`
                : "Sin saldo adicional pendiente en renta"}
          </p>
        </div>
      </div>

      {/* Desglose paso a paso */}
      <div
        data-testid="dividend-breakdown-box"
        className="mt-5 rounded-2xl border border-secondary/20 bg-primary-foreground/60 p-4 md:p-5"
      >
        <p className="flex items-center gap-1.5 font-agrandir text-sm font-bold text-secondary">
          <Scale className="size-4" />
          Desglose tributario paso a paso
        </p>
        <p className="mt-1 text-xs font-canva-sans text-tertiary/80">
          {result.summaryRuleLabel}
        </p>

        <dl className="mt-3 grid grid-cols-1 gap-x-8 gap-y-2 text-xs font-canva-sans text-tertiary md:grid-cols-2">
          <div className="flex justify-between border-b border-secondary/10 py-1">
            <dt>Dividendo bruto decretado:</dt>
            <dd className="font-bold">{formatCOP(result.grossDividendCop)}</dd>
          </div>
          <div className="flex justify-between border-b border-secondary/10 py-1">
            <dt>Impuesto societario previo 35% (Art. 240):</dt>
            <dd className="font-semibold">{formatCOP(result.corporateTax35Cop)}</dd>
          </div>
          <div className="flex justify-between border-b border-secondary/10 py-1">
            <dt>Impuesto marginal tabla Art. 241 ET:</dt>
            <dd className="font-semibold">{formatCOP(result.marginalArt241TaxCop)}</dd>
          </div>
          <div className="flex justify-between border-b border-secondary/10 py-1">
            <dt>Descuento 19% Art. 254-1 / Crédito exterior:</dt>
            <dd className="font-semibold text-secondary">
              -{" "}
              {formatCOP(
                result.taxCredit19Art254_1Cop + result.foreignTaxCreditAppliedCop,
              )}
            </dd>
          </div>
        </dl>
      </div>

      {/* Rentabilidad del dividendo neto en cuenta EA líder de Sanity vs CDT */}
      <div className="mt-4 rounded-xl border border-secondary/20 bg-white p-4 text-xs font-canva-sans text-tertiary">
        <p className="flex items-center gap-1.5 font-agrandir font-bold text-secondary">
          <Landmark className="size-4" />
          ¿Dónde parquear tu dividendo neto mientras planeas impuestos o reinviertes?
        </p>
        <p className="mt-1">
          Si depositas tus{" "}
          <strong>{formatCOP(result.netPocketDividendCop)}</strong> netos en{" "}
          <strong>{topBank ? topBank.label : "la cuenta EA líder"}</strong> (
          {result.savingsAccountEaPercent.toFixed(2)}% EA, retención del 7%), en
          12 meses ganarías{" "}
          <strong>{formatCOP(result.projected12mSavingsGainCop)}</strong> netos
          con liquidez inmediata, frente a{" "}
          <strong>{formatCOP(result.projected12mCdtGainCop)}</strong> en un CDT
          a 360 días (retención del 4%).
        </p>
      </div>
    </section>
  );
}
