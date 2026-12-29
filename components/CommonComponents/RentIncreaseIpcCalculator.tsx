"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Home,
  Landmark,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import {
  calculateRentIncreaseIpc,
  RENT_INCREASE_IPC_PRESETS,
  type RentIncreasePreset,
} from "@/lib/rentIncreaseIpcHelpers";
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

interface RentIncreaseIpcCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parsePositiveNumber(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function RentIncreaseIpcCalculator({
  profitability,
}: RentIncreaseIpcCalculatorProps) {
  const initial = RENT_INCREASE_IPC_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [rentInput, setRentInput] = useState(
    convertNumbertoString(String(initial.currentMonthlyRentCop)),
  );
  const [adminInput, setAdminInput] = useState(
    convertNumbertoString(String(initial.monthlyAdminCop)),
  );
  const [ipcPercent, setIpcPercent] = useState(String(initial.ipcAnnualPercent));
  const [proposedPercent, setProposedPercent] = useState(
    String(initial.proposedIncreasePercent),
  );
  const [commercialValueInput, setCommercialValueInput] = useState(
    convertNumbertoString(String(initial.commercialPropertyValueCop)),
  );
  const [monthsSinceIncrease, setMonthsSinceIncrease] = useState(
    String(initial.monthsSinceLastIncrease),
  );
  const [negotiatedPercent, setNegotiatedPercent] = useState(
    String(initial.negotiatedTargetPercent),
  );
  const [movingCostInput, setMovingCostInput] = useState(
    convertNumbertoString(String(initial.movingCostCop)),
  );
  const [alternativeRentInput, setAlternativeRentInput] = useState(
    convertNumbertoString(String(initial.alternativeMonthlyRentCop)),
  );
  const [showAdvanced, setShowAdvanced] = useState(false);

  const topBank = useMemo(() => {
    const ranked = rankProfitabilityBanks({
      profitability,
      capitalCop: 10_000_000,
      months: 12,
      applyGmf4x1000: false,
    });
    return ranked[0] ?? null;
  }, [profitability]);

  const topBankEaPercent = topBank ? topBank.topRateDecimal * 100 : 9.5;

  const applyPreset = (preset: RentIncreasePreset) => {
    setActivePresetId(preset.id);
    setRentInput(convertNumbertoString(String(preset.currentMonthlyRentCop)));
    setAdminInput(convertNumbertoString(String(preset.monthlyAdminCop)));
    setIpcPercent(String(preset.ipcAnnualPercent));
    setProposedPercent(String(preset.proposedIncreasePercent));
    setCommercialValueInput(
      convertNumbertoString(String(preset.commercialPropertyValueCop)),
    );
    setMonthsSinceIncrease(String(preset.monthsSinceLastIncrease));
    setNegotiatedPercent(String(preset.negotiatedTargetPercent));
    setMovingCostInput(convertNumbertoString(String(preset.movingCostCop)));
    setAlternativeRentInput(
      convertNumbertoString(String(preset.alternativeMonthlyRentCop)),
    );

    trackEvent("rent_increase_ipc_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(() => {
    return calculateRentIncreaseIpc({
      currentMonthlyRentCop: parsePositiveNumber(rentInput) || 2_200_000,
      monthlyAdminCop: parsePositiveNumber(adminInput),
      ipcAnnualPercent: Number(ipcPercent) || 0,
      proposedIncreasePercent: Number(proposedPercent) || 0,
      commercialPropertyValueCop: parsePositiveNumber(commercialValueInput),
      monthsSinceLastIncrease: Number(monthsSinceIncrease) || 12,
      negotiatedTargetPercent: Number(negotiatedPercent) || 0,
      movingCostCop: parsePositiveNumber(movingCostInput),
      alternativeMonthlyRentCop: parsePositiveNumber(alternativeRentInput),
      savingsAccountEaPercent: topBankEaPercent,
    });
  }, [
    rentInput,
    adminInput,
    ipcPercent,
    proposedPercent,
    commercialValueInput,
    monthsSinceIncrease,
    negotiatedPercent,
    movingCostInput,
    alternativeRentInput,
    topBankEaPercent,
  ]);

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border-2 border-primary/40 bg-white p-5 md:p-7 shadow-lg space-y-6">
        {/* Presets */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
              Casos de renovación de arriendo (Ley 820 de 2003)
            </span>
            {topBank && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-canva-sans font-semibold text-secondary">
                <Landmark className="size-3.5" />
                Cuenta EA líder: {topBank.label} ({topBankEaPercent.toFixed(2)}%
                EA)
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {RENT_INCREASE_IPC_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-agrandir font-bold transition-colors cursor-pointer border ${
                    isActive
                      ? "bg-secondary text-white border-secondary"
                      : "bg-primary-foreground text-secondary border-secondary/25 hover:border-secondary"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Inputs principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="rent-current-cop"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Canon mensual actual (sin admin)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-secondary">
                $
              </span>
              <input
                id="rent-current-cop"
                type="text"
                inputMode="numeric"
                value={rentInput}
                onChange={(e) => {
                  if (!validarNumero(e.target.value) && e.target.value !== "") return;
                  setRentInput(convertNumbertoString(e.target.value));
                  setActivePresetId("custom");
                  trackEvent("rent_increase_ipc_interact", {
                    action: "edit_rent",
                  });
                }}
                className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 pl-8 pr-4 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="rent-ipc-percent"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              IPC DANE año anterior (%)
            </label>
            <input
              id="rent-ipc-percent"
              type="number"
              step="0.1"
              min={0}
              max={40}
              value={ipcPercent}
              onChange={(e) => {
                setIpcPercent(e.target.value);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="rent-proposed-percent"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Alza pedida por propietario (%)
            </label>
            <input
              id="rent-proposed-percent"
              type="number"
              step="0.1"
              min={0}
              max={60}
              value={proposedPercent}
              onChange={(e) => {
                setProposedPercent(e.target.value);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="rent-admin-cop"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Administración PH mensual (COP)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-secondary">
                $
              </span>
              <input
                id="rent-admin-cop"
                type="text"
                inputMode="numeric"
                value={adminInput}
                onChange={(e) => {
                  if (!validarNumero(e.target.value) && e.target.value !== "") return;
                  setAdminInput(convertNumbertoString(e.target.value));
                  setActivePresetId("custom");
                }}
                className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 pl-8 pr-4 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="rent-months-since"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Meses desde el último reajuste
            </label>
            <input
              id="rent-months-since"
              type="number"
              min={1}
              max={60}
              value={monthsSinceIncrease}
              onChange={(e) => {
                setMonthsSinceIncrease(e.target.value);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="rent-negotiated-percent"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Meta de contraoferta (%)
            </label>
            <input
              id="rent-negotiated-percent"
              type="number"
              step="0.1"
              min={0}
              max={40}
              value={negotiatedPercent}
              onChange={(e) => {
                setNegotiatedPercent(e.target.value);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Parámetros avanzados: Art. 18 y Mudanza */}
        <div>
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary hover:underline cursor-pointer"
          >
            <SlidersHorizontal className="size-3.5" />
            {showAdvanced
              ? "Ocultar avalúo comercial (Art. 18) y escenario de mudanza"
              : "Validar tope 1% valor comercial (Art. 18) y comparar costo de mudarse"}
          </button>

          {showAdvanced && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 rounded-2xl border border-secondary/15 bg-primary-foreground/50 p-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="rent-commercial-value"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Valor comercial inmueble (Art. 18 Ley 820)
                </label>
                <input
                  id="rent-commercial-value"
                  type="text"
                  inputMode="numeric"
                  value={commercialValueInput}
                  onChange={(e) => {
                    if (!validarNumero(e.target.value) && e.target.value !== "") return;
                    setCommercialValueInput(convertNumbertoString(e.target.value));
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="rent-moving-cost"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Costo estimado de mudanza + póliza (COP)
                </label>
                <input
                  id="rent-moving-cost"
                  type="text"
                  inputMode="numeric"
                  value={movingCostInput}
                  onChange={(e) => {
                    if (!validarNumero(e.target.value) && e.target.value !== "") return;
                    setMovingCostInput(convertNumbertoString(e.target.value));
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="rent-alternative-cop"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Canon en apartamento alternativo (COP)
                </label>
                <input
                  id="rent-alternative-cop"
                  type="text"
                  inputMode="numeric"
                  value={alternativeRentInput}
                  onChange={(e) => {
                    if (!validarNumero(e.target.value) && e.target.value !== "") return;
                    setAlternativeRentInput(convertNumbertoString(e.target.value));
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary"
                />
              </div>
            </div>
          )}
        </div>

        {/* Banner legal */}
        <div
          className={`rounded-2xl border p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
            result.isProposalOverLegalLimit
              ? "border-amber-400 bg-amber-50"
              : "border-secondary/25 bg-primary-foreground"
          }`}
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
              {result.isProposalOverLegalLimit ? (
                <AlertTriangle className="size-4 text-amber-700" />
              ) : (
                <CheckCircle2 className="size-4 text-secondary" />
              )}
              {result.isProposalOverLegalLimit
                ? "Alerta Ley 820 de 2003: incremento fuera de tope legal"
                : "Reajuste dentro del tope legal vigente"}
            </span>
            <h2
              data-testid="rent-legal-max-output"
              className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
            >
              Canon máximo legal: {formatCOP(result.legalMaxMonthlyRentCop)}
              /mes
            </h2>
            <p className="font-canva-sans text-sm text-tertiary/90">
              {!result.isEligibleBy12Months
                ? `Aún no se cumplen 12 meses desde el último ajuste (${result.monthsSinceLastIncrease}/12 meses): el incremento todavía no es exigible.`
                : result.isProposalOverLegalLimit
                  ? `La propuesta de ${formatCOP(result.proposedMonthlyRentCop)} excede el límite legal en ${formatCOP(result.excessOverLegalMonthlyCop)}/mes (${formatCOP(result.excessOverLegalAnnualCop)} al año).`
                  : `El incremento máximo es de ${formatCOP(result.legalMonthlyIncreaseCop)}/mes (${result.effectiveLegalIncreasePercent.toFixed(2)}%). Con administración totalizarías ${formatCOP(result.legalNewTotalWithAdminCop)}/mes.`}
              {result.cappedByCommercialLimit &&
                result.commercialCapMonthlyCop !== null &&
                ` Aplicado tope del 1% del valor comercial (${formatCOP(result.commercialCapMonthlyCop)}/mes, Art. 18).`}
            </p>
          </div>

          <div className="shrink-0 rounded-xl bg-white border border-secondary/20 px-4 py-3 text-right">
            <span className="block text-[11px] font-agrandir font-bold uppercase text-tertiary/70">
              Sobrecosto anual del alza legal
            </span>
            <span
              data-testid="rent-annual-extra-legal"
              className="block font-agrandir font-bold text-lg text-secondary"
            >
              +{formatCOP(result.annualExtraLegalCop)} / año
            </span>
          </div>
        </div>

        {/* 3 tarjetas resumen */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <article className="rounded-2xl border border-secondary/20 bg-white p-4 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
              <Home className="size-4" />
              Propuesta vs. Ley 820
            </span>
            <p
              data-testid="rent-proposed-output"
              className="font-agrandir font-bold text-2xl text-secondary"
            >
              {formatCOP(result.proposedMonthlyRentCop)}
            </p>
            <p className="text-xs font-canva-sans text-tertiary/85">
              Total con admin:{" "}
              <strong>{formatCOP(result.proposedNewTotalWithAdminCop)}</strong>.{" "}
              {result.excessOverLegalAnnualCop > 0
                ? `Exceso anual ilegal: ${formatCOP(result.excessOverLegalAnnualCop)}.`
                : "Cumple tope IPC y regla de 12 meses."}
            </p>
          </article>

          <article className="rounded-2xl border border-secondary/20 bg-white p-4 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
              <TrendingUp className="size-4" />
              Contraoferta ({result.negotiatedTargetPercent}%)
            </span>
            <p className="font-agrandir font-bold text-2xl text-secondary">
              {formatCOP(result.negotiatedMonthlyRentCop)}
            </p>
            <p className="text-xs font-canva-sans text-tertiary/85">
              Ahorras{" "}
              <strong>
                {formatCOP(result.negotiatedAnnualSavingsVsLegalCop)}
              </strong>{" "}
              al año vs. tope IPC (o{" "}
              <strong>
                {formatCOP(result.savingsAccount12mBalanceCop)}
              </strong>{" "}
              en 12 meses invirtiendo el ahorro en {topBank?.label ?? "cuenta EA"}{" "}
              al {topBankEaPercent.toFixed(2)}% EA).
            </p>
          </article>

          <article className="rounded-2xl border border-secondary/20 bg-primary-foreground/60 p-4 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
              <Landmark className="size-4" />
              Renovar vs. Mudarse (12m)
            </span>
            <p
              data-testid="rent-move-savings"
              className="font-agrandir font-bold text-2xl text-secondary"
            >
              {result.moveNet12MonthSavingsCop >= 0
                ? `Mudarse ahorra ${formatCOP(result.moveNet12MonthSavingsCop)}`
                : `Quedarse ahorra ${formatCOP(Math.abs(result.moveNet12MonthSavingsCop))}`}
            </p>
            <p className="text-xs font-canva-sans text-tertiary/85">
              {result.movingBreakevenMonths !== null
                ? `Recuperas el trasteo (${formatCOP(result.movingCostCop)}) en ${result.movingBreakevenMonths.toFixed(1)} meses.`
                : "El canon alternativo no es menor al propuesto; mudarse no se recupera por flujo mensual."}
            </p>
          </article>
        </div>

        {/* Proyección 3 años */}
        <div className="overflow-x-auto rounded-2xl border border-secondary/15">
          <table className="w-full text-left text-xs md:text-sm font-canva-sans">
            <thead className="bg-primary-foreground text-secondary font-agrandir">
              <tr>
                <th className="px-4 py-3">Horizonte</th>
                <th className="px-4 py-3">
                  Canon con IPC pleno ({result.ipcAnnualPercent}%)
                </th>
                <th className="px-4 py-3">
                  Canon negociado ({result.negotiatedTargetPercent}%)
                </th>
                <th className="px-4 py-3">Ahorro anual negociado</th>
                <th className="px-4 py-3">Extra acumulado vs. hoy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary/10 bg-white">
              {result.yearlyProjection.map((row) => (
                <tr key={row.year} className="hover:bg-primary-foreground/30">
                  <td className="px-4 py-2.5 font-bold text-secondary">
                    Año {row.year}
                  </td>
                  <td className="px-4 py-2.5 text-tertiary">
                    {formatCOP(row.rentWithFullIpcCop)}/mes
                  </td>
                  <td className="px-4 py-2.5 text-tertiary">
                    {formatCOP(row.rentNegotiatedCop)}/mes
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-secondary">
                    {formatCOP(row.annualSavingsNegotiatedCop)}
                  </td>
                  <td className="px-4 py-2.5 text-tertiary">
                    +{formatCOP(row.cumulativeExtraCostFullIpcCop)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs font-canva-sans text-tertiary/80">
          <span>
            ¿Pensando en dejar de arrendar este año? Compara arriendo vs. cuota
            hipotecaria.
          </span>
          <Link
            href="/calculadoras/comprar-o-arrendar-vivienda"
            className="inline-flex items-center gap-1 font-agrandir font-bold text-secondary hover:underline"
          >
            Ir a Comprar vs. Arrendar
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
