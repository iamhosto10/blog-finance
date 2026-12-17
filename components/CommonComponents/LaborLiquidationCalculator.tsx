"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Calculator,
  Landmark,
  ShieldCheck,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import {
  calculateLaborLiquidation,
  LABOR_LIQUIDATION_PRESETS,
  type LaborContractType,
  type TerminationReason,
} from "@/lib/laborLiquidationHelpers";
import { AUXILIO_TRANSPORTE_TOPE_COP } from "@/lib/primaAndCesantiasHelpers";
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

interface LaborLiquidationCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

function clampInput(raw: string, min: number, max: number, fallback: number): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export default function LaborLiquidationCalculator({
  profitability,
}: LaborLiquidationCalculatorProps) {
  const [salaryInput, setSalaryInput] = useState("3,500,000");
  const [variableSalaryInput, setVariableSalaryInput] = useState("0");
  const [includeTransport, setIncludeTransport] = useState(true);
  const [contractType, setContractType] =
    useState<LaborContractType>("indefinido");
  const [terminationReason, setTerminationReason] =
    useState<TerminationReason>("sin_justa_causa");
  const [daysWorkedTotalInput, setDaysWorkedTotalInput] = useState("1080");
  const [remainingFixedDaysInput, setRemainingFixedDaysInput] = useState("0");
  const [pendingSalaryDaysInput, setPendingSalaryDaysInput] = useState("15");
  const [daysWorkedPrimaInput, setDaysWorkedPrimaInput] = useState("120");
  const [daysWorkedCesantiasInput, setDaysWorkedCesantiasInput] = useState("240");
  const [daysWorkedVacationInput, setDaysWorkedVacationInput] = useState("240");

  const salaryCop = parseCopInput(salaryInput);
  const variableSalaryCop = parseCopInput(variableSalaryInput);

  const topBank = useMemo(() => {
    const ranked = rankProfitabilityBanks({
      profitability,
      capitalCop: 10_000_000,
      months: 12,
      applyGmf4x1000: false,
    });
    return ranked[0] ?? null;
  }, [profitability]);

  const topAccountEaPercent = topBank ? topBank.topRateDecimal * 100 : 9.5;

  const result = useMemo(
    () =>
      calculateLaborLiquidation({
        salaryCop,
        variableSalaryCop,
        includeTransportAllowance: includeTransport,
        contractType,
        terminationReason,
        daysWorkedTotal: clampInput(daysWorkedTotalInput, 1, 18_000, 360),
        remainingFixedDays: clampInput(remainingFixedDaysInput, 0, 1_800, 0),
        pendingSalaryDays: clampInput(pendingSalaryDaysInput, 0, 30, 0),
        daysWorkedPrima: clampInput(daysWorkedPrimaInput, 0, 180, 0),
        daysWorkedCesantias: clampInput(daysWorkedCesantiasInput, 0, 360, 0),
        daysWorkedVacation: clampInput(daysWorkedVacationInput, 0, 1_080, 0),
        accountEaPercent: topAccountEaPercent,
      }),
    [
      salaryCop,
      variableSalaryCop,
      includeTransport,
      contractType,
      terminationReason,
      daysWorkedTotalInput,
      remainingFixedDaysInput,
      pendingSalaryDaysInput,
      daysWorkedPrimaInput,
      daysWorkedCesantiasInput,
      daysWorkedVacationInput,
      topAccountEaPercent,
    ],
  );

  function trackInteract(action: string, extra?: Record<string, unknown>) {
    trackEvent("labor_liquidation_interact", {
      action,
      contract_type: contractType,
      termination_reason: terminationReason,
      total_cop: result?.totalLiquidationCop ?? 0,
      ...extra,
    });
  }

  function handleSalaryChange(raw: string, setter: (val: string) => void, syncTransport: boolean) {
    if (!validarNumero(raw)) return;
    const cleaned = convertStringtoNumber(raw);
    setter(cleaned ? convertNumbertoString(cleaned) : "");
    if (syncTransport) {
      const numeric = Number(cleaned) || 0;
      setIncludeTransport(numeric > 0 && numeric <= AUXILIO_TRANSPORTE_TOPE_COP);
    }
    trackInteract("edit_salary");
  }

  function applyPreset(presetId: string) {
    const preset = LABOR_LIQUIDATION_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setSalaryInput(convertNumbertoString(String(preset.salaryCop)));
    setVariableSalaryInput(
      preset.variableSalaryCop > 0
        ? convertNumbertoString(String(preset.variableSalaryCop))
        : "0",
    );
    setIncludeTransport(preset.includeTransportAllowance);
    setContractType(preset.contractType);
    setTerminationReason(preset.terminationReason);
    setDaysWorkedTotalInput(String(preset.daysWorkedTotal));
    setRemainingFixedDaysInput(String(preset.remainingFixedDays));
    setPendingSalaryDaysInput(String(preset.pendingSalaryDays));
    setDaysWorkedPrimaInput(String(preset.daysWorkedPrima));
    setDaysWorkedCesantiasInput(String(preset.daysWorkedCesantias));
    setDaysWorkedVacationInput(String(preset.daysWorkedVacation));
    trackInteract("apply_preset", { preset_id: preset.id });
  }

  return (
    <section
      aria-labelledby="simulador-liquidacion-titulo"
      className="bg-cream border-2 border-quaternary rounded-2xl p-6 md:p-8 shadow-sm space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-primary/25 text-secondary font-agrandir font-bold text-xs px-3 py-1 rounded-full">
            <Briefcase className="w-4 h-4" />
            <span>Simulador CST 2026 · SMMLV $1.750.905 COP</span>
          </div>
          <h2
            id="simulador-liquidacion-titulo"
            className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
          >
            Liquidación Laboral e Indemnización (Art. 64 CST)
          </h2>
          <p className="text-sm md:text-base text-tertiary font-canva-sans">
            Calcula tu liquidación exacta por despido sin justa causa, renuncia o
            mutuo acuerdo: salario pendiente, prima, cesantías, intereses del
            12%, vacaciones e indemnización legal.
          </p>
        </div>

        <div className="bg-white border border-quaternary/70 rounded-xl px-4 py-3 text-xs font-canva-sans text-tertiary shrink-0">
          <p className="font-agrandir font-bold text-secondary">
            Tope auxilio 2026: $3.501.810
          </p>
          <p>Escala Art. 64: &lt;10 SMMLV vs. &ge;10 SMMLV</p>
        </div>
      </div>

      {/* Presets 1-clic */}
      <div className="flex flex-wrap gap-2">
        {LABOR_LIQUIDATION_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset.id)}
            className="text-xs font-agrandir font-bold px-3 py-1.5 rounded-full border border-quaternary bg-white text-secondary hover:bg-beige transition-colors"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Controles principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-white border border-quaternary/60 rounded-xl p-4 md:p-5">
        <div className="space-y-1.5">
          <label
            htmlFor="liq-contrato"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Tipo de contrato
          </label>
          <select
            id="liq-contrato"
            value={contractType}
            onChange={(e) => {
              const next = e.target.value as LaborContractType;
              setContractType(next);
              if (next === "fijo" && Number(remainingFixedDaysInput) === 0) {
                setRemainingFixedDaysInput("90");
              }
              trackInteract("change_contract", { contract_type: next });
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            <option value="indefinido">Término indefinido</option>
            <option value="fijo">Término fijo / Obra o labor</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="liq-motivo"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Motivo de terminación
          </label>
          <select
            id="liq-motivo"
            value={terminationReason}
            onChange={(e) => {
              const next = e.target.value as TerminationReason;
              setTerminationReason(next);
              trackInteract("change_reason", { termination_reason: next });
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            <option value="sin_justa_causa">Despido sin justa causa</option>
            <option value="renuncia">Renuncia voluntaria</option>
            <option value="mutuo_acuerdo">Mutuo acuerdo / Justa causa</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="liq-salario"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Salario mensual base (COP)
          </label>
          <input
            id="liq-salario"
            type="text"
            inputMode="numeric"
            value={salaryInput}
            onChange={(e) => handleSalaryChange(e.target.value, setSalaryInput, true)}
            placeholder="Ej: 3,500,000"
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="liq-variable"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Comisiones / horas extra prom. (COP)
          </label>
          <input
            id="liq-variable"
            type="text"
            inputMode="numeric"
            value={variableSalaryInput}
            onChange={(e) =>
              handleSalaryChange(e.target.value, setVariableSalaryInput, false)
            }
            placeholder="0"
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="liq-antiguedad"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Antigüedad total (días · 360 = 1 año)
          </label>
          <input
            id="liq-antiguedad"
            type="number"
            min={1}
            max={18000}
            value={daysWorkedTotalInput}
            onChange={(e) => {
              setDaysWorkedTotalInput(e.target.value);
              trackInteract("edit_tenure");
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        {contractType === "fijo" && terminationReason === "sin_justa_causa" ? (
          <div className="space-y-1.5">
            <label
              htmlFor="liq-dias-restantes"
              className="block text-xs font-agrandir font-bold text-secondary uppercase"
            >
              Días restantes del contrato fijo
            </label>
            <input
              id="liq-dias-restantes"
              type="number"
              min={0}
              max={1800}
              value={remainingFixedDaysInput}
              onChange={(e) => {
                setRemainingFixedDaysInput(e.target.value);
                trackInteract("edit_remaining_days");
              }}
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
          </div>
        ) : (
          <div className="space-y-1.5">
            <label
              htmlFor="liq-dias-salario"
              className="block text-xs font-agrandir font-bold text-secondary uppercase"
            >
              Días de salario pendientes (0–30)
            </label>
            <input
              id="liq-dias-salario"
              type="number"
              min={0}
              max={30}
              value={pendingSalaryDaysInput}
              onChange={(e) => {
                setPendingSalaryDaysInput(e.target.value);
                trackInteract("edit_pending_salary");
              }}
              className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="liq-dias-prima"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Días semestre actual para Prima (0–180)
          </label>
          <input
            id="liq-dias-prima"
            type="number"
            min={0}
            max={180}
            value={daysWorkedPrimaInput}
            onChange={(e) => {
              setDaysWorkedPrimaInput(e.target.value);
              trackInteract("edit_prima_days");
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="liq-dias-cesantias"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Días año actual Cesantías (0–360)
          </label>
          <input
            id="liq-dias-cesantias"
            type="number"
            min={0}
            max={360}
            value={daysWorkedCesantiasInput}
            onChange={(e) => {
              setDaysWorkedCesantiasInput(e.target.value);
              trackInteract("edit_cesantias_days");
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="liq-dias-vacaciones"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Días pendientes p/ Vacaciones (0–1080)
          </label>
          <input
            id="liq-dias-vacaciones"
            type="number"
            min={0}
            max={1080}
            value={daysWorkedVacationInput}
            onChange={(e) => {
              setDaysWorkedVacationInput(e.target.value);
              trackInteract("edit_vacation_days");
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="md:col-span-2 lg:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-sm font-canva-sans text-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={includeTransport}
              onChange={(e) => {
                setIncludeTransport(e.target.checked);
                trackInteract("toggle_transport");
              }}
              className="rounded border-quaternary text-secondary focus:ring-secondary"
            />
            <span>
              Incluir auxilio de transporte ($249.095 COP si ganas &le; $3.501.810)
            </span>
          </label>
          {contractType === "fijo" && terminationReason === "sin_justa_causa" && (
            <div className="flex items-center gap-2 text-xs font-canva-sans text-tertiary">
              <label htmlFor="liq-dias-salario-fijo">Días salario pendientes:</label>
              <input
                id="liq-dias-salario-fijo"
                type="number"
                min={0}
                max={30}
                value={pendingSalaryDaysInput}
                onChange={(e) => setPendingSalaryDaysInput(e.target.value)}
                className="w-20 rounded border border-quaternary px-2 py-1 text-secondary"
              />
            </div>
          )}
        </div>
      </div>

      {/* Resultados */}
      {result ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-secondary text-white rounded-xl p-5 space-y-1 shadow-sm">
              <p className="text-xs uppercase font-agrandir font-bold text-primary">
                Total Liquidación Estimada
              </p>
              <p
                data-testid="liquidation-total"
                className="text-2xl md:text-3xl font-agrandir font-bold"
              >
                {formatCOP(result.totalLiquidationCop)}
              </p>
              <p className="text-xs font-canva-sans text-white/85">
                Prestaciones + salario pendiente{" "}
                {result.indemnityCop > 0 ? "+ indemnización Art. 64 CST" : ""}
              </p>
            </div>

            <div className="bg-white border border-quaternary rounded-xl p-5 space-y-1">
              <p className="text-xs uppercase font-agrandir font-bold text-tertiary">
                Prestaciones + Salario Pendiente
              </p>
              <p
                data-testid="liquidation-prestaciones"
                className="text-xl md:text-2xl font-agrandir font-bold text-secondary"
              >
                {formatCOP(result.totalPrestacionesYSalarioCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Base prima/cesantías: {formatCOP(result.liquidationBaseCop)}
              </p>
            </div>

            <div className="bg-white border border-quaternary rounded-xl p-5 space-y-1">
              <p className="text-xs uppercase font-agrandir font-bold text-tertiary">
                Indemnización Art. 64 CST
              </p>
              <p
                data-testid="liquidation-indemnity"
                className="text-xl md:text-2xl font-agrandir font-bold text-secondary"
              >
                {formatCOP(result.indemnityCop)}
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                {result.indemnityDays > 0
                  ? `${result.indemnityDays} días de salario (${result.isHighSalaryTier ? "escala >= 10 SMMLV" : "escala < 10 SMMLV"})`
                  : "No aplica por renuncia o mutuo acuerdo"}
              </p>
            </div>
          </div>

          {/* Desglose por concepto */}
          <div className="bg-white border border-quaternary/70 rounded-xl p-4 md:p-5">
            <h3 className="font-agrandir font-bold text-base text-secondary mb-3 flex items-center gap-2">
              <Calculator className="w-4 h-4" />
              Desglose de conceptos de liquidación
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm font-canva-sans">
              <div className="bg-beige/50 rounded-lg p-3 flex justify-between items-center">
                <span className="text-tertiary">Salario pendiente</span>
                <strong className="text-secondary">
                  {formatCOP(result.pendingSalaryCop)}
                </strong>
              </div>
              <div className="bg-beige/50 rounded-lg p-3 flex justify-between items-center">
                <span className="text-tertiary">Prima proporcional</span>
                <strong className="text-secondary">
                  {formatCOP(result.primaServiciosCop)}
                </strong>
              </div>
              <div className="bg-beige/50 rounded-lg p-3 flex justify-between items-center">
                <span className="text-tertiary">Cesantías del año</span>
                <strong className="text-secondary">
                  {formatCOP(result.cesantiasCop)}
                </strong>
              </div>
              <div className="bg-beige/50 rounded-lg p-3 flex justify-between items-center">
                <span className="text-tertiary">Intereses cesantías (12%)</span>
                <strong className="text-secondary">
                  {formatCOP(result.interesesCesantiasCop)}
                </strong>
              </div>
              <div className="bg-beige/50 rounded-lg p-3 flex justify-between items-center">
                <span className="text-tertiary">Vacaciones (sin auxilio)</span>
                <strong className="text-secondary">
                  {formatCOP(result.vacacionesCop)}
                </strong>
              </div>
              <div className="bg-beige/50 rounded-lg p-3 flex justify-between items-center">
                <span className="text-tertiary">Indemnización legal</span>
                <strong className="text-secondary">
                  {formatCOP(result.indemnityCop)}
                </strong>
              </div>
            </div>
          </div>

          {result.mayApplyArt4013Withholding && (
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-start gap-3 text-sm font-canva-sans text-amber-950">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <p>
                <strong>Ojo con Retención Art. 401-3 ET:</strong> Como tu ingreso
                mensual supera 204 UVT ($10.684.296 COP en 2026), la indemnización
                por despido puede tener retención en la fuente del 20% al momento
                del pago (recuperable o compensable al presentar tu{" "}
                <Link
                  href="/calculadoras/topes-declarar-renta"
                  className="underline font-bold"
                >
                  Declaración de Renta
                </Link>
                ).
              </p>
            </div>
          )}

          {/* Puente de liquidez + Monetización */}
          <div className="bg-white border-2 border-secondary/30 rounded-xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-agrandir font-bold uppercase text-secondary flex items-center gap-1.5">
                  <Landmark className="w-4 h-4" />
                  ¿Qué hacer con tu liquidación al recibirla?
                </p>
                <p
                  data-testid="liquidation-runway"
                  className="text-sm font-canva-sans text-tertiary"
                >
                  Tu liquidación cubre aprox.{" "}
                  <strong className="text-secondary">
                    {result.estimatedRunwayMonths} meses
                  </strong>{" "}
                  de gastos esenciales (70% de tu salario). Guardada en{" "}
                  <strong className="text-secondary">
                    {topBank ? `${topBank.label} (${topBank.topRateLabel})` : "una cuenta remunerada (~9,5% EA)"}
                  </strong>{" "}
                  generaría{" "}
                  <strong className="text-secondary">
                    {formatCOP(result.sixMonthsNetGainCop)}
                  </strong>{" "}
                  netos en 6 meses o{" "}
                  <strong className="text-secondary">
                    {formatCOP(result.twelveMonthsNetGainCop)}
                  </strong>{" "}
                  en 12 meses.
                </p>
              </div>
              <ShieldCheck className="w-8 h-8 text-secondary shrink-0 hidden md:block" />
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/calculadoras/calculadora-de-rentabilidad"
                onClick={() => trackInteract("click_rentabilidad")}
                className="inline-flex items-center gap-2 rounded-xl bg-secondary text-white font-agrandir font-bold text-xs md:text-sm px-4 py-2.5 hover:bg-tertiary transition-colors"
              >
                Comparar cuentas EA (Fogafín $50M)
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/recursos#diagnostico-financiero-1a1"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "diagnostico-financiero-1a1",
                    source: "calc_liquidacion_laboral",
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-primary text-secondary font-agrandir font-bold text-xs md:text-sm px-4 py-2.5 hover:opacity-90 transition-opacity"
              >
                Diagnóstico Financiero 1-a-1 ($110.000)
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/recursos#plantilla-finanzas-colombia"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "plantilla-finanzas-colombia",
                    source: "calc_liquidacion_laboral",
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl border border-quaternary bg-beige text-secondary font-agrandir font-bold text-xs md:text-sm px-4 py-2.5 hover:bg-cream transition-colors"
              >
                Plantilla Maestra Finanzas PRO ($39.000)
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-quaternary rounded-xl p-6 text-center text-sm text-tertiary font-canva-sans">
          Ingresa tu salario mensual para calcular tu liquidación laboral.
        </div>
      )}
    </section>
  );
}
