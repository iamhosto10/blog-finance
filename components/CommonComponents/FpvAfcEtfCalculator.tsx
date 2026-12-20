"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Landmark,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  calculateFpvAfcVsEtf,
  FPV_AFC_ETF_PRESETS,
  type FpvAfcEtfPreset,
  type FpvContractType,
  type FpvWithdrawalUse,
} from "@/lib/fpvAfcEtfHelpers";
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

interface FpvAfcEtfCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function FpvAfcEtfCalculator({
  profitability,
}: FpvAfcEtfCalculatorProps) {
  const initialPreset = FPV_AFC_ETF_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initialPreset.id);
  const [incomeInput, setIncomeInput] = useState(
    convertNumbertoString(String(initialPreset.monthlyGrossIncomeCop)),
  );
  const [contractType, setContractType] = useState<FpvContractType>(
    initialPreset.contractType,
  );
  const [contributionInput, setContributionInput] = useState(
    convertNumbertoString(String(initialPreset.monthlyContributionCop)),
  );
  const [yearsInput, setYearsInput] = useState(String(initialPreset.years));
  const [grossReturnInput, setGrossReturnInput] = useState(
    String(initialPreset.expectedGrossReturnEaPercent),
  );
  const [fpvFeeInput, setFpvFeeInput] = useState(
    String(initialPreset.fpvAnnualFeePercent),
  );
  const [afcYieldInput, setAfcYieldInput] = useState(
    String(initialPreset.afcYieldEaPercent),
  );
  const [etfFeeInput, setEtfFeeInput] = useState(
    String(initialPreset.etfAnnualFeePercent),
  );
  const [existingDeductionsInput, setExistingDeductionsInput] = useState(
    convertNumbertoString(String(initialPreset.existingMonthlyDeductionsCop)),
  );
  const [withdrawalUse, setWithdrawalUse] = useState<FpvWithdrawalUse>(
    initialPreset.withdrawalUse,
  );
  const [applyArt36Exemption, setApplyArt36Exemption] = useState(
    initialPreset.applyEtfArt36Exemption,
  );
  const [reinvestTaxSaving, setReinvestTaxSaving] = useState(
    initialPreset.reinvestTaxSaving,
  );
  const [showFullTable, setShowFullTable] = useState(false);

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

  const applyPreset = (preset: FpvAfcEtfPreset) => {
    setActivePresetId(preset.id);
    setIncomeInput(convertNumbertoString(String(preset.monthlyGrossIncomeCop)));
    setContractType(preset.contractType);
    setContributionInput(
      convertNumbertoString(String(preset.monthlyContributionCop)),
    );
    setYearsInput(String(preset.years));
    setGrossReturnInput(String(preset.expectedGrossReturnEaPercent));
    setFpvFeeInput(String(preset.fpvAnnualFeePercent));
    setAfcYieldInput(String(preset.afcYieldEaPercent));
    setEtfFeeInput(String(preset.etfAnnualFeePercent));
    setExistingDeductionsInput(
      convertNumbertoString(String(preset.existingMonthlyDeductionsCop)),
    );
    setWithdrawalUse(preset.withdrawalUse);
    setApplyArt36Exemption(preset.applyEtfArt36Exemption);
    setReinvestTaxSaving(preset.reinvestTaxSaving);
    trackEvent("fpv_afc_etf_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      calculateFpvAfcVsEtf({
        monthlyGrossIncomeCop: parseCopInput(incomeInput),
        contractType,
        monthlyContributionCop: parseCopInput(contributionInput),
        years: Number(yearsInput) || 5,
        expectedGrossReturnEaPercent: Number(grossReturnInput) || 0,
        fpvAnnualFeePercent: Number(fpvFeeInput) || 0,
        afcYieldEaPercent: Number(afcYieldInput) || 0,
        etfAnnualFeePercent: Number(etfFeeInput) || 0,
        existingMonthlyDeductionsCop: parseCopInput(existingDeductionsInput),
        withdrawalUse,
        applyEtfArt36Exemption: applyArt36Exemption,
        reinvestTaxSaving,
        savingsAccountEaPercent: topBankEaPercent,
      }),
    [
      incomeInput,
      contractType,
      contributionInput,
      yearsInput,
      grossReturnInput,
      fpvFeeInput,
      afcYieldInput,
      etfFeeInput,
      existingDeductionsInput,
      withdrawalUse,
      applyArt36Exemption,
      reinvestTaxSaving,
      topBankEaPercent,
    ],
  );

  const tableRows = useMemo(() => {
    if (!result) return [];
    if (showFullTable || result.yearlySeries.length <= 6) {
      return result.yearlySeries;
    }
    return result.yearlySeries.filter(
      (row, idx) =>
        idx === 0 ||
        row.year % 5 === 0 ||
        idx === result.yearlySeries.length - 1,
    );
  }, [result, showFullTable]);

  const winnerMeta = useMemo(() => {
    if (!result) return null;
    if (result.winnerVehicle === "fpv") {
      return {
        title: "Gana el Fondo de Pensión Voluntaria (FPV)",
        subtitle:
          "El ahorro mensual en retención en la fuente supera las comisiones de administración durante este horizonte.",
      };
    }
    if (result.winnerVehicle === "afc") {
      return {
        title: "Gana la Cuenta AFC (Vivienda / Fomento)",
        subtitle:
          "Aprovecha el escudo fiscal Art. 383 sin pagar comisión anual de administración en fondos privados.",
      };
    }
    return {
      title: "Gana el ETF Directo / MGC",
      subtitle:
        "Las comisiones bajas del ETF (y/o el tope global de 1.340 UVT de Ley 2277) superan el beneficio tributario de FPV y AFC.",
    };
  }, [result]);

  return (
    <section
      id="simulador-fpv-afc-etf"
      aria-labelledby="simulador-fpv-afc-etf-titulo"
      className="rounded-3xl border-2 border-secondary/20 bg-tertiary-foreground/85 p-5 md:p-8 flex flex-col gap-6 shadow-sm"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <ShieldCheck className="size-3.5" />
            Ley 2277 · Tope 40% / 1.340 UVT · Art. 383 ET
          </span>
          <h2
            id="simulador-fpv-afc-etf-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            Compara FPV vs. Cuenta AFC vs. ETF Directo en Colombia
          </h2>
          <p className="font-canva-sans text-sm text-tertiary/85 max-w-2xl">
            Descubre cuánto ahorras realmente en retención en la fuente (sin
            sobrepasar el tope de 1.340 UVT anuales) frente al costo compuesto de
            las comisiones de administración.
          </p>
        </div>

        <Link
          href="/calculadoras/calculadora-retencion-y-salario"
          className="inline-flex items-center gap-1.5 text-xs md:text-sm font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary/80 shrink-0"
        >
          Ver nómina y retención Art. 383
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {/* Presets 1-clic */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
          Escenarios típicos:
        </span>
        {FPV_AFC_ETF_PRESETS.map((preset) => (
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
            htmlFor="fpv-income"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Salario bruto mensual (COP)
          </label>
          <input
            id="fpv-income"
            type="text"
            inputMode="numeric"
            value={incomeInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setActivePresetId("custom");
                setIncomeInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="fpv-contract"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Tipo de contrato
          </label>
          <select
            id="fpv-contract"
            value={contractType}
            onChange={(e) => {
              setActivePresetId("custom");
              setContractType(e.target.value as FpvContractType);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="ordinario">Salario ordinario</option>
            <option value="integral">Salario integral (70% IBC)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="fpv-contribution"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Aporte mensual a evaluar (COP)
          </label>
          <input
            id="fpv-contribution"
            type="text"
            inputMode="numeric"
            value={contributionInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setActivePresetId("custom");
                setContributionInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="fpv-years"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Horizonte (años)
          </label>
          <input
            id="fpv-years"
            type="number"
            min={1}
            max={30}
            value={yearsInput}
            onChange={(e) => {
              setActivePresetId("custom");
              setYearsInput(e.target.value);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="fpv-gross-return"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Retorno bruto portafolio (% EA)
          </label>
          <input
            id="fpv-gross-return"
            type="number"
            step="0.1"
            min={0}
            max={25}
            value={grossReturnInput}
            onChange={(e) => {
              setActivePresetId("custom");
              setGrossReturnInput(e.target.value);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="fpv-fee"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Comisión anual FPV (% EA)
          </label>
          <input
            id="fpv-fee"
            type="number"
            step="0.1"
            min={0}
            max={10}
            value={fpvFeeInput}
            onChange={(e) => {
              setActivePresetId("custom");
              setFpvFeeInput(e.target.value);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="afc-yield"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Rentabilidad Cuenta AFC (% EA)
          </label>
          <input
            id="afc-yield"
            type="number"
            step="0.1"
            min={0}
            max={20}
            value={afcYieldInput}
            onChange={(e) => {
              setActivePresetId("custom");
              setAfcYieldInput(e.target.value);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="etf-fee"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            TER / comisión anual ETF (% EA)
          </label>
          <input
            id="etf-fee"
            type="number"
            step="0.05"
            min={0}
            max={5}
            value={etfFeeInput}
            onChange={(e) => {
              setActivePresetId("custom");
              setEtfFeeInput(e.target.value);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Opciones tributarias y destino */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 rounded-2xl border border-secondary/15 bg-background/80 p-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="fpv-existing-deductions"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Otras deducciones mensuales (COP)
          </label>
          <input
            id="fpv-existing-deductions"
            type="text"
            inputMode="numeric"
            value={existingDeductionsInput}
            onChange={(e) => {
              if (validarNumero(e.target.value)) {
                setActivePresetId("custom");
                setExistingDeductionsInput(
                  convertNumbertoString(convertStringtoNumber(e.target.value)),
                );
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <span className="text-[11px] font-canva-sans text-tertiary/70">
            Prepagada, intereses vivienda o dependientes ya usados.
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="fpv-withdrawal-use"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Destino del retiro (FPV / AFC)
          </label>
          <select
            id="fpv-withdrawal-use"
            value={withdrawalUse}
            onChange={(e) => {
              setActivePresetId("custom");
              setWithdrawalUse(e.target.value as FpvWithdrawalUse);
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="vivienda_o_10_anos">
              Vivienda o permanencia ≥ 10 años (exento)
            </option>
            <option value="retiro_anticipado_sin_requisito">
              Retiro anticipado sin requisito (devuelve retención)
            </option>
          </select>
        </div>

        <label className="flex items-start gap-2.5 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={reinvestTaxSaving}
            onChange={(e) => {
              setActivePresetId("custom");
              setReinvestTaxSaving(e.target.checked);
            }}
            className="mt-1 size-4 accent-secondary"
          />
          <span className="text-xs font-canva-sans text-tertiary/90">
            <strong>Reinvertir ahorro en retención</strong> dentro del mismo
            FPV/AFC (mismo esfuerzo de bolsillo que el ETF).
          </span>
        </label>

        <label className="flex items-start gap-2.5 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={applyArt36Exemption}
            onChange={(e) => {
              setActivePresetId("custom");
              setApplyArt36Exemption(e.target.checked);
            }}
            className="mt-1 size-4 accent-secondary"
          />
          <span className="text-xs font-canva-sans text-tertiary/90">
            <strong>Exención Art. 36-1 ET</strong> en ETF local (MGC/BVC) o 15%
            ganancia ocasional al vender si está desmarcado.
          </span>
        </label>
      </div>

      {/* Resultados */}
      {result && winnerMeta && (
        <div className="space-y-5">
          {/* Alerta tope Ley 2277 o ganador */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div
              data-testid="fpv-verdict"
              className="rounded-2xl border-2 border-primary bg-primary/15 p-4 md:p-5 flex items-start gap-3"
            >
              <CheckCircle2 className="size-6 text-secondary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-agrandir font-bold text-base md:text-lg text-secondary">
                  {winnerMeta.title}
                </p>
                <p className="font-canva-sans text-sm text-tertiary/90">
                  {winnerMeta.subtitle}
                </p>
                {result.breakevenFeeYearForFpvVsEtf !== null && (
                  <p className="text-xs font-canva-sans font-semibold text-secondary pt-1">
                    Punto de cruce de comisiones: a partir del año{" "}
                    {result.breakevenFeeYearForFpvVsEtf}, el ETF directo supera
                    al FPV gracias a su menor comisión anual.
                  </p>
                )}
              </div>
            </div>

            <div
              className={`rounded-2xl border p-4 md:p-5 flex items-start gap-3 ${
                result.taxCapSaturated
                  ? "border-amber-400 bg-amber-50"
                  : "border-secondary/20 bg-background"
              }`}
            >
              {result.taxCapSaturated ? (
                <AlertTriangle className="size-6 text-amber-700 shrink-0 mt-0.5" />
              ) : (
                <Landmark className="size-6 text-secondary shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <p
                  data-testid="fpv-tax-saving"
                  className="font-agrandir font-bold text-sm md:text-base text-secondary"
                >
                  Ahorro mensual en retención:{" "}
                  {formatCOP(result.monthlyTaxSavingCop)}{" "}
                  <span className="text-xs font-semibold text-tertiary/75">
                    ({result.effectiveMarginalReliefRatePercent}% del aporte)
                  </span>
                </p>
                <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
                  Retención base:{" "}
                  <strong>{formatCOP(result.baselineWithholdingCop)}</strong> →
                  con FPV/AFC:{" "}
                  <strong>{formatCOP(result.withholdingWithBenefitCop)}</strong>
                  . Cupo libre mensual en tope 40% / 1.340 UVT:{" "}
                  <strong>
                    {formatCOP(result.monthlyTaxCapRemainingBeforeContributionCop)}
                  </strong>
                  .
                </p>
                {result.taxCapSaturated && (
                  <p className="text-xs font-canva-sans font-semibold text-amber-800">
                    ¡Ojo! Tu tope global de Ley 2277 (40% o 1.340 UVT anuales) ya
                    está saturado o tu salario está debajo de 95 UVT gravables:
                    este aporte no te reduce retención hoy.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 3 Tarjetas de comparación */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[result.fpv, result.afc, result.etfDirect].map((item) => {
              const isWinner = item.vehicle === result.winnerVehicle;
              return (
                <div
                  key={item.vehicle}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                    isWinner
                      ? "border-2 border-secondary bg-background shadow-sm"
                      : "border-secondary/20 bg-background/85"
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-agrandir font-bold text-sm text-secondary">
                        {item.label}
                      </span>
                      {isWinner && (
                        <span className="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-agrandir font-bold uppercase text-secondary">
                          Mayor neto
                        </span>
                      )}
                    </div>
                    <p className="font-agrandir font-bold text-2xl text-secondary">
                      {formatCOP(item.netFinalValueCop)}
                    </p>
                    <p className="text-xs font-canva-sans text-tertiary/80">
                      Ganancia neta sobre bolsillo:{" "}
                      <strong className="text-secondary">
                        {formatCOP(item.netGainAfterOutOfPocketCop)}
                      </strong>
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 gap-x-2 gap-y-1.5 border-t border-secondary/10 pt-3 text-xs font-canva-sans">
                    <dt className="text-tertiary/75">Tasa neta anual:</dt>
                    <dd className="text-right font-semibold text-tertiary">
                      {item.netAnnualReturnEaPercent}% EA
                    </dd>
                    <dt className="text-tertiary/75">Salido de bolsillo:</dt>
                    <dd className="text-right font-semibold text-tertiary">
                      {formatCOP(item.totalOutOfPocketCop)}
                    </dd>
                    <dt className="text-tertiary/75">Costo comisiones:</dt>
                    <dd className="text-right font-semibold text-tertiary">
                      {formatCOP(item.totalAdminFeesDragCop)}
                    </dd>
                    <dt className="text-tertiary/75">Impuesto / conting.:</dt>
                    <dd className="text-right font-semibold text-tertiary">
                      {formatCOP(item.exitTaxOrContingencyCop)}
                    </dd>
                  </dl>
                </div>
              );
            })}
          </div>

          {/* Benchmark cuenta remunerada en vivo + puentes */}
          <div className="rounded-2xl border border-secondary/15 bg-background/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <TrendingUp className="size-5 text-secondary shrink-0 mt-0.5" />
              <div className="text-xs md:text-sm font-canva-sans text-tertiary/90">
                Referencia líquida en Colombia (
                <strong>
                  {topBank
                    ? `${topBank.label} al ${topBank.topRateLabel} EA`
                    : "Cuenta remunerada 9,5% EA"}
                </strong>
                , tras 7% de retención):{" "}
                <strong className="text-secondary">
                  {formatCOP(result.savingsBenchmarkNetCop)}
                </strong>{" "}
                en {result.years} {result.years === 1 ? "año" : "años"}.
              </div>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/calculadoras/inversion-etfs-colombia"
                className="inline-flex items-center gap-1 text-xs font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4"
              >
                Simular ETFs en USD vs. MGC
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href="/calculadoras/gastos-notariales-y-escrituracion"
                className="inline-flex items-center gap-1 text-xs font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4"
              >
                ¿Ahorras para vivienda? Ver cierre
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>

          {/* Tabla evolutiva */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-agrandir font-bold text-sm md:text-base text-secondary">
                Evolución del patrimonio neto por año
              </h3>
              {result.yearlySeries.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowFullTable((prev) => !prev)}
                  className="text-xs font-agrandir font-bold text-secondary underline decoration-primary underline-offset-4 cursor-pointer"
                >
                  {showFullTable
                    ? "Ver hitos clave"
                    : `Ver todos los ${result.yearlySeries.length} años`}
                </button>
              )}
            </div>
            <div className="overflow-x-auto rounded-2xl border border-secondary/15 bg-background">
              <table className="w-full text-left text-xs md:text-sm font-canva-sans">
                <thead className="bg-secondary/5 text-secondary font-agrandir font-bold">
                  <tr>
                    <th className="px-3 py-2.5">Año</th>
                    <th className="px-3 py-2.5">Bolsillo acumulado</th>
                    <th className="px-3 py-2.5">FPV neto</th>
                    <th className="px-3 py-2.5">Cuenta AFC neta</th>
                    <th className="px-3 py-2.5">ETF Directo neto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-secondary/10">
                  {tableRows.map((row) => (
                    <tr key={row.year} className="hover:bg-primary/5">
                      <td className="px-3 py-2 font-semibold text-secondary">
                        Año {row.year}
                      </td>
                      <td className="px-3 py-2 text-tertiary/80">
                        {formatCOP(row.outOfPocketCop)}
                      </td>
                      <td className="px-3 py-2 font-semibold text-tertiary">
                        {formatCOP(row.fpvNetCop)}
                      </td>
                      <td className="px-3 py-2 font-semibold text-tertiary">
                        {formatCOP(row.afcNetCop)}
                      </td>
                      <td className="px-3 py-2 font-semibold text-secondary">
                        {formatCOP(row.etfNetCop)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
