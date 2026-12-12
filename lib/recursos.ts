export type RecursoKind = "template" | "service";

export interface RecursoItem {
  id: string;
  kind: RecursoKind;
  badge: string;
  title: string;
  subtitle: string;
  priceCop: number;
  priceFormatted: string;
  billingLabel: string;
  formatLabel: string;
  description: string;
  highlights: string[];
  ctaLabel: string;
  relatedCalculatorHref: string;
  relatedCalculatorLabel: string;
}

export const RECURSOS_CATALOG: RecursoItem[] = [
  {
    id: "plantilla-finanzas-colombia",
    kind: "template",
    badge: "Más vendida",
    title: "Plantilla Maestra de Finanzas Personales Colombia",
    subtitle: "Excel (.xlsx) + Google Sheets",
    priceCop: 39000,
    priceFormatted: "$39.000 COP",
    billingLabel: "Pago único · Acceso de por vida",
    formatLabel: "Excel + Google Sheets con video guía",
    description:
      "Organiza quincenas, primas, cesantías y cuentas bancarias colombianas sin pelear con fórmulas. Diseñada para controlar el 4x1000, comparar tasas EA de neobancos y acelerar el pago de tus deudas.",
    highlights: [
      "Presupuesto mensual y quincenal con regla 50/30/20 adaptada a Colombia",
      "Control automático de tope UVT y cuenta exenta del 4x1000",
      "Simulador bola de nieve / avalancha para tarjetas y créditos de consumo",
      "Tablero de ahorro, CDTs y cuentas remuneradas (Nu, Lulo, Pibank, Bold, Global66)",
    ],
    ctaLabel: "Solicitar plantilla ($39.000 COP)",
    relatedCalculatorHref: "/calculadoras/4x1000",
    relatedCalculatorLabel: "Probar calculadora 4x1000 gratis",
  },
  {
    id: "kit-comprador-vivienda",
    kind: "template",
    badge: "Actualizada 2026",
    title: "Kit Comprador de Vivienda VIS / No VIS y Leasing",
    subtitle: "Excel (.xlsx) + Checklist legal y financiero",
    priceCop: 39000,
    priceFormatted: "$39.000 COP",
    billingLabel: "Pago único · Actualizaciones incluidas",
    formatLabel: "Simulador Excel/Sheets + Guía de gastos ocultos",
    description:
      "Evita errores millonarios antes de firmar separación o crédito. Compara en segundos crédito hipotecario en Pesos vs UVR vs Leasing Habitacional incluyendo gastos notariales, escrituración y seguros.",
    highlights: [
      "Comparador real: Crédito en Pesos vs UVR vs Leasing Habitacional",
      "Cálculo de cuota inicial (20% / 30%), cesantías, FNA y subsidios VIS",
      "Presupuesto completo de gastos de escrituración, boleta fiscal y registro",
      "Simulador de abonos inteligentes a capital para reducir años e intereses",
    ],
    ctaLabel: "Solicitar kit vivienda ($39.000 COP)",
    relatedCalculatorHref: "/calculadoras/simulador-de-leasing-y-vivienda",
    relatedCalculatorLabel: "Abrir simulador de vivienda gratis",
  },
  {
    id: "diagnostico-financiero-1a1",
    kind: "service",
    badge: "Cupos limitados",
    title: "Diagnóstico Financiero 1-a-1 (60 min + Plan 90 días)",
    subtitle: "Sesión privada por videollamada",
    priceCop: 110000,
    priceFormatted: "$110.000 COP",
    billingLabel: "Sesión única + hoja de ruta en PDF",
    formatLabel: "Videollamada 60 min + seguimiento por correo",
    description:
      "Revisamos contigo tus números reales: ingresos, tarjetas, créditos, cuentas de ahorro, 4x1000 y metas de inversión o vivienda para entregarte un plan claro y accionable en los próximos 90 días.",
    highlights: [
      "Auditoría de tasas de crédito y estrategia de compra de cartera o abonos",
      "Optimización de liquidez entre cuentas de alto rendimiento y CDTs en Colombia",
      "Revisión de tu estrategia para minimizar 4x1000 y comisiones bancarias",
      "Incluye acceso incluido a la Plantilla Maestra de Finanzas Personales",
    ],
    ctaLabel: "Reservar diagnóstico ($110.000 COP)",
    relatedCalculatorHref: "/calculadoras/calculadora-de-rentabilidad",
    relatedCalculatorLabel: "Ver comparador de rentabilidad gratis",
  },
];

export interface BrebPaymentInstructions {
  key: string;
  bank: string;
  holder: string;
}

export function getBrebPaymentInstructions(): BrebPaymentInstructions {
  return {
    key: process.env.BREB_KEY?.trim() || "gerav0400@gmail.com",
    bank: process.env.BREB_BANK?.trim() || "Lulo Bank",
    holder: process.env.BREB_HOLDER?.trim() || "Gerardo Ramirez",
  };
}

export function findRecursoById(id: string): RecursoItem | undefined {
  return RECURSOS_CATALOG.find((item) => item.id === id);
}

export interface RecursoFaq {
  q: string;
  a: string;
}

export const RECURSOS_FAQS: RecursoFaq[] = [
  {
    q: "¿Cómo pago por Bre-B y recibo la plantilla o agendo el diagnóstico?",
    a: "Al enviar tu solicitud te mostramos al instante los datos de transferencia por Bre-B (y te los enviamos a tu correo). Solo haces la transferencia sin costo desde cualquier banco o billetera en Colombia y respondes el correo con el comprobante para recibir entrega inmediata.",
  },
  {
    q: "¿Las plantillas funcionan en Excel y Google Sheets?",
    a: "Sí. Entregamos versión compatible con Microsoft Excel (.xlsx) y copia directa en Google Sheets para que puedas usarlas desde computador o celular.",
  },
  {
    q: "¿Están adaptadas a las reglas financieras de Colombia?",
    a: "Totalmente. Incluyen cálculos en pesos colombianos (COP), 4x1000, tasas Efectivas Anuales (EA), UVR, cesantías, primas y gastos notariales vigentes en Colombia.",
  },
  {
    q: "¿Es un pago único o suscripción mensual?",
    a: "Es un pago único sin mensualidades ni cobros automáticos. Una vez adquieres la plantilla o el kit de vivienda, es tuyo de por vida con las actualizaciones de reglas colombianas incluidas.",
  },
  {
    q: "¿Cuánto tarda la entrega después de transferir por Bre-B?",
    a: "El mismo día de tu confirmación. Apenas respondes el correo con tu comprobante de Bre-B enviamos el enlace de descarga y la guía de uso directamente a tu bandeja.",
  },
  {
    q: "¿Qué incluye exactamente la sesión de Diagnóstico Financiero 1-a-1?",
    a: "60 minutos privados por videollamada revisando tus tasas reales, deudas, ahorro, 4x1000 y vivienda, más un plan escrito a 90 días en PDF y acceso incluido a la Plantilla Maestra de Finanzas Personales.",
  },
];

export interface RecursoFinderOption {
  id: string;
  goalLabel: string;
  shortPrompt: string;
  recommendedProductId: string;
  reason: string;
  freeAlternativeSlug: string;
  freeAlternativeLabel: string;
}

export const RECURSOS_FINDER_OPTIONS: RecursoFinderOption[] = [
  {
    id: "ordenar-deudas-quincenas",
    goalLabel: "Salir de deudas y ordenar quincenas",
    shortPrompt: "Tengo tarjetas o créditos y quiero bajar intereses rápido",
    recommendedProductId: "plantilla-finanzas-colombia",
    reason:
      "Incluye tablero quincenal 50/30/20, simulador automático Avalancha vs. Bola de Nieve y control de cuentas exentas del 4x1000.",
    freeAlternativeSlug: "plan-salida-deudas-y-tarjetas-colombia",
    freeAlternativeLabel: "Probar hoja base de deudas (.CSV)",
  },
  {
    id: "comprar-vivienda-colombia",
    goalLabel: "Comprar vivienda VIS / No VIS",
    shortPrompt: "Estoy cotizando crédito hipotecario, UVR o leasing",
    recommendedProductId: "kit-comprador-vivienda",
    reason:
      "Compara en una sola hoja Pesos vs. UVR vs. Leasing Habitacional, cesantías, subsidios y gastos ocultos de notaría y registro.",
    freeAlternativeSlug: "checklist-vivienda-vis-colombia",
    freeAlternativeLabel: "Probar checklist de vivienda (.CSV)",
  },
  {
    id: "optimizar-cuentas-cdt-4x1000",
    goalLabel: "Optimizar cuentas EA, CDTs y 4x1000",
    shortPrompt: "Quiero mover mis ahorros sin que el 4x1000 me quite ganancia",
    recommendedProductId: "plantilla-finanzas-colombia",
    reason:
      "Centraliza tus cajitas (Nu, Lulo, Pibank, Bold, Global66), CDTs y tope mensual de 350 UVT del 4x1000 en Excel y Sheets.",
    freeAlternativeSlug: "comparativa-cdt-vs-cuenta-remunerada-colombia",
    freeAlternativeLabel: "Probar comparador CDT vs. Cuenta (.CSV)",
  },
  {
    id: "plan-personalizado-1a1",
    goalLabel: "Caso mixto o plan personalizado 1-a-1",
    shortPrompt: "Necesito revisar mis números reales con acompañamiento",
    recommendedProductId: "diagnostico-financiero-1a1",
    reason:
      "En 60 minutos auditamos tus deudas, cuentas EA, 4x1000 y metas de vivienda, e incluye acceso completo a la Plantilla Maestra PRO.",
    freeAlternativeSlug: "guia-presupuesto-50-30-20-colombia",
    freeAlternativeLabel: "Empezar con plantilla 50/30/20 (.CSV)",
  },
];

export interface RecursoTierComparisonRow {
  feature: string;
  freeCsv: string;
  proTemplate: string;
  oneOnOne: string;
}

export const RECURSOS_TIER_COMPARISON: RecursoTierComparisonRow[] = [
  {
    feature: "Precio en Colombia",
    freeCsv: "Gratis ($0)",
    proTemplate: "$39.000 COP (pago único)",
    oneOnOne: "$110.000 COP (sesión única)",
  },
  {
    feature: "Fórmulas automáticas y tableros",
    freeCsv: "Hoja base editable (.CSV)",
    proTemplate: "Excel (.xlsx) + Google Sheets automatizado",
    oneOnOne: "Incluye Plantilla Maestra PRO completa",
  },
  {
    feature: "Reglas locales (4x1000, UVR, retención)",
    freeCsv: "Referencia básica",
    proTemplate: "Simuladores completos y actualizados 2026",
    oneOnOne: "Aplicado a tus extractos y tasas reales",
  },
  {
    feature: "Acompañamiento",
    freeCsv: "Autoguiado",
    proTemplate: "Video guía + soporte por correo",
    oneOnOne: "Videollamada 60 min + plan PDF a 90 días",
  },
];

