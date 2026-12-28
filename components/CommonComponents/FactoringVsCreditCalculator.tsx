"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgePercent,
  CheckCircle2,
  Landmark,
  Receipt,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import {
  compareFactoringVsCredit,
  FACTORING_VS_CREDIT_PRESETS,
  type FactoringVsCreditPreset,
} from "@/lib/factoringVsCreditHelpers";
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

interface FactoringVsCreditCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parsePositiveNumber(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function FactoringVsCreditCalculator({
  profitability,
}: FactoringVsCreditCalculatorProps) {
  const initial = FACTORING_VS_CREDIT_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [invoiceInput, setInvoiceInput] = useState(
    convertNumbertoString(String(initial.invoiceAmountCop)),
  );
  const [daysToMaturity, setDaysToMaturity] = useState(
    String(initial.daysToMaturity),
  );
  const [factoringMonthlyRate, setFactoringMonthlyRate] = useState(
    String(initial.factoringMonthlyRatePercent),
  );
  const [factoringAdvance, setFactoringAdvance] = useState(
    String(initial.factoringAdvancePercent),
  );
  const [factoringFee, setFactoringFee] = useState(
    String(initial.factoringFeePercent),
  );
  const [includeIva, setIncludeIva] = useState(initial.includeIvaOnFactoringFee);
  const [includeGmf, setIncludeGmf] = useState(initial.includeGmf);
  const [rotativoEa, setRotativoEa] = useState(String(initial.rotativoEaPercent));
  const [rotativoAdminInput, setRotativoAdminInput] = useState(
    convertNumbertoString(String(initial.rotativoMonthlyAdminCop)),
  );
  const [commercialOpp, setCommercialOpp] = useState(
    String(initial.commercialOpportunityPercent),
  );
  const [showAdvanced, setShowAdvanced] = useState(false);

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

  const applyPreset = (preset: FactoringVsCreditPreset) => {
    setActivePresetId(preset.id);
    setInvoiceInput(convertNumbertoString(String(preset.invoiceAmountCop)));
    setDaysToMaturity(String(preset.daysToMaturity));
    setFactoringMonthlyRate(String(preset.factoringMonthlyRatePercent));
    setFactoringAdvance(String(preset.factoringAdvancePercent));
    setFactoringFee(String(preset.factoringFeePercent));
    setIncludeIva(preset.includeIvaOnFactoringFee);
    setIncludeGmf(preset.includeGmf);
    setRotativoEa(String(preset.rotativoEaPercent));
    setRotativoAdminInput(
      convertNumbertoString(String(preset.rotativoMonthlyAdminCop)),
    );
    setCommercialOpp(String(preset.commercialOpportunityPercent));

    trackEvent("factoring_vs_credit_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(() => {
    return compareFactoringVsCredit({
      invoiceAmountCop: parsePositiveNumber(invoiceInput) || 50_000_000,
      daysToMaturity: Number(daysToMaturity) || 60,
      factoringMonthlyRatePercent: Number(factoringMonthlyRate) || 0,
      factoringAdvancePercent: Number(factoringAdvance) || 85,
      factoringFeePercent: Number(factoringFee) || 0,
      includeIvaOnFactoringFee: includeIva,
      includeGmf,
      rotativoEaPercent: Number(rotativoEa) || 0,
      rotativoMonthlyAdminCop: parsePositiveNumber(rotativoAdminInput),
      savingsAccountEaPercent: topBankEaPercent,
      commercialOpportunityPercent: Number(commercialOpp) || 0,
    });
  }, [
    invoiceInput,
    daysToMaturity,
    factoringMonthlyRate,
    factoringAdvance,
    factoringFee,
    includeIva,
    includeGmf,
    rotativoEa,
    rotativoAdminInput,
    topBankEaPercent,
    commercialOpp,
  ]);

  const winnerTitle =
    result.winnerDebtOption === "rotativo"
      ? `Conviene Crédito Rotativo (ahorras ${formatCOP(result.savingsBetweenDebtOptionsCop)})`
      : result.winnerDebtOption === "factoring"
        ? `Conviene Factoring (ahorras ${formatCOP(result.savingsBetweenDebtOptionsCop)})`
        : "Prácticamente empatados en costo financiero";

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border-2 border-primary/40 bg-white p-5 md:p-7 shadow-lg space-y-6">
        {/* Presets rápidos */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
              Escenarios PYME frecuentes en Colombia
            </span>
            {topBank && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-canva-sans font-semibold text-secondary">
                <Landmark className="size-3.5" />
                Reserva EA líder en Sanity: {topBank.label} (
                {topBankEaPercent.toFixed(2)}% EA)
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {FACTORING_VS_CREDIT_PRESETS.map((preset) => {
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
              htmlFor="factoring-invoice-amount"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Valor de la factura neta (COP)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-secondary">
                $
              </span>
              <input
                id="factoring-invoice-amount"
                type="text"
                inputMode="numeric"
                value={invoiceInput}
                onChange={(e) => {
                  if (!validarNumero(e.target.value) && e.target.value !== "") return;
                  setInvoiceInput(convertNumbertoString(e.target.value));
                  setActivePresetId("custom");
                  trackEvent("factoring_vs_credit_interact", {
                    action: "edit_invoice",
                  });
                }}
                className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 pl-8 pr-4 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="factoring-days"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Plazo al vencimiento (días)
            </label>
            <input
              id="factoring-days"
              type="number"
              min={7}
              max={365}
              value={daysToMaturity}
              onChange={(e) => {
                setDaysToMaturity(e.target.value);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="factoring-monthly-rate"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Tasa descuento factoring (% MV)
            </label>
            <input
              id="factoring-monthly-rate"
              type="number"
              step="0.05"
              min={0}
              max={15}
              value={factoringMonthlyRate}
              onChange={(e) => {
                setFactoringMonthlyRate(e.target.value);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="factoring-advance"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Anticipo sobre factura (%)
            </label>
            <input
              id="factoring-advance"
              type="number"
              step="1"
              min={50}
              max={100}
              value={factoringAdvance}
              onChange={(e) => {
                setFactoringAdvance(e.target.value);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="factoring-fee"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Comisión estructuración (% factura)
            </label>
            <input
              id="factoring-fee"
              type="number"
              step="0.05"
              min={0}
              max={10}
              value={factoringFee}
              onChange={(e) => {
                setFactoringFee(e.target.value);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="rotativo-ea-rate"
              className="block text-sm font-agrandir font-bold text-secondary"
            >
              Tasa crédito rotativo (% EA)
            </label>
            <input
              id="rotativo-ea-rate"
              type="number"
              step="0.1"
              min={0}
              max={80}
              value={rotativoEa}
              onChange={(e) => {
                setRotativoEa(e.target.value);
                setActivePresetId("custom");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-primary-foreground/40 px-3.5 py-2.5 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Ajustes avanzados */}
        <div>
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary hover:underline cursor-pointer"
          >
            <SlidersHorizontal className="size-3.5" />
            {showAdvanced
              ? "Ocultar parámetros de IVA, 4x1000 y ROI comercial"
              : "Ajustar IVA sobre comisión, 4x1000, cuota rotativo y margen pronto pago"}
          </button>

          {showAdvanced && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 rounded-2xl border border-secondary/15 bg-primary-foreground/50 p-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="rotativo-admin-cop"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Cuota mensual cupo rotativo (COP)
                </label>
                <input
                  id="rotativo-admin-cop"
                  type="text"
                  inputMode="numeric"
                  value={rotativoAdminInput}
                  onChange={(e) => {
                    if (!validarNumero(e.target.value) && e.target.value !== "") return;
                    setRotativoAdminInput(convertNumbertoString(e.target.value));
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="commercial-opp-pct"
                  className="block text-xs font-agrandir font-bold text-secondary"
                >
                  Descuento pronto pago / margen (%)
                </label>
                <input
                  id="commercial-opp-pct"
                  type="number"
                  step="0.5"
                  min={0}
                  max={50}
                  value={commercialOpp}
                  onChange={(e) => {
                    setCommercialOpp(e.target.value);
                    setActivePresetId("custom");
                  }}
                  className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-canva-sans text-tertiary pt-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeIva}
                  onChange={(e) => {
                    setIncludeIva(e.target.checked);
                    setActivePresetId("custom");
                  }}
                  className="size-4 accent-secondary"
                />
                Incluir IVA 19% sobre comisión factoring
              </label>

              <label className="flex items-center gap-2 text-xs font-canva-sans text-tertiary pt-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeGmf}
                  onChange={(e) => {
                    setIncludeGmf(e.target.checked);
                    setActivePresetId("custom");
                  }}
                  className="size-4 accent-secondary"
                />
                Incluir GMF 4x1000 al desembolso
              </label>
            </div>
          )}
        </div>

        {/* Banner veredicto */}
        <div className="rounded-2xl border border-secondary/25 bg-primary-foreground p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
              <CheckCircle2 className="size-4" />
              Veredicto para {result.daysToMaturity} días de liquidez
            </span>
            <h2
              data-testid="factoring-winner-title"
              className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
            >
              {winnerTitle}
            </h2>
            <p className="font-canva-sans text-sm text-tertiary/90">
              Efectivo neto recibido hoy:{" "}
              <strong data-testid="factoring-net-cash">
                {formatCOP(result.factoringNetCashTodayCop)}
              </strong>{" "}
              (y {formatCOP(result.reserveHeldCop)} de reserva liberada al pago
              del cliente).{" "}
              {result.breakevenFactoringMonthlyRatePercent !== null
                ? `El factoring igualaría al rotativo con una tasa máxima de ${result.breakevenFactoringMonthlyRatePercent.toFixed(2)}% MV.`
                : "Incluso al 0% MV, las comisiones fijas + IVA superan el costo del crédito rotativo."}
            </p>
          </div>

          <div className="shrink-0 rounded-xl bg-white border border-secondary/20 px-4 py-3 text-right">
            <span className="block text-[11px] font-agrandir font-bold uppercase text-tertiary/70">
              TEA real factoring vs. rotativo
            </span>
            <span
              data-testid="factoring-effective-ea"
              className="block font-agrandir font-bold text-lg text-secondary"
            >
              {result.factoringEffectiveEaPercent.toFixed(1)}% EA vs.{" "}
              {result.rotativoEffectiveEaPercent.toFixed(1)}% EA
            </span>
          </div>
        </div>

        {/* Tarjetas comparativas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <article className="rounded-2xl border border-secondary/20 bg-white p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                <Receipt className="size-4" />
                Factoring de Factura
              </span>
              <span className="rounded-full bg-primary/25 px-2.5 py-0.5 text-xs font-agrandir font-bold text-secondary">
                {result.factoringEffectiveEaPercent.toFixed(1)}% EA
              </span>
            </div>
            <p
              data-testid="factoring-total-cost"
              className="font-agrandir font-bold text-2xl text-secondary"
            >
              {formatCOP(result.factoringTotalCostCop)}
            </p>
            <ul className="space-y-1 text-xs font-canva-sans text-tertiary/85">
              <li>
                Descuento ({result.factoringMonthlyRatePercent}% MV):{" "}
                {formatCOP(result.factoringDiscountCop)}
              </li>
              <li>
                Comisión ({result.factoringFeePercent}%) + IVA:{" "}
                {formatCOP(
                  result.factoringOperativeFeeCop + result.factoringFeeIvaCop,
                )}
              </li>
              <li>GMF 4x1000: {formatCOP(result.factoringGmfCop)}</li>
            </ul>
          </article>

          <article className="rounded-2xl border border-secondary/20 bg-white p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                <BadgePercent className="size-4" />
                Crédito Rotativo
              </span>
              <span className="rounded-full bg-primary/25 px-2.5 py-0.5 text-xs font-agrandir font-bold text-secondary">
                {result.rotativoEffectiveEaPercent.toFixed(1)}% EA
              </span>
            </div>
            <p
              data-testid="rotativo-total-cost"
              className="font-agrandir font-bold text-2xl text-secondary"
            >
              {formatCOP(result.rotativoTotalCostCop)}
            </p>
            <ul className="space-y-1 text-xs font-canva-sans text-tertiary/85">
              <li>
                Intereses ({result.rotativoEaPercent}% EA):{" "}
                {formatCOP(result.rotativoInterestCop)}
              </li>
              <li>
                Administración cupo:{" "}
                {formatCOP(result.rotativoAdminTotalCop)}
              </li>
              <li>GMF 4x1000: {formatCOP(result.rotativoGmfCop)}</li>
            </ul>
          </article>

          <article className="rounded-2xl border border-secondary/20 bg-primary-foreground/60 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                <TrendingUp className="size-4" />
                Caja Propia (Cuenta EA)
              </span>
              <span className="rounded-full bg-secondary/15 px-2.5 py-0.5 text-xs font-agrandir font-bold text-secondary">
                {topBankEaPercent.toFixed(2)}% EA
              </span>
            </div>
            <p className="font-agrandir font-bold text-2xl text-secondary">
              {formatCOP(result.ownCashTotalEconomicCostCop)}
            </p>
            <ul className="space-y-1 text-xs font-canva-sans text-tertiary/85">
              <li>
                Rendimiento dejado de ganar (neto 7%):{" "}
                {formatCOP(result.ownCashNetOpportunityCostCop)}
              </li>
              <li>
                Beneficio comercial pronto pago ({result.commercialOpportunityPercent}%):{" "}
                <strong>{formatCOP(result.commercialGrossGainCop)}</strong>
              </li>
              <li>
                Utilidad neta tras financiar:{" "}
                <strong
                  className={
                    result.commercialNetBenefitCop >= 0
                      ? "text-secondary"
                      : "text-red-700"
                  }
                >
                  {formatCOP(result.commercialNetBenefitCop)}
                </strong>
              </li>
            </ul>
          </article>
        </div>

        {/* Tabla comparativa por plazo */}
        <div className="overflow-x-auto rounded-2xl border border-secondary/15">
          <table className="w-full text-left text-xs md:text-sm font-canva-sans">
            <thead className="bg-primary-foreground text-secondary font-agrandir">
              <tr>
                <th className="px-4 py-3">Plazo factura</th>
                <th className="px-4 py-3">Costo Factoring (TEA)</th>
                <th className="px-4 py-3">Costo Rotativo (TEA)</th>
                <th className="px-4 py-3">Costo Caja Propia EA</th>
                <th className="px-4 py-3">Opción deuda más barata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary/10 bg-white">
              {result.termComparison.map((row) => (
                <tr key={row.days} className="hover:bg-primary-foreground/30">
                  <td className="px-4 py-2.5 font-bold text-secondary">
                    {row.days} días
                  </td>
                  <td className="px-4 py-2.5 text-tertiary">
                    {formatCOP(row.factoringCostCop)} (
                    {row.factoringEaPercent.toFixed(1)}% EA)
                  </td>
                  <td className="px-4 py-2.5 text-tertiary">
                    {formatCOP(row.rotativoCostCop)} (
                    {row.rotativoEaPercent.toFixed(1)}% EA)
                  </td>
                  <td className="px-4 py-2.5 text-tertiary">
                    {formatCOP(row.ownCashCostCop)}
                  </td>
                  <td className="px-4 py-2.5 font-bold text-secondary">
                    {row.cheaperDebtOption === "factoring"
                      ? "Factoring"
                      : row.cheaperDebtOption === "rotativo"
                        ? "Crédito Rotativo"
                        : "Empate"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs font-canva-sans text-tertiary/80">
          <span>
            Nota: Si tu empresa usa reserva líquida de tesorería, compara cuánto
            rinde tu caja ociosa en las cuentas líderes.
          </span>
          <Link
            href="/calculadoras/calculadora-de-rentabilidad"
            className="inline-flex items-center gap-1 font-agrandir font-bold text-secondary hover:underline"
          >
            Ver ranking cuentas EA
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
