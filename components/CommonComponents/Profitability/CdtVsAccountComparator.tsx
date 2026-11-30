"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Landmark,
  Lock,
  Sparkles,
  Wallet,
} from "lucide-react";
import { getBankAffiliateConfig } from "@/lib/affiliates";
import { compareCdtVsAccount } from "@/lib/cdtVsAccount";
import { trackEvent } from "@/lib/gtag";
import type { ProfitabilityBankKey } from "@/lib/profitabilityCopy";
import type { ProfitabilityRatesMap } from "@/lib/profitabilityRanking";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

const CAPITAL_PRESETS = [
  { label: "$2M", value: 2_000_000 },
  { label: "$5M", value: 5_000_000 },
  { label: "$10M", value: 10_000_000 },
  { label: "$25M", value: 25_000_000 },
  { label: "$50M", value: 50_000_000 },
];

const TERM_PRESETS = [3, 6, 12, 18, 24];
const CDT_RATE_PRESETS = [9.0, 10.0, 10.5, 11.5, 12.5];

export default function CdtVsAccountComparator({
  profitability,
}: {
  profitability: Partial<ProfitabilityRatesMap> | null | undefined;
}) {
  const [amountInput, setAmountInput] = useState("10,000,000");
  const [months, setMonths] = useState(12);
  const [cdtRateInput, setCdtRateInput] = useState("10.5");
  const [selectedBankKey, setSelectedBankKey] = useState<
    ProfitabilityBankKey | undefined
  >(undefined);
  const [applyAccountGmf, setApplyAccountGmf] = useState(false);
  const [applyCdtGmf, setApplyCdtGmf] = useState(false);

  const capitalCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(amountInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [amountInput]);

  const cdtEaPercent = useMemo(() => {
    const normalized = cdtRateInput.replace(",", ".");
    const parsed = Number(normalized);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 40) : 0;
  }, [cdtRateInput]);

  const comparison = useMemo(
    () =>
      compareCdtVsAccount({
        profitability,
        capitalCop,
        months,
        cdtEaPercent,
        bankKey: selectedBankKey,
        applyAccountGmf4x1000: applyAccountGmf,
        applyCdtGmf4x1000: applyCdtGmf,
      }),
    [
      profitability,
      capitalCop,
      months,
      cdtEaPercent,
      selectedBankKey,
      applyAccountGmf,
      applyCdtGmf,
    ],
  );

  function handleAmountChange(value: string) {
    if (!validarNumero(value)) return;
    const normalized = convertStringtoNumber(value);
    setAmountInput(normalized ? convertNumbertoString(normalized) : "");
  }

  function handleRateChange(value: string) {
    const cleaned = value.replace(",", ".");
    if (cleaned === "" || /^\d{0,2}(?:\.\d{0,2})?$/.test(cleaned)) {
      setCdtRateInput(cleaned);
    }
  }

  const activeBankKey = comparison?.selectedBank.key;
  const affiliate = activeBankKey
    ? getBankAffiliateConfig(activeBankKey)
    : null;

  return (
    <section
      id="cdt-vs-cuenta-remunerada"
      aria-labelledby="cdt-vs-cuenta-titulo"
      className="rounded-3xl border border-secondary/20 bg-white p-5 md:p-8 shadow-md space-y-6 scroll-mt-24"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-secondary/10 pb-5">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 text-secondary px-3 py-1 text-xs font-agrandir font-bold uppercase">
            <Sparkles className="size-3.5" />
            CDT vs. Cuenta Remunerada
          </span>
          <h2
            id="cdt-vs-cuenta-titulo"
            className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
          >
            ¿Te conviene más un CDT o una Cuenta Remunerada hoy?
          </h2>
          <p className="font-canva-sans text-sm text-tertiary/80">
            Compara ganancia neta real considerando la diferencia tributaria en
            Colombia: retención del <strong>4% en CDTs</strong> vs.{" "}
            <strong>7% en cuentas remuneradas</strong> (cuando aplica umbral
            UVT) y el impacto del 4x1000.
          </p>
        </div>

        {comparison && (
          <div className="rounded-2xl bg-primary-background text-background px-4 py-3 shrink-0 space-y-0.5 max-w-sm">
            <p className="text-[11px] font-agrandir uppercase tracking-wide text-primary font-bold">
              Tasa CDT de equilibrio ({months}{" "}
              {months === 1 ? "mes" : "meses"})
            </p>
            <p className="font-agrandir font-bold text-lg">
              Mínimo {comparison.breakevenCdtEaPercent.toFixed(2)}% EA
            </p>
            <p className="font-canva-sans text-xs text-background/90">
              Para empatar en plata neta con{" "}
              <strong>{comparison.selectedBank.label}</strong> (
              {comparison.selectedBank.topRateLabel} EA).
            </p>
          </div>
        )}
      </div>

      {/* Controles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-4 space-y-2">
          <label
            htmlFor="cdt-capital-input"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Capital a invertir (COP)
          </label>
          <div className="flex items-center gap-2 rounded-xl border-2 border-secondary/20 bg-background px-3 py-2.5 focus-within:border-secondary">
            <span className="font-agrandir font-bold text-secondary">$</span>
            <input
              id="cdt-capital-input"
              type="text"
              inputMode="numeric"
              value={amountInput}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="10,000,000"
              className="w-full font-agrandir font-bold text-tertiary outline-none bg-transparent"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CAPITAL_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => {
                  setAmountInput(convertNumbertoString(preset.value));
                  trackEvent("cdt_vs_account_interact", {
                    control: "capital_preset",
                    capital_cop: preset.value,
                    months,
                  });
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                  capitalCop === preset.value
                    ? "bg-secondary text-white"
                    : "bg-secondary/10 text-secondary hover:bg-secondary/20"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-2">
          <label
            htmlFor="cdt-bank-select"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Cuenta remunerada (tasas vigentes)
          </label>
          <select
            id="cdt-bank-select"
            value={activeBankKey ?? ""}
            onChange={(e) => {
              const nextKey = e.target.value as ProfitabilityBankKey;
              setSelectedBankKey(nextKey);
              trackEvent("cdt_vs_account_interact", {
                control: "bank_select",
                bank_key: nextKey,
              });
            }}
            className="w-full rounded-xl border-2 border-secondary/20 bg-background px-3 py-2.5 font-agrandir font-bold text-sm text-tertiary outline-none focus:border-secondary cursor-pointer"
          >
            {(comparison?.availableBanks ?? []).map((bank) => (
              <option key={bank.key} value={bank.key}>
                {bank.label} ({bank.topRateLabel} EA)
              </option>
            ))}
          </select>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {TERM_PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMonths(m);
                  trackEvent("cdt_vs_account_interact", {
                    control: "term_months",
                    months: m,
                  });
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                  months === m
                    ? "bg-secondary text-white"
                    : "border border-secondary/20 bg-primary-foreground text-tertiary hover:border-secondary"
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-2">
          <label
            htmlFor="cdt-rate-input"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Tasa del CDT que te ofrecen (% EA)
          </label>
          <div className="flex items-center gap-2 rounded-xl border-2 border-secondary/20 bg-background px-3 py-2.5 focus-within:border-secondary">
            <input
              id="cdt-rate-input"
              type="text"
              inputMode="decimal"
              value={cdtRateInput}
              onChange={(e) => handleRateChange(e.target.value)}
              placeholder="10.5"
              className="w-full font-agrandir font-bold text-tertiary outline-none bg-transparent"
            />
            <span className="font-agrandir font-bold text-secondary text-sm">
              % EA
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CDT_RATE_PRESETS.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => {
                  setCdtRateInput(rate.toFixed(1));
                  trackEvent("cdt_vs_account_interact", {
                    control: "cdt_rate_preset",
                    cdt_ea_percent: rate,
                  });
                }}
                className={`rounded-lg px-2 py-1 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                  Math.abs(cdtEaPercent - rate) < 0.01
                    ? "bg-secondary text-white"
                    : "bg-secondary/10 text-secondary hover:bg-secondary/20"
                }`}
              >
                {rate.toFixed(1)}%
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Toggles de 4x1000 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="flex items-start gap-2.5 rounded-xl border border-secondary/20 bg-primary-foreground p-3 cursor-pointer">
          <input
            type="checkbox"
            checked={applyAccountGmf}
            onChange={(e) => setApplyAccountGmf(e.target.checked)}
            className="mt-0.5 size-4 accent-secondary cursor-pointer"
          />
          <span className="font-canva-sans text-xs text-tertiary leading-snug">
            <strong>Aplicar 4x1000 en la Cuenta Remunerada</strong> (0,4% al
            retirar si no está marcada como exenta hasta 350 UVT).
          </span>
        </label>

        <label className="flex items-start gap-2.5 rounded-xl border border-secondary/20 bg-primary-foreground p-3 cursor-pointer">
          <input
            type="checkbox"
            checked={applyCdtGmf}
            onChange={(e) => setApplyCdtGmf(e.target.checked)}
            className="mt-0.5 size-4 accent-secondary cursor-pointer"
          />
          <span className="font-canva-sans text-xs text-tertiary leading-snug">
            <strong>Aplicar 4x1000 en el CDT</strong> (0,4% al cancelar si el
            banco no lo asume o transfieres a otra entidad).
          </span>
        </label>
      </div>

      {/* Resultado comparativo */}
      {!comparison ? (
        <div className="rounded-2xl bg-primary-foreground p-5 text-center font-canva-sans text-sm text-tertiary/80">
          Ingresa un capital mayor a $0 COP para comparar tu CDT frente a la
          cuenta remunerada.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Tarjeta Cuenta Remunerada */}
            <article
              data-testid="cdt-vs-account-card"
              className={`rounded-2xl border p-5 space-y-4 ${
                comparison.winner === "account"
                  ? "border-secondary bg-primary/10 ring-2 ring-secondary/20"
                  : "border-secondary/20 bg-primary-foreground/50"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="rounded-xl bg-white p-2 border border-secondary/15">
                    <Wallet className="size-5 text-secondary" />
                  </div>
                  <div>
                    <p className="text-[11px] font-agrandir uppercase font-bold text-secondary">
                      Cuenta Remunerada
                    </p>
                    <h3 className="font-agrandir font-bold text-lg text-tertiary">
                      {comparison.selectedBank.label} (
                      {comparison.selectedBank.topRateLabel} EA)
                    </h3>
                  </div>
                </div>
                {comparison.winner === "account" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-agrandir font-bold text-white shrink-0">
                    <CheckCircle2 className="size-3.5" />
                    Gana +{formatCOP(comparison.differenceCop)}
                  </span>
                )}
              </div>

              <dl className="space-y-2 text-sm font-canva-sans">
                <div className="flex justify-between">
                  <dt className="text-tertiary/75">Interés bruto ({months}m)</dt>
                  <dd className="font-bold text-tertiary">
                    {formatCOP(comparison.selectedBank.grossInterestCop)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-tertiary/75">Retención en la fuente (7%)</dt>
                  <dd className="text-tertiary/85">
                    -{formatCOP(comparison.selectedBank.retentionCop)}
                  </dd>
                </div>
                {applyAccountGmf && (
                  <div className="flex justify-between">
                    <dt className="text-tertiary/75">4x1000 al retirar (0,4%)</dt>
                    <dd className="text-red-700">
                      -{formatCOP(comparison.selectedBank.gmf4x1000Cop)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-secondary/15 pt-2">
                  <dt className="font-agrandir font-bold text-tertiary">
                    Ganancia neta en tu bolsillo
                  </dt>
                  <dd className="font-agrandir font-bold text-lg text-green-700">
                    {formatCOP(comparison.selectedBank.netGainCop)}
                  </dd>
                </div>
                <div className="flex justify-between text-xs text-tertiary/75">
                  <dt>Saldo final estimado</dt>
                  <dd className="font-bold">
                    {formatCOP(comparison.selectedBank.netFinalCop)} (
                    {comparison.selectedBank.annualizedNetYieldPercent.toFixed(
                      2,
                    )}
                    % EA neta)
                  </dd>
                </div>
              </dl>

              <p className="rounded-xl bg-white/80 px-3 py-2 text-xs font-canva-sans text-tertiary/85">
                <strong>Liquidez:</strong> Inmediata 24/7. La tasa puede variar
                si el banco ajusta sus condiciones.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {affiliate && (
                  <a
                    href={affiliate.url}
                    target="_blank"
                    rel="noopener noreferrer sponsored nofollow"
                    onClick={() =>
                      trackEvent("affiliate_click", {
                        item_type: "savings_account",
                        item_name: comparison.selectedBank.label,
                        bank_key: comparison.selectedBank.key,
                        placement: "cdt_vs_account_comparator",
                        destination_url: affiliate.url,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/90"
                  >
                    Abrir en {comparison.selectedBank.label}
                    <ExternalLink className="size-3.5" />
                  </a>
                )}
                <Link
                  href={comparison.selectedBank.href}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/25 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/5"
                >
                  Simular día a día
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </article>

            {/* Tarjeta CDT */}
            <article
              data-testid="cdt-vs-cdt-card"
              className={`rounded-2xl border p-5 space-y-4 ${
                comparison.winner === "cdt"
                  ? "border-secondary bg-primary/10 ring-2 ring-secondary/20"
                  : "border-secondary/20 bg-primary-foreground/50"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="rounded-xl bg-white p-2 border border-secondary/15">
                    <Landmark className="size-5 text-secondary" />
                  </div>
                  <div>
                    <p className="text-[11px] font-agrandir uppercase font-bold text-secondary">
                      CDT Bancario / Digital
                    </p>
                    <h3 className="font-agrandir font-bold text-lg text-tertiary">
                      CDT a {months}m ({comparison.cdt.eaLabel} EA)
                    </h3>
                  </div>
                </div>
                {comparison.winner === "cdt" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-agrandir font-bold text-white shrink-0">
                    <CheckCircle2 className="size-3.5" />
                    Gana +{formatCOP(comparison.differenceCop)}
                  </span>
                )}
              </div>

              <dl className="space-y-2 text-sm font-canva-sans">
                <div className="flex justify-between">
                  <dt className="text-tertiary/75">Interés bruto ({months}m)</dt>
                  <dd className="font-bold text-tertiary">
                    {formatCOP(comparison.cdt.grossInterestCop)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-tertiary/75">Retención en la fuente (4%)</dt>
                  <dd className="text-tertiary/85">
                    -{formatCOP(comparison.cdt.retentionCop)}
                  </dd>
                </div>
                {applyCdtGmf && (
                  <div className="flex justify-between">
                    <dt className="text-tertiary/75">4x1000 al cancelar (0,4%)</dt>
                    <dd className="text-red-700">
                      -{formatCOP(comparison.cdt.gmf4x1000Cop)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-secondary/15 pt-2">
                  <dt className="font-agrandir font-bold text-tertiary">
                    Ganancia neta en tu bolsillo
                  </dt>
                  <dd
                    className={`font-agrandir font-bold text-lg ${
                      comparison.cdt.netGainCop >= 0
                        ? "text-green-700"
                        : "text-red-700"
                    }`}
                  >
                    {formatCOP(comparison.cdt.netGainCop)}
                  </dd>
                </div>
                <div className="flex justify-between text-xs text-tertiary/75">
                  <dt>Saldo final estimado</dt>
                  <dd className="font-bold">
                    {formatCOP(comparison.cdt.netFinalCop)} (
                    {comparison.cdt.annualizedNetYieldPercent.toFixed(2)}% EA
                    neta)
                  </dd>
                </div>
              </dl>

              <p className="rounded-xl bg-white/80 px-3 py-2 text-xs font-canva-sans text-tertiary/85 inline-flex items-start gap-1.5">
                <Lock className="size-3.5 text-secondary shrink-0 mt-0.5" />
                <span>
                  <strong>Liquidez:</strong> Plazo fijo de {months}{" "}
                  {months === 1 ? "mes" : "meses"}. Amarras la tasa pactada todo
                  el periodo aunque bajen las tasas del mercado.
                </span>
              </p>

              <div className="pt-1">
                <Link
                  href="/recursos#plantilla-finanzas-colombia"
                  onClick={() =>
                    trackEvent("product_cta_click", {
                      product_id: "plantilla-finanzas-colombia",
                      source: "cdt_vs_account_comparator",
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/25 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/5"
                >
                  Organizar metas en Plantilla PRO
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </article>
          </div>

          <div
            data-testid="cdt-vs-account-verdict"
            className="rounded-2xl border border-secondary/15 bg-primary-foreground p-4 text-xs md:text-sm font-canva-sans text-tertiary"
          >
            {comparison.winner === "account" && (
              <p>
                <strong>Conclusión neta:</strong> Hoy{" "}
                <strong>{comparison.selectedBank.label}</strong> supera al CDT
                del {comparison.cdt.eaLabel} EA por{" "}
                <strong>{formatCOP(comparison.differenceCop)}</strong> netos y
                mantiene tu dinero disponible 24/7. Para que el CDT te gane,
                debe ofrecerte más de{" "}
                <strong>{comparison.breakevenCdtEaPercent.toFixed(2)}% EA</strong>.
              </p>
            )}
            {comparison.winner === "cdt" && (
              <p>
                <strong>Conclusión neta:</strong> El CDT del{" "}
                <strong>{comparison.cdt.eaLabel} EA</strong> deja{" "}
                <strong>{formatCOP(comparison.differenceCop)}</strong> más que{" "}
                {comparison.selectedBank.label} gracias a la menor retención en
                la fuente (4% vs. 7%) y a su tasa fija. Úsalo solo si no
                necesitarás ese dinero durante los próximos {months} meses.
              </p>
            )}
            {comparison.winner === "tie" && (
              <p>
                <strong>Empate técnico:</strong> Ambos vehículos entregan el
                mismo saldo neto al final de {months} meses. Conviene la{" "}
                <strong>Cuenta Remunerada</strong> si priorizas liquidez
                inmediata, o el <strong>CDT</strong> si quieres asegurar tasa
                fija ante posibles recortes de tasas.
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
