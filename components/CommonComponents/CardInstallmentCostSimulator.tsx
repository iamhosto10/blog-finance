"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CreditCard,
  ExternalLink,
  Percent,
} from "lucide-react";
import type { Card } from "@/lib/interface";
import {
  COLOMBIA_REFERENCE_USURY_EA,
  INSTALLMENT_PURCHASE_PRESETS,
  INSTALLMENT_TERM_OPTIONS,
  simulateCardInstallmentCost,
} from "@/lib/cardComparatorHighlights";
import { isSafeExternalUrl } from "@/lib/affiliates";
import { trackEvent } from "@/lib/gtag";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface CardInstallmentCostSimulatorProps {
  cards: Card[];
  selectedCards: Card[];
}

export default function CardInstallmentCostSimulator({
  cards,
  selectedCards,
}: CardInstallmentCostSimulatorProps) {
  const defaultCard = selectedCards[0] ?? cards[0] ?? null;

  const [selectedCardId, setSelectedCardId] = useState<string>(
    defaultCard?._id ?? "custom",
  );
  const [purchaseInput, setPurchaseInput] = useState<string>("1,500,000");
  const [installments, setInstallments] = useState<number>(12);
  const [eaInput, setEaInput] = useState<string>(
    typeof defaultCard?.tasaInteresEfectivaAnual === "number"
      ? String(defaultCard.tasaInteresEfectivaAnual)
      : "28.5",
  );
  const [feeInput, setFeeInput] = useState<string>(
    typeof defaultCard?.cuotaManejo === "number"
      ? convertNumbertoString(String(defaultCard.cuotaManejo))
      : "0",
  );

  const cardOptions = useMemo(() => {
    const map = new Map<string, Card>();
    for (const c of [...selectedCards, ...cards]) {
      if (c?._id && !map.has(c._id)) map.set(c._id, c);
    }
    return Array.from(map.values());
  }, [cards, selectedCards]);

  const activeCard = useMemo(
    () => cardOptions.find((c) => c._id === selectedCardId) ?? null,
    [cardOptions, selectedCardId],
  );

  const purchaseAmountCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(purchaseInput));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [purchaseInput]);

  const cardEaPercent = useMemo(() => {
    const parsed = Number(eaInput.replace(",", "."));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, 100) : 0;
  }, [eaInput]);

  const monthlyFeeCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(feeInput));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [feeInput]);

  const simulation = useMemo(
    () =>
      simulateCardInstallmentCost({
        purchaseAmountCop,
        installments,
        cardEaPercent,
        monthlyFeeCop,
      }),
    [purchaseAmountCop, installments, cardEaPercent, monthlyFeeCop],
  );

  function handleSelectCard(cardId: string) {
    setSelectedCardId(cardId);
    const chosen = cardOptions.find((c) => c._id === cardId);
    if (chosen) {
      if (typeof chosen.tasaInteresEfectivaAnual === "number") {
        setEaInput(String(chosen.tasaInteresEfectivaAnual));
      }
      if (typeof chosen.cuotaManejo === "number") {
        setFeeInput(convertNumbertoString(String(chosen.cuotaManejo)));
      }
    }
    trackEvent("card_installment_sim_interact", {
      action: "card_select",
      card_name: chosen?.name ?? "custom",
    });
  }

  const safeApplyUrl =
    activeCard && isSafeExternalUrl(activeCard.applyUrl)
      ? activeCard.applyUrl
      : null;

  return (
    <section
      id="simulador-costo-cuotas-tarjeta"
      aria-labelledby="costo-cuotas-titulo"
      className="rounded-3xl border-2 border-secondary/20 bg-tertiary-foreground/75 p-5 md:p-8 flex flex-col gap-6 shadow-sm"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <Percent className="size-3.5" />
            Costo real de diferir compras en Colombia
          </span>
          <h2
            id="costo-cuotas-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            Simulador: ¿Cuánto cuesta realmente diferir a cuotas vs. 1 cuota?
          </h2>
          <p className="font-canva-sans text-sm text-tertiary/85 max-w-3xl">
            Visualiza el sobrecosto en intereses y cuota de manejo cuando
            difieres una compra a 3, 6, 12 o 24 meses frente a pagar a 1 sola
            cuota ($0 de interés).
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/calculadoras/costo-real-tarjeta-credito-colombia"
            className="inline-flex items-center gap-1.5 text-xs md:text-sm font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary/80"
          >
            Comparar avances vs. libre inversión
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/calculadoras/calculadora-de-credito#simulador-compra-cartera"
            className="inline-flex items-center gap-1.5 text-xs md:text-sm font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary/80"
          >
            ¿Ya tienes saldo? Simular compra de cartera
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      {/* Presets de compra */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
          Compra rápida:
        </span>
        {INSTALLMENT_PURCHASE_PRESETS.map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => {
              setPurchaseInput(convertNumbertoString(String(amount)));
              trackEvent("card_installment_sim_interact", {
                action: "amount_preset",
                purchase_cop: amount,
              });
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
              purchaseAmountCop === amount
                ? "bg-secondary text-background"
                : "border border-secondary/25 bg-background text-secondary hover:bg-primary/15"
            }`}
          >
            {formatCOP(amount)}
          </button>
        ))}
      </div>

      {/* Controles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="lg:col-span-2 flex flex-col gap-1.5">
          <label
            htmlFor="installment-card-select"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Tarjeta de referencia
          </label>
          <select
            id="installment-card-select"
            value={selectedCardId}
            onChange={(e) => handleSelectCard(e.target.value)}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="custom">Tasa y cuota manuales</option>
            {cardOptions.map((card) => (
              <option key={card._id} value={card._id}>
                {card.name}
                {typeof card.tasaInteresEfectivaAnual === "number"
                  ? ` (${card.tasaInteresEfectivaAnual}% EA)`
                  : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="installment-purchase-amount"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Valor compra (COP)
          </label>
          <input
            id="installment-purchase-amount"
            type="text"
            inputMode="numeric"
            value={purchaseInput}
            onChange={(e) => {
              const raw = convertStringtoNumber(e.target.value);
              if (validarNumero(raw) || raw === "") {
                setPurchaseInput(raw ? convertNumbertoString(raw) : "");
              }
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="installment-term-select"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Cuotas (meses)
          </label>
          <select
            id="installment-term-select"
            value={installments}
            onChange={(e) => {
              const next = Number(e.target.value);
              setInstallments(next);
              trackEvent("card_installment_sim_interact", {
                action: "term_change",
                installments: next,
              });
            }}
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {INSTALLMENT_TERM_OPTIONS.map((term) => (
              <option key={term} value={term}>
                {term === 1 ? "1 cuota (Sin interés)" : `${term} cuotas`}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="installment-ea-input"
              className="text-xs font-agrandir font-bold uppercase text-tertiary"
            >
              Tasa EA %
            </label>
            <input
              id="installment-ea-input"
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={eaInput}
              onChange={(e) => setEaInput(e.target.value)}
              className="rounded-xl border border-secondary/25 bg-background px-3 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="installment-fee-input"
              className="text-xs font-agrandir font-bold uppercase text-tertiary"
            >
              Manejo/mes
            </label>
            <input
              id="installment-fee-input"
              type="text"
              inputMode="numeric"
              value={feeInput}
              onChange={(e) => {
                const raw = convertStringtoNumber(e.target.value);
                if (validarNumero(raw) || raw === "") {
                  setFeeInput(raw ? convertNumbertoString(raw) : "");
                }
              }}
              className="rounded-xl border border-secondary/25 bg-background px-3 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* Resultados */}
      {simulation ? (
        <div className="flex flex-col gap-4">
          <div
            data-testid="card-installment-result"
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div className="rounded-2xl bg-background border border-secondary/20 p-4 flex flex-col gap-1">
              <span className="text-xs font-agrandir font-bold uppercase text-tertiary/70">
                Pagando a 1 cuota
              </span>
              <p className="font-agrandir font-bold text-2xl text-secondary">
                {formatCOP(simulation.oneShot.totalPaidCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/80">
                Intereses: <strong>$0</strong> · Manejo 1 mes:{" "}
                <strong>{formatCOP(simulation.oneShot.totalFeeCop)}</strong>
              </p>
            </div>

            <div className="rounded-2xl bg-primary/15 border-2 border-primary p-4 flex flex-col gap-1">
              <span className="text-xs font-agrandir font-bold uppercase text-secondary">
                Diferido a {simulation.selected.installments}{" "}
                {simulation.selected.installments === 1 ? "cuota" : "cuotas"}
              </span>
              <p className="font-agrandir font-bold text-2xl text-tertiary">
                {formatCOP(simulation.selected.monthlyPaymentWithFeeCop)}
                <span className="text-xs font-canva-sans font-normal text-tertiary/75">
                  {" "}
                  /mes
                </span>
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Total a pagar:{" "}
                <strong>{formatCOP(simulation.selected.totalPaidCop)}</strong>{" "}
                (intereses: {formatCOP(simulation.selected.totalInterestCop)})
              </p>
            </div>

            <div
              data-testid="card-installment-verdict"
              className="rounded-2xl bg-background border border-secondary/20 p-4 flex flex-col gap-1"
            >
              <span className="text-xs font-agrandir font-bold uppercase text-tertiary/70">
                Sobrecosto real frente a 1 cuota
              </span>
              <p className="font-agrandir font-bold text-2xl text-secondary">
                +{formatCOP(simulation.selected.extraCostVsOneShotCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/85">
                Pagas un{" "}
                <strong>+{simulation.selected.surchargePercent}%</strong>{" "}
                adicional sobre el precio de la compra.
              </p>
            </div>
          </div>

          {simulation.nearOrAboveUsury && (
            <div className="rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3 flex items-start gap-2.5 text-xs font-canva-sans text-amber-950">
              <AlertTriangle className="size-4 text-amber-700 shrink-0 mt-0.5" />
              <p>
                Esta tasa ({simulation.cardEaPercent}% EA) está cerca o en el
                techo de referencia de usura (~{COLOMBIA_REFERENCE_USURY_EA}%
                EA). Si necesitas financiar a varios meses, evalúa un crédito de
                libre inversión o compra de cartera con menor tasa antes de
                diferir con tarjeta.
              </p>
            </div>
          )}

          {/* Matriz rápida 1 / 6 / 12 / 24 cuotas */}
          <div className="overflow-x-auto rounded-2xl bg-background border border-secondary/15">
            <table className="w-full text-left text-xs md:text-sm font-canva-sans">
              <thead className="bg-tertiary-foreground/60 text-secondary font-agrandir">
                <tr>
                  <th className="px-4 py-2.5">Plazo</th>
                  <th className="px-4 py-2.5">Cuota mensual total</th>
                  <th className="px-4 py-2.5">Intereses</th>
                  <th className="px-4 py-2.5">Cuota de manejo acum.</th>
                  <th className="px-4 py-2.5">Sobrecosto vs. 1 cuota</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {simulation.matrix.map((row) => (
                  <tr
                    key={row.installments}
                    className={
                      row.installments === simulation.selected.installments
                        ? "bg-primary/10 font-semibold"
                        : ""
                    }
                  >
                    <td className="px-4 py-2.5 font-agrandir font-bold text-tertiary">
                      {row.installments === 1
                        ? "1 cuota"
                        : `${row.installments} cuotas`}
                    </td>
                    <td className="px-4 py-2.5">
                      {formatCOP(row.monthlyPaymentWithFeeCop)}
                    </td>
                    <td className="px-4 py-2.5">
                      {formatCOP(row.totalInterestCop)}
                    </td>
                    <td className="px-4 py-2.5">{formatCOP(row.totalFeeCop)}</td>
                    <td className="px-4 py-2.5 text-secondary font-bold">
                      +{formatCOP(row.extraCostVsOneShotCop)} (+
                      {row.surchargePercent}%)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-background border border-secondary/20 p-4">
            <p className="text-xs md:text-sm font-canva-sans text-tertiary">
              <CreditCard className="inline size-4 mr-1.5 text-secondary" />
              Si pagas siempre a 1 cuota, prioriza tarjetas con{" "}
              <strong>$0 cuota de manejo</strong> o cashback neto superior al
              costo anual.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {safeApplyUrl && activeCard && (
                <a
                  href={safeApplyUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored nofollow"
                  onClick={() =>
                    trackEvent("affiliate_click", {
                      item_type: "credit_card",
                      item_name: activeCard.name,
                      bank_name: activeCard.bank?.title || "",
                      placement: "card_installment_simulator",
                      destination_url: safeApplyUrl,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/90 transition-colors"
                >
                  {activeCard.ctaLabel?.trim() || `Solicitar ${activeCard.name}`}
                  <ExternalLink className="size-3.5" />
                </a>
              )}

              <Link
                href="/calculadoras/calculadora-de-credito#planificador-salida-deudas"
                className="inline-flex items-center gap-1.5 rounded-xl border border-secondary px-4 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/10 transition-colors"
              >
                Planificar salida de deudas
              </Link>

              <Link
                href="/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "diagnostico-financiero-1a1",
                    source: "card_installment_simulator",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-background hover:bg-secondary/90 transition-colors"
              >
                Asesoría 1-a-1
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/80">
          Ingresa un valor de compra mayor a $0 COP para simular el costo real
          en cuotas.
        </p>
      )}
    </section>
  );
}
