import { DEFAULT_UVT_2026 } from "./gmf4x1000Helpers";

export type IncomeTaxYearMode = "2025_en_2026" | "2026_en_2027";

export const UVT_BY_TAX_YEAR: Record<
  IncomeTaxYearMode,
  {
    uvtCop: number;
    label: string;
    shortLabel: string;
    filingWindowLabel: string;
    resolutionNote: string;
  }
> = {
  "2025_en_2026": {
    uvtCop: 49_799,
    label: "Año gravable 2025 (declaras en 2026 · UVT $49.799)",
    shortLabel: "Año gravable 2025 (UVT $49.799)",
    filingWindowLabel: "Vencimientos DIAN agosto – octubre de 2026",
    resolutionNote: "UVT 2025 oficial DIAN: $49.799 COP",
  },
  "2026_en_2027": {
    uvtCop: DEFAULT_UVT_2026,
    label: "Año gravable 2026 (planeación 2027 · UVT $52.374)",
    shortLabel: "Año gravable 2026 (UVT $52.374)",
    filingWindowLabel: "Planeación en curso · declaras en 2027",
    resolutionNote: "UVT 2026 oficial DIAN: $52.374 COP",
  },
};

export const WEALTH_THRESHOLD_UVT = 4_500;
export const FLOW_THRESHOLD_UVT = 1_400;
export const NEAR_THRESHOLD_RATIO = 0.85;

export interface IncomeTaxThresholdInput {
  taxYear: IncomeTaxYearMode;
  grossWealthCop: number;
  grossAnnualIncomeCop: number;
  creditCardSpendCop: number;
  totalPurchasesCop: number;
  bankDepositsCop: number;
  isVatResponsible?: boolean;
}

export interface ThresholdCheckItem {
  id: "patrimonio" | "ingresos" | "tarjetas" | "compras" | "consignaciones";
  label: string;
  uvtLimit: number;
  limitCop: number;
  enteredCop: number;
  exceeded: boolean;
  nearLimit: boolean;
  percentOfLimit: number;
  deltaCop: number;
  hint: string;
}

export interface IncomeTaxThresholdResult {
  taxYear: IncomeTaxYearMode;
  uvtCop: number;
  isVatResponsible: boolean;
  mustFile: boolean;
  triggeredCount: number;
  nearLimitCount: number;
  highestRatioPercent: number;
  checks: ThresholdCheckItem[];
  recommendedDocuments: string[];
}

export interface IncomeTaxPreset {
  id: string;
  label: string;
  taxYear: IncomeTaxYearMode;
  grossWealthCop: number;
  grossAnnualIncomeCop: number;
  creditCardSpendCop: number;
  totalPurchasesCop: number;
  bankDepositsCop: number;
  isVatResponsible: boolean;
}

export const INCOME_TAX_PRESETS: IncomeTaxPreset[] = [
  {
    id: "empleado-no-declara",
    label: "Empleado ~$4,5M/mes (bajo topes)",
    taxYear: "2025_en_2026",
    grossWealthCop: 85_000_000,
    grossAnnualIncomeCop: 54_000_000,
    creditCardSpendCop: 18_000_000,
    totalPurchasesCop: 34_000_000,
    bankDepositsCop: 56_000_000,
    isVatResponsible: false,
  },
  {
    id: "profesional-ingresos",
    label: "Profesional ~$7M/mes (supera ingresos)",
    taxYear: "2025_en_2026",
    grossWealthCop: 140_000_000,
    grossAnnualIncomeCop: 84_000_000,
    creditCardSpendCop: 28_000_000,
    totalPurchasesCop: 45_000_000,
    bankDepositsCop: 86_000_000,
    isVatResponsible: false,
  },
  {
    id: "consignaciones-movimientos",
    label: "Movimientos altos entre cuentas ($78M)",
    taxYear: "2025_en_2026",
    grossWealthCop: 45_000_000,
    grossAnnualIncomeCop: 42_000_000,
    creditCardSpendCop: 22_000_000,
    totalPurchasesCop: 36_000_000,
    bankDepositsCop: 78_000_000,
    isVatResponsible: false,
  },
  {
    id: "patrimonio-vivienda",
    label: "Vivienda o patrimonio alto ($260M)",
    taxYear: "2025_en_2026",
    grossWealthCop: 260_000_000,
    grossAnnualIncomeCop: 58_000_000,
    creditCardSpendCop: 19_000_000,
    totalPurchasesCop: 35_000_000,
    bankDepositsCop: 60_000_000,
    isVatResponsible: false,
  },
];

function sanitizeCop(value: number): number {
  return Number.isFinite(value) && value > 0 ? Math.round(value) : 0;
}

/**
 * Evalúa los 5 topes cuantitativos de la DIAN (4.500 UVT patrimonio bruto y
 * 1.400 UVT en ingresos, tarjetas, compras y consignaciones) más responsabilidad de IVA.
 */
export function evaluateIncomeTaxThresholds(
  input: IncomeTaxThresholdInput,
): IncomeTaxThresholdResult {
  const yearConfig = UVT_BY_TAX_YEAR[input.taxYear];
  const uvtCop = yearConfig.uvtCop;
  const wealthLimitCop = WEALTH_THRESHOLD_UVT * uvtCop;
  const flowLimitCop = FLOW_THRESHOLD_UVT * uvtCop;
  const isVatResponsible = Boolean(input.isVatResponsible);

  const rawItems: Array<{
    id: ThresholdCheckItem["id"];
    label: string;
    uvtLimit: number;
    limitCop: number;
    enteredCop: number;
    hint: string;
  }> = [
    {
      id: "patrimonio",
      label: "Patrimonio bruto a 31 de diciembre",
      uvtLimit: WEALTH_THRESHOLD_UVT,
      limitCop: wealthLimitCop,
      enteredCop: sanitizeCop(input.grossWealthCop),
      hint: "Suma valor catastral/comercial de inmuebles, vehículos, cuentas, CDTs e inversiones SIN restar deudas.",
    },
    {
      id: "ingresos",
      label: "Ingresos brutos totales del año",
      uvtLimit: FLOW_THRESHOLD_UVT,
      limitCop: flowLimitCop,
      enteredCop: sanitizeCop(input.grossAnnualIncomeCop),
      hint: "Salarios, primas, honorarios, arriendos, intereses ganados, dividendos y ventas ocasionales antes de descuentos.",
    },
    {
      id: "tarjetas",
      label: "Consumos anuales con tarjeta de crédito",
      uvtLimit: FLOW_THRESHOLD_UVT,
      limitCop: flowLimitCop,
      enteredCop: sanitizeCop(input.creditCardSpendCop),
      hint: "Incluye compras propias y de terceros pagadas con tus tarjetas de crédito durante todo el año.",
    },
    {
      id: "compras",
      label: "Valor total de compras y consumos",
      uvtLimit: FLOW_THRESHOLD_UVT,
      limitCop: flowLimitCop,
      enteredCop: sanitizeCop(input.totalPurchasesCop),
      hint: "Facturas electrónicas a tu cédula (POS/electrónica), compras de bienes y servicios en cualquier medio de pago.",
    },
    {
      id: "consignaciones",
      label: "Consignaciones bancarias, depósitos o inversiones",
      uvtLimit: FLOW_THRESHOLD_UVT,
      limitCop: flowLimitCop,
      enteredCop: sanitizeCop(input.bankDepositsCop),
      hint: "Sumatoria de abonos en cuentas, billeteras digitales (Nequi/Daviplata), cajitas e inversiones (incluye traslados propios).",
    },
  ];

  const checks: ThresholdCheckItem[] = rawItems.map((item) => {
    // Según Art. 592 ET, ingresos brutos iguales o superiores (>=) a 1.400 UVT obligan a declarar;
    // patrimonio (> 4.500 UVT) y consumos/compras/consignaciones (> 1.400 UVT) usan criterio estricto (>).
    const exceeded =
      item.id === "ingresos"
        ? item.enteredCop >= item.limitCop
        : item.enteredCop > item.limitCop;
    const rawPercent = item.limitCop > 0 ? (item.enteredCop / item.limitCop) * 100 : 0;
    const percentOfLimit = Math.round(rawPercent * 10) / 10;
    const nearLimit = !exceeded && rawPercent >= NEAR_THRESHOLD_RATIO * 100;
    const deltaCop = item.enteredCop - item.limitCop;

    return {
      ...item,
      exceeded,
      nearLimit,
      percentOfLimit,
      deltaCop,
    };
  });

  const exceededChecks = checks.filter((c) => c.exceeded).length;
  const nearLimitCount = checks.filter((c) => c.nearLimit).length;
  const triggeredCount = exceededChecks + (isVatResponsible ? 1 : 0);
  const mustFile = triggeredCount > 0;
  const highestRatioPercent = checks.reduce(
    (max, item) => (item.percentOfLimit > max ? item.percentOfLimit : max),
    0,
  );

  const recommendedDocuments = [
    "Certificado de Ingresos y Retenciones (Formulario 220) o certificados de retención por honorarios.",
    "Extractos bancarios y certificado de saldos a 31 de diciembre de todas tus cuentas, cajitas, Nequi y CDTs.",
    "Certificados anuales de fondos de pensiones obligatorias/voluntarias, cesantías y cuentas AFC.",
  ];

  if (checks[0].enteredCop > 0) {
    recommendedDocuments.push(
      "Recibo de impuesto predial, escrituras de inmuebles, tarjeta de propiedad y valor de deudas vigentes a 31 de dic.",
    );
  }
  if (checks[2].enteredCop > 0 || checks[3].enteredCop > 0) {
    recommendedDocuments.push(
      "Reporte de facturación electrónica DIAN y extractos anuales de tarjetas de crédito.",
    );
  }
  if (mustFile) {
    recommendedDocuments.push(
      "Certificados de medicina prepagada, intereses de crédito hipotecario y dependientes para reducir el impuesto a pagar.",
    );
  }

  return {
    taxYear: input.taxYear,
    uvtCop,
    isVatResponsible,
    mustFile,
    triggeredCount,
    nearLimitCount,
    highestRatioPercent,
    checks,
    recommendedDocuments,
  };
}
