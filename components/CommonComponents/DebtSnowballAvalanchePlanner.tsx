"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Flame,
  Plus,
  Snowflake,
  Trash2,
  TrendingDown,
} from "lucide-react";
import {
  DEBT_PLANNER_PRESETS,
  type DebtEntryInput,
  MAX_MULTI_DEBT_ITEMS,
  simulateDebtSnowballVsAvalanche,
} from "@/lib/creditAndHousingHelpers";
import { trackEvent } from "@/lib/gtag";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface DebtRowState {
  id: string;
  name: string;
  balanceInput: string;
  eaInput: string;
  minimumInput: string;
}

function toDebtRows(debts: DebtEntryInput[]): DebtRowState[] {
  return debts.map((item) => ({
    id: item.id,
    name: item.name,
    balanceInput: convertNumbertoString(String(item.balanceCop)),
    eaInput: String(item.eaPercent),
    minimumInput: convertNumbertoString(String(item.minimumPaymentCop)),
  }));
}

export default function DebtSnowballAvalanchePlanner() {
  const initialPreset = DEBT_PLANNER_PRESETS[0];
  const [rows, setRows] = useState<DebtRowState[]>(() =>
    toDebtRows(initialPreset.debts),
  );
  const [extraBudgetInput, setExtraBudgetInput] = useState<string>(
    convertNumbertoString(String(initialPreset.extraMonthlyBudgetCop)),
  );

  const parsedDebts = useMemo<DebtEntryInput[]>(
    () =>
      rows.map((row) => ({
        id: row.id,
        name: row.name,
        balanceCop: Number(convertStringtoNumber(row.balanceInput)) || 0,
        eaPercent: Number(row.eaInput.replace(",", ".")) || 0,
        minimumPaymentCop: Number(convertStringtoNumber(row.minimumInput)) || 0,
      })),
    [rows],
  );

  const extraMonthlyBudgetCop = useMemo(() => {
    const parsed = Number(convertStringtoNumber(extraBudgetInput));
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [extraBudgetInput]);

  const result = useMemo(
    () => simulateDebtSnowballVsAvalanche(parsedDebts, extraMonthlyBudgetCop),
    [parsedDebts, extraMonthlyBudgetCop],
  );

  function handleApplyPreset(presetId: string) {
    const preset = DEBT_PLANNER_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setRows(toDebtRows(preset.debts));
    setExtraBudgetInput(
      convertNumbertoString(String(preset.extraMonthlyBudgetCop)),
    );
    trackEvent("debt_planner_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  }

  function handleAddRow() {
    if (rows.length >= MAX_MULTI_DEBT_ITEMS) return;
    const nextIndex = rows.length + 1;
    setRows((prev) => [
      ...prev,
      {
        id: `debt-${Date.now()}-${nextIndex}`,
        name: `Deuda ${nextIndex}`,
        balanceInput: "2,000,000",
        eaInput: "22.0",
        minimumInput: "110,000",
      },
    ]);
    trackEvent("debt_planner_interact", {
      action: "add_debt",
      debt_count: rows.length + 1,
    });
  }

  function handleRemoveRow(id: string) {
    if (rows.length <= 1) return;
    setRows((prev) => prev.filter((item) => item.id !== id));
    trackEvent("debt_planner_interact", {
      action: "remove_debt",
      debt_count: rows.length - 1,
    });
  }

  function updateRow(id: string, patch: Partial<DebtRowState>) {
    setRows((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  return (
    <section
      id="planificador-salida-deudas"
      aria-labelledby="salida-deudas-titulo"
      className="my-8 rounded-3xl border-2 border-secondary/20 bg-primary-foreground p-5 md:p-8 shadow-sm flex flex-col gap-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <TrendingDown className="size-3.5" />
            Planificador Multi-Deuda (hasta 5 deudas)
          </span>
          <h2
            id="salida-deudas-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            Planificador de Salida de Deudas: Avalancha vs. Bola de Nieve
          </h2>
          <p className="font-canva-sans text-sm text-tertiary/85 max-w-3xl">
            Ingresa tus tarjetas y créditos vigentes en Colombia para descubrir en
            qué orden pagarlos, cuántos intereses ahorras y en cuántos meses
            llegas a $0 deuda.
          </p>
        </div>

        <Link
          href="/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1"
          onClick={() =>
            trackEvent("product_cta_click", {
              product_id: "diagnostico-financiero-1a1",
              source: "debt_planner_header",
            })
          }
          className="inline-flex items-center gap-1.5 text-xs md:text-sm font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary/80 shrink-0"
        >
          Armar plan en Diagnóstico 1-a-1
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {/* Presets 1-clic */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
          Escenarios típicos:
        </span>
        {DEBT_PLANNER_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => handleApplyPreset(preset.id)}
            className="rounded-full border border-secondary/25 bg-background px-3 py-1.5 text-xs font-canva-sans font-semibold text-secondary hover:border-secondary hover:bg-primary/15 transition-colors cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Lista editable de hasta 5 deudas */}
      <div className="flex flex-col gap-3">
        {rows.map((row, index) => (
          <div
            key={row.id}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-2xl bg-background border border-secondary/15 p-3.5 items-end"
          >
            <div className="md:col-span-4 flex flex-col gap-1">
              <label
                htmlFor={`debt-name-${row.id}`}
                className="text-[11px] font-agrandir font-bold uppercase text-tertiary/75"
              >
                Deuda #{index + 1}
              </label>
              <input
                id={`debt-name-${row.id}`}
                type="text"
                maxLength={50}
                value={row.name}
                onChange={(e) => updateRow(row.id, { name: e.target.value })}
                className="rounded-xl border border-secondary/25 bg-background px-3 py-2 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="md:col-span-3 flex flex-col gap-1">
              <label
                htmlFor={`debt-balance-${row.id}`}
                className="text-[11px] font-agrandir font-bold uppercase text-tertiary/75"
              >
                Saldo actual (COP)
              </label>
              <input
                id={`debt-balance-${row.id}`}
                type="text"
                inputMode="numeric"
                value={row.balanceInput}
                onChange={(e) => {
                  const raw = convertStringtoNumber(e.target.value);
                  if (validarNumero(raw) || raw === "") {
                    updateRow(row.id, {
                      balanceInput: raw ? convertNumbertoString(raw) : "",
                    });
                  }
                }}
                className="rounded-xl border border-secondary/25 bg-background px-3 py-2 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-1">
              <label
                htmlFor={`debt-ea-${row.id}`}
                className="text-[11px] font-agrandir font-bold uppercase text-tertiary/75"
              >
                Tasa (% EA)
              </label>
              <input
                id={`debt-ea-${row.id}`}
                type="number"
                min="0"
                max="120"
                step="0.1"
                value={row.eaInput}
                onChange={(e) => updateRow(row.id, { eaInput: e.target.value })}
                className="rounded-xl border border-secondary/25 bg-background px-3 py-2 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-1">
              <label
                htmlFor={`debt-min-${row.id}`}
                className="text-[11px] font-agrandir font-bold uppercase text-tertiary/75"
              >
                Cuota mínima (COP)
              </label>
              <input
                id={`debt-min-${row.id}`}
                type="text"
                inputMode="numeric"
                value={row.minimumInput}
                onChange={(e) => {
                  const raw = convertStringtoNumber(e.target.value);
                  if (validarNumero(raw) || raw === "") {
                    updateRow(row.id, {
                      minimumInput: raw ? convertNumbertoString(raw) : "",
                    });
                  }
                }}
                className="rounded-xl border border-secondary/25 bg-background px-3 py-2 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="md:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={() => handleRemoveRow(row.id)}
                disabled={rows.length <= 1}
                aria-label={`Eliminar ${row.name}`}
                className="rounded-xl border border-border p-2.5 text-tertiary/70 hover:text-red-600 hover:border-red-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Controles de abono extra y añadir deuda */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 rounded-2xl bg-background/85 border border-secondary/15 p-4">
        <div className="flex flex-col gap-1.5 sm:max-w-xs w-full">
          <label
            htmlFor="debt-planner-extra-budget"
            className="text-xs font-agrandir font-bold uppercase text-tertiary"
          >
            Abono extra mensual conjunto (COP)
          </label>
          <input
            id="debt-planner-extra-budget"
            type="text"
            inputMode="numeric"
            value={extraBudgetInput}
            onChange={(e) => {
              const raw = convertStringtoNumber(e.target.value);
              if (validarNumero(raw) || raw === "") {
                setExtraBudgetInput(raw ? convertNumbertoString(raw) : "");
              }
            }}
            onBlur={() =>
              trackEvent("debt_planner_interact", {
                action: "extra_budget_change",
                extra_budget_cop: extraMonthlyBudgetCop,
              })
            }
            className="rounded-xl border border-secondary/25 bg-background px-3.5 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {result && (
            <p className="text-xs font-canva-sans text-tertiary/85">
              Deuda total:{" "}
              <strong className="text-secondary">
                {formatCOP(result.totalDebtCop)}
              </strong>{" "}
              · Presupuesto mensual total:{" "}
              <strong>{formatCOP(result.totalMonthlyBudgetCop)}</strong>
            </p>
          )}
          <button
            type="button"
            onClick={handleAddRow}
            disabled={rows.length >= MAX_MULTI_DEBT_ITEMS}
            className="inline-flex items-center gap-1.5 rounded-xl border border-secondary px-4 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Plus className="size-4" />
            Agregar deuda ({rows.length}/{MAX_MULTI_DEBT_ITEMS})
          </button>
        </div>
      </div>

      {/* Comparativa Avalancha vs. Bola de Nieve */}
      {result ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              data-testid="debt-avalanche-card"
              className={`rounded-2xl p-5 flex flex-col gap-3 border-2 ${
                result.recommendedStrategy === "avalanche" ||
                result.recommendedStrategy === "tie"
                  ? "bg-primary/15 border-primary"
                  : "bg-background border-secondary/20"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                  <Flame className="size-4" />
                  Método Avalancha (Mayor tasa EA primero)
                </span>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-background">
                  Menor interés
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <p className="font-agrandir font-bold text-2xl text-secondary">
                  {result.avalanche.monthsToPayoff} meses
                </p>
                <p className="text-xs font-canva-sans text-tertiary">
                  Intereses totales:{" "}
                  <strong className="text-secondary">
                    {formatCOP(result.avalanche.totalInterestCop)}
                  </strong>
                </p>
              </div>

              <div className="rounded-xl bg-background/90 border border-secondary/15 p-3">
                <p className="text-[11px] font-agrandir font-bold uppercase text-tertiary/70 mb-1.5">
                  Orden recomendado de ataque
                </p>
                <ol className="space-y-1 text-xs font-canva-sans text-tertiary">
                  {result.avalanche.payoffOrder.map((item, idx) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2"
                    >
                      <span>
                        {idx + 1}. <strong>{item.name}</strong> ({item.eaPercent}
                        % EA)
                      </span>
                      <span className="text-secondary font-semibold shrink-0">
                        Mes {item.paidOffMonth}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div
              data-testid="debt-snowball-card"
              className="rounded-2xl bg-background border border-secondary/25 p-5 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                  <Snowflake className="size-4" />
                  Método Bola de Nieve (Menor saldo primero)
                </span>
                <span className="rounded-full bg-tertiary-foreground px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-tertiary">
                  Victorias rápidas
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <p className="font-agrandir font-bold text-2xl text-tertiary">
                  {result.snowball.monthsToPayoff} meses
                </p>
                <p className="text-xs font-canva-sans text-tertiary">
                  Intereses totales:{" "}
                  <strong>{formatCOP(result.snowball.totalInterestCop)}</strong>
                </p>
              </div>

              <div className="rounded-xl bg-tertiary-foreground/60 border border-border p-3">
                <p className="text-[11px] font-agrandir font-bold uppercase text-tertiary/70 mb-1.5">
                  Orden de cierre más rápido
                </p>
                <ol className="space-y-1 text-xs font-canva-sans text-tertiary">
                  {result.snowball.payoffOrder.map((item, idx) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2"
                    >
                      <span>
                        {idx + 1}. <strong>{item.name}</strong> (
                        {formatCOP(item.initialBalanceCop)})
                      </span>
                      <span className="font-semibold shrink-0">
                        Mes {item.paidOffMonth}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          <div
            data-testid="debt-planner-verdict"
            className="rounded-2xl bg-background border border-secondary/20 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="text-sm font-canva-sans text-tertiary space-y-1">
              <p>
                {result.interestSavedWithAvalancheVsSnowballCop > 0 ? (
                  <>
                    El <strong>Método Avalancha</strong> te ahorra{" "}
                    <strong className="text-secondary">
                      {formatCOP(result.interestSavedWithAvalancheVsSnowballCop)}
                    </strong>{" "}
                    adicionales en intereses frente a Bola de Nieve.
                  </>
                ) : (
                  <>
                    Ambos métodos tienen un costo similar en intereses para esta
                    combinación de saldos y tasas.
                  </>
                )}{" "}
                {result.extraMonthlyBudgetCop > 0 &&
                result.interestSavedWithExtraCop > 0 ? (
                  <>
                    Aportar{" "}
                    <strong>
                      {formatCOP(result.extraMonthlyBudgetCop)}/mes
                    </strong>{" "}
                    extra recorta{" "}
                    <strong>{result.monthsSavedWithExtra} meses</strong> y ahorra{" "}
                    <strong className="text-secondary">
                      {formatCOP(result.interestSavedWithExtraCop)}
                    </strong>{" "}
                    frente a pagar solo cuotas mínimas.
                  </>
                ) : null}
              </p>
              {(result.avalanche.cappedAtMaxMonths ||
                result.snowball.cappedAtMaxMonths) && (
                <p className="text-xs text-red-700 font-semibold">
                  Nota: con las cuotas mínimas actuales alguna deuda tarda más
                  de 30 años; aumenta el abono extra o evalúa una compra de
                  cartera.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/recursos?producto=plantilla-finanzas-colombia#plantilla-finanzas-colombia"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "plantilla-finanzas-colombia",
                    source: "debt_planner_verdict",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-background hover:bg-secondary/90 transition-colors"
              >
                Controlar en Plantilla PRO
                <ArrowRight className="size-3.5" />
              </Link>
              <a
                href="#simulador-compra-cartera"
                className="inline-flex items-center gap-1.5 rounded-xl border border-secondary px-4 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/10 transition-colors"
              >
                Simular compra de cartera
              </a>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/80">
          Ingresa al menos una deuda con saldo, tasa EA y cuota mínima mayor a $0
          para calcular tu ruta de salida.
        </p>
      )}
    </section>
  );
}
