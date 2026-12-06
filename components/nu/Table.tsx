"use client";

import React, { Dispatch, SetStateAction, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BANK_QUICK_AMOUNTS_COP,
  NU_QUICK_DAYS,
} from "@/lib/bankPassiveIncomeGoal";
import { trackEvent } from "@/lib/gtag";
import {
  calculateDailyGrowth,
  convertNumbertoString,
  convertStringtoNumber,
  validarNumero,
} from "@/lib/utils";
import { DollarSignIcon } from "lucide-react";
import { Button } from "../ui/button";
import { DailyGrowth } from "@/lib/interface";

interface ICalculateNu {
  profitabilityNu: number[] | undefined;
  selected: number;
  setSelected: Dispatch<SetStateAction<number>>;
}

const CalculatorNu = ({
  profitabilityNu,
  selected,
  setSelected,
}: ICalculateNu) => {
  const [data, setData] = useState<DailyGrowth[]>([]);
  const [initialAmount, setInitialAmount] = useState("");
  const [days, setDays] = useState("");

  const simulateWithValues = (
    amountStr: string,
    daysStr: string,
    rateIndex: number = selected,
  ) => {
    const annualRate = profitabilityNu ? Number(profitabilityNu[rateIndex]) : 0;
    const numericAmount = Number(convertStringtoNumber(amountStr));
    const numericDays = Number(convertStringtoNumber(daysStr));
    if (!numericAmount || !numericDays || !annualRate) return;

    const growth = calculateDailyGrowth(numericAmount, numericDays, annualRate);
    setData(growth);
    trackEvent("bank_simulator_run", {
      bank_key: "nu",
      amount_cop: numericAmount,
      days: numericDays,
      rate_percent: Number((annualRate * 100).toFixed(2)),
    });
  };

  const handleSimulate = () => {
    simulateWithValues(initialAmount, days);
  };

  const handleQuickAmountPreset = (amountCop: number) => {
    const nextAmount = convertNumbertoString(amountCop);
    const nextDays = days || "90";
    setInitialAmount(nextAmount);
    if (!days) setDays(nextDays);
    simulateWithValues(nextAmount, nextDays);
  };

  const handleQuickDaysPreset = (daysCount: number) => {
    const nextDays = String(daysCount);
    const nextAmount = initialAmount || convertNumbertoString(5_000_000);
    setDays(nextDays);
    if (!initialAmount) setInitialAmount(nextAmount);
    simulateWithValues(nextAmount, nextDays);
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
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <label
          htmlFor="nu-initial-amount"
          className="text-sm text-secondary font-canva-sans font-bold"
        >
          Valor a invertir
        </label>
        <div className="group flex items-center gap-2 border-2 border-green-200 rounded-lg px-3 py-2 bg-background md:w-2/5  hover:border-green-500 focus-within:border-green-500">
          <DollarSignIcon aria-hidden="true" />
          {/* Campo de entrada */}
          <input
            id="nu-initial-amount"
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
      {profitabilityNu && profitabilityNu?.length > 1 && (
        <div className="flex flex-col gap-0.5">
          <label
            htmlFor="nu-rate"
            className="text-sm text-secondary font-canva-sans font-bold"
          >
            Rentabilidad
          </label>
          <div className="group flex items-center gap-2 border-2 border-green-200 rounded-lg px-3 py-2 bg-background md:w-2/5  hover:border-green-500 focus-within:border-green-500">
            {/* Campo de entrada */}
            <select
              id="nu-rate"
              aria-label="Rentabilidad efectiva anual Nu"
              className="text-black font-bold outline-none w-full"
              onChange={handleChange}
            >
              {profitabilityNu?.map((item, index) => (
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
          htmlFor="nu-days"
          className="text-sm text-secondary font-canva-sans font-bold"
        >
          Periodo (días)
        </label>
        <div className="group flex items-center gap-2 border-2 border-green-200 rounded-lg px-3 py-2 bg-background md:w-2/5  hover:border-green-500 focus-within:border-green-500">
          <input
            id="nu-days"
            type="text"
            inputMode="numeric"
            aria-label="Periodo en días"
            value={days}
            onChange={(e) => handleChangeDays(e.target.value)}
            placeholder="90"
            className="text-black font-bold w-5/6 outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Plazos rápidos en días">
          {NU_QUICK_DAYS.map((d) => {
            const isActive = Number(convertStringtoNumber(days)) === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => handleQuickDaysPreset(d)}
                className={`rounded-lg px-2.5 py-1 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                  isActive
                    ? "bg-secondary text-white"
                    : "bg-secondary/10 text-secondary hover:bg-secondary/20"
                }`}
              >
                {d} días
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
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="border border-secondary-foreground w-[100px]">
              Dia
            </TableHead>
            <TableHead className="border border-secondary-foreground">
              Interes Ganado
            </TableHead>
            <TableHead className="border border-secondary-foreground">
              Retencion
            </TableHead>
            <TableHead className="border border-secondary-foreground text-left">
              Monto
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={4}
                className="border border-secondary-foreground text-center text-sm text-tertiary/75 py-4"
              >
                Selecciona un monto o plazo rápido arriba, o ingresa tus valores y pulsa Simular para ver el crecimiento diario en Nu.
              </TableCell>
            </TableRow>
          ) : (
            data.map((item, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium border border-secondary-foreground">
                  {item.day}
                </TableCell>
                <TableCell className="border border-secondary-foreground">
                  ${convertNumbertoString(item.interest)}
                </TableCell>
                <TableCell className="border border-secondary-foreground">
                  ${convertNumbertoString(item.retencion)}
                </TableCell>
                <TableCell className=" border border-secondary-foreground text-left">
                  ${convertNumbertoString(item.amount)}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell
              colSpan={3}
              className="border border-secondary-foreground"
            >
              Total
            </TableCell>
            <TableCell className="border border-secondary-foreground text-left">
              ${" "}
              {data.length > 0
                ? convertNumbertoString(data[data.length - 1].amount)
                : 0}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
};

export default CalculatorNu;
