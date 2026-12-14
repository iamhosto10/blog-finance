"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  FileSpreadsheet,
  Flame,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import type { ProfitabilityBankKey } from "@/lib/profitabilityCopy";
import type { ProfitabilityRatesMap } from "@/lib/profitabilityRanking";
import {
  compareRealReturnInstruments,
  DEFAULT_COLOMBIA_IPC_PERCENT,
  INFLATION_IPC_SCENARIOS_CO,
  REAL_RETURN_HORIZONS_MONTHS,
} from "@/lib/realReturnInflation";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

const CAPITAL_PRESETS = [
  { label: "$5M", value: 5_000_000 },
  { label: "$10M", value: 10_000_000 },
  { label: "$25M", value: 25_000_000 },
  { label: "$50M", value: 50_000_000 },
];

export default function RealReturnInflationComparator({
  profitability,
}: {
  profitability: Partial<ProfitabilityRatesMap> | null | undefined;
}) {
  const [capitalInput, setCapitalInput] = useState("10,000,000");
  const [months, setMonths] = useState(12);
  const [ipcInput, setIpcInput] = useState(String(DEFAULT_COLOMBIA_IPC_PERCENT));
  const [cdtEaInput, setCdtEaInput] = useState("10.2");
  const [ficEaInput, setFicEaInput] = useState("9.8");
  const [ficFeeInput, setFicFeeInput] = useState("1.2");
  const [selectedBankKey, setSelectedBankKey] = useState<
    ProfitabilityBankKey | undefined
  >(undefined);
  const [applyGmf4x1000, setApplyGmf4x1000] = useState(false);

  const capitalCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(capitalInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [capitalInput]);

  function parseRate(raw: string, fallback: number, max = 40): number {
    const cleaned = raw.replace(",", ".");
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, max) : fallback;
  }

  const annualInflationPercent = useMemo(
    () => parseRate(ipcInput, DEFAULT_COLOMBIA_IPC_PERCENT),
    [ipcInput],
  );
  const cdtEaPercent = useMemo(() => parseRate(cdtEaInput, 10.2), [cdtEaInput]);
  const ficGrossEaPercent = useMemo(() => parseRate(ficEaInput, 9.8), [ficEaInput]);
  const ficAdminFeePercent = useMemo(() => parseRate(ficFeeInput, 1.2, 10), [ficFeeInput]);

  const comparison = useMemo(
    () =>
      compareRealReturnInstruments({
        profitability,
        capitalCop,
        months,
        annualInflationPercent,
        cdtEaPercent,
        ficGrossEaPercent,
        ficAdminFeePercent,
        bankKey: selectedBankKey,
        applyGmf4x1000,
      }),
    [
      profitability,
      capitalCop,
      months,
      annualInflationPercent,
      cdtEaPercent,
      ficGrossEaPercent,
      ficAdminFeePercent,
      selectedBankKey,
      applyGmf4x1000,
    ],
  );

  function trackInteract(
    action: string,
    extra?: Record<string, string | number | boolean>,
  ) {
    trackEvent("real_return_inflation_interact", {
      action,
      months,
      ipc_percent: annualInflationPercent,
      apply_4x1000: applyGmf4x1000,
      ...extra,
    });
  }

  function handleRateChange(
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
    action: string,
  ) {
    const cleaned = value.replace(",", ".");
    if (cleaned === "" || /^\d{0,2}(?:\.\d{0,2})?$/.test(cleaned)) {
      setter(cleaned);
      trackInteract(action);
    }
  }

  return (
    <section
      id="rentabilidad-real-inflacion"
      aria-labelledby="rentabilidad-real-titulo"
      className="rounded-3xl border border-secondary/20 bg-white p-5 md:p-8 shadow-md space-y-6 scroll-mt-24"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-secondary/10 pb-5">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 text-secondary px-3 py-1 text-xs font-agrandir font-bold uppercase">
            <Flame className="size-3.5" aria-hidden="true" />
            Rentabilidad Real (Fórmula de Fisher) vs. Inflación IPC
          </span>
          <h2
            id="rentabilidad-real-titulo"
            className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
          >
            ¿Tu ahorro realmente le gana a la inflación en Colombia?
          </h2>
          <p className="font-canva-sans text-sm text-tertiary/85">
            Compara el poder adquisitivo real entre <strong>Cuenta Remunerada</strong>,{" "}
            <strong>CDT Bancario</strong> y <strong>FIC Conservador</strong> descontando
            inflación (IPC), retención en la fuente, comisión de administración y 4x1000.
          </p>
        </div>

        {comparison && (
          <div className="rounded-2xl bg-primary-background text-background px-4 py-3 shrink-0 space-y-0.5">
            <p className="text-[11px] font-agrandir uppercase tracking-wide text-primary font-bold">
              CDT mínimo para empatar IPC ({annualInflationPercent.toFixed(1)}%)
            </p>
            <p className="font-agrandir font-bold text-lg md:text-xl">
              {comparison.breakevenGrossCdtEaForInflationPercent.toFixed(2)}% EA bruta
            </p>
            <p className="font-canva-sans text-xs text-background/90">
              Dinero quieto al 0% pierde {formatCOP(comparison.cashIdleRealLossCop)} reales
            </p>
          </div>
        )}
      </div>

      {/* Controles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="real-return-capital"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Capital a invertir (COP)
          </label>
          <input
            id="real-return-capital"
            type="text"
            inputMode="numeric"
            value={capitalInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value)) return;
              const normalized = convertStringtoNumber(e.target.value);
              setCapitalInput(normalized ? convertNumbertoString(normalized) : "");
              trackInteract("capital_change");
            }}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="flex flex-wrap gap-1.5 pt-1">
            {CAPITAL_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => {
                  setCapitalInput(convertNumbertoString(preset.value));
                  trackInteract("capital_preset", { capital_cop: preset.value });
                }}
                className="rounded-lg border border-secondary/20 bg-primary-foreground px-2 py-1 text-[11px] font-agrandir font-bold text-secondary hover:bg-primary/25 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="real-return-ipc"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Inflación anual IPC Colombia (%)
          </label>
          <input
            id="real-return-ipc"
            type="text"
            inputMode="decimal"
            value={ipcInput}
            onChange={(e) => handleRateChange(e.target.value, setIpcInput, "ipc_change")}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="flex flex-wrap gap-1.5 pt-1">
            {INFLATION_IPC_SCENARIOS_CO.map((ipc) => (
              <button
                key={ipc}
                type="button"
                onClick={() => {
                  setIpcInput(String(ipc));
                  trackInteract("ipc_preset", { ipc_percent: ipc });
                }}
                className="rounded-lg border border-secondary/20 bg-primary-foreground px-2 py-1 text-[11px] font-agrandir font-bold text-secondary hover:bg-primary/25 cursor-pointer"
              >
                {ipc.toFixed(1)}%
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="real-return-cdt-ea"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Tasa CDT (% EA) y Cuenta Remunerada
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              id="real-return-cdt-ea"
              type="text"
              inputMode="decimal"
              aria-label="Tasa CDT efectiva anual"
              value={cdtEaInput}
              onChange={(e) =>
                handleRateChange(e.target.value, setCdtEaInput, "cdt_rate_change")
              }
              className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {comparison && (
              <select
                aria-label="Entidad de cuenta remunerada"
                value={comparison.selectedBank.key}
                onChange={(e) => {
                  const bankKey = e.target.value as ProfitabilityBankKey;
                  setSelectedBankKey(bankKey);
                  trackInteract("bank_change", { bank_key: bankKey });
                }}
                className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-2.5 py-2.5 text-xs font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {comparison.availableBanks.map((bank) => (
                  <option key={bank.key} value={bank.key}>
                    {bank.label} ({bank.topRateLabel})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="real-return-fic-ea"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            FIC Conservador (% EA / Comisión %)
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              id="real-return-fic-ea"
              type="text"
              inputMode="decimal"
              aria-label="Tasa bruta FIC efectiva anual"
              value={ficEaInput}
              onChange={(e) =>
                handleRateChange(e.target.value, setFicEaInput, "fic_rate_change")
              }
              className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <input
              id="real-return-fic-fee"
              type="text"
              inputMode="decimal"
              aria-label="Comisión anual FIC"
              value={ficFeeInput}
              onChange={(e) =>
                handleRateChange(e.target.value, setFicFeeInput, "fic_fee_change")
              }
              className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* Plazo y 4x1000 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-agrandir font-bold uppercase text-secondary/80 mr-1">
            Horizonte:
          </span>
          {REAL_RETURN_HORIZONS_MONTHS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMonths(m);
                trackInteract("months_change", { months: m });
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                months === m
                  ? "bg-secondary text-white"
                  : "border border-secondary/20 bg-primary-foreground text-tertiary hover:border-secondary"
              }`}
            >
              {m} meses
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-canva-sans font-semibold text-tertiary cursor-pointer">
          <input
            type="checkbox"
            checked={applyGmf4x1000}
            onChange={(e) => {
              setApplyGmf4x1000(e.target.checked);
              trackInteract("gmf_toggle", { apply_4x1000: e.target.checked });
            }}
            className="size-4 accent-secondary"
          />
          Incluir descuento de 4x1000 (0,4% al retirar)
        </label>
      </div>

      {/* Veredicto y tarjetas de resultado */}
      {comparison && (
        <>
          <div
            data-testid="real-return-verdict"
            className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              comparison.winner.beatsInflation
                ? "border-secondary/25 bg-primary-foreground"
                : "border-amber-300 bg-amber-50"
            }`}
          >
            <div className="flex items-start gap-2.5">
              {comparison.winner.beatsInflation ? (
                <TrendingUp className="size-5 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <TrendingDown className="size-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <p className="font-canva-sans text-sm text-tertiary">
                Con IPC del <strong>{comparison.annualInflationPercent.toFixed(1)}%</strong> a{" "}
                <strong>{comparison.months} meses</strong>, la mejor opción es{" "}
                <strong className="text-secondary">{comparison.winner.title}</strong> con{" "}
                <strong>
                  tasa real Fisher de {comparison.winner.realFisherEaPercent.toFixed(2)}% EA
                </strong>{" "}
                ({comparison.winner.realPurchasingPowerDeltaCop >= 0 ? "+" : ""}
                {formatCOP(comparison.winner.realPurchasingPowerDeltaCop)} en poder adquisitivo
                real frente a perder {formatCOP(comparison.cashIdleRealLossCop)} en efectivo al 0%).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {comparison.vehicles.map((vehicle) => {
              const isWinner = vehicle.id === comparison.winner.id;
              return (
                <article
                  key={vehicle.id}
                  data-testid={`real-return-card-${vehicle.id}`}
                  className={`rounded-2xl border p-4 space-y-3 ${
                    isWinner
                      ? "border-secondary bg-primary-foreground/70 shadow-sm"
                      : "border-secondary/15 bg-tertiary-foreground/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-agrandir font-bold text-base text-secondary">
                        {vehicle.title}
                      </h3>
                      <p className="font-canva-sans text-xs text-tertiary/80">
                        {vehicle.subtitle}
                      </p>
                    </div>
                    {isWinner && (
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-agrandir font-bold uppercase text-white shrink-0">
                        Mejor real
                      </span>
                    )}
                  </div>

                  <div className="rounded-xl bg-white border border-secondary/15 p-3">
                    <p className="text-[11px] font-agrandir font-bold uppercase text-secondary/75">
                      Rentabilidad real (Fisher)
                    </p>
                    <p
                      className={`font-agrandir font-bold text-xl ${
                        vehicle.beatsInflation ? "text-secondary" : "text-amber-700"
                      }`}
                    >
                      {vehicle.realFisherEaPercent >= 0 ? "+" : ""}
                      {vehicle.realFisherEaPercent.toFixed(2)}% EA real
                    </p>
                    <p className="font-canva-sans text-xs text-tertiary/85">
                      Poder de compra final: {formatCOP(vehicle.purchasingPowerFinalCop)}
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 gap-y-1.5 text-xs font-canva-sans">
                    <dt className="text-tertiary/80">Tasa nominal neta</dt>
                    <dd className="text-right font-semibold text-secondary">
                      {vehicle.effectiveNetEaPercent.toFixed(2)}% EA
                    </dd>
                    <dt className="text-tertiary/80">Saldo nominal neto</dt>
                    <dd className="text-right font-semibold text-tertiary">
                      {formatCOP(vehicle.nominalNetFinalCop)}
                    </dd>
                    <dt className="text-tertiary/80">Retefuente + Comisión</dt>
                    <dd className="text-right font-semibold text-tertiary">
                      -{formatCOP(vehicle.retentionCop + vehicle.adminFeeCop)}
                    </dd>
                    <dt className="text-tertiary/80">Impacto 4x1000</dt>
                    <dd className="text-right font-semibold text-tertiary">
                      -{formatCOP(vehicle.gmf4x1000Cop)}
                    </dd>
                  </dl>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* CTA puente hacia /recursos */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-secondary/15 bg-tertiary-foreground p-4">
        <p className="font-canva-sans text-xs md:text-sm text-tertiary">
          ¿Quieres proyectar tus metas con inflación, CDT y bolsillos en un solo tablero en
          Excel/Google Sheets?
        </p>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            href="/recursos#plantilla-finanzas-colombia"
            onClick={() =>
              trackEvent("product_cta_click", {
                product_id: "plantilla-finanzas-colombia",
                source: "real_return_inflation_comparator",
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/90 transition-colors"
          >
            <FileSpreadsheet className="size-3.5" aria-hidden="true" />
            Plantilla PRO ($39.000)
          </Link>
          <Link
            href="/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1"
            onClick={() =>
              trackEvent("product_cta_click", {
                product_id: "diagnostico-financiero-1a1",
                source: "real_return_inflation_comparator",
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-3.5 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
          >
            Diagnóstico 1-a-1
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
