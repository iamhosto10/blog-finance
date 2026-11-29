"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DollarSignIcon } from "lucide-react";
import {
  calcularLogica4x1000,
  convertStringtoNumber,
  validarNumero,
} from "@/lib/utils";
import { convertNumbertoString } from "../../lib/utils";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";

export function Calculator() {
  const [monto, setMonto] = useState("");
  const [resultado, setResultado] = useState<null | {
    impuesto: number;
    total: number;
    resultado: number;
  }>(null);

  function calcular() {
    const montoNumerico = Number(convertStringtoNumber(monto));
    const valoresCalculados = calcularLogica4x1000(montoNumerico);
    setResultado({
      impuesto: valoresCalculados.impuesto,
      total: valoresCalculados.total,
      resultado: valoresCalculados.resultado,
    });
  }

  function handleChangeMonto(value: string) {
    if (!validarNumero(value)) return;
    const newValue = convertStringtoNumber(value);
    setMonto(convertNumbertoString(newValue));
  }

  return (
    <div className="space-y-8">
      {/* Imagen decorativa o logo provisional */}

      <div className="flex flex-col gap-0.5">
        <label
          htmlFor="monto-4x1000"
          className="text-sm text-secondary font-canva-sans font-bold"
        >
          Valor a convertir
        </label>
        <div className="group flex items-center gap-2 border-2 border-green-200 rounded-lg px-3 py-2 bg-background md:w-2/5  hover:border-green-500 focus-within:border-green-500">
          <DollarSignIcon aria-hidden="true" />
          {/* Campo de entrada */}
          <input
            id="monto-4x1000"
            type="text"
            inputMode="numeric"
            aria-label="Valor a convertir en pesos colombianos"
            placeholder="Ej. 1.000.000"
            value={monto}
            onChange={(e) => handleChangeMonto(e.target.value)}
            className="text-black font-bold w-5/6 outline-none"
          />
        </div>
      </div>

      <Button
        onClick={calcular}
        className="bg-primary/80 text-tertiary hover:bg-primary transition-colors cursor-pointer font-canva-sans font-bold"
      >
        Calcular 4x1000
      </Button>

      {resultado && (
        <>
          <Card className="bg-primary-foreground shadow-lg">
            <CardContent className="p-4 space-y-2 font-canva-sans text-tertiary">
              <p>
                Impuesto 4x1000:{" "}
                <strong>${convertNumbertoString(resultado.impuesto)}</strong>
              </p>
              <p>
                Total restante:{" "}
                <strong>${convertNumbertoString(resultado.total)}</strong>
              </p>
              <p>
                si deseas que el destinatario reciba <strong>${monto}</strong>{" "}
                pesos exactamente debes enviar:{" "}
                <strong>
                  ${convertNumbertoString(resultado.resultado.toFixed(2))}
                </strong>
              </p>
            </CardContent>
          </Card>
          <CalculatorResultCta calculatorId="4x1000" />
        </>
      )}
    </div>
  );
}
