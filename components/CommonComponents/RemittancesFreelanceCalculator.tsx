"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  Globe2,
  Landmark,
  SlidersHorizontal,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import {
  rankProfitabilityBanks,
  type ProfitabilityRatesMap,
} from "@/lib/profitabilityRanking";
import {
  compareFreelanceRemittances,
  DEFAULT_REMITTANCE_CHANNELS,
  REMITTANCE_PRESETS,
  type RemittanceChannelId,
  type RemittanceFrequency,
  type RemittancePreset,
} from "@/lib/remittancesFreelanceHelpers";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface RemittancesFreelanceCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
  trmCop: number;
}

function parsePositiveNumber(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function RemittancesFreelanceCalculator({
  profitability,
  trmCop,
}: RemittancesFreelanceCalculatorProps) {
  const initial = REMITTANCE_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [usdInput, setUsdInput] = useState(
    convertNumbertoString(String(initial.grossUsdAmount)),
  );
  const [frequency, setFrequency] = useState<RemittanceFrequency>(
    initial.frequency,
  );
  const [customTrmInput, setCustomTrmInput] = useState(
    String(Math.round(trmCop)),
  );
  const [applyGmf4x1000, setApplyGmf4x1000] = useState(initial.applyGmf4x1000);
  const [use350UvtExemption, setUse350UvtExemption] = useState(
    initial.use350UvtExemption,
  );
  const [showCustomRates, setShowCustomRates] = useState(false);

  const [global66Spread, setGlobal66Spread] = useState(
    String(DEFAULT_REMITTANCE_CHANNELS[0].fxSpreadPercent),
  );
  const [wiseSpread, setWiseSpread] = useState(
    String(DEFAULT_REMITTANCE_CHANNELS[1].fxSpreadPercent),
  );
  const [wisePercentFee, setWisePercentFee] = useState(
    String(DEFAULT_REMITTANCE_CHANNELS[1].percentFee),
  );
  const [payoneerSpread, setPayoneerSpread] = useState(
    String(DEFAULT_REMITTANCE_CHANNELS[2].fxSpreadPercent),
  );
  const [bankSpread, setBankSpread] = useState(
    String(DEFAULT_REMITTANCE_CHANNELS[3].fxSpreadPercent),
  );
  const [bankFixedUsd, setBankFixedUsd] = useState(
    String(DEFAULT_REMITTANCE_CHANNELS[3].fixedFeeUsd),
  );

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

  const applyPreset = (preset: RemittancePreset) => {
    setActivePresetId(preset.id);
    setUsdInput(convertNumbertoString(String(preset.grossUsdAmount)));
    setFrequency(preset.frequency);
    setApplyGmf4x1000(preset.applyGmf4x1000);
    setUse350UvtExemption(preset.use350UvtExemption);

    trackEvent("remittance_freelance_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      compareFreelanceRemittances({
        grossUsdAmount: parsePositiveNumber(usdInput) || 1_000,
        trmCop: Number(customTrmInput) || trmCop,
        frequency,
        applyGmf4x1000,
        use350UvtExemption,
        savingsAccountEaPercent: topBankEaPercent,
        channels: {
          global66: { fxSpreadPercent: Number(global66Spread) || 0 },
          wise: {
            fxSpreadPercent: Number(wiseSpread) || 0,
            percentFee: Number(wisePercentFee) || 0,
          },
          payoneer: { fxSpreadPercent: Number(payoneerSpread) || 0 },
          traditional_bank: {
            fxSpreadPercent: Number(bankSpread) || 0,
            fixedFeeUsd: Number(bankFixedUsd) || 0,
          },
        },
      }),
    [
      usdInput,
      customTrmInput,
      trmCop,
      frequency,
      applyGmf4x1000,
      use350UvtExemption,
      topBankEaPercent,
      global66Spread,
      wiseSpread,
      wisePercentFee,
      payoneerSpread,
      bankSpread,
      bankFixedUsd,
    ],
  );

  const channelLinkById: Partial<Record<RemittanceChannelId, string>> = {
    global66: "/calculadoras/global66",
    traditional_bank: "/calculadoras/conversor-dolares",
  };

  return (
    <section
      id="simulador-remesas-freelancers"
      aria-labelledby="simulador-remesas-freelancers-titulo"
      className="my-8 rounded-2xl border border-secondary/20 bg-white p-5 shadow-sm md:p-7"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-xs font-agrandir font-bold text-secondary">
            <Globe2 className="size-3.5" />
            Remesas y Pagos Internacionales · TRM en Vivo
          </span>
          <h2
            id="simulador-remesas-freelancers-titulo"
            className="font-agrandir text-xl font-bold text-tertiary md:text-2xl"
          >
            ¿Cuánto COP Netos Recibes por Tus Pagos en Dólares en Colombia?
          </h2>
          <p className="max-w-3xl font-canva-sans text-sm text-tertiary/80">
            Compara <strong>Global66</strong>, <strong>Wise</strong>,{" "}
            <strong>Payoneer</strong> y <strong>Giro SWIFT bancario</strong>{" "}
            sobre la TRM oficial (
            <strong>${Math.round(trmCop).toLocaleString("es-CO")} COP</strong>),
            incluyendo spread cambiario, comisión fija/SWIFT y 4x1000 (tope
            exento 350 UVT).
          </p>
        </div>

        <Link
          href="/calculadoras/tarifa-freelance-independientes"
          className="inline-flex items-center gap-1.5 rounded-lg border border-secondary/25 bg-primary/40 px-3 py-1.5 text-xs font-agrandir font-bold text-secondary transition-colors hover:bg-primary"
        >
          Calcular PILA 40% y tarifa USD <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Presets */}
      <div className="mb-6 flex flex-wrap gap-2">
        {REMITTANCE_PRESETS.map((preset) => {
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

      {/* Controles */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="rem-usd"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Monto bruto a recibir (USD)
          </label>
          <input
            id="rem-usd"
            type="text"
            inputMode="numeric"
            value={usdInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value)) return;
              setActivePresetId("");
              setUsdInput(convertNumbertoString(e.target.value));
            }}
            onBlur={() =>
              trackEvent("remittance_freelance_interact", {
                action: "edit_usd",
                usd: parsePositiveNumber(usdInput),
              })
            }
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="rem-frequency"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Frecuencia del pago
          </label>
          <select
            id="rem-frequency"
            value={frequency}
            onChange={(e) => {
              setActivePresetId("");
              setFrequency(e.target.value as RemittanceFrequency);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          >
            <option value="monthly">Mensual (12 cobros al año)</option>
            <option value="one_time">Pago único / puntual</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="rem-trm"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            TRM de referencia (COP / USD)
          </label>
          <input
            id="rem-trm"
            type="number"
            min={1000}
            max={12000}
            step={10}
            value={customTrmInput}
            onChange={(e) => setCustomTrmInput(e.target.value)}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div className="flex flex-col justify-center gap-2 rounded-xl border border-secondary/15 bg-primary-foreground/60 px-3.5 py-2.5">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-canva-sans text-tertiary">
            <input
              type="checkbox"
              checked={applyGmf4x1000}
              onChange={(e) => setApplyGmf4x1000(e.target.checked)}
              className="size-4 accent-secondary"
            />
            Incluir 4x1000 (0,4%) al retirar a cuenta COP
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-canva-sans text-tertiary">
            <input
              type="checkbox"
              checked={use350UvtExemption}
              disabled={!applyGmf4x1000}
              onChange={(e) => setUse350UvtExemption(e.target.checked)}
              className="size-4 accent-secondary disabled:opacity-50"
            />
            Aplicar exención 350 UVT ({formatCOP(result.exemptCapCop)})
          </label>
        </div>
      </div>

      {/* Toggle para editar spreads y comisiones */}
      <div className="mt-4">
        <button
          type="button"
          onClick={() => setShowCustomRates((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary hover:underline"
        >
          <SlidersHorizontal className="size-3.5" />
          {showCustomRates
            ? "Ocultar ajuste fino de spreads y comisiones"
            : "Ajustar spreads y comisiones de cada plataforma"}
        </button>

        {showCustomRates && (
          <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-secondary/15 bg-primary-foreground/40 p-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="spread-global66"
                className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
              >
                Global66 — Spread TRM (%)
              </label>
              <input
                id="spread-global66"
                type="number"
                min={0}
                max={10}
                step={0.05}
                value={global66Spread}
                onChange={(e) => setGlobal66Spread(e.target.value)}
                className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="spread-wise"
                className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
              >
                Wise — Spread TRM (%)
              </label>
              <input
                id="spread-wise"
                type="number"
                min={0}
                max={10}
                step={0.05}
                value={wiseSpread}
                onChange={(e) => setWiseSpread(e.target.value)}
                className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="fee-wise"
                className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
              >
                Wise — Comisión envío (%)
              </label>
              <input
                id="fee-wise"
                type="number"
                min={0}
                max={10}
                step={0.05}
                value={wisePercentFee}
                onChange={(e) => setWisePercentFee(e.target.value)}
                className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="spread-payoneer"
                className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
              >
                Payoneer — Spread TRM (%)
              </label>
              <input
                id="spread-payoneer"
                type="number"
                min={0}
                max={10}
                step={0.1}
                value={payoneerSpread}
                onChange={(e) => setPayoneerSpread(e.target.value)}
                className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="spread-bank"
                className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
              >
                Banco SWIFT — Spread TRM (%)
              </label>
              <input
                id="spread-bank"
                type="number"
                min={0}
                max={15}
                step={0.1}
                value={bankSpread}
                onChange={(e) => setBankSpread(e.target.value)}
                className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="fee-bank-usd"
                className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
              >
                Banco SWIFT — Comisión fija (USD)
              </label>
              <input
                id="fee-bank-usd"
                type="number"
                min={0}
                max={200}
                step={1}
                value={bankFixedUsd}
                onChange={(e) => setBankFixedUsd(e.target.value)}
                className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {/* Veredicto */}
      <div
        data-testid="remittance-verdict"
        className="mt-6 rounded-2xl border-2 border-secondary/30 bg-primary-foreground p-4 md:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
              <CheckCircle2 className="size-4" />
              Canal con mayor ingreso neto en COP
            </span>
            <p className="font-agrandir text-lg font-bold text-tertiary md:text-xl">
              Conviene más{" "}
              <span className="text-secondary">{result.winner.name}</span>:{" "}
              recibes{" "}
              <span className="text-secondary">
                {formatCOP(result.winner.netReceivedCop)}
              </span>{" "}
              (costo total {result.winner.allInCostPercent.toFixed(2)}% sobre
              TRM)
            </p>
            <p className="font-canva-sans text-xs text-tertiary/85">
              Frente a un giro SWIFT en banco tradicional (
              {formatCOP(result.traditionalBank.netReceivedCop)}), ahorras{" "}
              <strong>
                {formatCOP(result.savingsVsTraditionalPerTransferCop)}
              </strong>{" "}
              por transferencia
              {result.frequency === "monthly"
                ? ` — equivalente a ${formatCOP(result.annualSavingsVsTraditionalCop)} al año.`
                : "."}
            </p>
          </div>

          <div className="rounded-xl border border-secondary/20 bg-white px-4 py-2.5 text-right">
            <p className="font-canva-sans text-[11px] text-tertiary/75">
              Valor bruto a TRM oficial
            </p>
            <p
              data-testid="remittance-gross-cop"
              className="font-agrandir text-lg font-bold text-tertiary"
            >
              {formatCOP(result.grossCopAtTrm)}
            </p>
          </div>
        </div>
      </div>

      {/* Tarjetas por canal */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {result.channels.map((channel) => {
          const isWinner = channel.id === result.winner.id;
          const extraHref = channelLinkById[channel.id];
          return (
            <div
              key={channel.id}
              data-testid={`remittance-card-${channel.id}`}
              className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                isWinner
                  ? "border-secondary bg-secondary/5 shadow-sm"
                  : "border-secondary/20 bg-white"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-agrandir text-base font-bold text-tertiary">
                      {channel.name}
                    </h3>
                    <p className="font-canva-sans text-xs text-tertiary/75">
                      {channel.settlementHint}
                    </p>
                  </div>
                  {isWinner && (
                    <span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-white">
                      Mejor neto
                    </span>
                  )}
                </div>

                <div className="flex items-baseline justify-between border-t border-secondary/10 pt-2.5">
                  <span className="font-canva-sans text-xs text-tertiary/80">
                    Neto recibido en COP
                  </span>
                  <span className="font-agrandir text-xl font-bold text-secondary">
                    {formatCOP(channel.netReceivedCop)}
                  </span>
                </div>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-canva-sans">
                  <div className="flex justify-between">
                    <dt className="text-tertiary/70">Tasa aplicada:</dt>
                    <dd className="font-semibold text-tertiary">
                      ${Math.round(channel.effectiveTrmCop).toLocaleString("es-CO")}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-tertiary/70">Costo total:</dt>
                    <dd className="font-semibold text-tertiary">
                      {channel.allInCostPercent.toFixed(2)}%
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-tertiary/70">Spread TRM:</dt>
                    <dd className="text-tertiary">
                      -{formatCOP(channel.fxSpreadLossCop)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-tertiary/70">Comisiones:</dt>
                    <dd className="text-tertiary">
                      -{formatCOP(channel.fixedAndWireFeeCop + channel.percentFeeCop)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-tertiary/70">4x1000:</dt>
                    <dd className="text-tertiary">
                      -{formatCOP(channel.gmf4x1000Cop)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-tertiary/70">
                      {result.frequency === "monthly" ? "Neto anual:" : "Interés 1a EA:"}
                    </dt>
                    <dd className="font-semibold text-secondary">
                      {result.frequency === "monthly"
                        ? formatCOP(channel.annualNetCop)
                        : `+${formatCOP(channel.oneYearSavingsInterestCop)}`}
                    </dd>
                  </div>
                </dl>
              </div>

              {extraHref && (
                <div className="mt-3 border-t border-secondary/10 pt-2.5">
                  <Link
                    href={extraHref}
                    className="inline-flex items-center gap-1 text-xs font-agrandir font-bold text-secondary hover:underline"
                  >
                    Ver simulador relacionado <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Puente a Cuenta EA líder en Sanity y Régimen Tributario */}
      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl border border-secondary/15 bg-primary-foreground/60 p-4">
          <Landmark className="mt-0.5 size-5 shrink-0 text-secondary" />
          <div className="space-y-1 text-xs font-canva-sans text-tertiary">
            <p className="font-agrandir font-bold text-secondary">
              ¿Qué hacer con tu ingreso neto en COP?
            </p>
            <p>
              Si estacionas este pago de{" "}
              <strong>{formatCOP(result.winner.netReceivedCop)}</strong> en la
              cuenta remunerada líder hoy (
              <strong>
                {topBank?.label ?? "Cuenta EA"} al {topBankEaPercent.toFixed(2)}%
                EA
              </strong>
              ), te generaría{" "}
              <strong>
                +{formatCOP(result.winner.oneYearSavingsInterestCop)}
              </strong>{" "}
              netos en 12 meses (descontando 7% de retención).
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-secondary/15 bg-primary-foreground/60 p-4">
          <Banknote className="mt-0.5 size-5 shrink-0 text-secondary" />
          <div className="space-y-1 text-xs font-canva-sans text-tertiary">
            <p className="font-agrandir font-bold text-secondary">
              Optimiza tu tributación como freelancer exportador
            </p>
            <p>
              Recuerda validar si tus ingresos en USD califican como exportación
              de servicios (exentos de IVA) y compara{" "}
              <Link
                href="/calculadoras/regimen-simple-vs-ordinario-colombia"
                className="font-semibold text-secondary underline"
              >
                Régimen Simple (RST) vs. Ordinario
              </Link>{" "}
              junto con tu{" "}
              <Link
                href="/calculadoras/tarifa-freelance-independientes"
                className="font-semibold text-secondary underline"
              >
                PILA al 40%
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
