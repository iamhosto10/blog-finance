"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Landmark,
  Layers,
  ShieldCheck,
} from "lucide-react";
import {
  calculateCdtLadder,
  CDT_LADDER_PRESETS,
  type CdtLadderPreset,
} from "@/lib/cdtLadderHelpers";
import { FOGAFIN_COVERAGE_LIMIT_COP } from "@/lib/emergencyFundFogafin";
import { trackEvent } from "@/lib/gtag";
import type { ProfitabilityBankKey } from "@/lib/profitabilityCopy";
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

interface CdtLadderCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function CdtLadderCalculator({
  profitability,
}: CdtLadderCalculatorProps) {
  const initialPreset = CDT_LADDER_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initialPreset.id);
  const [capitalInput, setCapitalInput] = useState(
    convertNumbertoString(String(initialPreset.capitalCop)),
  );
  const [horizonMonths, setHorizonMonths] = useState<12 | 24 | 36>(
    initialPreset.horizonMonths,
  );
  const [liquidShare, setLiquidShare] = useState(
    String(initialPreset.liquidSharePercent),
  );
  const [cdt90Share, setCdt90Share] = useState(
    String(initialPreset.cdt90SharePercent),
  );
  const [cdt180Share, setCdt180Share] = useState(
    String(initialPreset.cdt180SharePercent),
  );
  const [cdt360Share, setCdt360Share] = useState(
    String(initialPreset.cdt360SharePercent),
  );
  const [cdt90Ea, setCdt90Ea] = useState(String(initialPreset.cdt90EaPercent));
  const [cdt180Ea, setCdt180Ea] = useState(
    String(initialPreset.cdt180EaPercent),
  );
  const [cdt360Ea, setCdt360Ea] = useState(
    String(initialPreset.cdt360EaPercent),
  );
  const [reinvestAt360, setReinvestAt360] = useState(
    initialPreset.reinvestMaturedCdtsAt360Rate,
  );
  const [applyAccountGmf, setApplyAccountGmf] = useState(false);
  const [applyCdtGmf, setApplyCdtGmf] = useState(false);
  const [selectedBankKey, setSelectedBankKey] = useState<
    ProfitabilityBankKey | undefined
  >(undefined);

  const availableBanks = useMemo(
    () =>
      rankProfitabilityBanks({
        profitability,
        capitalCop: 20_000_000,
        months: 12,
        applyGmf4x1000: false,
      }),
    [profitability],
  );

  const applyPreset = (preset: CdtLadderPreset) => {
    setActivePresetId(preset.id);
    setCapitalInput(convertNumbertoString(String(preset.capitalCop)));
    setHorizonMonths(preset.horizonMonths);
    setLiquidShare(String(preset.liquidSharePercent));
    setCdt90Share(String(preset.cdt90SharePercent));
    setCdt180Share(String(preset.cdt180SharePercent));
    setCdt360Share(String(preset.cdt360SharePercent));
    setCdt90Ea(String(preset.cdt90EaPercent));
    setCdt180Ea(String(preset.cdt180EaPercent));
    setCdt360Ea(String(preset.cdt360EaPercent));
    setReinvestAt360(preset.reinvestMaturedCdtsAt360Rate);
    trackEvent("cdt_ladder_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      calculateCdtLadder({
        profitability,
        capitalCop: parseCopInput(capitalInput),
        horizonMonths,
        liquidSharePercent: Number(liquidShare) || 0,
        cdt90SharePercent: Number(cdt90Share) || 0,
        cdt180SharePercent: Number(cdt180Share) || 0,
        cdt360SharePercent: Number(cdt360Share) || 0,
        cdt90EaPercent: Number(cdt90Ea) || 0,
        cdt180EaPercent: Number(cdt180Ea) || 0,
        cdt360EaPercent: Number(cdt360Ea) || 0,
        reinvestMaturedCdtsAt360Rate: reinvestAt360,
        bankKey: selectedBankKey,
        applyAccountGmf4x1000: applyAccountGmf,
        applyCdtGmf4x1000: applyCdtGmf,
      }),
    [
      profitability,
      capitalInput,
      horizonMonths,
      liquidShare,
      cdt90Share,
      cdt180Share,
      cdt360Share,
      cdt90Ea,
      cdt180Ea,
      cdt360Ea,
      reinvestAt360,
      selectedBankKey,
      applyAccountGmf,
      applyCdtGmf,
    ],
  );

  const shareTotal =
    (Number(liquidShare) || 0) +
    (Number(cdt90Share) || 0) +
    (Number(cdt180Share) || 0) +
    (Number(cdt360Share) || 0);

  return (
    <section
      aria-labelledby="simulador-cdt-escalera-titulo"
      className="rounded-2xl border border-secondary/20 bg-white p-5 md:p-7 shadow-sm space-y-6"
    >
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
          <Layers className="size-3.5" />
          Escalera de CDTs + Cajita Remunerada EA (En vivo)
        </span>
        <h2
          id="simulador-cdt-escalera-titulo"
          className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
        >
          Simula tu Escalera de CDTs (90, 180 y 360 días) vs. Cuenta Remunerada
        </h2>
        <p className="font-canva-sans text-sm text-tertiary/85">
          Combina disponibilidad inmediata en{" "}
          <strong>{result?.selectedBank.label ?? "cuenta remunerada EA"}</strong>{" "}
          (retención 7%) con peldaños de CDT a 90, 180 y 360 días (retención
          4%) para liberar liquidez cada trimestre sin sacrificar tasa larga.
        </p>
      </div>

      {/* Presets 1-clic */}
      <div className="flex flex-wrap gap-2">
        {CDT_LADDER_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-agrandir font-bold transition-colors cursor-pointer border ${
                isActive
                  ? "bg-secondary text-white border-secondary"
                  : "bg-primary-foreground text-secondary border-secondary/25 hover:bg-primary/20"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Controles principales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block space-y-1">
          <span className="text-xs font-canva-sans font-semibold text-tertiary/85">
            Capital total a invertir (COP)
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={capitalInput}
            onChange={(e) => {
              const clean = convertStringtoNumber(e.target.value);
              if (clean === "" || validarNumero(clean)) {
                setActivePresetId("custom");
                setCapitalInput(
                  clean === "" ? "" : convertNumbertoString(clean),
                );
              }
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-canva-sans font-semibold text-tertiary/85">
            Horizonte de comparación
          </span>
          <select
            value={horizonMonths}
            onChange={(e) => {
              setActivePresetId("custom");
              setHorizonMonths(Number(e.target.value) as 12 | 24 | 36);
              trackEvent("cdt_ladder_interact", {
                action: "horizon",
                months: Number(e.target.value),
              });
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value={12}>12 meses (1 año)</option>
            <option value={24}>24 meses (2 años)</option>
            <option value={36}>36 meses (3 años)</option>
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-canva-sans font-semibold text-tertiary/85">
            Cuenta remunerada de referencia (Sanity)
          </span>
          <select
            value={result?.selectedBank.key ?? selectedBankKey ?? ""}
            onChange={(e) => {
              setSelectedBankKey(e.target.value as ProfitabilityBankKey);
              trackEvent("cdt_ladder_interact", {
                action: "bank_select",
                bank: e.target.value,
              });
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {availableBanks.map((bank) => (
              <option key={bank.key} value={bank.key}>
                {bank.label} ({bank.topRateLabel})
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Reparto % y Tasas CDT */}
      <div className="rounded-xl border border-secondary/20 bg-primary-foreground/55 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-agrandir font-bold text-sm md:text-base text-secondary">
            Distribución entre Cajita y Peldaños CDT (suma actual:{" "}
            {shareTotal}%)
          </h3>
          {shareTotal !== 100 && (
            <span className="text-xs font-canva-sans text-amber-800">
              Se normaliza proporcionalmente a 100% en el cálculo.
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-secondary/15 bg-white p-3 space-y-2">
            <p className="font-agrandir font-bold text-xs text-secondary">
              Cajita líquida (0 días)
            </p>
            <label className="block space-y-1">
              <span className="text-[11px] font-canva-sans text-tertiary/75">
                % del capital
              </span>
              <input
                type="number"
                min="0"
                max="100"
                value={liquidShare}
                onChange={(e) => {
                  setActivePresetId("custom");
                  setLiquidShare(e.target.value);
                }}
                className="w-full rounded-lg border border-secondary/20 px-2.5 py-1.5 text-sm font-canva-sans"
              />
            </label>
            <p className="text-[11px] font-canva-sans text-tertiary/75">
              Tasa EA en vivo:{" "}
              <strong>{result?.selectedBank.topRateLabel ?? "N/D"}</strong>
            </p>
          </div>

          <div className="rounded-xl border border-secondary/15 bg-white p-3 space-y-2">
            <p className="font-agrandir font-bold text-xs text-secondary">
              Peldaño CDT 90 días
            </p>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-canva-sans text-tertiary/75">
                  % capital
                </span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={cdt90Share}
                  onChange={(e) => {
                    setActivePresetId("custom");
                    setCdt90Share(e.target.value);
                  }}
                  className="w-full rounded-lg border border-secondary/20 px-2.5 py-1.5 text-sm font-canva-sans"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-canva-sans text-tertiary/75">
                  Tasa % EA
                </span>
                <input
                  type="number"
                  min="0"
                  max="35"
                  step="0.1"
                  value={cdt90Ea}
                  onChange={(e) => {
                    setActivePresetId("custom");
                    setCdt90Ea(e.target.value);
                  }}
                  className="w-full rounded-lg border border-secondary/20 px-2.5 py-1.5 text-sm font-canva-sans"
                />
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-secondary/15 bg-white p-3 space-y-2">
            <p className="font-agrandir font-bold text-xs text-secondary">
              Peldaño CDT 180 días
            </p>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-canva-sans text-tertiary/75">
                  % capital
                </span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={cdt180Share}
                  onChange={(e) => {
                    setActivePresetId("custom");
                    setCdt180Share(e.target.value);
                  }}
                  className="w-full rounded-lg border border-secondary/20 px-2.5 py-1.5 text-sm font-canva-sans"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-canva-sans text-tertiary/75">
                  Tasa % EA
                </span>
                <input
                  type="number"
                  min="0"
                  max="35"
                  step="0.1"
                  value={cdt180Ea}
                  onChange={(e) => {
                    setActivePresetId("custom");
                    setCdt180Ea(e.target.value);
                  }}
                  className="w-full rounded-lg border border-secondary/20 px-2.5 py-1.5 text-sm font-canva-sans"
                />
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-secondary/15 bg-white p-3 space-y-2">
            <p className="font-agrandir font-bold text-xs text-secondary">
              Peldaño CDT 360 días
            </p>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-canva-sans text-tertiary/75">
                  % capital
                </span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={cdt360Share}
                  onChange={(e) => {
                    setActivePresetId("custom");
                    setCdt360Share(e.target.value);
                  }}
                  className="w-full rounded-lg border border-secondary/20 px-2.5 py-1.5 text-sm font-canva-sans"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-canva-sans text-tertiary/75">
                  Tasa % EA
                </span>
                <input
                  type="number"
                  min="0"
                  max="35"
                  step="0.1"
                  value={cdt360Ea}
                  onChange={(e) => {
                    setActivePresetId("custom");
                    setCdt360Ea(e.target.value);
                  }}
                  className="w-full rounded-lg border border-secondary/20 px-2.5 py-1.5 text-sm font-canva-sans"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Switches */}
        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            role="switch"
            aria-checked={reinvestAt360}
            onClick={() => setReinvestAt360((prev) => !prev)}
            className={`rounded-full px-3 py-1.5 text-xs font-agrandir font-bold border transition-colors cursor-pointer ${
              reinvestAt360
                ? "bg-secondary text-white border-secondary"
                : "bg-white text-secondary border-secondary/30"
            }`}
          >
            {reinvestAt360
              ? "Renovar vencimientos de 90d/180d a tasa de 360d: SÍ"
              : "Renovar vencimientos a su misma tasa"}
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={applyAccountGmf}
            onClick={() => setApplyAccountGmf((prev) => !prev)}
            className={`rounded-full px-3 py-1.5 text-xs font-agrandir font-bold border transition-colors cursor-pointer ${
              applyAccountGmf
                ? "bg-secondary text-white border-secondary"
                : "bg-white text-secondary border-secondary/30"
            }`}
          >
            {applyAccountGmf
              ? "Cuenta paga 4x1000 (0,4%)"
              : "Cuenta exenta de 4x1000"}
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={applyCdtGmf}
            onClick={() => setApplyCdtGmf((prev) => !prev)}
            className={`rounded-full px-3 py-1.5 text-xs font-agrandir font-bold border transition-colors cursor-pointer ${
              applyCdtGmf
                ? "bg-secondary text-white border-secondary"
                : "bg-white text-secondary border-secondary/30"
            }`}
          >
            {applyCdtGmf
              ? "CDTs descuentan 4x1000 al cierre"
              : "CDTs sin 4x1000 (mismo banco / exento)"}
          </button>
        </div>
      </div>

      {/* Resultados */}
      {result ? (
        <div className="space-y-5">
          {result.exceedsFogafinLimit && (
            <div
              data-testid="cdt-ladder-fogafin-alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-canva-sans text-amber-950"
            >
              <AlertTriangle className="size-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                Tu capital ({formatCOP(result.capitalCop)}) supera el tope de{" "}
                <strong>
                  {formatCOP(FOGAFIN_COVERAGE_LIMIT_COP)} por entidad del seguro
                  Fogafín
                </strong>
                . Reparte los CDTs y la cajita entre al menos 2 bancos vigilados
                para proteger el 100% de tu dinero.
              </span>
            </div>
          )}

          {/* Veredicto */}
          <div
            data-testid="cdt-ladder-verdict"
            className="rounded-xl border border-emerald-300 bg-emerald-50/80 p-4 space-y-1.5 text-emerald-950"
          >
            <p className="font-agrandir font-bold text-base md:text-lg flex items-center gap-2">
              <CheckCircle2 className="size-5 shrink-0" />
              <span>
                {result.winner === "single_cdt"
                  ? `El CDT único a 360d gana en rendimiento puro (+${formatCOP(
                      Math.abs(result.ladderVsSingleCdtDiffCop),
                    )}), pero la Escalera te libera liquidez cada 90 días`
                  : result.winner === "account"
                    ? `${result.benchmarkAccount100.bankName} 100% líquida lidera (+${formatCOP(
                        Math.abs(result.ladderVsAccountDiffCop),
                      )} sobre la escalera)`
                    : `La Escalera de CDTs + Cajita gana en rendimiento neto (+${formatCOP(
                        Math.max(
                          result.ladderVsAccountDiffCop,
                          result.ladderVsSingleCdtDiffCop,
                        ),
                      )})`}
              </span>
            </p>
            <p className="font-canva-sans text-sm opacity-90">
              Con la Escalera obtienes una rentabilidad neta efectiva de{" "}
              <strong>{result.ladderSummary.effectiveNetEaPercent}% EA</strong>{" "}
              después de retención ({formatCOP(result.ladderSummary.retentionCop)})
              y{" "}
              <strong>
                {formatCOP(
                  result.liquiditySchedule[1]?.cumulativeAvailableCop ?? 0,
                )}
              </strong>{" "}
              disponibles desde el mes 3.
            </p>
          </div>

          {/* 4 KPI cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-secondary/25 bg-primary-foreground/70 p-3.5 space-y-1">
              <p className="text-xs font-canva-sans text-tertiary/75">
                Ganancia neta Escalera ({result.horizonMonths}m)
              </p>
              <p
                data-testid="cdt-ladder-net-gain"
                className="font-agrandir font-bold text-lg text-secondary"
              >
                {formatCOP(result.ladderSummary.netGainCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/75">
                Neta anual: {result.ladderSummary.effectiveNetEaPercent}% EA
              </p>
            </div>

            <div className="rounded-xl border border-secondary/15 bg-slate-50 p-3.5 space-y-1">
              <p className="text-xs font-canva-sans text-tertiary/75">
                100% Cuenta ({result.benchmarkAccount100.bankName})
              </p>
              <p
                data-testid="cdt-ladder-account-net-gain"
                className="font-agrandir font-bold text-lg text-secondary"
              >
                {formatCOP(result.benchmarkAccount100.netGainCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/75">
                Bruta: {result.benchmarkAccount100.eaPercent}% EA · Ret. 7%
              </p>
            </div>

            <div className="rounded-xl border border-secondary/15 bg-slate-50 p-3.5 space-y-1">
              <p className="text-xs font-canva-sans text-tertiary/75">
                100% CDT Único 360 días
              </p>
              <p
                data-testid="cdt-ladder-single-net-gain"
                className="font-agrandir font-bold text-lg text-secondary"
              >
                {formatCOP(result.benchmarkCdt360Only.netGainCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/75">
                Bruta: {result.benchmarkCdt360Only.eaLabel} · Ret. 4%
              </p>
            </div>

            <div className="rounded-xl border border-secondary/15 bg-emerald-50/70 p-3.5 space-y-1">
              <p className="text-xs font-canva-sans text-tertiary/75">
                Liquidez al Mes 3 (sin multa)
              </p>
              <p
                data-testid="cdt-ladder-month3-liquidity"
                className="font-agrandir font-bold text-lg text-secondary"
              >
                {formatCOP(
                  result.liquiditySchedule[1]?.cumulativeAvailableCop ?? 0,
                )}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/75">
                {result.liquiditySchedule[1]?.cumulativeSharePercent ?? 0}% del
                capital liberado
              </p>
            </div>
          </div>

          {/* Tabla por peldaño */}
          <div className="overflow-x-auto rounded-xl border border-secondary/15">
            <table className="w-full text-left text-xs md:text-sm font-canva-sans">
              <thead className="bg-secondary text-white font-agrandir">
                <tr>
                  <th className="px-3.5 py-2.5">Peldaño / Cajita</th>
                  <th className="px-3.5 py-2.5">Capital</th>
                  <th className="px-3.5 py-2.5">Tasa EA</th>
                  <th className="px-3.5 py-2.5">Retención</th>
                  <th className="px-3.5 py-2.5">Ganancia neta</th>
                  <th className="px-3.5 py-2.5">Saldo final</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary/10 bg-white">
                {result.tranches.map((tranche) => (
                  <tr key={tranche.id}>
                    <td className="px-3.5 py-2.5 font-semibold text-tertiary">
                      {tranche.label} ({tranche.sharePercent}%)
                    </td>
                    <td className="px-3.5 py-2.5">
                      {formatCOP(tranche.allocatedCapitalCop)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      {tranche.initialEaPercent}% EA
                    </td>
                    <td className="px-3.5 py-2.5">
                      {formatCOP(tranche.retentionCop)}
                    </td>
                    <td className="px-3.5 py-2.5 font-semibold text-secondary">
                      {formatCOP(tranche.netGainCop)}
                    </td>
                    <td className="px-3.5 py-2.5 font-bold text-tertiary">
                      {formatCOP(tranche.netFinalCop)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Calendario trimestral de liquidez */}
          <div className="rounded-xl border border-secondary/15 bg-slate-50/75 p-4 space-y-3">
            <h3 className="font-agrandir font-bold text-sm md:text-base text-secondary flex items-center gap-2">
              <CalendarClock className="size-4" />
              Calendario de liquidez disponible (Año 1)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {result.liquiditySchedule.map((item) => (
                <div
                  key={item.month}
                  className="rounded-lg border border-secondary/15 bg-white p-3 space-y-1"
                >
                  <p className="text-xs font-agrandir font-bold text-secondary">
                    {item.label}
                  </p>
                  <p className="text-[11px] font-canva-sans text-tertiary/75">
                    {item.unlockedTrancheName}
                  </p>
                  <p className="text-sm font-agrandir font-bold text-tertiary">
                    {formatCOP(item.cumulativeAvailableCop)}
                  </p>
                  <p className="text-[11px] font-canva-sans text-emerald-700 font-semibold">
                    {item.cumulativeSharePercent}% acumulado libre
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Puente hacia Comparador de Rentabilidad + Plantilla PRO */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-secondary/20 bg-primary-foreground p-4">
            <div className="space-y-1">
              <p className="font-agrandir font-bold text-sm text-secondary flex items-center gap-1.5">
                <ShieldCheck className="size-4 shrink-0" />
                Controla vencimientos de CDTs, cajitas EA y exención de 4x1000
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85">
                Compara los 7 bancos en vivo o usa la{" "}
                <strong>Plantilla Maestra Finanzas PRO</strong> para registrar
                cada CDT y su retención del 4%.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link
                href="/recursos#plantilla-finanzas-colombia"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "plantilla-finanzas-colombia",
                    source: "calc_cdt_escalera_panel",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
              >
                Plantilla PRO ($39.000 COP)
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href="/calculadoras/calculadora-de-rentabilidad"
                className="inline-flex items-center gap-1 rounded-xl border border-secondary/25 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/5"
              >
                <Landmark className="size-3.5" />
                Ranking de bancos hoy
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/80">
          Ingresa un capital válido en COP para simular la escalera de CDTs.
        </p>
      )}
    </section>
  );
}
