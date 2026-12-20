"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  DollarSign,
  Globe2,
  Landmark,
  TrendingUp,
} from "lucide-react";
import {
  calculateEtfInvestmentComparison,
  DEFAULT_ETF_TRM_COP,
  ETF_INVESTMENT_PRESETS,
} from "@/lib/etfInvestmentHelpers";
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

interface EtfInvestmentCalculatorProps {
  initialTrmCop?: number;
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function EtfInvestmentCalculator({
  initialTrmCop,
  profitability,
}: EtfInvestmentCalculatorProps) {
  const initialPreset = ETF_INVESTMENT_PRESETS[0];
  const resolvedTrm =
    Number.isFinite(initialTrmCop) && (initialTrmCop ?? 0) > 500
      ? Math.round(initialTrmCop!)
      : DEFAULT_ETF_TRM_COP;

  const [initialInput, setInitialInput] = useState(
    convertNumbertoString(String(initialPreset.initialInvestmentCop)),
  );
  const [monthlyInput, setMonthlyInput] = useState(
    convertNumbertoString(String(initialPreset.monthlyContributionCop)),
  );
  const [yearsInput, setYearsInput] = useState(String(initialPreset.years));
  const [usdReturnInput, setUsdReturnInput] = useState(
    String(initialPreset.expectedAnnualUsdReturnPercent),
  );
  const [dividendYieldInput, setDividendYieldInput] = useState(
    String(initialPreset.dividendYieldPercent),
  );
  const [terInput, setTerInput] = useState(
    String(initialPreset.etfExpenseRatioPercent),
  );
  const [trmInput, setTrmInput] = useState(
    convertNumbertoString(String(resolvedTrm)),
  );
  const [trmDevalInput, setTrmDevalInput] = useState(
    String(initialPreset.annualTrmDevaluationPercent),
  );
  const [inflationInput, setInflationInput] = useState("5.0");
  const [fxSpreadInput, setFxSpreadInput] = useState(
    String(initialPreset.foreignFxSpreadPercent),
  );
  const [foreignFeeInput, setForeignFeeInput] = useState(
    String(initialPreset.foreignBrokerFeePercent),
  );
  const [dividendTaxInput, setDividendTaxInput] = useState(
    String(initialPreset.foreignDividendTaxPercent),
  );
  const [capGainsTaxInput, setCapGainsTaxInput] = useState(
    String(initialPreset.foreignCapitalGainsTaxPercent),
  );
  const [localFeeInput, setLocalFeeInput] = useState(
    String(initialPreset.localBrokerFeePercent),
  );
  const [applyArt36Exemption, setApplyArt36Exemption] = useState(
    initialPreset.applyLocalArt36Exemption,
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

  const result = useMemo(
    () =>
      calculateEtfInvestmentComparison({
        initialInvestmentCop: parseCopInput(initialInput),
        monthlyContributionCop: parseCopInput(monthlyInput),
        years: Number(yearsInput) || 10,
        expectedAnnualUsdReturnPercent: Number(usdReturnInput) || 0,
        dividendYieldPercent: Number(dividendYieldInput) || 0,
        etfExpenseRatioPercent: Number(terInput) || 0,
        trmCop: parseCopInput(trmInput) || resolvedTrm,
        annualTrmDevaluationPercent: Number(trmDevalInput) || 0,
        annualColombiaInflationPercent: Number(inflationInput) || 0,
        foreignFxSpreadPercent: Number(fxSpreadInput) || 0,
        foreignBrokerFeePercent: Number(foreignFeeInput) || 0,
        foreignDividendTaxPercent: Number(dividendTaxInput) || 0,
        foreignCapitalGainsTaxPercent: Number(capGainsTaxInput) || 0,
        localBrokerFeePercent: Number(localFeeInput) || 0,
        applyLocalArt36Exemption: applyArt36Exemption,
        localAccountEaPercent: topBankEaPercent,
      }),
    [
      initialInput,
      monthlyInput,
      yearsInput,
      usdReturnInput,
      dividendYieldInput,
      terInput,
      trmInput,
      resolvedTrm,
      trmDevalInput,
      inflationInput,
      fxSpreadInput,
      foreignFeeInput,
      dividendTaxInput,
      capGainsTaxInput,
      localFeeInput,
      applyArt36Exemption,
      topBankEaPercent,
    ],
  );

  function trackInteract(action: string, extra?: Record<string, unknown>) {
    trackEvent("etf_investment_interact", {
      action,
      years: Number(yearsInput) || 10,
      winner_channel: result?.winnerChannel ?? "local_mgc",
      best_net_cop: Math.max(
        result?.foreignBroker.netValueCop ?? 0,
        result?.localMgc.netValueCop ?? 0,
      ),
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
    const preset = ETF_INVESTMENT_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setInitialInput(convertNumbertoString(String(preset.initialInvestmentCop)));
    setMonthlyInput(
      convertNumbertoString(String(preset.monthlyContributionCop)),
    );
    setYearsInput(String(preset.years));
    setUsdReturnInput(String(preset.expectedAnnualUsdReturnPercent));
    setDividendYieldInput(String(preset.dividendYieldPercent));
    setTerInput(String(preset.etfExpenseRatioPercent));
    setTrmDevalInput(String(preset.annualTrmDevaluationPercent));
    setFxSpreadInput(String(preset.foreignFxSpreadPercent));
    setForeignFeeInput(String(preset.foreignBrokerFeePercent));
    setDividendTaxInput(String(preset.foreignDividendTaxPercent));
    setCapGainsTaxInput(String(preset.foreignCapitalGainsTaxPercent));
    setLocalFeeInput(String(preset.localBrokerFeePercent));
    setApplyArt36Exemption(preset.applyLocalArt36Exemption);
    trackInteract("apply_preset", { preset_id: presetId });
  }

  const displayedRows = result
    ? showFullTable
      ? result.yearlySeries
      : result.yearlySeries.filter(
          (row) =>
            row.year === 1 ||
            row.year % 5 === 0 ||
            row.year === result.years,
        )
    : [];

  return (
    <section
      id="simulador-etfs"
      aria-labelledby="simulador-etfs-titulo"
      className="rounded-2xl border-2 border-secondary/20 bg-primary-foreground p-5 md:p-7 shadow-md space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <Globe2 className="size-3.5" />
            ETFs &amp; S&amp;P 500 desde Colombia · TRM &amp; Tributación
          </span>
          <h2
            id="simulador-etfs-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            Bróker Exterior en USD vs. MGC Colombia vs. Cuenta Remunerada
          </h2>
        </div>

        {topBank && (
          <div className="rounded-xl border border-secondary/20 bg-white px-3.5 py-2 text-xs font-canva-sans text-tertiary shrink-0">
            Referencia local:{" "}
            <strong className="text-secondary">
              {topBank.label} ({topBank.topRateLabel})
            </strong>
          </div>
        )}
      </div>

      {/* Presets 1-clic */}
      <div className="space-y-2">
        <p className="text-xs font-agrandir font-bold uppercase tracking-wide text-tertiary/80">
          Estrategias típicas desde Colombia:
        </p>
        <div className="flex flex-wrap gap-2">
          {ETF_INVESTMENT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="rounded-xl border border-secondary/25 bg-white px-3 py-1.5 text-xs font-agrandir font-bold text-secondary hover:border-secondary hover:bg-primary/20 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="etf-initial-cop"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Capital inicial (COP)
          </label>
          <input
            id="etf-initial-cop"
            type="text"
            inputMode="numeric"
            value={initialInput}
            onChange={(e) =>
              handleCopChange(e.target.value, setInitialInput, "edit_initial")
            }
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="etf-monthly-cop"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Aporte mensual (COP)
          </label>
          <input
            id="etf-monthly-cop"
            type="text"
            inputMode="numeric"
            value={monthlyInput}
            onChange={(e) =>
              handleCopChange(e.target.value, setMonthlyInput, "edit_monthly")
            }
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="etf-years-input"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Horizonte (años) y retorno USD (%/año)
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              id="etf-years-input"
              type="number"
              min={1}
              max={35}
              value={yearsInput}
              onChange={(e) => {
                setYearsInput(e.target.value);
                trackInteract("edit_years");
              }}
              aria-label="Horizonte en años"
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            <input
              type="number"
              step="0.5"
              min={0}
              max={25}
              value={usdReturnInput}
              onChange={(e) => {
                setUsdReturnInput(e.target.value);
                trackInteract("edit_usd_return");
              }}
              aria-label="Retorno anual esperado en USD"
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
          </div>
          <p className="text-[11px] font-canva-sans text-tertiary/80">
            Dividendo incluido: {dividendYieldInput}% · TER: {terInput}%
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="etf-trm-input"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            TRM hoy (COP/USD) y variación anual (%)
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              id="etf-trm-input"
              type="text"
              inputMode="numeric"
              value={trmInput}
              onChange={(e) =>
                handleCopChange(e.target.value, setTrmInput, "edit_trm")
              }
              aria-label="TRM actual"
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            <input
              type="number"
              step="0.5"
              min={-10}
              max={15}
              value={trmDevalInput}
              onChange={(e) => {
                setTrmDevalInput(e.target.value);
                trackInteract("edit_trm_deval");
              }}
              aria-label="Devaluación anual proyectada COP frente a USD"
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
          </div>
          <p className="text-[11px] font-canva-sans text-tertiary/80">
            TRM proyectada año {yearsInput}:{" "}
            {result ? formatCOP(result.finalProjectedTrmCop) : "$0"}
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="etf-dividend-tax"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Retención dividendos &amp; ganancia ocasional
          </label>
          <div className="grid grid-cols-2 gap-2">
            <select
              id="etf-dividend-tax"
              value={dividendTaxInput}
              onChange={(e) => {
                setDividendTaxInput(e.target.value);
                trackInteract("edit_dividend_tax");
              }}
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            >
              <option value="15">15% (UCITS Irlanda)</option>
              <option value="30">30% (EE. UU. W-8BEN)</option>
            </select>
            <select
              aria-label="Impuesto ganancia al vender exterior"
              value={capGainsTaxInput}
              onChange={(e) => {
                setCapGainsTaxInput(e.target.value);
                trackInteract("edit_cap_gains_tax");
              }}
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            >
              <option value="15">15% (&gt;2 años)</option>
              <option value="0">0% (sin venta)</option>
              <option value="28">28% (&lt;2 años est.)</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="etf-fx-spread"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Spread envío exterior (%) y comisión MGC (%)
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              id="etf-fx-spread"
              type="number"
              step="0.1"
              min={0}
              max={8}
              value={fxSpreadInput}
              onChange={(e) => {
                setFxSpreadInput(e.target.value);
                trackInteract("edit_fx_spread");
              }}
              aria-label="Spread cambiario envío exterior"
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            <input
              type="number"
              step="0.05"
              min={0}
              max={5}
              value={localFeeInput}
              onChange={(e) => {
                setLocalFeeInput(e.target.value);
                trackInteract("edit_local_fee");
              }}
              aria-label="Comisión plataforma local MGC"
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
          </div>
          <p className="text-[11px] font-canva-sans text-tertiary/80">
            Inflación IPC estimada: {inflationInput}% anual
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-sm font-canva-sans text-secondary cursor-pointer">
          <input
            type="checkbox"
            checked={applyArt36Exemption}
            onChange={(e) => {
              setApplyArt36Exemption(e.target.checked);
              trackInteract("toggle_art36_exemption", {
                enabled: e.target.checked,
              });
            }}
            className="h-4 w-4 rounded border-quaternary text-secondary focus:ring-secondary"
          />
          <span>
            Aplicar exención Art. 36-1 ET en acciones/ETFs listados en BVC/MGC
            (0% ganancia ocasional al vender en bolsa local)
          </span>
        </label>

        <div className="flex items-center gap-2 text-xs font-canva-sans text-tertiary">
          <label htmlFor="etf-inflation-input">IPC anual (%):</label>
          <input
            id="etf-inflation-input"
            type="number"
            step="0.5"
            min={0}
            max={20}
            value={inflationInput}
            onChange={(e) => {
              setInflationInput(e.target.value);
              trackInteract("edit_inflation");
            }}
            className="w-20 rounded-lg border border-quaternary bg-white px-2 py-1 text-xs text-secondary"
          />
        </div>
      </div>

      {result && (
        <div className="space-y-5">
          {/* Veredicto */}
          <div
            data-testid="etf-verdict"
            className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 flex items-start gap-3 text-emerald-950"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700" />
            <div className="text-sm font-canva-sans space-y-1">
              {result.winnerChannel === "local_mgc" && (
                <p>
                  <strong>Lidera Plataforma Local / MGC (BVC):</strong> proyecta{" "}
                  <strong>{formatCOP(result.localMgc.netValueCop)}</strong>{" "}
                  netos en {result.years} años (supera en{" "}
                  <strong>{formatCOP(result.mgcVsForeignDiffCop)}</strong> al
                  bróker exterior gracias a la exención del Art. 36-1 ET y menor
                  fricción cambiaria) y supera en{" "}
                  <strong>{formatCOP(result.etfVsSavingsDiffCop)}</strong> a una
                  cuenta remunerada local.
                </p>
              )}
              {result.winnerChannel === "foreign_broker" && (
                <p>
                  <strong>Lidera Bróker Internacional en USD:</strong> proyecta{" "}
                  <strong>{formatCOP(result.foreignBroker.netValueCop)}</strong>{" "}
                  ({result.foreignBroker.netValueUsd?.toLocaleString("en-US")}{" "}
                  USD) en {result.years} años, superando en{" "}
                  <strong>{formatCOP(result.etfVsSavingsDiffCop)}</strong> a una
                  cuenta remunerada local.
                </p>
              )}
              {result.winnerChannel === "savings_account" && (
                <p>
                  <strong>
                    En este escenario corto lidera Cuenta Remunerada EA:
                  </strong>{" "}
                  con una tasa neta de{" "}
                  <strong>{result.savingsAccountNetEaPercent}% EA</strong> sin
                  costos de entrada ni impuestos de salida, proyecta{" "}
                  <strong>
                    {formatCOP(result.savingsAccount.netValueCop)}
                  </strong>{" "}
                  libres de volatilidad cambiaria.
                </p>
              )}
              <p className="text-xs opacity-90">
                Total aportado en {result.years} años:{" "}
                <strong>{formatCOP(result.totalContributedCop)}</strong> · TRM
                estimada al cierre:{" "}
                <strong>{formatCOP(result.finalProjectedTrmCop)}</strong>.
              </p>
            </div>
          </div>

          {/* 3 tarjetas comparativas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border-2 border-secondary/35 bg-white p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                  MGC / Bróker Local (COP)
                </span>
                <span className="text-[11px] font-agrandir font-bold px-2 py-0.5 rounded-full bg-primary/30 text-secondary">
                  {applyArt36Exemption ? "Art. 36-1 ET" : "Con imp. salida"}
                </span>
              </div>
              <p
                data-testid="etf-local-mgc-net"
                className="text-2xl font-agrandir font-bold text-secondary"
              >
                {formatCOP(result.localMgc.netValueCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Ganancia neta: <strong>{formatCOP(result.localMgc.netGainCop)}</strong>
                <br />
                Poder adquisitivo hoy:{" "}
                <strong>
                  {formatCOP(result.localMgc.realPurchasingPowerCop)}
                </strong>
              </p>
            </div>

            <div className="rounded-xl border border-quaternary bg-white p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-agrandir font-bold uppercase text-tertiary">
                  Bróker Exterior (USD)
                </span>
                <span className="text-[11px] font-agrandir font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {result.foreignBroker.netValueUsd?.toLocaleString("en-US")}{" "}
                  USD
                </span>
              </div>
              <p
                data-testid="etf-foreign-net"
                className="text-2xl font-agrandir font-bold text-secondary"
              >
                {formatCOP(result.foreignBroker.netValueCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Comisiones FX + bróker:{" "}
                {formatCOP(result.foreignBroker.totalFeesCop)} · Impuesto salida:{" "}
                {formatCOP(result.foreignBroker.estimatedExitTaxCop)}
              </p>
            </div>

            <div className="rounded-xl border border-quaternary bg-white p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-agrandir font-bold uppercase text-tertiary">
                  Cuenta Remunerada EA
                </span>
                <span className="text-[11px] font-agrandir font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {result.savingsAccountNetEaPercent}% EA neto
                </span>
              </div>
              <p
                data-testid="etf-savings-net"
                className="text-2xl font-agrandir font-bold text-secondary"
              >
                {formatCOP(result.savingsAccount.netValueCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Ganancia neta:{" "}
                <strong>{formatCOP(result.savingsAccount.netGainCop)}</strong>
                <br />
                Poder adquisitivo hoy:{" "}
                <strong>
                  {formatCOP(result.savingsAccount.realPurchasingPowerCop)}
                </strong>
              </p>
            </div>
          </div>

          {/* Tabla año a año */}
          <div className="rounded-xl border border-quaternary bg-white p-4 md:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-agrandir font-bold text-base text-secondary flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Proyección año a año (neto en COP)
              </h3>
              {result.yearlySeries.length > 4 && (
                <button
                  type="button"
                  onClick={() => setShowFullTable((prev) => !prev)}
                  className="text-xs font-agrandir font-bold text-secondary underline cursor-pointer"
                >
                  {showFullTable
                    ? "Ver hitos clave"
                    : `Ver todos los ${result.yearlySeries.length} años`}
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs md:text-sm font-canva-sans border-collapse">
                <thead>
                  <tr className="border-b border-quaternary text-tertiary">
                    <th className="py-2 pr-3 font-agrandir">Año</th>
                    <th className="py-2 px-3 font-agrandir">TRM est.</th>
                    <th className="py-2 px-3 font-agrandir">Aportado</th>
                    <th className="py-2 px-3 font-agrandir">MGC Local</th>
                    <th className="py-2 px-3 font-agrandir">Bróker USD</th>
                    <th className="py-2 pl-3 font-agrandir">Cuenta EA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-quaternary/60 text-secondary">
                  {displayedRows.map((row) => (
                    <tr key={row.year}>
                      <td className="py-2 pr-3 font-bold">Año {row.year}</td>
                      <td className="py-2 px-3">
                        {formatCOP(row.projectedTrmCop)}
                      </td>
                      <td className="py-2 px-3">
                        {formatCOP(row.contributedCop)}
                      </td>
                      <td className="py-2 px-3 font-semibold">
                        {formatCOP(row.localMgcNetCop)}
                      </td>
                      <td className="py-2 px-3">
                        {formatCOP(row.foreignNetCop)}
                      </td>
                      <td className="py-2 pl-3">
                        {formatCOP(row.savingsNetCop)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Puentes de conversión */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-secondary/20 bg-white p-4">
            <div className="flex flex-wrap gap-3 text-xs md:text-sm font-agrandir font-bold">
              <Link
                href="/calculadoras/simulador-de-inversion"
                className="inline-flex items-center gap-1.5 text-secondary hover:underline"
              >
                <Landmark className="w-4 h-4" />
                Simulador general de inversión
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/calculadoras/conversor-dolares"
                className="inline-flex items-center gap-1.5 text-secondary hover:underline"
              >
                <DollarSign className="w-4 h-4" />
                Ver TRM y sobrecosto USD
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <Link
              href="/recursos#diagnostico-financiero-1a1"
              onClick={() =>
                trackEvent("product_cta_click", {
                  product_id: "diagnostico-financiero-1a1",
                  source: "etf_calculator_bridge",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
            >
              Estructurar portafolio en Diagnóstico 1-a-1
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
