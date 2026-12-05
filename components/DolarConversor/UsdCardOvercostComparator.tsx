"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  ExternalLink,
  Globe,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  AFFILIATE_DISCLOSURE_TEXT,
  getBankAffiliateConfig,
} from "@/lib/affiliates";
import { trackEvent } from "@/lib/gtag";
import {
  compareUsdPurchaseCosts,
  USD_PAYMENT_PRESETS,
  USD_SPREAD_PROFILES,
  type UsdSpreadProfileId,
} from "@/lib/usdPurchaseComparison";
import { formatCOP } from "@/lib/utils";

interface UsdCardOvercostComparatorProps {
  trmCop: number;
}

export default function UsdCardOvercostComparator({
  trmCop,
}: UsdCardOvercostComparatorProps) {
  const safeTrmCop = Number.isFinite(trmCop) && trmCop > 0 ? trmCop : 4200;
  const [usdInput, setUsdInput] = useState("150");
  const [profileId, setProfileId] =
    useState<UsdSpreadProfileId>("traditional_card");
  const [bankSpreadInput, setBankSpreadInput] = useState("2.5");
  const [intlFeeInput, setIntlFeeInput] = useState("1.5");
  const [monthlyRecurring, setMonthlyRecurring] = useState(false);

  const global66Affiliate = getBankAffiliateConfig("global66");

  const usdAmount = useMemo(() => {
    const parsed = Number(usdInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [usdInput]);

  const bankSpreadPercent = useMemo(() => {
    const parsed = Number(bankSpreadInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [bankSpreadInput]);

  const intlFeePercent = useMemo(() => {
    const parsed = Number(intlFeeInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [intlFeeInput]);

  const comparison = useMemo(
    () =>
      compareUsdPurchaseCosts({
        usdAmount,
        trmCop: safeTrmCop,
        bankSpreadPercent,
        intlFeePercent,
        monthlyRecurring,
      }),
    [usdAmount, safeTrmCop, bankSpreadPercent, intlFeePercent, monthlyRecurring],
  );

  function trackInteraction(action: string, extra?: Record<string, string | number | boolean>) {
    trackEvent("usd_overcost_sim_interact", {
      action,
      profile_id: profileId,
      usd_amount: usdAmount,
      monthly_recurring: monthlyRecurring,
      ...extra,
    });
  }

  function handleNumericChange(
    value: string,
    setter: (val: string) => void,
    maxIntDigits: number,
  ) {
    const cleaned = value.replace(",", ".");
    const regex = new RegExp(`^\\d{0,${maxIntDigits}}(?:\\.\\d{0,2})?$`);
    if (cleaned === "" || regex.test(cleaned)) {
      setter(cleaned);
    }
  }

  function handleSelectProfile(nextProfileId: UsdSpreadProfileId) {
    const selected = USD_SPREAD_PROFILES.find((p) => p.id === nextProfileId);
    if (!selected) return;
    setProfileId(selected.id);
    setBankSpreadInput(String(selected.bankSpreadPercent));
    setIntlFeeInput(String(selected.intlFeePercent));
    trackInteraction("select_profile", { profile_id: selected.id });
  }

  const activeProfile =
    USD_SPREAD_PROFILES.find((p) => p.id === profileId) ??
    USD_SPREAD_PROFILES[0];

  return (
    <section
      id="comparador-sobrecosto-usd"
      aria-labelledby="sobrecosto-usd-titulo"
      className="rounded-2xl border border-secondary/20 bg-white p-5 md:p-6 shadow-md space-y-5"
    >
      <div className="space-y-1.5 border-b border-secondary/10 pb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
          <Globe className="size-3.5" aria-hidden="true" />
          Compras en USD desde Colombia
        </span>
        <h2
          id="sobrecosto-usd-titulo"
          className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
        >
          ¿Cuánto de más te cobra tu tarjeta frente a la TRM oficial?
        </h2>
        <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
          Cuando pagas suscripciones, Amazon, tiquetes o servicios en dólares, tu banco suele liquidar por encima de la TRM oficial ({formatCOP(trmCop)}). Simula el sobrecosto real y cuánto ahorrarías pagando con tasa competitiva.
        </p>
      </div>

      {/* Presets de monto en USD */}
      <div className="space-y-2">
        <p className="text-xs font-canva-sans font-semibold text-tertiary/80">
          Escenarios frecuentes en dólares:
        </p>
        <div className="flex flex-wrap gap-2">
          {USD_PAYMENT_PRESETS.map((preset) => {
            const isActive =
              usdAmount === preset.usdAmount &&
              monthlyRecurring === preset.isRecurringMonthly;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setUsdInput(String(preset.usdAmount));
                  setMonthlyRecurring(preset.isRecurringMonthly);
                  trackInteraction("preset_click", { preset_id: preset.id });
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-canva-sans font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? "bg-secondary text-white"
                    : "bg-primary/20 text-secondary hover:bg-primary/35"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Perfil de pago */}
      <div className="space-y-2">
        <p className="text-xs font-canva-sans font-semibold text-tertiary/80">
          ¿Cómo vas a pagar esta compra?
        </p>
        <div
          role="tablist"
          aria-label="Perfiles de sobrecosto bancario en USD"
          className="flex flex-wrap gap-2"
        >
          {USD_SPREAD_PROFILES.map((profile) => {
            const isSelected = profile.id === profileId;
            return (
              <button
                key={profile.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectProfile(profile.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-agrandir font-bold transition-colors cursor-pointer border ${
                  isSelected
                    ? "bg-secondary text-white border-secondary"
                    : "bg-tertiary-foreground text-secondary border-secondary/20 hover:bg-primary/20"
                }`}
              >
                {profile.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs font-canva-sans text-tertiary/80">
          {activeProfile.description}
        </p>
      </div>

      {/* Controles numéricos */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-4 space-y-1">
          <label
            htmlFor="usd-overcost-amount"
            className="block text-xs font-canva-sans font-bold text-secondary"
          >
            Monto de la compra (USD)
          </label>
          <input
            id="usd-overcost-amount"
            type="text"
            inputMode="decimal"
            value={usdInput}
            onChange={(e) => {
              handleNumericChange(e.target.value, setUsdInput, 6);
              trackInteraction("edit_amount");
            }}
            placeholder="Ej. 150"
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="md:col-span-4 space-y-1">
          <label
            htmlFor="usd-bank-spread"
            className="block text-xs font-canva-sans font-bold text-secondary"
          >
            Spread bancario sobre TRM (%)
          </label>
          <input
            id="usd-bank-spread"
            type="text"
            inputMode="decimal"
            value={bankSpreadInput}
            onChange={(e) => {
              handleNumericChange(e.target.value, setBankSpreadInput, 2);
              trackInteraction("edit_spread");
            }}
            placeholder="Ej. 2.5"
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="md:col-span-4 space-y-1">
          <label
            htmlFor="usd-intl-fee"
            className="block text-xs font-canva-sans font-bold text-secondary"
          >
            Comisión internacional (%)
          </label>
          <input
            id="usd-intl-fee"
            type="text"
            inputMode="decimal"
            value={intlFeeInput}
            onChange={(e) => {
              handleNumericChange(e.target.value, setIntlFeeInput, 2);
              trackInteraction("edit_intl_fee");
            }}
            placeholder="Ej. 1.5"
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2 text-sm font-canva-sans font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Switch suscripción mensual */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-secondary/15 bg-tertiary-foreground px-4 py-2.5">
        <span className="text-xs font-canva-sans text-tertiary">
          ¿Es un cobro mensual recurrente? (muestra el ahorro proyectado en 12 meses)
        </span>
        <button
          id="usd-recurring-switch"
          type="button"
          role="switch"
          aria-checked={monthlyRecurring}
          aria-label="Calcular impacto anual de suscripción mensual"
          onClick={() => {
            const next = !monthlyRecurring;
            setMonthlyRecurring(next);
            trackInteraction("toggle_recurring", { monthly_recurring: next });
          }}
          className={`rounded-full px-3 py-1 text-xs font-agrandir font-bold transition-colors cursor-pointer ${
            monthlyRecurring
              ? "bg-secondary text-white"
              : "bg-white border border-secondary/25 text-secondary hover:bg-primary/20"
          }`}
        >
          {monthlyRecurring ? "Sí, mensual (x12)" : "Compra única (x1)"}
        </button>
      </div>

      {/* Resultados comparativos */}
      {comparison ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl border border-secondary/15 bg-tertiary-foreground p-4 space-y-1">
              <p className="text-xs font-canva-sans font-semibold text-tertiary/75">
                Referencia TRM Oficial
              </p>
              <p className="font-agrandir font-bold text-xl text-secondary">
                {formatCOP(comparison.trmBaseCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/80">
                TRM base: {formatCOP(comparison.trmCop)} / USD (sin spread)
              </p>
            </div>

            <div
              data-testid="usd-overcost-card-total"
              className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 space-y-1"
            >
              <p className="text-xs font-canva-sans font-semibold text-amber-900">
                {activeProfile.label}
              </p>
              <p className="font-agrandir font-bold text-xl text-amber-950">
                {formatCOP(comparison.traditionalCard.totalCop)}
              </p>
              <p className="text-xs font-canva-sans text-amber-900/90">
                Dólar efectivo: {formatCOP(Math.round(comparison.traditionalCard.effectiveTrmCop))} ·{" "}
                <strong>+{formatCOP(comparison.traditionalCard.extraCostCop)}</strong> (
                +{comparison.traditionalCard.extraPercent.toFixed(1)}%)
              </p>
            </div>

            <div
              data-testid="usd-overcost-multi-total"
              className="rounded-xl border-2 border-primary bg-primary-foreground p-4 space-y-1"
            >
              <p className="text-xs font-canva-sans font-semibold text-secondary">
                Cuenta multimoneda (~0,7% spread)
              </p>
              <p className="font-agrandir font-bold text-xl text-secondary">
                {formatCOP(comparison.multicurrencyOption.totalCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                Dólar efectivo: {formatCOP(Math.round(comparison.multicurrencyOption.effectiveTrmCop))} ·{" "}
                +{formatCOP(comparison.multicurrencyOption.extraCostCop)} (
                +{comparison.multicurrencyOption.extraPercent.toFixed(1)}%)
              </p>
            </div>
          </div>

          <div
            data-testid="usd-overcost-verdict"
            className="rounded-xl border border-secondary/20 bg-primary/15 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <p className="font-agrandir font-bold text-sm md:text-base text-secondary flex items-center gap-1.5">
                <Sparkles className="size-4 shrink-0" aria-hidden="true" />
                {comparison.winner === "multicurrency"
                  ? `Ahorrarías ${formatCOP(comparison.savingsPerPurchaseCop)} en esta compra`
                  : "Con las condiciones ingresadas tu tarjeta iguala o supera la alternativa"}
                {comparison.monthlyRecurring && comparison.winner === "multicurrency"
                  ? ` (${formatCOP(comparison.annualSavingsCop)} al año)`
                  : ""}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/90">
                Consejo clave: si un datáfono o tienda online te pregunta si deseas pagar en COP o USD, elige siempre <strong>pagar en USD</strong> para evitar el sobrecosto DCC.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              {global66Affiliate ? (
                <a
                  href={global66Affiliate.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow sponsored"
                  onClick={() =>
                    trackEvent("affiliate_click", {
                      bank: "global66",
                      source: "conversor_dolares_overcost",
                      usd_amount: usdAmount,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
                >
                  {global66Affiliate.ctaLabel}
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  href="/calculadoras/global66"
                  onClick={() =>
                    trackEvent("usd_overcost_cta_click", {
                      target: "global66_calculator",
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
                >
                  Simular cuenta en Global66
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              )}

              <Link
                href="/calculadoras/comparador-de-tarjetas"
                onClick={() =>
                  trackEvent("usd_overcost_cta_click", {
                    target: "comparador_tarjetas",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
              >
                <CreditCard className="size-3.5" aria-hidden="true" />
                Comparar tarjetas $0 cuota
              </Link>

              <Link
                href="/recursos?producto=plantilla-finanzas-colombia#plantilla-finanzas-colombia"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "plantilla-finanzas-colombia",
                    source: "conversor_dolares_overcost",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/30 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 transition-colors"
              >
                Presupuestar en COP (PRO)
              </Link>
            </div>
          </div>

          {global66Affiliate && (
            <p className="text-[11px] font-canva-sans text-tertiary/75 flex items-start gap-1.5">
              <ShieldCheck className="size-3.5 shrink-0 mt-0.5 text-secondary" aria-hidden="true" />
              <span>{AFFILIATE_DISCLOSURE_TEXT}</span>
            </p>
          )}
        </div>
      ) : (
        <p className="text-xs font-canva-sans text-tertiary/75">
          Ingresa un monto en dólares mayor a 0 para calcular el sobrecosto real frente a la TRM oficial.
        </p>
      )}
    </section>
  );
}
