"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  TrendingDown,
} from "lucide-react";
import {
  calculateDebtConsolidation,
  DEBT_CONSOLIDATION_PRESETS,
  MAX_CONSOLIDATION_DEBTS,
  type ConsolidationDebtItem,
  type DebtConsolidationPreset,
} from "@/lib/debtConsolidationHelpers";
import { trackEvent } from "@/lib/gtag";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface EditableDebtRow {
  id: string;
  name: string;
  balanceInput: string;
  eaInput: string;
  paymentInput: string;
  feeInput: string;
}

function toEditableRows(debts: ConsolidationDebtItem[]): EditableDebtRow[] {
  return debts.map((debt) => ({
    id: debt.id,
    name: debt.name,
    balanceInput: convertNumbertoString(String(debt.balanceCop)),
    eaInput: String(debt.eaPercent),
    paymentInput: convertNumbertoString(String(debt.monthlyPaymentCop)),
    feeInput: convertNumbertoString(String(debt.monthlyFeeOrInsuranceCop)),
  }));
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

function formatMonthsLabel(months: number): string {
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (years === 0) return `${months} meses`;
  if (rem === 0) return `${months} meses (${years} ${years === 1 ? "año" : "años"})`;
  return `${months} meses (${years}a ${rem}m)`;
}

export default function DebtConsolidationCalculator() {
  const initialPreset = DEBT_CONSOLIDATION_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initialPreset.id);
  const [rows, setRows] = useState<EditableDebtRow[]>(() =>
    toEditableRows(initialPreset.debts),
  );
  const [newEaInput, setNewEaInput] = useState(
    String(initialPreset.newEaPercent),
  );
  const [newTermInput, setNewTermInput] = useState(
    String(initialPreset.newTermMonths),
  );
  const [newFeeInput, setNewFeeInput] = useState(
    convertNumbertoString(String(initialPreset.newMonthlyInsuranceOrFeeCop)),
  );
  const [oneTimeCostInput, setOneTimeCostInput] = useState(
    convertNumbertoString(String(initialPreset.oneTimeOriginationOrGmfCostCop)),
  );
  const [reinvestCashflow, setReinvestCashflow] = useState(true);

  const applyPreset = (preset: DebtConsolidationPreset) => {
    setActivePresetId(preset.id);
    setRows(toEditableRows(preset.debts));
    setNewEaInput(String(preset.newEaPercent));
    setNewTermInput(String(preset.newTermMonths));
    setNewFeeInput(
      convertNumbertoString(String(preset.newMonthlyInsuranceOrFeeCop)),
    );
    setOneTimeCostInput(
      convertNumbertoString(String(preset.oneTimeOriginationOrGmfCostCop)),
    );
    trackEvent("debt_consolidation_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const handleRowChange = (
    id: string,
    field: keyof EditableDebtRow,
    value: string,
  ) => {
    setActivePresetId("custom");
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const handleAddDebt = () => {
    if (rows.length >= MAX_CONSOLIDATION_DEBTS) return;
    setActivePresetId("custom");
    const nextIdx = rows.length + 1;
    setRows((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        name: `Deuda ${nextIdx}`,
        balanceInput: convertNumbertoString("4000000"),
        eaInput: "24",
        paymentInput: convertNumbertoString("230000"),
        feeInput: convertNumbertoString("20000"),
      },
    ]);
    trackEvent("debt_consolidation_interact", {
      action: "add_debt",
      count: rows.length + 1,
    });
  };

  const handleRemoveDebt = (id: string) => {
    if (rows.length <= 1) return;
    setActivePresetId("custom");
    setRows((prev) => prev.filter((row) => row.id !== id));
  };

  const result = useMemo(() => {
    const debts: ConsolidationDebtItem[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      balanceCop: parseCopInput(row.balanceInput),
      eaPercent: Number(row.eaInput) || 0,
      monthlyPaymentCop: parseCopInput(row.paymentInput),
      monthlyFeeOrInsuranceCop: parseCopInput(row.feeInput),
    }));

    return calculateDebtConsolidation({
      debts,
      newEaPercent: Number(newEaInput) || 0,
      newTermMonths: Number(newTermInput) || 24,
      newMonthlyInsuranceOrFeeCop: parseCopInput(newFeeInput),
      oneTimeOriginationOrGmfCostCop: parseCopInput(oneTimeCostInput),
    });
  }, [rows, newEaInput, newTermInput, newFeeInput, oneTimeCostInput]);

  const verdictCopy = useMemo(() => {
    if (!result) return null;
    if (result.verdict === "consolidar_y_acelerar") {
      return {
        tone: "border-emerald-300 bg-emerald-50/80 text-emerald-950",
        title: `Sí conviene comprar cartera: ahorras ${formatCOP(
          reinvestCashflow
            ? result.accelerated.netSavingsVsCurrentCop
            : result.netTotalSavingsCop,
        )} en total`,
        detail: reinvestCashflow
          ? `Si mantienes tu flujo actual de ${formatCOP(
              result.currentMonthlyTotalOutflowCop,
            )}/mes como abono a capital en el nuevo crédito, terminas ${result.accelerated.monthsSavedVsCurrent} meses antes.`
          : `Liberas ${formatCOP(
              result.monthlyCashflowFreedCop,
            )}/mes en tu presupuesto y bajas tu tasa promedio de ${result.weightedCurrentEaPercent}% EA a ${result.newEaPercent}% EA.`,
      };
    }
    if (result.verdict === "consolidar_por_flujo") {
      return {
        tone: "border-emerald-300 bg-emerald-50/80 text-emerald-950",
        title: `Conviene unificar: ahorras ${formatCOP(result.netTotalSavingsCop)} netos`,
        detail: `Reduces tu costo total frente a mantener ${result.debtCount} deudas separadas (tasa de equilibrio máxima: ${
          result.breakevenNewEaPercent !== null
            ? `${result.breakevenNewEaPercent}% EA`
            : "N/A"
        }).`,
      };
    }
    if (result.verdict === "no_conviene_alargar_plazo") {
      return {
        tone: "border-amber-300 bg-amber-50/90 text-amber-950",
        title: `Cuidado con alargar el plazo: pagarías ${formatCOP(
          Math.abs(result.netTotalSavingsCop),
        )} más en total`,
        detail: `Aunque tu cuota mensual baja ${formatCOP(
          result.monthlyCashflowFreedCop,
        )}/mes, el plazo de ${result.consolidated.termMonths} meses dispara los intereses y seguros. ${
          result.accelerated.enabled && result.accelerated.netSavingsVsCurrentCop > 0
            ? `Si reinviertes lo liberado saldrías en ${result.accelerated.monthsToPayoff} meses y ahorrarías ${formatCOP(
                result.accelerated.netSavingsVsCurrentCop,
              )}.`
            : "Exige un plazo menor o usa Avalancha sin cambiar de banco."
        }`,
      };
    }
    return {
      tone: "border-rose-300 bg-rose-50/90 text-rose-950",
      title: `No conviene esta oferta: perderías ${formatCOP(
        Math.abs(result.netTotalSavingsCop),
      )} frente a tus deudas actuales`,
      detail: `La tasa ofrecida (${result.newEaPercent}% EA), el nuevo seguro o el costo único superan tu punto de equilibrio${
        result.breakevenNewEaPercent !== null
          ? ` (${result.breakevenNewEaPercent}% EA máximo a este plazo)`
          : ""
      }. Evalúa negociar una tasa menor o aplicar el método Avalancha.`,
    };
  }, [result, reinvestCashflow]);

  return (
    <section
      aria-labelledby="simulador-compra-cartera-titulo"
      className="rounded-2xl border border-secondary/20 bg-white p-5 md:p-7 shadow-sm space-y-6"
    >
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
          <CreditCard className="size-3.5" />
          Compra de Cartera · Plan de Liberación de Flujo
        </span>
        <h2
          id="simulador-compra-cartera-titulo"
          className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
        >
          Compara tus deudas actuales vs. Compra de Cartera y Método Avalancha
        </h2>
        <p className="font-canva-sans text-sm text-tertiary/85">
          Agrega hasta {MAX_CONSOLIDATION_DEBTS} tarjetas o créditos con sus{" "}
          <strong>cuotas de manejo y seguros mensuales reales</strong> para
          comprobar si unificar realmente te ahorra dinero o si solo está
          alargando el plazo.
        </p>
      </div>

      {/* Presets 1-clic */}
      <div className="flex flex-wrap gap-2">
        {DEBT_CONSOLIDATION_PRESETS.map((preset) => {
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

      {/* Deudas actuales */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-agrandir font-bold text-base text-secondary">
            1. Tus deudas vigentes ({rows.length}/{MAX_CONSOLIDATION_DEBTS})
          </h3>
          {rows.length < MAX_CONSOLIDATION_DEBTS && (
            <button
              type="button"
              onClick={handleAddDebt}
              className="inline-flex items-center gap-1 rounded-lg border border-secondary/30 bg-primary-foreground px-3 py-1.5 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 cursor-pointer"
            >
              <Plus className="size-3.5" />
              Agregar otra deuda
            </button>
          )}
        </div>

        <div className="space-y-3">
          {rows.map((row, idx) => (
            <div
              key={row.id}
              className="rounded-xl border border-secondary/15 bg-slate-50/70 p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={row.name}
                  onChange={(e) =>
                    handleRowChange(row.id, "name", e.target.value)
                  }
                  aria-label={`Nombre deuda ${idx + 1}`}
                  className="font-agrandir font-bold text-sm text-secondary bg-transparent border-b border-secondary/20 focus:outline-none focus:border-secondary px-1 py-0.5 w-full max-w-xs"
                />
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveDebt(row.id)}
                    aria-label={`Eliminar ${row.name}`}
                    className="inline-flex items-center gap-1 text-xs font-canva-sans text-rose-700 hover:text-rose-900 cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                    Quitar
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-canva-sans font-semibold text-tertiary/85">
                    Saldo actual (COP)
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={row.balanceInput}
                    onChange={(e) => {
                      const clean = convertStringtoNumber(e.target.value);
                      if (clean === "" || validarNumero(clean)) {
                        handleRowChange(
                          row.id,
                          "balanceInput",
                          clean === "" ? "" : convertNumbertoString(clean),
                        );
                      }
                    }}
                    className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-canva-sans font-semibold text-tertiary/85">
                    Tasa actual (% EA)
                  </span>
                  <input
                    type="number"
                    min="0"
                    max="90"
                    step="0.1"
                    value={row.eaInput}
                    onChange={(e) =>
                      handleRowChange(row.id, "eaInput", e.target.value)
                    }
                    className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-canva-sans font-semibold text-tertiary/85">
                    Cuota mensual (COP)
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={row.paymentInput}
                    onChange={(e) => {
                      const clean = convertStringtoNumber(e.target.value);
                      if (clean === "" || validarNumero(clean)) {
                        handleRowChange(
                          row.id,
                          "paymentInput",
                          clean === "" ? "" : convertNumbertoString(clean),
                        );
                      }
                    }}
                    className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-canva-sans font-semibold text-tertiary/85">
                    Manejo / seguro mes (COP)
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={row.feeInput}
                    onChange={(e) => {
                      const clean = convertStringtoNumber(e.target.value);
                      if (clean === "" || validarNumero(clean)) {
                        handleRowChange(
                          row.id,
                          "feeInput",
                          clean === "" ? "" : convertNumbertoString(clean),
                        );
                      }
                    }}
                    className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Oferta de Compra de Cartera */}
      <div className="rounded-xl border border-secondary/20 bg-primary-foreground/60 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-agrandir font-bold text-base text-secondary">
            2. Oferta de compra de cartera / unificación
          </h3>
          <button
            type="button"
            role="switch"
            aria-checked={reinvestCashflow}
            onClick={() => setReinvestCashflow((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-agrandir font-bold border transition-colors cursor-pointer ${
              reinvestCashflow
                ? "bg-secondary text-white border-secondary"
                : "bg-white text-secondary border-secondary/30"
            }`}
          >
            <RefreshCw className="size-3.5" />
            {reinvestCashflow
              ? "Reinvertir flujo liberado en abonos: SÍ"
              : "Reinvertir flujo liberado: NO"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="block space-y-1">
            <span className="text-xs font-canva-sans font-semibold text-tertiary/85">
              Nueva tasa (% EA)
            </span>
            <input
              type="number"
              min="0"
              max="60"
              step="0.1"
              value={newEaInput}
              onChange={(e) => {
                setActivePresetId("custom");
                setNewEaInput(e.target.value);
              }}
              className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-canva-sans font-semibold text-tertiary/85">
              Plazo nuevo (meses)
            </span>
            <input
              type="number"
              min="3"
              max="120"
              step="1"
              value={newTermInput}
              onChange={(e) => {
                setActivePresetId("custom");
                setNewTermInput(e.target.value);
              }}
              className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-canva-sans font-semibold text-tertiary/85">
              Seguro / cuota mes nueva (COP)
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={newFeeInput}
              onChange={(e) => {
                const clean = convertStringtoNumber(e.target.value);
                if (clean === "" || validarNumero(clean)) {
                  setActivePresetId("custom");
                  setNewFeeInput(
                    clean === "" ? "" : convertNumbertoString(clean),
                  );
                }
              }}
              className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-canva-sans font-semibold text-tertiary/85">
              Estudio / 4x1000 único (COP)
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={oneTimeCostInput}
              onChange={(e) => {
                const clean = convertStringtoNumber(e.target.value);
                if (clean === "" || validarNumero(clean)) {
                  setActivePresetId("custom");
                  setOneTimeCostInput(
                    clean === "" ? "" : convertNumbertoString(clean),
                  );
                }
              }}
              className="w-full rounded-lg border border-secondary/25 bg-white px-3 py-2 text-sm font-canva-sans text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
        </div>
      </div>

      {/* Resultados */}
      {result && verdictCopy ? (
        <div className="space-y-5">
          {result.hasInsufficientPaymentWarning && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-canva-sans text-amber-950">
              <AlertTriangle className="size-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                Una de tus deudas tiene una cuota mensual inferior a los
                intereses del primer mes (amortización negativa). Aumenta esa
                cuota o prioriza salir de esa tarjeta primero.
              </span>
            </div>
          )}

          <div
            data-testid="consolidation-verdict"
            className={`rounded-xl border p-4 space-y-1.5 ${verdictCopy.tone}`}
          >
            <p className="font-agrandir font-bold text-base md:text-lg flex items-center gap-2">
              {result.netTotalSavingsCop > 0 ? (
                <CheckCircle2 className="size-5 shrink-0" />
              ) : (
                <AlertTriangle className="size-5 shrink-0" />
              )}
              <span>{verdictCopy.title}</span>
            </p>
            <p className="font-canva-sans text-sm opacity-90">
              {verdictCopy.detail}
            </p>
          </div>

          {/* 4 KPI cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-secondary/15 bg-slate-50 p-3.5 space-y-1">
              <p className="text-xs font-canva-sans text-tertiary/75">
                Salida mensual actual
              </p>
              <p
                data-testid="consolidation-current-outflow"
                className="font-agrandir font-bold text-lg text-secondary"
              >
                {formatCOP(result.currentMonthlyTotalOutflowCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/70">
                Tasa ponderada: {result.weightedCurrentEaPercent}% EA
              </p>
            </div>

            <div className="rounded-xl border border-secondary/15 bg-slate-50 p-3.5 space-y-1">
              <p className="text-xs font-canva-sans text-tertiary/75">
                Nueva cuota única (con seguro)
              </p>
              <p
                data-testid="consolidation-new-outflow"
                className="font-agrandir font-bold text-lg text-secondary"
              >
                {formatCOP(result.consolidated.monthlyTotalOutflowCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/70">
                Oferta: {result.newEaPercent}% EA · {result.consolidated.termMonths}m
              </p>
            </div>

            <div className="rounded-xl border border-secondary/15 bg-primary-foreground/70 p-3.5 space-y-1">
              <p className="text-xs font-canva-sans text-tertiary/75">
                Flujo mensual liberado
              </p>
              <p
                data-testid="consolidation-cashflow-freed"
                className="font-agrandir font-bold text-lg text-secondary"
              >
                {result.monthlyCashflowFreedCop >= 0
                  ? `+${formatCOP(result.monthlyCashflowFreedCop)}`
                  : `-${formatCOP(Math.abs(result.monthlyCashflowFreedCop))}`}
              </p>
              <p className="text-xs font-canva-sans text-tertiary/70">
                {result.monthlyCashflowFreedCop > 0
                  ? "Disponible cada mes"
                  : "Sube tu salida mensual"}
              </p>
            </div>

            <div className="rounded-xl border border-secondary/25 bg-emerald-50/70 p-3.5 space-y-1">
              <p className="text-xs font-canva-sans text-tertiary/75">
                Ahorro neto{" "}
                {reinvestCashflow && result.accelerated.enabled
                  ? "(plan acelerado)"
                  : "(plazo estándar)"}
              </p>
              <p
                data-testid="consolidation-net-savings"
                className="font-agrandir font-bold text-lg text-secondary"
              >
                {formatCOP(
                  reinvestCashflow && result.accelerated.enabled
                    ? result.accelerated.netSavingsVsCurrentCop
                    : result.netTotalSavingsCop,
                )}
              </p>
              <p
                data-testid="consolidation-breakeven-ea"
                className="text-xs font-canva-sans text-tertiary/75"
              >
                Equilibrio máx:{" "}
                {result.breakevenNewEaPercent !== null
                  ? `${result.breakevenNewEaPercent}% EA`
                  : "Reduce plazo/costos"}
              </p>
            </div>
          </div>

          {/* Tabla comparativa 4 escenarios */}
          <div className="overflow-x-auto rounded-xl border border-secondary/15">
            <table className="w-full text-left text-xs md:text-sm font-canva-sans">
              <thead className="bg-secondary text-white font-agrandir">
                <tr>
                  <th className="px-3.5 py-2.5">Escenario</th>
                  <th className="px-3.5 py-2.5">Salida / mes</th>
                  <th className="px-3.5 py-2.5">Plazo</th>
                  <th className="px-3.5 py-2.5">Intereses</th>
                  <th className="px-3.5 py-2.5">Manejo / Seguros</th>
                  <th className="px-3.5 py-2.5">Total pagado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary/10 bg-white">
                <tr>
                  <td className="px-3.5 py-2.5 font-semibold text-tertiary">
                    Deudas por separado
                  </td>
                  <td className="px-3.5 py-2.5">
                    {formatCOP(result.currentMonthlyTotalOutflowCop)}
                  </td>
                  <td className="px-3.5 py-2.5">
                    {formatMonthsLabel(result.currentMonthsToPayoff)}
                  </td>
                  <td className="px-3.5 py-2.5">
                    {formatCOP(result.currentTotalInterestCop)}
                  </td>
                  <td className="px-3.5 py-2.5">
                    {formatCOP(result.currentTotalFeesCop)}
                  </td>
                  <td className="px-3.5 py-2.5 font-bold text-tertiary">
                    {formatCOP(result.currentTotalPaidCop)}
                  </td>
                </tr>

                <tr className="bg-primary-foreground/35">
                  <td className="px-3.5 py-2.5 font-semibold text-secondary">
                    Compra de cartera (cuota estándar)
                  </td>
                  <td className="px-3.5 py-2.5">
                    {formatCOP(result.consolidated.monthlyTotalOutflowCop)}
                  </td>
                  <td className="px-3.5 py-2.5">
                    {formatMonthsLabel(result.consolidated.termMonths)}
                  </td>
                  <td className="px-3.5 py-2.5">
                    {formatCOP(result.consolidated.totalInterestCop)}
                  </td>
                  <td className="px-3.5 py-2.5">
                    {formatCOP(
                      result.consolidated.totalFeesCop +
                        result.consolidated.oneTimeCostCop,
                    )}
                  </td>
                  <td className="px-3.5 py-2.5 font-bold text-secondary">
                    {formatCOP(result.consolidated.totalPaidCop)}
                  </td>
                </tr>

                {result.accelerated.enabled && (
                  <tr className="bg-emerald-50/60">
                    <td className="px-3.5 py-2.5 font-semibold text-emerald-900">
                      Compra + reinvertir flujo liberado
                    </td>
                    <td className="px-3.5 py-2.5">
                      {formatCOP(result.accelerated.monthlyBudgetAppliedCop)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      {formatMonthsLabel(result.accelerated.monthsToPayoff)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      {formatCOP(result.accelerated.totalInterestCop)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      {formatCOP(
                        result.accelerated.totalFeesCop +
                          result.consolidated.oneTimeCostCop,
                      )}
                    </td>
                    <td className="px-3.5 py-2.5 font-bold text-emerald-900">
                      {formatCOP(result.accelerated.totalPaidCop)}
                    </td>
                  </tr>
                )}

                <tr>
                  <td className="px-3.5 py-2.5 font-semibold text-tertiary">
                    Avalancha (sin cambiar de banco)
                  </td>
                  <td className="px-3.5 py-2.5">
                    {formatCOP(result.currentMonthlyTotalOutflowCop)}
                  </td>
                  <td className="px-3.5 py-2.5">
                    {formatMonthsLabel(
                      result.avalancheWithoutBankSwitch.monthsToPayoff,
                    )}
                  </td>
                  <td className="px-3.5 py-2.5">
                    {formatCOP(
                      result.avalancheWithoutBankSwitch.totalInterestCop,
                    )}
                  </td>
                  <td className="px-3.5 py-2.5">Est. proporcional</td>
                  <td className="px-3.5 py-2.5 font-bold text-tertiary">
                    {formatCOP(result.avalancheWithoutBankSwitch.totalPaidCop)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Puente de conversión a Diagnóstico 1-a-1 + crédito */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-secondary/20 bg-primary-foreground p-4">
            <div className="space-y-1">
              <p className="font-agrandir font-bold text-sm text-secondary flex items-center gap-1.5">
                <ShieldCheck className="size-4 shrink-0" />
                ¿Quieres revisar tus extractos y negociar mejor tasa antes de
                firmar?
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85">
                En el <strong>Diagnóstico Financiero 1-a-1</strong> revisamos
                tus tarjetas, seguros de deudores y orden óptimo de pago en
                Colombia.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link
                href="/recursos#diagnostico-financiero-1a1"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "diagnostico-financiero-1a1",
                    source: "calc_compra_cartera_panel",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
              >
                Diagnóstico 1-a-1 ($110.000 COP)
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href="/calculadoras/comparador-de-tarjetas"
                className="inline-flex items-center gap-1 rounded-xl border border-secondary/25 bg-white px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/5"
              >
                <TrendingDown className="size-3.5" />
                Tarjetas $0 manejo
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm font-canva-sans text-tertiary/80">
          Ingresa al menos una deuda válida con saldo, tasa y cuota mensual para
          comparar la compra de cartera.
        </p>
      )}
    </section>
  );
}
