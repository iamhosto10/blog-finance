"use client";

import { DollarSignIcon } from "lucide-react";
import React, { Dispatch, SetStateAction, useState } from "react";
import {
  BANK_QUICK_AMOUNTS_COP,
  BANK_QUICK_MONTHS,
} from "@/lib/bankPassiveIncomeGoal";
import { trackEvent } from "@/lib/gtag";
import {
  calculatefinalAmountLulo,
  convertNumbertoString,
  convertStringtoNumber,
  validarNumero,
} from "@/lib/utils";
import { Button } from "../../ui/button";

interface IProfitability {
  profitability: number[] | undefined;
  selected: number;
  setSelected: Dispatch<SetStateAction<number>>;
  bankKey?: string;
}
interface FinalAmount {
  eaPercent: number;
  i_mes: number;
  gananciaDiariaAprox: number;
  montoBruto: number;
  retencion: number;
  montoFinal: number;
}

const Profitability = ({
  profitability,
  selected,
  setSelected,
  bankKey = "bank",
}: IProfitability) => {
  const [finalAmount, setFinalAmount] = useState<FinalAmount | null>({
    eaPercent: 0,
    i_mes: 0,
    gananciaDiariaAprox: 0,
    montoBruto: 0,
    retencion: 0,
    montoFinal: 0,
  });
  const [initialAmount, setInitialAmount] = useState("");
  const [days, setDays] = useState("");

  const simulateWithValues = (
    amountStr: string,
    monthsStr: string,
    rateIndex: number = selected,
  ) => {
    const annualRate = profitability ? Number(profitability[rateIndex]) : 0;
    const numericMonths = Number(convertStringtoNumber(monthsStr));
    const numericAmount = Number(convertStringtoNumber(amountStr));
    if (!numericMonths || !numericAmount || !annualRate) return;

    const finalEarning = calculatefinalAmountLulo(
      annualRate * 100,
      numericMonths,
      numericAmount,
    );

    setFinalAmount(finalEarning);
    trackEvent("bank_simulator_run", {
      bank_key: bankKey,
      amount_cop: numericAmount,
      months: numericMonths,
      rate_percent: Number((annualRate * 100).toFixed(2)),
    });
  };

  const handleSimulate = () => {
    simulateWithValues(initialAmount, days);
  };

  const handleQuickAmountPreset = (amountCop: number) => {
    const nextAmount = convertNumbertoString(amountCop);
    const nextMonths = days || "6";
    setInitialAmount(nextAmount);
    if (!days) setDays(nextMonths);
    simulateWithValues(nextAmount, nextMonths);
  };

  const handleQuickMonthsPreset = (monthsCount: number) => {
    const nextMonths = String(monthsCount);
    const nextAmount = initialAmount || convertNumbertoString(5_000_000);
    setDays(nextMonths);
    if (!initialAmount) setInitialAmount(nextAmount);
    simulateWithValues(nextAmount, nextMonths);
  };

  function handleChangeInitialAmount(value: string) {
    if (!validarNumero(value)) return;
    const newValue = convertStringtoNumber(value);
    setInitialAmount(convertNumbertoString(newValue));
  }

  function handleChangeDays(value: string) {
    if (!validarNumero(value)) return;
    const newValue = convertStringtoNumber(value);
    setDays(convertNumbertoString(newValue));
  }

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextIndex = Number(e.target.value);
    setSelected(nextIndex);
    if (initialAmount && days) {
      simulateWithValues(initialAmount, days, nextIndex);
    }
  };

  const format = (v: number) =>
    Number.isFinite(v) ? `$ ${v.toLocaleString("es-CO")}` : "-";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <label
          htmlFor="profitability-initial-amount"
          className="text-sm text-secondary font-canva-sans font-bold"
        >
          Valor a invertir
        </label>
        <div className="group flex items-center gap-2 border-2 border-green-200 rounded-lg px-3 py-2 bg-background md:w-2/5  hover:border-green-500 focus-within:border-green-500">
          <DollarSignIcon aria-hidden="true" />
          {/* Campo de entrada */}
          <input
            id="profitability-initial-amount"
            type="text"
            inputMode="numeric"
            aria-label="Valor a invertir en pesos colombianos"
            value={initialAmount}
            onChange={(e) => handleChangeInitialAmount(e.target.value)}
            placeholder="5,000,000"
            className="text-black font-bold w-5/6 outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Montos rápidos">
          {BANK_QUICK_AMOUNTS_COP.map((presetCop) => {
            const label = `$${Math.round(presetCop / 1_000_000)}M`;
            const isActive = Number(convertStringtoNumber(initialAmount)) === presetCop;
            return (
              <button
                key={presetCop}
                type="button"
                onClick={() => handleQuickAmountPreset(presetCop)}
                className={`rounded-lg px-2.5 py-1 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                  isActive
                    ? "bg-secondary text-white"
                    : "bg-secondary/10 text-secondary hover:bg-secondary/20"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
      {profitability && profitability?.length > 1 && (
        <div className="flex flex-col gap-0.5">
          <label
            htmlFor="profitability-rate"
            className="text-sm text-secondary font-canva-sans font-bold"
          >
            Rentabilidad
          </label>
          <div className="group flex items-center gap-2 border-2 border-green-200 rounded-lg px-3 py-2 bg-background md:w-2/5  hover:border-green-500 focus-within:border-green-500">
            {/* Campo de entrada */}
            <select
              id="profitability-rate"
              aria-label="Rentabilidad efectiva anual"
              className="text-black font-bold outline-none w-full"
              onChange={handleChange}
            >
              {profitability?.map((item, index) => (
                <option key={item} value={index}>
                  {(item * 100).toFixed(2)} %
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label
          htmlFor="profitability-months"
          className="text-sm text-secondary font-canva-sans font-bold"
        >
          Periodo (meses)
        </label>
        <div className="group flex items-center gap-2 border-2 border-green-200 rounded-lg px-3 py-2 bg-background md:w-2/5  hover:border-green-500 focus-within:border-green-500">
          <input
            id="profitability-months"
            type="text"
            inputMode="numeric"
            aria-label="Periodo en meses"
            value={days}
            onChange={(e) => handleChangeDays(e.target.value)}
            placeholder="6"
            className="text-black font-bold w-5/6 outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Plazos rápidos en meses">
          {BANK_QUICK_MONTHS.map((m) => {
            const isActive = Number(convertStringtoNumber(days)) === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => handleQuickMonthsPreset(m)}
                className={`rounded-lg px-2.5 py-1 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                  isActive
                    ? "bg-secondary text-white"
                    : "bg-secondary/10 text-secondary hover:bg-secondary/20"
                }`}
              >
                {m} meses
              </button>
            );
          })}
        </div>
      </div>
      <Button
        onClick={handleSimulate}
        disabled={days === "" || initialAmount === ""}
        className="bg-primary/80 text-tertiary hover:bg-primary transition-colors cursor-pointer font-canva-sans font-bold"
      >
        Simular
      </Button>

      {finalAmount && finalAmount.montoFinal !== 0 && (
        <div className="mt-6 p-4 rounded-xl bg-white/70 border border-secondary/10">
          <h2 className="text-lg text-secondary font-agrandir font-bold">
            Resultados
          </h2>
          <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <dt className="text-sm text-secondary font-canva-sans font-bold">
              EA (efectivo anual)
            </dt>
            <dd className="text-right">{finalAmount.eaPercent}%</dd>

            <dt className="text-sm text-secondary font-canva-sans font-bold">
              Tasa mensual efectiva
            </dt>
            <dd className="text-right">
              {(finalAmount.i_mes * 100).toFixed(6)} %
            </dd>

            <dt className="text-sm text-secondary font-canva-sans font-bold">
              Ganancia diaria (aprox. primer mes)
            </dt>
            <dd className="text-right">
              {format(Math.round(finalAmount.gananciaDiariaAprox))}
            </dd>

            <dt className="text-sm text-secondary font-canva-sans font-bold">
              Monto bruto (compuesto)
            </dt>
            <dd className="text-right">
              {format(Math.round(finalAmount.montoBruto))}
            </dd>

            <dt className="text-sm text-secondary font-canva-sans font-bold">
              Retención en la fuente
            </dt>
            <dd className="text-right">{format(finalAmount.retencion)}</dd>

            <dt className="text-sm text-secondary font-canva-sans font-bold">
              Valor total (neto)
            </dt>
            <dd className="text-right font-semibold">
              {format(finalAmount.montoFinal)}
            </dd>
          </dl>

          <p className="mt-3 text-xs text-gray-500">
            Notas: se asumen 30 días por mes. La retención se calcula por día y
            se acumula, pero el interés se compone mensualmente y la retención
            se resta del monto bruto al final. Importante: todos los valores son
            aproximados y te ayudan a aproximar tu inversion, para un valor
            exacto se debe consultar con su banco
          </p>
        </div>
      )}
    </div>
  );
};

export default Profitability;
