"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Landmark,
  Scale,
  TrendingUp,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import {
  calculatePensionComparison,
  PENSION_PRESETS,
  type PensionGender,
} from "@/lib/pensionComparisonHelpers";
import {
  convertNumbertoString,
  convertStringtoNumber,
  formatCOP,
  validarNumero,
} from "@/lib/utils";

function parseCopInput(raw: string): number {
  const num = Number(convertStringtoNumber(raw));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

function clampNum(raw: string, min: number, max: number, fallback: number): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

export default function PensionComparisonCalculator() {
  const [gender, setGender] = useState<PensionGender>("mujer");
  const [currentAgeInput, setCurrentAgeInput] = useState("42");
  const [salaryInput, setSalaryInput] = useState("5,500,000");
  const [currentWeeksInput, setCurrentWeeksInput] = useState("750");
  const [raisBalanceInput, setRaisBalanceInput] = useState("120,000,000");
  const [realReturnPercent, setRealReturnPercent] = useState(5.0);
  const [densityPercent, setDensityPercent] = useState(95);

  const result = useMemo(
    () =>
      calculatePensionComparison({
        gender,
        currentAge: clampNum(currentAgeInput, 18, 62, 42),
        monthlySalaryCop: parseCopInput(salaryInput),
        currentWeeks: clampNum(currentWeeksInput, 0, 3000, 0),
        raisCurrentBalanceCop: parseCopInput(raisBalanceInput),
        raisRealAnnualReturnPercent: realReturnPercent,
        contributionDensityPercent: densityPercent,
      }),
    [
      gender,
      currentAgeInput,
      salaryInput,
      currentWeeksInput,
      raisBalanceInput,
      realReturnPercent,
      densityPercent,
    ],
  );

  function trackInteract(action: string, extra?: Record<string, unknown>) {
    trackEvent("pension_comparison_interact", {
      action,
      gender,
      rpm_cop: result?.rpmEstimatedPensionCop ?? 0,
      rais_cop: result?.raisEstimatedPensionCop ?? 0,
      reforma_cop: result?.reformaTotalPensionCop ?? 0,
      ...extra,
    });
  }

  function handleCopChange(raw: string, setter: (v: string) => void, field: string) {
    if (!validarNumero(raw)) return;
    const cleaned = convertStringtoNumber(raw);
    setter(cleaned ? convertNumbertoString(cleaned) : "");
    trackInteract(`edit_${field}`);
  }

  function applyPreset(presetId: string) {
    const preset = PENSION_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setGender(preset.gender);
    setCurrentAgeInput(String(preset.currentAge));
    setSalaryInput(convertNumbertoString(String(preset.monthlySalaryCop)));
    setCurrentWeeksInput(String(preset.currentWeeks));
    setRaisBalanceInput(
      preset.raisCurrentBalanceCop > 0
        ? convertNumbertoString(String(preset.raisCurrentBalanceCop))
        : "0",
    );
    setRealReturnPercent(preset.raisRealAnnualReturnPercent);
    setDensityPercent(preset.contributionDensityPercent);
    trackInteract("apply_preset", { preset_id: preset.id });
  }

  return (
    <section
      aria-labelledby="simulador-pension-titulo"
      className="bg-cream border-2 border-quaternary rounded-2xl p-6 md:p-8 shadow-sm space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-primary/25 text-secondary font-agrandir font-bold text-xs px-3 py-1 rounded-full">
            <Scale className="w-4 h-4" />
            <span>Colpensiones vs. Fondo Privado · Umbral 2,3 SMMLV</span>
          </div>
          <h2
            id="simulador-pension-titulo"
            className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
          >
            Calculadora de Pensión en Colombia (RPM vs. RAIS y Pilares)
          </h2>
          <p className="text-sm md:text-base text-tertiary font-canva-sans">
            Compara tu mesada pensional estimada a precios de hoy en{" "}
            <strong>Colpensiones</strong>, <strong>Fondo Privado (RAIS)</strong> y
            el esquema mixto de <strong>2,3 SMMLV ($4.027.082 COP)</strong>.
          </p>
        </div>

        <div className="bg-white border border-quaternary/70 rounded-xl px-4 py-3 text-xs font-canva-sans text-tertiary shrink-0">
          <p className="font-agrandir font-bold text-secondary">
            Edad legal: 62H / 57M
          </p>
          <p>Transición: 900 sem (H) / 750 sem (M)</p>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-2">
        {PENSION_PRESETS.map((preset) => (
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

      {/* Formulario */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-white border border-quaternary/60 rounded-xl p-4 md:p-5">
        <div className="space-y-1.5">
          <label
            htmlFor="pension-genero"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Género (edad y semanas)
          </label>
          <select
            id="pension-genero"
            value={gender}
            onChange={(e) => {
              const next = e.target.value as PensionGender;
              setGender(next);
              trackInteract("change_gender", { gender: next });
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            <option value="mujer">Mujer (pensión 57 años · 1.250 sem 2026)</option>
            <option value="hombre">Hombre (pensión 62 años · 1.300 sem)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="pension-edad"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Edad actual (años)
          </label>
          <input
            id="pension-edad"
            type="number"
            min={18}
            max={62}
            value={currentAgeInput}
            onChange={(e) => {
              setCurrentAgeInput(e.target.value);
              trackInteract("edit_age");
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="pension-salario"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Salario / IBC mensual actual (COP)
          </label>
          <input
            id="pension-salario"
            type="text"
            inputMode="numeric"
            value={salaryInput}
            onChange={(e) => handleCopChange(e.target.value, setSalaryInput, "salary")}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="pension-semanas"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Semanas cotizadas hoy
          </label>
          <input
            id="pension-semanas"
            type="number"
            min={0}
            max={3000}
            value={currentWeeksInput}
            onChange={(e) => {
              setCurrentWeeksInput(e.target.value);
              trackInteract("edit_weeks");
            }}
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="pension-saldo-rais"
            className="block text-xs font-agrandir font-bold text-secondary uppercase"
          >
            Saldo actual en Fondo Privado (COP)
          </label>
          <input
            id="pension-saldo-rais"
            type="text"
            inputMode="numeric"
            value={raisBalanceInput}
            onChange={(e) =>
              handleCopChange(e.target.value, setRaisBalanceInput, "rais_balance")
            }
            className="w-full rounded-lg border border-quaternary bg-white px-3 py-2.5 text-sm font-canva-sans text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-agrandir font-bold text-secondary uppercase">
            Perfil rentabilidad real RAIS / Densidad
          </span>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {[
              { label: "3.5% Cons.", val: 3.5 },
              { label: "5.0% Mod.", val: 5.0 },
              { label: "6.5% Mayor", val: 6.5 },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => {
                  setRealReturnPercent(opt.val);
                  trackInteract("select_return", { real_return: opt.val });
                }}
                className={`text-xs font-agrandir font-bold px-2.5 py-1.5 rounded-lg border ${
                  realReturnPercent === opt.val
                    ? "bg-secondary text-white border-secondary"
                    : "bg-white text-secondary border-quaternary"
                }`}
              >
                {opt.label}
              </button>
            ))}
            {[75, 90, 100].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setDensityPercent(d);
                  trackInteract("select_density", { density: d });
                }}
                className={`text-xs font-canva-sans px-2 py-1.5 rounded-lg border ${
                  densityPercent === d
                    ? "bg-primary text-secondary font-bold border-secondary/40"
                    : "bg-beige text-tertiary border-quaternary/60"
                }`}
              >
                {d}% cotiz.
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Resultados */}
      {result ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-quaternary/70 rounded-xl px-4 py-3 text-xs md:text-sm font-canva-sans">
            <div>
              <span className="text-tertiary">Semanas proyectadas a los {result.retirementAge} años: </span>
              <strong className="text-secondary">
                {result.projectedTotalWeeks.toLocaleString("es-CO")} semanas
              </strong>{" "}
              <span className="text-tertiary">
                (IBL {result.iblInSmmlv} SMMLV)
              </span>
            </div>
            {result.qualifiesTransitionRegime ? (
              <span className="inline-flex items-center gap-1 bg-primary/30 text-secondary font-agrandir font-bold text-xs px-3 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Elegible por semanas a Régimen de Transición
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 bg-beige text-secondary font-agrandir font-bold text-xs px-3 py-1 rounded-full">
                Aplica esquema mixto Pilar Contributivo 2,3 SMMLV
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Colpensiones */}
            <div className="bg-white border-2 border-secondary/40 rounded-xl p-5 space-y-2">
              <p className="text-xs uppercase font-agrandir font-bold text-secondary">
                1. Colpensiones (Prima Media)
              </p>
              <p
                data-testid="pension-rpm-amount"
                className="text-2xl font-agrandir font-bold text-secondary"
              >
                {result.rpmEstimatedPensionCop > 0
                  ? formatCOP(result.rpmEstimatedPensionCop)
                  : "No cumple semanas"}
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                {result.meetsWeeksRpm
                  ? `Tasa de reemplazo: ${result.rpmReplacementRatePercent}% (requiere ${result.requiredWeeksRpm} sem).`
                  : `Faltan ${result.requiredWeeksRpm - result.projectedTotalWeeks} semanas; aplicaría indemnización sustitutiva.`}
              </p>
            </div>

            {/* RAIS */}
            <div className="bg-white border border-quaternary rounded-xl p-5 space-y-2">
              <p className="text-xs uppercase font-agrandir font-bold text-tertiary">
                2. Fondo Privado (RAIS)
              </p>
              <p
                data-testid="pension-rais-amount"
                className="text-2xl font-agrandir font-bold text-secondary"
              >
                {result.raisEstimatedPensionCop > 0
                  ? formatCOP(result.raisEstimatedPensionCop)
                  : "Devolución de saldos"}
              </p>
              <p className="text-xs font-canva-sans text-tertiary">
                Capital proyectado: {formatCOP(result.projectedRaisCapitalCop)}
                {result.raisSelfFundedPensionCop < result.reformaThresholdCop / 2.3 &&
                result.qualifiesRaisMinimumWarranty
                  ? " (Garantía Pensión Mínima 1.150 sem)."
                  : ` (~${result.annuityFactorMonths} meses actuariales).`}
              </p>
            </div>

            {/* Reforma Pensional */}
            <div className="bg-secondary text-white rounded-xl p-5 space-y-2">
              <p className="text-xs uppercase font-agrandir font-bold text-primary">
                3. Reforma · Pilar 2,3 SMMLV
              </p>
              <p
                data-testid="pension-reforma-amount"
                className="text-2xl font-agrandir font-bold"
              >
                {result.reformaTotalPensionCop > 0
                  ? formatCOP(result.reformaTotalPensionCop)
                  : "Sin pensión completa"}
              </p>
              <p className="text-xs font-canva-sans text-white/85">
                RPM (hasta 2,3 SMMLV): {formatCOP(result.reformaRpmComponentCop)} +
                ACCAI (excedente): {formatCOP(result.reformaAccaiComponentCop)}
              </p>
            </div>
          </div>

          {/* Veredicto + Brecha pensional */}
          <div className="bg-white border-2 border-secondary/30 rounded-xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="space-y-1">
                <p
                  data-testid="pension-verdict"
                  className="text-sm md:text-base font-agrandir font-bold text-secondary flex items-center gap-2"
                >
                  <Landmark className="w-4 h-4 shrink-0" />
                  {result.recommendedBeforeReform === "colpensiones"
                    ? `En régimen anterior, Colpensiones supera al RAIS por ${formatCOP(result.monthlyDifferenceCop)}/mes.`
                    : result.recommendedBeforeReform === "rais"
                      ? `En régimen anterior, Fondo Privado (RAIS) supera a Colpensiones por ${formatCOP(result.monthlyDifferenceCop)}/mes.`
                      : "Ambos regímenes entregan una mesada proyectada muy similar."}
                </p>
                {result.monthlyPensionGapCop > 0 ? (
                  <p className="text-sm font-canva-sans text-tertiary">
                    Para mantener el <strong>80% de tu ingreso actual</strong> (
                    {formatCOP(result.targetPension80Cop)}/mes), tienes una{" "}
                    <strong className="text-secondary">
                      brecha pensional de {formatCOP(result.monthlyPensionGapCop)}/mes
                    </strong>
                    . Ahorrando{" "}
                    <strong className="text-secondary">
                      {formatCOP(result.requiredPrivateMonthlySavingCop)}/mes
                    </strong>{" "}
                    en inversión o FPV al {result.raisRealAnnualReturnPercent}% real
                    anual cerrarías esa brecha.
                  </p>
                ) : (
                  <p className="text-sm font-canva-sans text-tertiary">
                    Tu mesada proyectada ya alcanza o supera el 80% de tu salario
                    actual; prioriza diversificar tu liquidez y optimizar retención
                    en la fuente.
                  </p>
                )}
              </div>
              <TrendingUp className="w-8 h-8 text-secondary shrink-0 hidden md:block" />
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/calculadoras/simulador-de-inversion"
                onClick={() => trackInteract("click_inversion")}
                className="inline-flex items-center gap-2 rounded-xl bg-secondary text-white font-agrandir font-bold text-xs md:text-sm px-4 py-2.5 hover:bg-tertiary transition-colors"
              >
                Simular ahorro pensional privado
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/calculadoras/calculadora-retencion-y-salario"
                onClick={() => trackInteract("click_retencion")}
                className="inline-flex items-center gap-2 rounded-xl border border-quaternary bg-beige text-secondary font-agrandir font-bold text-xs md:text-sm px-4 py-2.5 hover:bg-cream transition-colors"
              >
                Ver beneficio tributario FPV / AFC
              </Link>
              <Link
                href="/recursos#diagnostico-financiero-1a1"
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: "diagnostico-financiero-1a1",
                    source: "calc_pension_comparador",
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-primary text-secondary font-agrandir font-bold text-xs md:text-sm px-4 py-2.5 hover:opacity-90 transition-opacity"
              >
                Diagnóstico Pensional y Patrimonial 1-a-1 ($110.000)
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <p className="text-xs font-canva-sans text-tertiary">
            * Proyección educativa en pesos constantes de 2026 (SMMLV $1.750.905 COP).
            Si estás a menos de 10 años de pensionarte o dudas sobre doble asesoría
            y régimen de transición, solicita la doble asesoría oficial ante tu
            fondo y Colpensiones.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-quaternary rounded-xl p-6 text-center text-sm text-tertiary font-canva-sans">
          Ingresa tu salario mensual para proyectar tu pensión.
        </div>
      )}
    </section>
  );
}
