"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Calculator,
  Clock,
  FileSpreadsheet,
  Receipt,
  Scale,
  ShieldCheck,
} from "lucide-react";
import {
  ARL_RISK_OPTIONS,
  calculateFreelancePila,
  calculateRequiredFreelanceFeeForEmployeeSalary,
  FREELANCE_PRESETS,
  TARGET_SALARY_PRESETS_COP,
  type ArlRiskClass,
  type FreelanceWithholdingRegime,
} from "@/lib/freelancePilaHelpers";
import { DEFAULT_UVT_2026 } from "@/lib/gmf4x1000Helpers";
import { trackEvent } from "@/lib/gtag";
import { SMMLV_2026_COP } from "@/lib/primaAndCesantiasHelpers";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

function parseNumericInput(raw: string): number {
  const parsed = Number(convertStringtoNumber(raw));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

const REGIME_LABELS: Record<FreelanceWithholdingRegime, string> = {
  art383: "Art. 383 ET (con depuración PILA)",
  honorarios_11: "Honorarios 11% (declarantes)",
  honorarios_10: "Honorarios 10% (no declarantes)",
};

export default function FreelancePilaCalculator() {
  const [grossInput, setGrossInput] = useState("8,000,000");
  const [arlRiskClass, setArlRiskClass] = useState<ArlRiskClass>(1);
  const [withholdingRegime, setWithholdingRegime] =
    useState<FreelanceWithholdingRegime>("art383");
  const [billableHoursInput, setBillableHoursInput] = useState("140");
  const [expensesInput, setExpensesInput] = useState("250,000");
  const [hasDependent, setHasDependent] = useState(false);
  const [prepaidInput, setPrepaidInput] = useState("0");

  // Modo inverso: cuánto cobrar para igualar un salario ordinario
  const [targetSalaryInput, setTargetSalaryInput] = useState("6,000,000");
  const [vacationReserveDays, setVacationReserveDays] = useState(15);

  const monthlyGrossCop = useMemo(() => parseNumericInput(grossInput), [grossInput]);
  const billableHoursPerMonth = useMemo(() => {
    const parsed = Number(billableHoursInput);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 140;
  }, [billableHoursInput]);
  const monthlyBusinessExpensesCop = useMemo(
    () => parseNumericInput(expensesInput),
    [expensesInput],
  );
  const prepaidHealthMonthlyCop = useMemo(
    () => parseNumericInput(prepaidInput),
    [prepaidInput],
  );
  const targetOrdinarySalaryCop = useMemo(
    () => parseNumericInput(targetSalaryInput),
    [targetSalaryInput],
  );

  const result = useMemo(
    () =>
      calculateFreelancePila({
        monthlyGrossCop,
        arlRiskClass,
        withholdingRegime,
        billableHoursPerMonth,
        monthlyBusinessExpensesCop,
        uvtValueCop: DEFAULT_UVT_2026,
        hasDependent,
        prepaidHealthMonthlyCop,
      }),
    [
      monthlyGrossCop,
      arlRiskClass,
      withholdingRegime,
      billableHoursPerMonth,
      monthlyBusinessExpensesCop,
      hasDependent,
      prepaidHealthMonthlyCop,
    ],
  );

  const targetMatch = useMemo(
    () =>
      calculateRequiredFreelanceFeeForEmployeeSalary({
        targetOrdinarySalaryCop,
        arlRiskClass,
        withholdingRegime,
        billableHoursPerMonth,
        monthlyBusinessExpensesCop,
        includeVacationReserveDays: vacationReserveDays,
      }),
    [
      targetOrdinarySalaryCop,
      arlRiskClass,
      withholdingRegime,
      billableHoursPerMonth,
      monthlyBusinessExpensesCop,
      vacationReserveDays,
    ],
  );

  function trackInteract(
    action: string,
    extra?: Record<string, string | number | boolean>,
  ) {
    trackEvent("freelance_pila_interact", {
      action,
      arl_risk_class: arlRiskClass,
      withholding_regime: withholdingRegime,
      ...extra,
    });
  }

  function handleNumericChange(
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
    field: string,
  ) {
    if (!validarNumero(value)) return;
    const normalized = convertStringtoNumber(value);
    setter(normalized ? convertNumbertoString(normalized) : "");
    trackInteract(`${field}_change`);
  }

  function applyPreset(presetId: string) {
    const preset = FREELANCE_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setGrossInput(convertNumbertoString(preset.monthlyGrossCop));
    setArlRiskClass(preset.arlRiskClass);
    setWithholdingRegime(preset.withholdingRegime);
    setBillableHoursInput(String(preset.billableHoursPerMonth));
    setExpensesInput(convertNumbertoString(preset.monthlyBusinessExpensesCop));
    trackInteract("preset_select", {
      preset_id: presetId,
      gross_cop: preset.monthlyGrossCop,
    });
  }

  return (
    <section
      id="simulador-freelance-pila"
      aria-labelledby="simulador-freelance-titulo"
      className="rounded-3xl border border-secondary/20 bg-white p-5 md:p-8 shadow-lg space-y-7"
    >
      <div className="flex flex-col gap-2 border-b border-secondary/10 pb-4">
        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
          <Briefcase className="size-3.5" aria-hidden="true" />
          PILA IBC 40% · SMMLV 2026 ({formatCOP(SMMLV_2026_COP)}) · UVT ({formatCOP(DEFAULT_UVT_2026)})
        </span>
        <h2
          id="simulador-freelance-titulo"
          className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
        >
          Liquida tu PILA como Independiente y Calcula tu Tarifa Mínima Freelance
        </h2>
        <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
          Calcula tu Ingreso Base de Cotización (<strong>40% del contrato</strong> con piso de{" "}
          1 SMMLV), aportes de <strong>salud (12,5%), pensión (16%), ARL y FSP</strong>, y
          compara retención <strong>Art. 383 ET vs. honorarios 10%/11%</strong>.
        </p>
      </div>

      {/* Presets 1-clic */}
      <div className="space-y-2">
        <p className="text-xs font-agrandir font-bold uppercase text-secondary/80">
          Escenarios frecuentes en Colombia (1 clic)
        </p>
        <div className="flex flex-wrap gap-2">
          {FREELANCE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-1.5 text-xs font-agrandir font-bold text-secondary hover:bg-primary/25 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controles principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="freelance-gross-input"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Ingreso / Honorario mensual (COP)
          </label>
          <input
            id="freelance-gross-input"
            type="text"
            inputMode="numeric"
            value={grossInput}
            onChange={(e) =>
              handleNumericChange(e.target.value, setGrossInput, "gross")
            }
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="freelance-arl-select"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Nivel de Riesgo ARL
          </label>
          <select
            id="freelance-arl-select"
            value={arlRiskClass}
            onChange={(e) => {
              const nextRisk = Number(e.target.value) as ArlRiskClass;
              setArlRiskClass(nextRisk);
              trackInteract("arl_change", { arl_risk_class: nextRisk });
            }}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {ARL_RISK_OPTIONS.map((option) => (
              <option key={option.riskClass} value={option.riskClass}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="freelance-regime-select"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Régimen de retención
          </label>
          <select
            id="freelance-regime-select"
            value={withholdingRegime}
            onChange={(e) => {
              const nextRegime = e.target.value as FreelanceWithholdingRegime;
              setWithholdingRegime(nextRegime);
              trackInteract("regime_change", { withholding_regime: nextRegime });
            }}
            className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-canva-sans font-semibold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {(Object.keys(REGIME_LABELS) as FreelanceWithholdingRegime[]).map(
              (regime) => (
                <option key={regime} value={regime}>
                  {REGIME_LABELS[regime]}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5">
            <label
              htmlFor="freelance-hours-input"
              className="block text-xs font-agrandir font-bold text-secondary uppercase"
            >
              Horas / mes
            </label>
            <input
              id="freelance-hours-input"
              type="number"
              min={20}
              max={260}
              value={billableHoursInput}
              onChange={(e) => {
                setBillableHoursInput(e.target.value);
                trackInteract("hours_change");
              }}
              className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="freelance-expenses-input"
              className="block text-xs font-agrandir font-bold text-secondary uppercase"
            >
              Gastos (COP)
            </label>
            <input
              id="freelance-expenses-input"
              type="text"
              inputMode="numeric"
              value={expensesInput}
              onChange={(e) =>
                handleNumericChange(e.target.value, setExpensesInput, "expenses")
              }
              className="w-full rounded-xl border border-secondary/25 bg-tertiary-foreground px-3 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* Deducciones opcionales cuando aplica Art. 383 ET */}
      {withholdingRegime === "art383" && (
        <div className="rounded-2xl border border-secondary/15 bg-primary-foreground/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-canva-sans font-semibold text-tertiary cursor-pointer">
            <input
              type="checkbox"
              checked={hasDependent}
              onChange={(e) => {
                setHasDependent(e.target.checked);
                trackInteract("dependent_toggle", { has_dependent: e.target.checked });
              }}
              className="size-4 accent-secondary"
            />
            Tengo dependiente económico (hasta 10% o 32 UVT/mes en Art. 383)
          </label>

          <div className="flex items-center gap-2">
            <label
              htmlFor="freelance-prepaid-input"
              className="text-xs font-canva-sans font-semibold text-tertiary shrink-0"
            >
              Medicina prepagada/mes:
            </label>
            <input
              id="freelance-prepaid-input"
              type="text"
              inputMode="numeric"
              value={prepaidInput}
              onChange={(e) =>
                handleNumericChange(e.target.value, setPrepaidInput, "prepaid")
              }
              className="w-32 rounded-lg border border-secondary/25 bg-white px-2.5 py-1.5 text-xs font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>
      )}

      {/* Resultados principales */}
      {result && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-2xl bg-primary-background text-background p-4 space-y-1">
              <p className="text-[11px] font-agrandir font-bold uppercase text-primary">
                Ingreso neto mensual libre
              </p>
              <p
                data-testid="freelance-net-takehome"
                className="font-agrandir font-bold text-xl md:text-2xl"
              >
                {formatCOP(result.netMonthlyTakeHomeCop)}
              </p>
              <p className="font-canva-sans text-xs text-background/85">
                Equivale a {formatCOP(result.effectiveHourlyNetCop)} netos/hora
              </p>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-primary-foreground p-4 space-y-1">
              <p className="text-[11px] font-agrandir font-bold uppercase text-secondary/80">
                Total PILA mensual (IBC {formatCOP(result.ibcCop)})
              </p>
              <p
                data-testid="freelance-total-pila"
                className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
              >
                {formatCOP(result.totalPilaCop)}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85">
                {result.isMinimumIbcFloorApplied
                  ? "Aplica piso legal de 1 SMMLV ($1.750.905)"
                  : "Base 40% sobre honorarios brutos"}
              </p>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-4 space-y-1">
              <p className="text-[11px] font-agrandir font-bold uppercase text-secondary/80">
                Retención en la fuente ({REGIME_LABELS[result.withholdingRegime].split(" ")[0]})
              </p>
              <p
                data-testid="freelance-withholding-cop"
                className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
              >
                {formatCOP(result.withholdingCop)}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85">
                Carga total PILA + Rete: {result.totalRetentionAndPilaPercent}%
              </p>
            </div>

            <div className="rounded-2xl border border-secondary/20 bg-tertiary-foreground p-4 space-y-1">
              <p className="text-[11px] font-agrandir font-bold uppercase text-secondary/80">
                Tarifa bruta por hora facturable
              </p>
              <p className="font-agrandir font-bold text-xl md:text-2xl text-secondary">
                {formatCOP(result.effectiveHourlyGrossCop)}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85">
                Sobre {result.billableHoursPerMonth} h/mes · Neto anual{" "}
                {formatCOP(result.annualNetCop)}
              </p>
            </div>
          </div>

          {/* Desglose PILA y comparativa de retención */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-secondary/15 bg-tertiary-foreground/60 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-secondary" aria-hidden="true" />
                <h3 className="font-agrandir font-bold text-sm uppercase text-secondary">
                  Desglose de Seguridad Social (PILA)
                </h3>
              </div>
              <dl className="grid grid-cols-2 gap-y-2 text-xs md:text-sm font-canva-sans">
                <dt className="text-tertiary/80">IBC liquidado (40% o piso 1 SMMLV)</dt>
                <dd className="text-right font-bold text-secondary">
                  {formatCOP(result.ibcCop)}
                </dd>
                <dt className="text-tertiary/80">Salud independiente (12,5%)</dt>
                <dd className="text-right font-semibold text-tertiary">
                  {formatCOP(result.healthCop)}
                </dd>
                <dt className="text-tertiary/80">Pensión independiente (16,0%)</dt>
                <dd className="text-right font-semibold text-tertiary">
                  {formatCOP(result.pensionCop)}
                </dd>
                <dt className="text-tertiary/80">
                  Fondo de Solidaridad Pensional ({result.fspRatePercent}%)
                </dt>
                <dd className="text-right font-semibold text-tertiary">
                  {formatCOP(result.fspCop)}
                </dd>
                <dt className="text-tertiary/80">
                  ARL Riesgo {result.arlRiskClass} ({result.arlRatePercent}%)
                </dt>
                <dd className="text-right font-semibold text-tertiary">
                  {formatCOP(result.arlCop)}
                </dd>
                <dt className="text-tertiary/80 font-bold border-t border-secondary/10 pt-2">
                  Total planilla PILA mensual
                </dt>
                <dd className="text-right font-agrandir font-bold text-secondary border-t border-secondary/10 pt-2">
                  {formatCOP(result.totalPilaCop)}
                </dd>
              </dl>
            </div>

            <div className="rounded-2xl border border-secondary/15 bg-primary-foreground/60 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Receipt className="size-4 text-secondary" aria-hidden="true" />
                <h3 className="font-agrandir font-bold text-sm uppercase text-secondary">
                  Comparativa de Retención en la Fuente
                </h3>
              </div>
              <dl className="grid grid-cols-2 gap-y-2 text-xs md:text-sm font-canva-sans">
                <dt className="text-tertiary/80">Art. 383 ET (certificando ≤1 trabajador)</dt>
                <dd className="text-right font-bold text-secondary">
                  {formatCOP(result.art383WithholdingCop)}
                </dd>
                <dt className="text-tertiary/80">Honorarios tradicional 11% (declarantes)</dt>
                <dd className="text-right font-semibold text-tertiary">
                  {formatCOP(result.honorarios11WithholdingCop)}
                </dd>
                <dt className="text-tertiary/80">Honorarios 10% (no declarantes)</dt>
                <dd className="text-right font-semibold text-tertiary">
                  {formatCOP(result.honorarios10WithholdingCop)}
                </dd>
                <dt className="text-tertiary/80 font-bold border-t border-secondary/10 pt-2">
                  Ahorro mensual Art. 383 vs. 11%
                </dt>
                <dd className="text-right font-agrandir font-bold text-secondary border-t border-secondary/10 pt-2">
                  {result.art383VsHonorarios11SavingsCop >= 0
                    ? `+${formatCOP(result.art383VsHonorarios11SavingsCop)}`
                    : formatCOP(result.art383VsHonorarios11SavingsCop)}
                </dd>
              </dl>
              <p className="font-canva-sans text-xs text-tertiary/85">
                {result.art383VsHonorarios11SavingsCop > 0
                  ? "Si cumples los requisitos del Art. 383 ET (parágrafo 2) y entregas tu carta de no subcontratación, ahorras retención cada mes."
                  : "En niveles muy altos de honorarios, revisa con tu contador si te conviene régimen simple (RST) o depuración adicional."}
              </p>
            </div>
          </div>
        </>
      )}

      {/* Modo inverso: cuánto cobrar para igualar un salario ordinario */}
      <div
        id="tarifa-minima-equivalente"
        className="rounded-2xl border-2 border-primary/45 bg-primary-foreground p-5 space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
              <Scale className="size-3.5" aria-hidden="true" />
              Calculador inverso · Contrato laboral vs. Prestación de servicios
            </span>
            <h3 className="font-agrandir font-bold text-lg md:text-xl text-secondary">
              ¿Cuánto debes cobrar como freelance para igualar un salario ordinario?
            </h3>
            <p className="font-canva-sans text-xs md:text-sm text-tertiary/90">
              Incluye prima de servicios, cesantías, intereses del 12% y días de reserva para
              vacaciones o incapacidad no remunerada.
            </p>
          </div>
          <Link
            href="/calculadoras/calculadora-retencion-y-salario"
            className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 shrink-0"
          >
            Ver simulador de salario laboral
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <div className="space-y-1.5 flex-1">
            <label
              htmlFor="freelance-target-salary"
              className="block text-xs font-agrandir font-bold text-secondary uppercase"
            >
              Salario ordinario que quieres igualar (COP/mes)
            </label>
            <input
              id="freelance-target-salary"
              type="text"
              inputMode="numeric"
              value={targetSalaryInput}
              onChange={(e) => {
                if (!validarNumero(e.target.value)) return;
                const normalized = convertStringtoNumber(e.target.value);
                setTargetSalaryInput(normalized ? convertNumbertoString(normalized) : "");
                trackEvent("freelance_target_salary_interact", {
                  action: "target_salary_change",
                });
              }}
              className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-agrandir font-bold text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-agrandir font-bold text-secondary uppercase">
              Reserva de días sin pago / año
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[0, 15, 25].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => {
                    setVacationReserveDays(days);
                    trackEvent("freelance_target_salary_interact", {
                      action: "vacation_days_change",
                      days,
                    });
                  }}
                  className={`rounded-xl px-3 py-2 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                    vacationReserveDays === days
                      ? "bg-secondary text-white"
                      : "border border-secondary/20 bg-white text-tertiary hover:border-secondary"
                  }`}
                >
                  {days === 0 ? "Sin reserva" : `${days} días`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TARGET_SALARY_PRESETS_COP.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setTargetSalaryInput(convertNumbertoString(preset));
                  trackEvent("freelance_target_salary_interact", {
                    action: "target_preset_select",
                    target_salary: preset,
                  });
                }}
                className="rounded-xl border border-secondary/20 bg-white px-2.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 cursor-pointer"
              >
                {`$${(preset / 1_000_000).toFixed(preset % 1_000_000 === 0 ? 0 : 1)}M`}
              </button>
            ))}
          </div>
        </div>

        {targetMatch && (
          <div
            data-testid="freelance-target-match-result"
            className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-2xl bg-white border border-secondary/15 p-4"
          >
            <div>
              <p className="text-[11px] font-agrandir font-bold uppercase text-secondary/75">
                Honorario mensual mínimo a cobrar
              </p>
              <p
                data-testid="freelance-required-monthly-fee"
                className="font-agrandir font-bold text-xl text-secondary"
              >
                {formatCOP(targetMatch.requiredFreelanceMonthlyGrossCop)}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85">
                Factor equivalente: <strong>{targetMatch.multiplierVsOrdinarySalary}x</strong> el
                salario ordinario
              </p>
            </div>

            <div>
              <p className="text-[11px] font-agrandir font-bold uppercase text-secondary/75">
                Tarifa bruta mínima por hora
              </p>
              <p className="font-agrandir font-bold text-xl text-secondary">
                {formatCOP(targetMatch.requiredFreelanceHourlyGrossCop)}
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85 flex items-center gap-1">
                <Clock className="size-3.5" aria-hidden="true" />
                Para {billableHoursPerMonth} horas facturables/mes
              </p>
            </div>

            <div>
              <p className="text-[11px] font-agrandir font-bold uppercase text-secondary/75">
                Paquete empleado equivalente
              </p>
              <p className="font-agrandir font-bold text-xl text-secondary">
                {formatCOP(targetMatch.employeeEquivalentMonthlyNetCop)}/mes
              </p>
              <p className="font-canva-sans text-xs text-tertiary/85">
                Incluye {formatCOP(targetMatch.employeeAnnualBenefitsCop)}/año en prima y
                cesantías
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Puente a Plantilla PRO y Diagnóstico 1-a-1 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-secondary/15 bg-tertiary-foreground p-4">
        <div className="flex items-start gap-2.5">
          <Calculator className="size-5 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-canva-sans text-xs md:text-sm text-tertiary">
            ¿Facturas como independiente o recibes pagos del exterior? Ordena tu PILA, reserva
            tributaria y flujo mensual con nuestras plantillas y asesoría personalizada.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            href="/recursos#plantilla-finanzas-colombia"
            onClick={() =>
              trackEvent("product_cta_click", {
                product_id: "plantilla-finanzas-colombia",
                source: "freelance_pila_calculator",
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
                source: "freelance_pila_calculator",
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-3.5 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
          >
            Diagnóstico 1-a-1 ($110.000)
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
