"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Building2,
  Landmark,
} from "lucide-react";
import {
  ART_114_1_SALARY_THRESHOLD_COP,
  calculateEmployerHiringVsContractor,
  EMPLOYER_HIRING_PRESETS,
  type EmployerHiringPreset,
} from "@/lib/employerHiringCostHelpers";
import { ARL_RISK_OPTIONS, type ArlRiskClass } from "@/lib/freelancePilaHelpers";
import { trackEvent } from "@/lib/gtag";
import { AUXILIO_TRANSPORTE_TOPE_COP } from "@/lib/primaAndCesantiasHelpers";
import {
  rankProfitabilityBanks,
  type ProfitabilityRatesMap,
} from "@/lib/profitabilityRanking";
import type { SalaryContractType } from "@/lib/salaryWithholdingHelpers";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

interface EmployerHiringCostCalculatorProps {
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

function parsePositiveNumber(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function EmployerHiringCostCalculator({
  profitability,
}: EmployerHiringCostCalculatorProps) {
  const initial = EMPLOYER_HIRING_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initial.id);
  const [salaryInput, setSalaryInput] = useState(
    convertNumbertoString(String(initial.monthlySalaryCop)),
  );
  const [contractType, setContractType] = useState<SalaryContractType>(
    initial.contractType,
  );
  const [arlRiskClass, setArlRiskClass] = useState<ArlRiskClass>(
    initial.arlRiskClass,
  );
  const [applyArt114Exemption, setApplyArt114Exemption] = useState(
    initial.applyArt114Exemption,
  );
  const [includeTransportAllowance, setIncludeTransportAllowance] = useState(
    initial.includeTransportAllowance,
  );
  const [includeDotacion, setIncludeDotacion] = useState(
    initial.includeDotacion,
  );
  const [contractorFeeInput, setContractorFeeInput] = useState(
    convertNumbertoString(String(initial.contractorMonthlyFeeCop)),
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

  const applyPreset = (preset: EmployerHiringPreset) => {
    setActivePresetId(preset.id);
    setSalaryInput(convertNumbertoString(String(preset.monthlySalaryCop)));
    setContractType(preset.contractType);
    setArlRiskClass(preset.arlRiskClass);
    setApplyArt114Exemption(preset.applyArt114Exemption);
    setIncludeTransportAllowance(preset.includeTransportAllowance);
    setIncludeDotacion(preset.includeDotacion);
    setContractorFeeInput(
      convertNumbertoString(String(preset.contractorMonthlyFeeCop)),
    );

    trackEvent("employer_hiring_interact", {
      action: "preset",
      preset_id: preset.id,
    });
  };

  const result = useMemo(
    () =>
      calculateEmployerHiringVsContractor({
        monthlySalaryCop: parsePositiveNumber(salaryInput) || 1_750_905,
        contractType,
        arlRiskClass,
        applyArt114Exemption,
        includeTransportAllowance,
        includeDotacion,
        contractorMonthlyFeeCop: parsePositiveNumber(contractorFeeInput) || 2_300_000,
        savingsAccountEaPercent: topBankEaPercent,
      }),
    [
      salaryInput,
      contractType,
      arlRiskClass,
      applyArt114Exemption,
      includeTransportAllowance,
      includeDotacion,
      contractorFeeInput,
      topBankEaPercent,
    ],
  );

  if (!result) return null;

  return (
    <section
      id="simulador-costo-empleado"
      aria-labelledby="simulador-costo-empleado-titulo"
      className="my-8 rounded-2xl border border-secondary/20 bg-white p-5 shadow-sm md:p-7"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-xs font-agrandir font-bold text-secondary">
            <Building2 className="size-3.5" />
            Nómina PYME vs. Prestación de Servicios · Colombia 2026
          </span>
          <h2
            id="simulador-costo-empleado-titulo"
            className="font-agrandir text-xl font-bold text-tertiary md:text-2xl"
          >
            ¿Cuánto Cuesta Realmente Contratar un Empleado vs. Prestación de Servicios?
          </h2>
          <p className="max-w-3xl font-canva-sans text-sm text-tertiary/80">
            Calcula salud, pensión (12%), ARL, Caja (4%), SENA/ICBF con regla{" "}
            <strong>Art. 114-1 ET (&lt;10 SMMLV)</strong>, prima, cesantías,
            intereses, vacaciones y dotación frente a honorarios por prestación de
            servicios.
          </p>
        </div>

        <Link
          href="/calculadoras/tarifa-freelance-independientes"
          className="inline-flex items-center gap-1.5 rounded-lg border border-secondary/25 bg-primary/40 px-3 py-1.5 text-xs font-agrandir font-bold text-secondary transition-colors hover:bg-primary"
        >
          Ver PILA 40% del contratista <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Presets */}
      <div className="mb-6 flex flex-wrap gap-2">
        {EMPLOYER_HIRING_PRESETS.map((preset) => {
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
            htmlFor="emp-salary"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Salario básico mensual (COP)
          </label>
          <input
            id="emp-salary"
            type="text"
            inputMode="numeric"
            value={salaryInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value)) return;
              setActivePresetId("");
              setSalaryInput(convertNumbertoString(e.target.value));
            }}
            onBlur={() =>
              trackEvent("employer_hiring_interact", {
                action: "edit_salary",
                salary: parsePositiveNumber(salaryInput),
              })
            }
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="emp-contract-type"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Modalidad laboral
          </label>
          <select
            id="emp-contract-type"
            value={contractType}
            onChange={(e) => {
              setActivePresetId("");
              setContractType(e.target.value as SalaryContractType);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          >
            <option value="ordinario">Salario Ordinario</option>
            <option value="integral">Salario Integral (≥13 SMMLV)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="emp-arl"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Nivel de riesgo ARL
          </label>
          <select
            id="emp-arl"
            value={arlRiskClass}
            onChange={(e) => {
              setActivePresetId("");
              setArlRiskClass(Number(e.target.value) as ArlRiskClass);
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          >
            {ARL_RISK_OPTIONS.map((opt) => (
              <option key={opt.riskClass} value={opt.riskClass}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="emp-contractor-fee"
            className="mb-1 block font-agrandir text-xs font-bold text-tertiary"
          >
            Honorario prestación de servicios (COP)
          </label>
          <input
            id="emp-contractor-fee"
            type="text"
            inputMode="numeric"
            value={contractorFeeInput}
            onChange={(e) => {
              if (!validarNumero(e.target.value)) return;
              setActivePresetId("");
              setContractorFeeInput(convertNumbertoString(e.target.value));
            }}
            className="w-full rounded-xl border border-secondary/25 bg-white px-3 py-2.5 text-sm font-canva-sans text-tertiary focus:border-secondary focus:outline-none"
          />
        </div>
      </div>

      {/* Toggles legales */}
      <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-secondary/15 bg-primary-foreground/50 p-4 md:grid-cols-3">
        <label className="flex cursor-pointer items-center gap-2 text-xs font-canva-sans text-tertiary">
          <input
            type="checkbox"
            checked={applyArt114Exemption}
            onChange={(e) => {
              setActivePresetId("");
              setApplyArt114Exemption(e.target.checked);
            }}
            className="size-4 accent-secondary"
          />
          <span>
            Exoneración Art. 114-1 ET (Salud 8,5% + SENA + ICBF si salario &lt;{" "}
            {formatCOP(ART_114_1_SALARY_THRESHOLD_COP)})
          </span>
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-xs font-canva-sans text-tertiary">
          <input
            type="checkbox"
            checked={includeTransportAllowance}
            disabled={
              contractType === "integral" ||
              result.monthlySalaryCop > AUXILIO_TRANSPORTE_TOPE_COP
            }
            onChange={(e) => {
              setActivePresetId("");
              setIncludeTransportAllowance(e.target.checked);
            }}
            className="size-4 accent-secondary disabled:opacity-50"
          />
          <span>
            Incluir auxilio de transporte (hasta {formatCOP(AUXILIO_TRANSPORTE_TOPE_COP)})
          </span>
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-xs font-canva-sans text-tertiary">
          <input
            type="checkbox"
            checked={includeDotacion}
            disabled={
              contractType === "integral" ||
              result.monthlySalaryCop > AUXILIO_TRANSPORTE_TOPE_COP
            }
            onChange={(e) => {
              setActivePresetId("");
              setIncludeDotacion(e.target.checked);
            }}
            className="size-4 accent-secondary disabled:opacity-50"
          />
          <span>Incluir provisión mensual de dotación ($45.000/mes)</span>
        </label>
      </div>

      {/* Veredicto principal */}
      <div
        data-testid="employer-hiring-verdict"
        className="mt-6 rounded-2xl border border-secondary/25 bg-primary-foreground p-4 md:p-5"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <span className="text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
              Costo real para la empresa
            </span>
            <p className="font-agrandir text-lg font-bold text-tertiary md:text-xl">
              Contratar por nómina cuesta{" "}
              <span
                data-testid="employer-hiring-labor-total"
                className="text-secondary"
              >
                {formatCOP(result.totalMonthlyLaborCostCop)}/mes
              </span>{" "}
              (+{result.laborBurdenPercent}% sobre salario básico)
            </p>
            <p className="font-canva-sans text-xs text-tertiary/80 md:text-sm">
              Al año son{" "}
              <strong>{formatCOP(result.totalAnnualLaborCostCop)}</strong> frente a{" "}
              <strong data-testid="employer-hiring-contractor-total">
                {formatCOP(result.contractorAnnualCostCop)}
              </strong>{" "}
              en prestación de servicios (
              {result.monthlyDifferenceCop >= 0
                ? `${formatCOP(result.monthlyDifferenceCop)}/mes más en nómina`
                : `${formatCOP(Math.abs(result.monthlyDifferenceCop))}/mes más económico en nómina`}
              ).
            </p>
          </div>

          <div className="rounded-xl border border-secondary/20 bg-white px-4 py-3 text-left md:text-right shrink-0">
            <p className="text-[11px] font-agrandir font-bold uppercase text-tertiary/70">
              Honorario justo equivalente
            </p>
            <p className="font-agrandir text-lg font-bold text-secondary">
              {formatCOP(result.contractorEquivalentMinFeeCop)}/mes
            </p>
            <p className="text-[11px] font-canva-sans text-tertiary/75">
              Para que el contratista cubra PILA 40%
            </p>
          </div>
        </div>
      </div>

      {/* Desglose lado a lado */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-secondary/20 bg-white p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-agrandir text-sm font-bold text-tertiary">
              <Briefcase className="size-4 text-secondary" />
              Desglose Contrato Laboral (Empleador)
            </h3>
            <span className="rounded-full bg-secondary/10 px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-secondary">
              {result.isArt114Applied ? "Exonerado Art. 114-1" : "Tarifa plena"}
            </span>
          </div>

          <dl className="space-y-1.5 text-xs font-canva-sans text-tertiary/85">
            <div className="flex justify-between">
              <dt>Salario básico:</dt>
              <dd className="font-semibold text-tertiary">
                {formatCOP(result.monthlySalaryCop)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Auxilio de transporte + dotación:</dt>
              <dd>
                {formatCOP(
                  result.transportAllowanceCop + result.dotacionMonthlyCop,
                )}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Pensión empleador (12% IBC):</dt>
              <dd>{formatCOP(result.employerPensionCop)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Salud empleador (8,5% IBC):</dt>
              <dd>{formatCOP(result.employerHealthCop)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>ARL ({result.arlRatePercent}%) + Caja (4%):</dt>
              <dd>{formatCOP(result.employerArlCop + result.employerCcfCop)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>SENA (2%) + ICBF (3%):</dt>
              <dd>
                {formatCOP(result.employerSenaCop + result.employerIcbfCop)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-secondary/10 pt-1.5">
              <dt>Prima + Cesantías + Intereses:</dt>
              <dd>
                {formatCOP(
                  result.primaMonthlyProvisionCop +
                    result.cesantiasMonthlyProvisionCop +
                    result.interesesCesantiasMonthlyCop,
                )}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Provisión vacaciones (4,17%):</dt>
              <dd>{formatCOP(result.vacacionesMonthlyProvisionCop)}</dd>
            </div>
            <div className="flex justify-between border-t border-secondary/20 pt-2 font-agrandir text-sm font-bold text-secondary">
              <dt>Total mensual nómina:</dt>
              <dd>{formatCOP(result.totalMonthlyLaborCostCop)}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-secondary/20 bg-white p-4 space-y-3">
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 font-agrandir text-sm font-bold text-tertiary">
              <Building2 className="size-4 text-secondary" />
              Contrato de Prestación de Servicios
            </h3>

            <dl className="space-y-1.5 text-xs font-canva-sans text-tertiary/85">
              <div className="flex justify-between">
                <dt>Honorarios pactados al mes:</dt>
                <dd className="font-semibold text-tertiary">
                  {formatCOP(result.contractorMonthlyFeeCop)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Seguridad social / Parafiscales empresa:</dt>
                <dd>$0 (los asume el contratista sobre 40% IBC)</dd>
              </div>
              <div className="flex justify-between">
                <dt>Prima, cesantías y vacaciones:</dt>
                <dd>$0</dd>
              </div>
              <div className="flex justify-between border-t border-secondary/20 pt-2 font-agrandir text-sm font-bold text-secondary">
                <dt>Total anual contrato servicios:</dt>
                <dd>{formatCOP(result.contractorAnnualCostCop)}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-amber-300/60 bg-amber-50 p-3 text-xs font-canva-sans text-amber-950">
            <p className="flex items-center gap-1.5 font-agrandir font-bold">
              <AlertTriangle className="size-4 shrink-0 text-amber-700" />
              Alerta de Contrato Realidad (Art. 23 CST)
            </p>
            <p className="mt-1 leading-relaxed">
              Si impones horario fijo, subordinación directa y exclusividad bajo
              prestación de servicios, un juez laboral puede declarar contrato de
              trabajo y ordenar el pago retroactivo de todas las prestaciones e
              indemnizaciones.
            </p>
          </div>
        </div>
      </div>

      {/* Tesorería en cuenta EA */}
      <div className="mt-5 flex flex-col gap-2 rounded-xl border border-secondary/15 bg-primary-foreground/50 px-4 py-3 text-xs font-canva-sans text-tertiary md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <Landmark className="size-4 shrink-0 text-secondary" />
          <span>
            Si reservas la provisión mensual de prima y cesantías o la diferencia
            de caja en{" "}
            <strong>
              {topBank ? `${topBank.label} (${topBankEaPercent.toFixed(1)}% EA)` : "una cuenta remunerada"}
            </strong>
            , la diferencia anual de caja genera{" "}
            <strong className="text-secondary">
              {formatCOP(result.treasuryAnnualNetYieldOnDiffCop)}
            </strong>{" "}
            netos en 12 meses.
          </span>
        </div>
        <Link
          href="/calculadoras/liquidacion-laboral-colombia"
          className="shrink-0 font-agrandir font-bold text-secondary hover:underline"
        >
          Simular liquidación laboral →
        </Link>
      </div>
    </section>
  );
}
