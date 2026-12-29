import {
  selectArticlesByKeywords,
  type CalculatorSlug,
  type GuideCategoryLink,
  type ResolvedGuideArticle,
} from "@/lib/calculatorGuides";
import type { Blog } from "@/lib/interface";
import type { CalculatorCtaId } from "@/lib/leadMagnets";
import type { FaqEntry } from "@/lib/structuredData";

export type FinancialGoalId =
  | "ahorro-rentabilidad"
  | "deudas-tarjetas"
  | "comprar-vivienda"
  | "impuestos-divisas";

export type FinancialGoalFilter = "all" | FinancialGoalId;

export interface GoalCalculatorLink {
  slug: CalculatorSlug;
  label: string;
  href: string;
  summary: string;
  isFeatured?: boolean;
}

export interface FinancialGoalDefinition {
  id: FinancialGoalId;
  shortLabel: string;
  badge: string;
  title: string;
  description: string;
  leadMagnetCtaId: CalculatorCtaId;
  proHighlightTitle: string;
  proHighlightHref: string;
  proHighlightLabel: string;
  calculators: GoalCalculatorLink[];
  subcategories: GuideCategoryLink[];
  keywords: string[];
}

export interface ResolvedFinancialGoal extends FinancialGoalDefinition {
  articles: ResolvedGuideArticle[];
}

export const FINANCIAL_GOALS: FinancialGoalDefinition[] = [
  {
    id: "ahorro-rentabilidad",
    shortLabel: "Ahorro y Rentabilidad",
    badge: "Meta 1 · Haz rendir tu dinero",
    title: "Ahorrar, elegir cuenta remunerada o invertir en CDT",
    description:
      "Compara cuánto pagan hoy Nu, Lulo, Pibank, Bold, Global66, RappiPay y Banco Popular tras retención del 7% y 4x1000, y decide frente a un CDT tradicional.",
    leadMagnetCtaId: "rentabilidad",
    proHighlightTitle: "Plantilla Maestra de Finanzas Personales",
    proHighlightHref: "/recursos#plantilla-finanzas-colombia",
    proHighlightLabel: "Controla cajitas, CDTs y 4x1000 ($39.000 COP)",
    calculators: [
      {
        slug: "calculadora-de-rentabilidad",
        label: "Comparador de Rentabilidad + CDT vs. Cuenta",
        href: "/calculadoras/calculadora-de-rentabilidad",
        summary: "Ranking neto actualizado con tasas de Sanity, retención y 4x1000.",
        isFeatured: true,
      },
      {
        slug: "cdt-escalera-colombia",
        label: "Calculadora de CDT Escalera (90/180/360d)",
        href: "/calculadoras/cdt-escalera-colombia",
        summary: "Combina cajita EA en vivo y CDTs escalonados con liquidez trimestral.",
        isFeatured: true,
      },
      {
        slug: "calculadora-de-ahorro",
        label: "Calculadora de Ahorro",
        href: "/calculadoras/calculadora-de-ahorro",
        summary: "Proyecta tu meta mensual o quincenal con interés compuesto.",
        isFeatured: true,
      },
      {
        slug: "presupuesto-50-30-20-colombia",
        label: "Presupuesto Quincenal 50/30/20",
        href: "/calculadoras/presupuesto-50-30-20-colombia",
        summary: "Reparte tu quincena entre fijos, disfrute, deudas y cajitas remuneradas.",
        isFeatured: true,
      },
      {
        slug: "simulador-de-inversion",
        label: "Simulador de Inversión",
        href: "/calculadoras/simulador-de-inversion",
        summary: "Calcula el crecimiento de tu capital a mediano y largo plazo.",
      },
      {
        slug: "inversion-etfs-colombia",
        label: "Inversión en ETFs y S&P 500 (TRM)",
        href: "/calculadoras/inversion-etfs-colombia",
        summary: "Compara MGC Colombia vs. bróker en USD, dividendos (15% vs. 30%) y cuenta EA.",
        isFeatured: true,
      },
      {
        slug: "fpv-vs-afc-vs-etf-colombia",
        label: "FPV vs. Cuenta AFC vs. ETF Directo",
        href: "/calculadoras/fpv-vs-afc-vs-etf-colombia",
        summary: "Mide el ahorro en retención (tope 1.340 UVT) frente a comisiones en FPV, AFC y ETFs.",
        isFeatured: true,
      },
      {
        slug: "libertad-financiera-colombia",
        label: "Libertad Financiera (Regla del 4%)",
        href: "/calculadoras/libertad-financiera-colombia",
        summary: "Calcula tu Número FIRE, retiro seguro (SWR) ajustado por IPC/TRM y años al retiro.",
        isFeatured: true,
      },
      {
        slug: "fondo-educacion-universitaria-colombia",
        label: "Fondo de Educación y Metas USD vs. COP",
        href: "/calculadoras/fondo-educacion-universitaria-colombia",
        summary: "Proyecta matrículas con inflación educativa y TRM comparando Cuenta EA, CDT, ETFs y seguro.",
        isFeatured: true,
      },
      {
        slug: "seguro-vida-ahorro-vs-inversion-colombia",
        label: "Seguro de Vida con Ahorro vs. Inversión",
        href: "/calculadoras/seguro-vida-ahorro-vs-inversion-colombia",
        summary: "Compara póliza con ahorro vs. seguro a término + ETFs (MGC), CDT y cuenta EA.",
        isFeatured: true,
      },
      {
        slug: "calculadora-de-prima-y-cesantias",
        label: "Calculadora de Prima y Cesantías",
        href: "/calculadoras/calculadora-de-prima-y-cesantias",
        summary: "Liquida tu prima de junio/diciembre, cesantías e intereses del 12% en Colombia.",
        isFeatured: true,
      },
      {
        slug: "cesantias-intereses-retiro-colombia",
        label: "Cesantías, Intereses y Retiro Parcial",
        href: "/calculadoras/cesantias-intereses-retiro-colombia",
        summary: "Compara Corto vs. Largo Plazo y evalúa retirar para vivienda o educación.",
        isFeatured: true,
      },
      {
        slug: "liquidacion-laboral-colombia",
        label: "Liquidación Laboral e Indemnización",
        href: "/calculadoras/liquidacion-laboral-colombia",
        summary: "Calcula salario pendiente, prima, cesantías, vacaciones e indemnización Art. 64 CST.",
        isFeatured: true,
      },
      {
        slug: "pension-colpensiones-vs-rais",
        label: "Pensión Colpensiones vs. RAIS",
        href: "/calculadoras/pension-colpensiones-vs-rais",
        summary: "Compara tu mesada estimada en Colpensiones, Fondo Privado y Pilar 2,3 SMMLV.",
        isFeatured: true,
      },
      {
        slug: "nu",
        label: "Simulador Nu Colombia",
        href: "/calculadoras/nu",
        summary: "Calcula rendimientos diarios en cajitas Nu.",
      },
      {
        slug: "lulo",
        label: "Simulador Lulo Bank",
        href: "/calculadoras/lulo",
        summary: "Proyecta bolsillos Lulo con retención en la fuente.",
      },
      {
        slug: "pibank",
        label: "Simulador Pibank",
        href: "/calculadoras/pibank",
        summary: "Estima intereses reales en cuenta de alto rendimiento.",
      },
      {
        slug: "bold",
        label: "Simulador Bold",
        href: "/calculadoras/bold",
        summary: "Calcula ganancias en bolsillos digitales Bold.",
      },
      {
        slug: "global66",
        label: "Simulador Global66",
        href: "/calculadoras/global66",
        summary: "Revisa rendimientos en cuenta remunerada Global66.",
      },
      {
        slug: "rappi",
        label: "Simulador RappiPay",
        href: "/calculadoras/rappi",
        summary: "Proyecta tus bóvedas en RappiPay.",
      },
      {
        slug: "popular",
        label: "Simulador Banco Popular",
        href: "/calculadoras/popular",
        summary: "Compara ahorro tradicional frente a neobancos.",
      },
    ],
    subcategories: [
      {
        label: "Bancos en Colombia",
        href: "/economia-hoy/bancos-en-colombia",
        description: "Cambios de tasas EA, cajitas y condiciones vigentes.",
      },
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
        description: "Fondo de emergencia, regla 50/30/20 y hábitos de ahorro.",
      },
      {
        label: "Inversión",
        href: "/finanzas-personales/inversion",
        description: "CDTs, ETFs y estrategias para multiplicar patrimonio.",
      },
    ],
    keywords: [
      "rentabilidad",
      "nu",
      "lulo",
      "pibank",
      "bold",
      "global66",
      "cdt",
      "ahorro",
      "inversion",
      "tasa",
    ],
  },
  {
    id: "deudas-tarjetas",
    shortLabel: "Deudas y Tarjetas",
    badge: "Meta 2 · Paga menos intereses",
    title: "Elegir tarjeta sin cuota de manejo y salir de deudas",
    description:
      "Compara 20 tarjetas de crédito y débito en Colombia, evita cuotas de manejo ocultas y arma un plan de abonos a capital o compra de cartera.",
    leadMagnetCtaId: "comparador-tarjetas",
    proHighlightTitle: "Diagnóstico Financiero 1-a-1 (60 min)",
    proHighlightHref: "/recursos#diagnostico-financiero-1a1",
    proHighlightLabel: "Audita tus tarjetas y créditos ($110.000 COP)",
    calculators: [
      {
        slug: "comparador-de-tarjetas",
        label: "Comparador de 20 Tarjetas",
        href: "/calculadoras/comparador-de-tarjetas",
        summary: "Filtra por $0 cuota de manejo, cashback/millas y mejor puntaje.",
        isFeatured: true,
      },
      {
        slug: "calculadora-de-credito",
        label: "Calculadora de Crédito y Cuotas",
        href: "/calculadoras/calculadora-de-credito",
        summary: "Simula cuotas, intereses totales y ahorro con abonos extra.",
        isFeatured: true,
      },
      {
        slug: "compra-de-cartera-colombia",
        label: "Simulador de Compra de Cartera",
        href: "/calculadoras/compra-de-cartera-colombia",
        summary: "Consolida hasta 5 tarjetas/créditos con seguros, cuotas de manejo y Avalancha.",
        isFeatured: true,
      },
      {
        slug: "costo-real-tarjeta-credito-colombia",
        label: "Costo Real Tarjeta (Cuotas vs. Avance)",
        href: "/calculadoras/costo-real-tarjeta-credito-colombia",
        summary: "Compara 1 cuota, diferido a 6–36 meses, avance día 1 y crédito de libre inversión.",
        isFeatured: true,
      },
      {
        slug: "compra-vehiculo-colombia",
        label: "Compra de Vehículo (Crédito vs. Contado)",
        href: "/calculadoras/compra-vehiculo-colombia",
        summary: "Calcula cuota, SOAT, todo riesgo, impuesto, depreciación y costo de oportunidad.",
        isFeatured: true,
      },
      {
        slug: "leasing-renting-vehicular-colombia",
        label: "Leasing y Renting Vehicular vs. Compra",
        href: "/calculadoras/leasing-renting-vehicular-colombia",
        summary: "Compara contado, crédito, leasing financiero y renting con escudo fiscal SAS e IVA.",
        isFeatured: true,
      },
      {
        slug: "credito-educativo-icetex-vs-banco",
        label: "Crédito Educativo ICETEX vs. Banco",
        href: "/calculadoras/credito-educativo-icetex-vs-banco",
        summary: "Evalúa tasa IPC + spread, período de gracia, capitalización y abonos extra a capital.",
        isFeatured: true,
      },
      {
        slug: "credito-dolares-vs-pesos-colombia",
        label: "Crédito en Dólares (USD) vs. Pesos (COP)",
        href: "/calculadoras/credito-dolares-vs-pesos-colombia",
        summary: "Mide riesgo cambiario TRM, punto de equilibrio de devaluación y prueba de estrés.",
        isFeatured: true,
      },
      {
        slug: "factoring-vs-credito-rotativo-colombia",
        label: "Factoring vs. Crédito Rotativo PYME",
        href: "/calculadoras/factoring-vs-credito-rotativo-colombia",
        summary: "Calcula TEA real del descuento de facturas (IVA, 4x1000, reserva) vs. rotativo y caja EA.",
        isFeatured: true,
      },
    ],
    subcategories: [
      {
        label: "Deudas y créditos",
        href: "/finanzas-personales/deudas-y-creditos",
        description: "Métodos avalancha y bola de nieve, compra de cartera y usura.",
      },
      {
        label: "Historial crediticio",
        href: "/tips-financieros/historial-crediticio",
        description: "Mejora tu puntaje en Datacrédito y maneja fechas de corte.",
      },
    ],
    keywords: [
      "tarjeta",
      "credito",
      "deuda",
      "cuota de manejo",
      "datacredito",
      "cashback",
      "cartera",
      "usura",
      "prestamo",
    ],
  },
  {
    id: "comprar-vivienda",
    shortLabel: "Comprar Vivienda",
    badge: "Meta 3 · Compra casa sin errores",
    title: "Comparar crédito hipotecario, UVR y leasing habitacional",
    description:
      "Calcula tu cuota mensual, revisa la diferencia real entre crédito en pesos, UVR y leasing VIS/No VIS, y ten listos los gastos de escrituración.",
    leadMagnetCtaId: "leasing-vivienda",
    proHighlightTitle: "Kit Comprador de Vivienda VIS / No VIS",
    proHighlightHref: "/recursos#kit-comprador-vivienda",
    proHighlightLabel: "Excel Pesos vs UVR vs Leasing ($39.000 COP)",
    calculators: [
      {
        slug: "simulador-de-leasing-y-vivienda",
        label: "Simulador de Leasing y Vivienda",
        href: "/calculadoras/simulador-de-leasing-y-vivienda",
        summary: "Estima cuotas, plazo, intereses y porcentaje financiado en Colombia.",
        isFeatured: true,
      },
      {
        slug: "comprar-o-arrendar-vivienda",
        label: "Comprar vs. Arrendar Vivienda",
        href: "/calculadoras/comprar-o-arrendar-vivienda",
        summary: "Compara patrimonio neto de comprar con crédito frente a arrendar e invertir.",
        isFeatured: true,
      },
      {
        slug: "gastos-notariales-y-escrituracion",
        label: "Gastos Notariales y Escrituración",
        href: "/calculadoras/gastos-notariales-y-escrituracion",
        summary: "Estima notaría, boleta fiscal, registro ORIP, avalúo y cuota inicial VIS/No VIS.",
        isFeatured: true,
      },
      {
        slug: "abonos-extra-hipoteca-colombia",
        label: "Abonos Extra a Hipoteca / Leasing",
        href: "/calculadoras/abonos-extra-hipoteca-colombia",
        summary: "Compara reducir plazo vs. cuota en Pesos y UVR usando prima o abono mensual.",
        isFeatured: true,
      },
      {
        slug: "inversion-inmueble-arriendo-vs-renta-corta",
        label: "Inversión Inmueble: Arriendo vs. Renta Corta",
        href: "/calculadoras/inversion-inmueble-arriendo-vs-renta-corta",
        summary: "Compara Cap Rate neto, Airbnb/Booking, hipoteca y patrimonio vs. cuenta EA y CDT.",
        isFeatured: true,
      },
      {
        slug: "incremento-arriendo-ipc-colombia",
        label: "Incremento de Arriendo con IPC (Ley 820)",
        href: "/calculadoras/incremento-arriendo-ipc-colombia",
        summary: "Valida tope legal IPC DANE, límite 1% comercial (Art. 18) y si conviene negociar o mudarse.",
        isFeatured: true,
      },
    ],
    subcategories: [
      {
        label: "Comprar vivienda",
        href: "/finanzas-personales/comprar-vivienda",
        description: "Subsidios, cesantías, FNA, gastos notariales y leasing.",
      },
      {
        label: "Tasas de interés",
        href: "/economia-hoy/tasas-de-interes",
        description: "Impacto de las decisiones del Banco de la República en créditos.",
      },
    ],
    keywords: [
      "vivienda",
      "leasing",
      "hipoteca",
      "vis",
      "uvr",
      "casa",
      "apartamento",
      "subsidio",
      "cesantias",
    ],
  },
  {
    id: "impuestos-divisas",
    shortLabel: "Impuestos y Dólar",
    badge: "Meta 4 · Protege tu flujo neto",
    title: "Optimizar el 4x1000, impuestos y pagos en dólares (TRM)",
    description:
      "Evita descuentos innecesarios por GMF (4x1000), aprovecha el tope exento de 350 UVT y calcula pagos, viajes o remesas en dólares sin sobrecostos.",
    leadMagnetCtaId: "4x1000",
    proHighlightTitle: "Plantilla Maestra con Control 4x1000",
    proHighlightHref: "/recursos#plantilla-finanzas-colombia",
    proHighlightLabel: "Controla tope UVT y cuentas ($39.000 COP)",
    calculators: [
      {
        slug: "4x1000",
        label: "Calculadora 4x1000 (GMF)",
        href: "/calculadoras/4x1000",
        summary: "Calcula el descuento exacto del 0,4% y planea tu cuenta exenta.",
        isFeatured: true,
      },
      {
        slug: "conversor-dolares",
        label: "Conversor de Dólares (TRM)",
        href: "/calculadoras/conversor-dolares",
        summary: "Convierte USD a COP al instante con la tasa de referencia.",
        isFeatured: true,
      },
      {
        slug: "calculadora-retencion-y-salario",
        label: "Retención y Salario Integral",
        href: "/calculadoras/calculadora-retencion-y-salario",
        summary: "Calcula salud, pensión, FSP, retención Art. 383 (UVT 2026) y salario neto.",
        isFeatured: true,
      },
      {
        slug: "tarifa-freelance-independientes",
        label: "Tarifa Freelance y PILA 40%",
        href: "/calculadoras/tarifa-freelance-independientes",
        summary: "Liquida seguridad social independiente (IBC 40%), Art. 383 vs. 11% y tarifa equivalente.",
        isFeatured: true,
      },
      {
        slug: "topes-declarar-renta",
        label: "Topes para Declarar Renta (UVT)",
        href: "/calculadoras/topes-declarar-renta",
        summary: "Valida los 5 topes DIAN (4.500 UVT patrimonio y 1.400 UVT ingresos, tarjeta y consignaciones).",
        isFeatured: true,
      },
      {
        slug: "ganancia-ocasional-e-inmuebles-colombia",
        label: "Ganancia Ocasional y Venta de Inmuebles",
        href: "/calculadoras/ganancia-ocasional-e-inmuebles-colombia",
        summary: "Estima retención 1%, impuesto 15%, exención Art. 311-1 ET (5.000 UVT) y saldo neto.",
        isFeatured: true,
      },
      {
        slug: "regimen-simple-vs-ordinario-colombia",
        label: "Régimen Simple (RST) vs. Ordinario",
        href: "/calculadoras/regimen-simple-vs-ordinario-colombia",
        summary: "Compara impuesto anual, ICA consolidado, anticipos bimestrales y descuentos (0,5% / pensión).",
        isFeatured: true,
      },
      {
        slug: "remesas-pagos-freelancers-colombia",
        label: "Remesas y Pagos Freelancers (USD a COP)",
        href: "/calculadoras/remesas-pagos-freelancers-colombia",
        summary: "Compara Global66, Wise, Payoneer y SWIFT por spread TRM, comisiones y 4x1000.",
        isFeatured: true,
      },
      {
        slug: "costo-empleado-vs-prestacion-servicios",
        label: "Costo Empleado vs. Prestación de Servicios",
        href: "/calculadoras/costo-empleado-vs-prestacion-servicios",
        summary: "Desglosa nómina total (Art. 114-1 ET, prestaciones, ARL) frente a honorarios.",
        isFeatured: true,
      },
      {
        slug: "impuesto-dividendos-colombia",
        label: "Impuesto y Retención por Dividendos",
        href: "/calculadoras/impuesto-dividendos-colombia",
        summary: "Simula retención 15% (>1.090 UVT), tabla Art. 241 y descuento 19% (Ley 2277).",
        isFeatured: true,
      },
    ],
    subcategories: [
      {
        label: "Impuestos en Colombia",
        href: "/economia-hoy/impuestos",
        description: "4x1000, retención en la fuente y declaración de renta.",
      },
      {
        label: "Dinero en el extranjero",
        href: "/tips-financieros/manejo-de-dinero-en-el-extranjero",
        description: "TRM, tarjetas en viajes, remesas y cuentas en USD.",
      },
    ],
    keywords: [
      "4x1000",
      "gmf",
      "impuesto",
      "dian",
      "uvt",
      "retencion",
      "dolar",
      "trm",
      "divisa",
      "extranjero",
    ],
  },
];

export const GUIAS_FAQS: FaqEntry[] = [
  {
    title: "¿Por dónde empiezo si quiero organizar mis finanzas en Colombia?",
    description:
      "Comienza por revisar dónde guardas tu liquidez en el Comparador de Rentabilidad, marca tu cuenta principal como exenta del 4x1000 y descarga nuestra plantilla gratuita 50/30/20 para mapear ingresos, deudas y ahorro.",
  },
  {
    title: "¿Cómo sé si me conviene más una cuenta remunerada o un CDT?",
    description:
      "Si necesitas disponibilidad inmediata (fondo de emergencia), una cuenta remunerada suele ser mejor; si no tocarás el dinero por 6 a 12 meses, compara ambos netos tras retención en la fuente (7% en cuentas vs. 4% en CDT) en nuestro comparador CDT vs. Cuenta.",
  },
  {
    title: "¿Las 46 calculadoras y las guías del hub son gratuitas?",
    description:
      "Sí. Todas las calculadoras, comparadores y artículos educativos de Monopolombiano son 100% gratuitos. Adicionalmente, en /recursos ofrecemos plantillas PRO en Excel/Google Sheets y diagnóstico financiero 1-a-1 opcional.",
  },
  {
    title: "¿Cuándo vale la pena reservar un Diagnóstico Financiero 1-a-1?",
    description:
      "Cuando tienes varias deudas o tarjetas activas, dudas entre crédito hipotecario y leasing, o quieres estructurar tu flujo mensual, impuestos y cuentas de ahorro en una sola hoja de ruta a 90 días.",
  },
];

export function normalizeGoalFilter(raw?: string | null): FinancialGoalFilter {
  if (!raw) return "all";
  const cleaned = raw.trim().toLowerCase();
  const match = FINANCIAL_GOALS.find((goal) => goal.id === cleaned);
  return match ? match.id : "all";
}

export function filterFinancialGoals(
  goals: ResolvedFinancialGoal[],
  filter: FinancialGoalFilter,
): ResolvedFinancialGoal[] {
  if (filter === "all") return goals;
  return goals.filter((goal) => goal.id === filter);
}

export function resolveFinancialGoalsHub(
  blogs: Blog[] | null | undefined,
  maxArticlesPerGoal = 3,
): ResolvedFinancialGoal[] {
  return FINANCIAL_GOALS.map((goal) => ({
    ...goal,
    articles: selectArticlesByKeywords(goal.keywords, blogs, maxArticlesPerGoal),
  }));
}
