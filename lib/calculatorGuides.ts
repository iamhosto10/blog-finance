import type { Blog } from "@/lib/interface";
import { blogsPreviewQuery } from "@/lib/queries";
import { client } from "@/lib/sanity";
import { formatArticleTitle } from "@/lib/structuredData";

export type CalculatorSlug =
  | "4x1000"
  | "nu"
  | "lulo"
  | "pibank"
  | "global66"
  | "bold"
  | "rappi"
  | "popular"
  | "calculadora-de-rentabilidad"
  | "calculadora-de-credito"
  | "calculadora-de-ahorro"
  | "simulador-de-inversion"
  | "simulador-de-leasing-y-vivienda"
  | "comparador-de-tarjetas"
  | "conversor-dolares"
  | "calculadora-de-prima-y-cesantias"
  | "comprar-o-arrendar-vivienda"
  | "calculadora-retencion-y-salario"
  | "tarifa-freelance-independientes"
  | "topes-declarar-renta"
  | "liquidacion-laboral-colombia"
  | "pension-colpensiones-vs-rais"
  | "gastos-notariales-y-escrituracion"
  | "presupuesto-50-30-20-colombia"
  | "compra-vehiculo-colombia"
  | "inversion-etfs-colombia"
  | "compra-de-cartera-colombia"
  | "cdt-escalera-colombia"
  | "fpv-vs-afc-vs-etf-colombia"
  | "costo-real-tarjeta-credito-colombia"
  | "abonos-extra-hipoteca-colombia"
  | "ganancia-ocasional-e-inmuebles-colombia"
  | "libertad-financiera-colombia"
  | "inversion-inmueble-arriendo-vs-renta-corta"
  | "regimen-simple-vs-ordinario-colombia"
  | "fondo-educacion-universitaria-colombia"
  | "remesas-pagos-freelancers-colombia"
  | "seguro-vida-ahorro-vs-inversion-colombia"
  | "credito-educativo-icetex-vs-banco"
  | "costo-empleado-vs-prestacion-servicios"
  | "credito-dolares-vs-pesos-colombia"
  | "impuesto-dividendos-colombia"
  | "factoring-vs-credito-rotativo-colombia"
  | "incremento-arriendo-ipc-colombia"
  | "leasing-renting-vehicular-colombia"
  | "cesantias-intereses-retiro-colombia";

export interface GuideCategoryLink {
  label: string;
  href: string;
  description: string;
}

export interface ResolvedGuideArticle {
  id: string;
  title: string;
  href: string;
  excerpt?: string;
  categoryLabel?: string;
  publishedAt?: string;
}

export interface ResolvedCalculatorGuides {
  sectionTitle: string;
  sectionSubtitle: string;
  categoryLinks: GuideCategoryLink[];
  articles: ResolvedGuideArticle[];
}

interface CalculatorGuideProfile {
  sectionTitle: string;
  sectionSubtitle: string;
  categoryLinks: GuideCategoryLink[];
  keywords: string[];
}

const VALID_SECTION_SLUGS = new Set([
  "economia-hoy",
  "finanzas-personales",
  "tips-financieros",
]);

const BANK_CATEGORY_LINKS: GuideCategoryLink[] = [
  {
    label: "Bancos en Colombia",
    href: "/economia-hoy/bancos-en-colombia",
    description: "Comparativas, beneficios y cambios en neobancos y bancos locales.",
  },
  {
    label: "Tasas de interés",
    href: "/economia-hoy/tasas-de-interes",
    description: "Análisis del Banco de la República y rendimientos EA vigentes.",
  },
];

const CALCULATOR_GUIDE_PROFILES: Record<CalculatorSlug, CalculatorGuideProfile> = {
  "4x1000": {
    sectionTitle: "Guías recomendadas sobre el 4x1000 e impuestos en Colombia",
    sectionSubtitle:
      "Profundiza en cómo marcar tu cuenta exenta hasta 350 UVT y evitar descuentos innecesarios.",
    categoryLinks: [
      {
        label: "Impuestos en Colombia",
        href: "/economia-hoy/impuestos",
        description: "Normas de GMF 4x1000, retención en la fuente y declaración de renta.",
      },
      {
        label: "Cajeros y bancos",
        href: "/tips-financieros/cajeros-y-bancos",
        description: "Trucos prácticos para mover tu dinero sin pagar comisiones extra.",
      },
    ],
    keywords: ["4x1000", "gmf", "impuesto", "exenta", "350 uvt", "retencion", "dian", "banco"],
  },
  nu: {
    sectionTitle: "Guías sobre Nu Colombia y cuentas remuneradas",
    sectionSubtitle:
      "Aprende a aprovechar las cajitas de Nu, su rentabilidad EA y cómo optimizar el 4x1000.",
    categoryLinks: BANK_CATEGORY_LINKS,
    keywords: ["nu", "nubank", "cajita", "rentabilidad", "cuenta", "ahorro", "tasa", "banco"],
  },
  lulo: {
    sectionTitle: "Guías sobre Lulo Bank y ahorro digital",
    sectionSubtitle:
      "Conoce cómo combinar bolsillos de Lulo Bank, devoluciones y retención del 7%.",
    categoryLinks: BANK_CATEGORY_LINKS,
    keywords: ["lulo", "bolsillo", "rentabilidad", "cuenta", "ahorro", "tasa", "banco"],
  },
  pibank: {
    sectionTitle: "Guías sobre Pibank y cuentas de alto rendimiento",
    sectionSubtitle:
      "Evalúa cómo sacarle provecho a cuentas 100% digitales y proteger tu liquidez con Fogafín.",
    categoryLinks: BANK_CATEGORY_LINKS,
    keywords: ["pibank", "pichincha", "rentabilidad", "cuenta", "ahorro", "tasa", "cdt"],
  },
  global66: {
    sectionTitle: "Guías sobre Global66, cuentas globales y divisas",
    sectionSubtitle:
      "Complementa tu simulación con estrategias para ahorrar en pesos y manejar dólares sin sobrecostos.",
    categoryLinks: [
      BANK_CATEGORY_LINKS[0],
      {
        label: "Dinero en el extranjero",
        href: "/tips-financieros/manejo-de-dinero-en-el-extranjero",
        description: "Pagos internacionales, remesas, TRM y tarjetas sin sobrecargos.",
      },
    ],
    keywords: ["global66", "dolar", "divisa", "remesa", "rentabilidad", "cuenta", "extranjero"],
  },
  bold: {
    sectionTitle: "Guías sobre Bold y cuentas remuneradas en Colombia",
    sectionSubtitle:
      "Revisa cómo funcionan los bolsillos digitales, tasas EA y movimientos exentos de GMF.",
    categoryLinks: BANK_CATEGORY_LINKS,
    keywords: ["bold", "rentabilidad", "bolsillo", "cuenta", "ahorro", "tasa", "neobanco"],
  },
  rappi: {
    sectionTitle: "Guías sobre RappiPay, bóvedas y tarjetas digitales",
    sectionSubtitle:
      "Descubre cómo combinar las bóvedas de RappiPay con exención de 4x1000 y beneficios diarios.",
    categoryLinks: BANK_CATEGORY_LINKS,
    keywords: ["rappi", "rappipay", "boveda", "rentabilidad", "cuenta", "cashback", "tarjeta"],
  },
  popular: {
    sectionTitle: "Guías sobre Banco Popular y ahorro tradicional vs. digital",
    sectionSubtitle:
      "Compara cuentas tradicionales con neobancos y entiende el impacto real de tasas e impuestos.",
    categoryLinks: BANK_CATEGORY_LINKS,
    keywords: ["popular", "banco popular", "rentabilidad", "cuenta", "ahorro", "tasa", "cdt"],
  },
  "calculadora-de-rentabilidad": {
    sectionTitle: "Artículos para elegir la cuenta que más paga en Colombia",
    sectionSubtitle:
      "Analiza tasas del Banco de la República, retención en la fuente y estrategias para tu fondo de emergencia.",
    categoryLinks: BANK_CATEGORY_LINKS,
    keywords: ["rentabilidad", "nu", "lulo", "pibank", "bold", "global66", "rappi", "cuenta", "tasa"],
  },
  "calculadora-de-credito": {
    sectionTitle: "Guías sobre créditos, cuotas y salida de deudas",
    sectionSubtitle:
      "Aprende a reducir intereses, usar abonos a capital y cuidar tu puntaje crediticio en Colombia.",
    categoryLinks: [
      {
        label: "Deudas y créditos",
        href: "/finanzas-personales/deudas-y-creditos",
        description: "Estrategias para salir de deudas, compra de cartera y tasas de usura.",
      },
      {
        label: "Historial crediticio",
        href: "/tips-financieros/historial-crediticio",
        description: "Cómo mejorar tu puntaje en Datacrédito y acceder a mejores tasas.",
      },
    ],
    keywords: ["credito", "deuda", "prestamo", "cuota", "interes", "usura", "datacredito", "cartera"],
  },
  "calculadora-de-ahorro": {
    sectionTitle: "Guías para construir tu ahorro y presupuesto mensual",
    sectionSubtitle:
      "Convierte tu meta de ahorro en un plan mensual sostenible con interés compuesto.",
    categoryLinks: [
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
        description: "Métodos 50/30/20, fondo de emergencia y control de gastos hormiga.",
      },
      {
        label: "Compras y ahorro diario",
        href: "/tips-financieros/compras-y-ahorro-diario",
        description: "Hábitos cotidianos para liberar flujo de caja sin sacrificar calidad de vida.",
      },
    ],
    keywords: ["ahorro", "presupuesto", "fondo", "emergencia", "interes compuesto", "meta", "gasto"],
  },
  "simulador-de-inversion": {
    sectionTitle: "Guías de inversión e interés compuesto para Colombia",
    sectionSubtitle:
      "Explora opciones de renta fija, CDT, ETFs y diversificación para hacer crecer tu patrimonio.",
    categoryLinks: [
      {
        label: "Inversión",
        href: "/finanzas-personales/inversion",
        description: "Portafolios, ETFs, CDTs y cómo invertir desde Colombia paso a paso.",
      },
      {
        label: "Cripto y nuevas tecnologías",
        href: "/economia-hoy/cripto-y-nuevas-tecnologias",
        description: "Tendencias fintech, inversión digital y gestión de riesgo.",
      },
    ],
    keywords: ["inversion", "invertir", "cdt", "etf", "bolsa", "interes compuesto", "patrimonio", "trii"],
  },
  "simulador-de-leasing-y-vivienda": {
    sectionTitle: "Guías para comprar vivienda VIS, No VIS o elegir leasing",
    sectionSubtitle:
      "Revisa gastos notariales, subsidios, cuota inicial y diferencias clave entre hipoteca y leasing.",
    categoryLinks: [
      {
        label: "Comprar vivienda",
        href: "/finanzas-personales/comprar-vivienda",
        description: "Crédito hipotecario, leasing habitacional, UVR vs. pesos y subsidios.",
      },
      {
        label: "Tasas de interés",
        href: "/economia-hoy/tasas-de-interes",
        description: "Evolución de tasas hipotecarias y decisiones del Banco de la República.",
      },
    ],
    keywords: ["vivienda", "leasing", "hipoteca", "vis", "casa", "apartamento", "uvr", "subsidio"],
  },
  "comparador-de-tarjetas": {
    sectionTitle: "Guías para elegir tarjeta de crédito sin pagar de más",
    sectionSubtitle:
      "Evita cuotas de manejo ocultas, entiende las compras a una cuota y protege tu historial.",
    categoryLinks: [
      {
        label: "Historial crediticio",
        href: "/tips-financieros/historial-crediticio",
        description: "Manejo de cupo, fechas de corte y puntaje en centrales de riesgo.",
      },
      {
        label: "Deudas y créditos",
        href: "/finanzas-personales/deudas-y-creditos",
        description: "Cómo evitar intereses rotativos y aprovechar cashback o millas.",
      },
    ],
    keywords: ["tarjeta", "credito", "cuota de manejo", "cashback", "millas", "historial", "nu", "rappi"],
  },
  "conversor-dolares": {
    sectionTitle: "Guías sobre el dólar (TRM), remesas y pagos en el exterior",
    sectionSubtitle:
      "Entiende qué mueve la TRM en Colombia y cómo ahorrar en comisiones al pagar o recibir USD.",
    categoryLinks: [
      {
        label: "Dinero en el extranjero",
        href: "/tips-financieros/manejo-de-dinero-en-el-extranjero",
        description: "Cómo usar tarjetas, cuentas en USD y evitar malas tasas de cambio.",
      },
      {
        label: "Economía del país",
        href: "/economia-hoy/economia-del-pais",
        description: "Inflación, TRM, exportaciones y contexto macroeconómico de Colombia.",
      },
    ],
    keywords: ["dolar", "trm", "divisa", "usd", "extranjero", "remesa", "viaje", "cambio"],
  },
  "calculadora-de-prima-y-cesantias": {
    sectionTitle: "Guías para sacarle provecho a tu prima y cesantías en Colombia",
    sectionSubtitle:
      "Aprende dónde invertir tu prima, cómo usar tus cesantías para vivienda y cómo organizar tu presupuesto.",
    categoryLinks: [
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
        description: "Cómo distribuir primas, cesantías y fondo de emergencia sin malgastar.",
      },
      {
        label: "Comprar vivienda",
        href: "/finanzas-personales/comprar-vivienda",
        description: "Usa tus cesantías como cuota inicial en vivienda VIS o No VIS.",
      },
    ],
    keywords: ["prima", "cesantias", "ahorro", "presupuesto", "vivienda", "cdt", "rentabilidad", "salario"],
  },
  "comprar-o-arrendar-vivienda": {
    sectionTitle: "Guías para decidir entre comprar vivienda o arrendar e invertir",
    sectionSubtitle:
      "Compara gastos notariales, valorización, tasas hipotecarias y rendimiento en cuentas EA o CDTs.",
    categoryLinks: [
      {
        label: "Comprar vivienda",
        href: "/finanzas-personales/comprar-vivienda",
        description: "Subsidios, cuota inicial, leasing habitacional y gastos de cierre.",
      },
      {
        label: "Inversión y ahorro",
        href: "/finanzas-personales/inversion",
        description: "Dónde invertir tu cuota inicial si decides seguir arrendando.",
      },
    ],
    keywords: ["vivienda", "arrendar", "arriendo", "comprar", "hipoteca", "leasing", "inversion", "cdt"],
  },
  "calculadora-retencion-y-salario": {
    sectionTitle: "Guías sobre impuestos, retención en la fuente y salario en Colombia",
    sectionSubtitle:
      "Aprende a depurar tu base gravable con Ley 2277, usar cuentas AFC y optimizar tu flujo neto.",
    categoryLinks: [
      {
        label: "Impuestos en Colombia",
        href: "/economia-hoy/impuestos",
        description: "Retención en la fuente, UVT, declaración de renta y 4x1000.",
      },
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
        description: "Cómo distribuir tu salario neto entre gastos, ahorro e inversión.",
      },
    ],
    keywords: ["retencion", "impuesto", "dian", "uvt", "salario", "renta", "afc", "presupuesto"],
  },
  "tarifa-freelance-independientes": {
    sectionTitle: "Guías para trabajadores independientes, PILA y retención en Colombia",
    sectionSubtitle:
      "Complementa tu tarifa freelance con estrategias para optimizar impuestos, cuentas exentas de 4x1000 y ahorro mensual.",
    categoryLinks: [
      {
        label: "Impuestos en Colombia",
        href: "/economia-hoy/impuestos",
        description: "Retención Art. 383 ET, honorarios, UVT y declaración de renta.",
      },
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
        description: "Cómo reservar impuestos, vacaciones y fondo de emergencia siendo independiente.",
      },
    ],
    keywords: ["independiente", "freelance", "pila", "honorarios", "retencion", "impuesto", "uvt", "presupuesto"],
  },
  "topes-declarar-renta": {
    sectionTitle: "Guías sobre declaración de renta, DIAN y deducciones en Colombia",
    sectionSubtitle:
      "Aprende a controlar tus consignaciones bancarias, deducir el 4x1000 y alistar tus soportes tributarios sin sanciones.",
    categoryLinks: [
      {
        label: "Impuestos en Colombia",
        href: "/economia-hoy/impuestos",
        description: "Topes DIAN, declaración de renta, UVT, retención en la fuente y 4x1000.",
      },
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
        description: "Cómo separar tu provisión tributaria en cuentas remuneradas sin mezclar flujo.",
      },
    ],
    keywords: ["renta", "dian", "declarar", "impuesto", "uvt", "retencion", "patrimonio", "consignaciones"],
  },
  "liquidacion-laboral-colombia": {
    sectionTitle: "Guías sobre derechos laborales, ahorro de liquidación e impuestos en Colombia",
    sectionSubtitle:
      "Aprende dónde proteger el efectivo de tu liquidación con Fogafín, optimizar el 4x1000 y revisar topes tributarios.",
    categoryLinks: [
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
        description: "Cómo construir y proteger tu fondo de emergencia mientras cambias de empleo.",
      },
      {
        label: "Bancos en Colombia",
        href: "/economia-hoy/bancos-en-colombia",
        description: "Cuentas remuneradas y cajitas para hacer rendir tu liquidez sin ataduras.",
      },
    ],
    keywords: ["liquidacion", "despido", "cesantias", "prima", "ahorro", "fondo de emergencia", "rentabilidad", "banco"],
  },
  "pension-colpensiones-vs-rais": {
    sectionTitle: "Guías sobre pensión, inversión a largo plazo y ahorro tributario en Colombia",
    sectionSubtitle:
      "Complementa tu proyección entre Colpensiones y RAIS con estrategias de inversión, CDTs y beneficios tributarios.",
    categoryLinks: [
      {
        label: "Inversión en Colombia",
        href: "/finanzas-personales/inversion",
        description: "Estrategias de largo plazo, interés compuesto y portafolios para tu retiro.",
      },
      {
        label: "Impuestos en Colombia",
        href: "/economia-hoy/impuestos",
        description: "Aportes voluntarios a pensión (FPV), cuentas AFC y optimización de renta.",
      },
    ],
    keywords: ["pension", "colpensiones", "inversion", "retiro", "ahorro", "etf", "cdt", "impuesto"],
  },
  "gastos-notariales-y-escrituracion": {
    sectionTitle: "Guías sobre compra de vivienda, escrituración, subsidios y cesantías",
    sectionSubtitle:
      "Revisa cómo optimizar tu cuota inicial, elegir entre hipoteca y leasing y evitar sorpresas en notaría y registro.",
    categoryLinks: [
      {
        label: "Comprar vivienda",
        href: "/finanzas-personales/comprar-vivienda",
        description: "Crédito hipotecario, leasing habitacional, VIS/No VIS y gastos de cierre.",
      },
      {
        label: "Tasas de interés",
        href: "/economia-hoy/tasas-de-interes",
        description: "Evolución de tasas hipotecarias y decisiones del Banco de la República.",
      },
    ],
    keywords: ["vivienda", "escrituracion", "notarial", "vis", "hipoteca", "leasing", "subsidio", "cesantias"],
  },
  "presupuesto-50-30-20-colombia": {
    sectionTitle: "Guías para dominar tu presupuesto 50/30/20, cajitas y salida de deudas",
    sectionSubtitle:
      "Complementa tu reparto quincenal con cuentas remuneradas libres de 4x1000 y estrategias para pagar menos intereses.",
    categoryLinks: [
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
        description: "Regla 50/30/20, fondo de emergencia y control de gastos hormiga.",
      },
      {
        label: "Deudas y créditos",
        href: "/finanzas-personales/deudas-y-creditos",
        description: "Métodos Avalancha y Bola de Nieve para liberar flujo mensual.",
      },
    ],
    keywords: ["presupuesto", "50/30/20", "ahorro", "cajita", "4x1000", "deuda", "fondo de emergencia", "quincena"],
  },
  "compra-vehiculo-colombia": {
    sectionTitle: "Guías sobre crédito vehicular, ahorro para cuota inicial y control de gastos",
    sectionSubtitle:
      "Evalúa cómo financiar sin pagar de más, ahorrar tu cuota inicial en cuentas EA y cuidar tu flujo mensual en Colombia.",
    categoryLinks: [
      {
        label: "Deudas y créditos",
        href: "/finanzas-personales/deudas-y-creditos",
        description: "Tasas EA, compra de cartera, abonos extra y control de cuotas.",
      },
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
        description: "Regla 50/30/20 y cómo reunir cuota inicial sin descuadrar tu flujo.",
      },
    ],
    keywords: ["vehiculo", "carro", "credito", "cuota", "tasa", "seguro", "ahorro", "presupuesto"],
  },
  "inversion-etfs-colombia": {
    sectionTitle: "Guías sobre inversión en ETFs, acciones internacionales y TRM en Colombia",
    sectionSubtitle:
      "Profundiza en cómo invertir en el S&P 500, optimizar comisiones en dólares y comparar frente a CDTs o cuentas EA.",
    categoryLinks: [
      {
        label: "Inversión en Colombia",
        href: "/finanzas-personales/inversion",
        description: "ETFs, interés compuesto, portafolios globales y diversificación.",
      },
      {
        label: "Dinero en el extranjero",
        href: "/tips-financieros/manejo-de-dinero-en-el-extranjero",
        description: "TRM, transferencias internacionales en USD y comisiones bancarias.",
      },
    ],
    keywords: ["etf", "inversion", "sp500", "acciones", "dolar", "trm", "divisa", "rentabilidad"],
  },
  "compra-de-cartera-colombia": {
    sectionTitle: "Guías para negociar compra de cartera y salir de deudas en Colombia",
    sectionSubtitle:
      "Aprende a comparar tasas EA, cancelar tarjetas con cuota de manejo y usar el método Avalancha.",
    categoryLinks: [
      {
        label: "Deudas y créditos",
        href: "/finanzas-personales/deudas-y-creditos",
        description: "Compra de cartera, consolidación, usura y abonos extraordinarios.",
      },
      {
        label: "Historial crediticio",
        href: "/tips-financieros/historial-crediticio",
        description: "Cómo mejorar tu puntaje en Datacrédito mientras reduces cupos.",
      },
    ],
    keywords: ["cartera", "deuda", "tarjeta", "credito", "tasa", "usura", "cuota", "avalancha"],
  },
  "cdt-escalera-colombia": {
    sectionTitle: "Guías sobre CDTs, tasas EA y cuentas remuneradas en Colombia",
    sectionSubtitle:
      "Compara retención del 4% vs. 7%, decisiones de tasas del BanRep y cobertura Fogafín.",
    categoryLinks: [
      {
        label: "Bancos en Colombia",
        href: "/economia-hoy/bancos-en-colombia",
        description: "Tasas EA en cajitas, neobancos y mejores CDTs del mercado.",
      },
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
        description: "Fondo de emergencia, liquidez escalonada y ahorro sin 4x1000.",
      },
    ],
    keywords: ["cdt", "rentabilidad", "ahorro", "tasa", "banco", "fogafin", "nu", "lulo"],
  },
  "fpv-vs-afc-vs-etf-colombia": {
    sectionTitle: "Guías sobre impuestos Ley 2277, inversión en ETFs y vivienda",
    sectionSubtitle:
      "Aprende a optimizar tu retención en la fuente y evitar comisiones innecesarias al invertir.",
    categoryLinks: [
      {
        label: "Impuestos en Colombia",
        href: "/economia-hoy/impuestos",
        description: "Ley 2277, retención Art. 383, topes UVT y planeación tributaria.",
      },
      {
        label: "Inversión",
        href: "/finanzas-personales/inversion",
        description: "ETFs, renta fija, comisiones y crecimiento patrimonial a largo plazo.",
      },
    ],
    keywords: ["fpv", "afc", "etf", "impuesto", "retencion", "inversion", "vivienda", "uvt"],
  },
  "costo-real-tarjeta-credito-colombia": {
    sectionTitle: "Guías para usar tarjetas de crédito sin caer en intereses de usura",
    sectionSubtitle:
      "Domina fechas de corte, compras a 1 cuota, avances en efectivo y compra de cartera.",
    categoryLinks: [
      {
        label: "Deudas y créditos",
        href: "/finanzas-personales/deudas-y-creditos",
        description: "Tasa de usura SFC, libre inversión, avances y salida de deudas.",
      },
      {
        label: "Historial crediticio",
        href: "/tips-financieros/historial-crediticio",
        description: "Manejo de cupo, fechas de corte y puntaje en Datacrédito.",
      },
    ],
    keywords: ["tarjeta", "cuota", "avance", "usura", "credito", "deuda", "cartera", "interes"],
  },
  "abonos-extra-hipoteca-colombia": {
    sectionTitle: "Guías para reducir años e intereses en tu hipoteca o leasing en Colombia",
    sectionSubtitle:
      "Compara Pesos vs. UVR, aprende a solicitar reducción de plazo y decide si abonar con prima/cesantías.",
    categoryLinks: [
      {
        label: "Comprar vivienda",
        href: "/finanzas-personales/comprar-vivienda",
        description: "Hipoteca en pesos, UVR, leasing habitacional y abonos a capital.",
      },
      {
        label: "Tasas de interés",
        href: "/economia-hoy/tasas-de-interes",
        description: "Cómo afectan las tasas del Banco de la República y la inflación (IPC) a tu crédito.",
      },
    ],
    keywords: ["hipoteca", "vivienda", "uvr", "leasing", "abono", "credito", "cesantias", "tasa"],
  },
  "ganancia-ocasional-e-inmuebles-colombia": {
    sectionTitle: "Guías sobre ganancia ocasional, retención e impuestos en Colombia",
    sectionSubtitle:
      "Entiende la tarifa del 15%, la retención notarial del 1% y cómo optimizar la venta de vivienda o acciones.",
    categoryLinks: [
      {
        label: "Impuestos en Colombia",
        href: "/economia-hoy/impuestos",
        description: "Ganancia ocasional, declaración de renta, UVT y retenciones en Colombia.",
      },
      {
        label: "Comprar vivienda",
        href: "/finanzas-personales/comprar-vivienda",
        description: "Cuenta AFC, gastos notariales y planeación tributaria inmobiliaria.",
      },
    ],
    keywords: ["ganancia", "impuesto", "renta", "inmueble", "vivienda", "afc", "retencion", "uvt"],
  },
  "libertad-financiera-colombia": {
    sectionTitle: "Guías sobre libertad financiera, inversión en ETFs y retiro en Colombia",
    sectionSubtitle:
      "Aprende a combinar portafolios globales, cuentas remuneradas EA e inflación para construir tu independencia financiera.",
    categoryLinks: [
      {
        label: "Inversión en Colombia",
        href: "/finanzas-personales/inversion",
        description: "ETFs, interés compuesto, regla del 4% y diversificación internacional.",
      },
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
        description: "Aumenta tu tasa de ahorro mensual y protege tu fondo de emergencia.",
      },
    ],
    keywords: ["libertad", "inversion", "etf", "retiro", "ahorro", "pension", "interes", "dolar"],
  },
  "inversion-inmueble-arriendo-vs-renta-corta": {
    sectionTitle: "Guías sobre inversión en vivienda, arriendo y rentabilidad en Colombia",
    sectionSubtitle:
      "Analiza hipotecas, leasing, gastos notariales y alternativas líquidas antes de invertir en finca raíz para rentar.",
    categoryLinks: [
      {
        label: "Comprar vivienda",
        href: "/finanzas-personales/comprar-vivienda",
        description: "Crédito hipotecario, leasing, gastos de cierre y rentabilidad inmobiliaria.",
      },
      {
        label: "Inversión en Colombia",
        href: "/finanzas-personales/inversion",
        description: "Compara finca raíz contra CDTs, cuentas EA y ETFs.",
      },
    ],
    keywords: ["vivienda", "arriendo", "inmueble", "hipoteca", "rentabilidad", "cdt", "inversion", "casa"],
  },
  "regimen-simple-vs-ordinario-colombia": {
    sectionTitle: "Guías sobre impuestos, Régimen Simple, retención e independientes en Colombia",
    sectionSubtitle:
      "Optimiza tu carga tributaria, declaración de renta y aportes de seguridad social según tu actividad económica.",
    categoryLinks: [
      {
        label: "Impuestos en Colombia",
        href: "/economia-hoy/impuestos",
        description: "Régimen Simple, renta, UVT, retención en la fuente y 4x1000.",
      },
      {
        label: "Bancos en Colombia",
        href: "/economia-hoy/bancos-en-colombia",
        description: "Dónde parquear el flujo de caja libre de retenciones mientras pagas anticipos.",
      },
    ],
    keywords: ["regimen simple", "impuesto", "renta", "dian", "retencion", "uvt", "independiente", "freelance"],
  },
  "fondo-educacion-universitaria-colombia": {
    sectionTitle: "Guías sobre ahorro a largo plazo, inversión en ETFs y dólar en Colombia",
    sectionSubtitle:
      "Aprende a combinar CDTs, cuentas EA y ETFs en dólares para financiar metas educativas sin perder poder adquisitivo.",
    categoryLinks: [
      {
        label: "Inversión en Colombia",
        href: "/finanzas-personales/inversion",
        description: "ETFs globales, interés compuesto y portafolios de largo plazo.",
      },
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
        description: "Cómo automatizar aportes mensuales para metas familiares y fondo de emergencia.",
      },
    ],
    keywords: ["educacion", "universidad", "ahorro", "etf", "dolar", "trm", "cdt", "inversion"],
  },
  "remesas-pagos-freelancers-colombia": {
    sectionTitle: "Guías sobre dólares, remesas, Global66 e ingresos freelance en Colombia",
    sectionSubtitle:
      "Optimiza el tipo de cambio sobre TRM, evita sobrecostos SWIFT y ordena tu PILA e impuestos al cobrar del exterior.",
    categoryLinks: [
      {
        label: "Dinero en el extranjero",
        href: "/tips-financieros/manejo-de-dinero-en-el-extranjero",
        description: "Remesas, cuentas multimoneda, TRM y pagos internacionales sin sobrecostos.",
      },
      {
        label: "Bancos en Colombia",
        href: "/economia-hoy/bancos-en-colombia",
        description: "Cuentas remuneradas y billeteras digitales para estacionar tu liquidez.",
      },
    ],
    keywords: ["dolar", "trm", "remesa", "global66", "freelance", "extranjero", "4x1000", "banco"],
  },
  "seguro-vida-ahorro-vs-inversion-colombia": {
    sectionTitle: "Guías sobre inversión en ETFs, CDTs, pensiones voluntarias y protección en Colombia",
    sectionSubtitle:
      "Compara vehículos de largo plazo sin comisiones ocultas y decide cómo proteger a tu familia mientras construyes patrimonio.",
    categoryLinks: [
      {
        label: "Inversión en Colombia",
        href: "/finanzas-personales/inversion",
        description: "ETFs globales, CDTs, interés compuesto y comisiones reales.",
      },
      {
        label: "Educación financiera",
        href: "/finanzas-personales/educacion-financiera",
        description: "Criterios prácticos para comparar seguros, ahorro y portafolios.",
      },
    ],
    keywords: ["seguro", "inversion", "etf", "cdt", "comision", "patrimonio", "ahorro", "rentabilidad"],
  },
  "credito-educativo-icetex-vs-banco": {
    sectionTitle: "Guías sobre crédito educativo, deudas, ahorro universitario y tasas en Colombia",
    sectionSubtitle:
      "Compara modalidades de financiación académica, evita la capitalización innecesaria y organiza tus abonos a capital.",
    categoryLinks: [
      {
        label: "Deudas y créditos",
        href: "/finanzas-personales/deudas-y-creditos",
        description: "Cómo comparar tasas EA, períodos de gracia y abonos extraordinarios.",
      },
      {
        label: "Tasas de interés",
        href: "/economia-hoy/tasas-de-interes",
        description: "Impacto de la inflación (IPC) y tasas bancarias en tus créditos.",
      },
    ],
    keywords: ["credito", "deuda", "tasa", "educacion", "universidad", "interes", "ahorro"],
  },
  "costo-empleado-vs-prestacion-servicios": {
    sectionTitle: "Guías sobre nómina, impuestos, PILA y flujo de caja para emprendedores en Colombia",
    sectionSubtitle:
      "Calcula prestaciones sociales, retención, PILA independiente y régimen tributario antes de contratar equipo.",
    categoryLinks: [
      {
        label: "Impuestos en Colombia",
        href: "/economia-hoy/impuestos",
        description: "Art. 114-1 ET, Régimen Simple, retención y obligaciones de empleadores.",
      },
      {
        label: "Educación financiera",
        href: "/finanzas-personales/educacion-financiera",
        description: "Decisiones laborales y de contratación para PYMEs e independientes.",
      },
    ],
    keywords: ["empleado", "nomina", "salario", "freelance", "impuesto", "pila", "prestaciones"],
  },
  "credito-dolares-vs-pesos-colombia": {
    sectionTitle: "Guías sobre dólar TRM, créditos, tasas y riesgo cambiario en Colombia",
    sectionSubtitle:
      "Evalúa cómo afecta la TRM a tus deudas, compara tasas EA en pesos y protege tu flujo de caja.",
    categoryLinks: [
      {
        label: "Deudas y créditos",
        href: "/finanzas-personales/deudas-y-creditos",
        description: "Estrategias para comparar tasas EA, plazos y costo financiero real.",
      },
      {
        label: "Dinero en el extranjero",
        href: "/tips-financieros/manejo-de-dinero-en-el-extranjero",
        description: "Cómo manejar TRM, pagos en USD y evitar spreads ocultos.",
      },
    ],
    keywords: ["dolar", "trm", "credito", "tasa", "deuda", "inversion", "extranjero"],
  },
  "impuesto-dividendos-colombia": {
    sectionTitle: "Guías sobre impuestos DIAN, declaración de renta e inversión en Colombia",
    sectionSubtitle:
      "Entiende retención en la fuente, tabla Art. 241 ET, dividendos SAS y optimización tributaria.",
    categoryLinks: [
      {
        label: "Impuestos en Colombia",
        href: "/economia-hoy/impuestos",
        description: "Ley 2277, UVT, retenciones y planeación fiscal para personas y SAS.",
      },
      {
        label: "Inversión",
        href: "/finanzas-personales/inversion",
        description: "Estrategias en acciones, ETFs, CDTs y cuentas remuneradas.",
      },
    ],
    keywords: ["impuesto", "renta", "dian", "uvt", "inversion", "retencion", "accion"],
  },
  "factoring-vs-credito-rotativo-colombia": {
    sectionTitle: "Guías sobre crédito empresarial, tasas de interés y liquidez en Colombia",
    sectionSubtitle:
      "Optimiza tu capital de trabajo, compara tasas EA y aprovecha cuentas remuneradas para reservas PYME.",
    categoryLinks: [
      {
        label: "Deudas y créditos",
        href: "/finanzas-personales/deudas-y-creditos",
        description: "Costos reales de financiación, tasas EA y manejo de flujo de caja.",
      },
      {
        label: "Tasas de interés",
        href: "/economia-hoy/tasas-de-interes",
        description: "Evolución de tasas del Banco de la República y crédito comercial.",
      },
    ],
    keywords: ["credito", "tasa", "deuda", "banco", "liquidez", "pyme", "rentabilidad"],
  },
  "incremento-arriendo-ipc-colombia": {
    sectionTitle: "Guías sobre arriendo, inflación IPC y compra de vivienda en Colombia",
    sectionSubtitle:
      "Toma mejores decisiones entre renovar arriendo, negociar tu canon o dar el paso hacia vivienda propia.",
    categoryLinks: [
      {
        label: "Comprar vivienda",
        href: "/finanzas-personales/comprar-vivienda",
        description: "Arriendo vs. compra, cuota inicial, leasing habitacional y subsidios.",
      },
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
        description: "Cómo ajustar tu presupuesto mensual ante subidas del IPC.",
      },
    ],
    keywords: ["arriendo", "vivienda", "ipc", "inflacion", "presupuesto", "ahorro", "casa"],
  },
  "leasing-renting-vehicular-colombia": {
    sectionTitle: "Guías sobre financiación vehicular, impuestos y decisiones patrimoniales en Colombia",
    sectionSubtitle:
      "Evalúa si te conviene inmovilizar capital, tomar crédito/leasing o deducir un canon operativo.",
    categoryLinks: [
      {
        label: "Deudas y créditos",
        href: "/finanzas-personales/deudas-y-creditos",
        description: "Comparativas de tasas EA, compra de vehículo y manejo de flujo.",
      },
      {
        label: "Impuestos en Colombia",
        href: "/economia-hoy/impuestos",
        description: "Deducciones en renta, IVA descontable y planeación para SAS e independientes.",
      },
    ],
    keywords: ["vehiculo", "carro", "credito", "leasing", "impuesto", "tasa", "ahorro"],
  },
  "cesantias-intereses-retiro-colombia": {
    sectionTitle: "Guías sobre cesantías, ahorro laboral, vivienda y metas en Colombia",
    sectionSubtitle:
      "Aprovecha tus prestaciones sociales, evita pérdidas en portafolio corto plazo y optimiza tu vivienda.",
    categoryLinks: [
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
        description: "Cómo usar primas, cesantías e intereses para construir tu fondo de emergencia.",
      },
      {
        label: "Comprar vivienda",
        href: "/finanzas-personales/comprar-vivienda",
        description: "Retiro parcial de cesantías para cuota inicial, mejoras o abono a hipoteca.",
      },
    ],
    keywords: ["cesantias", "prima", "ahorro", "vivienda", "fondo", "emergencia", "hipoteca"],
  },
};

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function resolveArticleSectionSlug(post: Blog): string | null {
  for (const cat of post.categories ?? []) {
    const slug = cat?.slug?.current;
    if (slug && VALID_SECTION_SLUGS.has(slug)) {
      return slug;
    }
  }
  const firstSlug = post.categories?.[0]?.slug?.current;
  return firstSlug && VALID_SECTION_SLUGS.has(firstSlug) ? firstSlug : null;
}

/**
 * Selecciona hasta `maxArticles` artículos editoriales relevantes ordenados por coincidencia
 * de palabras clave y fecha de publicación.
 */
export function selectArticlesByKeywords(
  keywords: string[],
  blogs: Blog[] | null | undefined,
  maxArticles = 3,
): ResolvedGuideArticle[] {
  const validBlogs = (blogs ?? []).filter((post) => {
    const section = resolveArticleSectionSlug(post);
    return Boolean(section && post.slug?.current);
  });

  const normalizedKeywords = keywords.map(normalizeText);

  const scored = validBlogs.map((post, index) => {
    const title = formatArticleTitle(post);
    const catText = (post.categories ?? [])
      .map((c) => `${c.title ?? ""} ${c.slug?.current ?? ""}`)
      .join(" ");
    const haystack = normalizeText(
      `${title} ${post.slug?.current ?? ""} ${post.excerpt ?? ""} ${catText}`,
    );

    let score = 0;
    for (const kw of normalizedKeywords) {
      if (haystack.includes(kw)) {
        score += 1;
      }
    }

    const section = resolveArticleSectionSlug(post)!;
    const categoryLabel =
      post.categories?.find((c) => c.slug?.current && !VALID_SECTION_SLUGS.has(c.slug.current))
        ?.title ||
      post.categories?.[0]?.title;

    return {
      score,
      index,
      publishedAtMs: post.publishedAt ? Date.parse(post.publishedAt) || 0 : 0,
      article: {
        id: post._id || `${section}-${post.slug.current}`,
        title,
        href: `/${section}/${post.slug.current}`,
        excerpt: post.excerpt,
        categoryLabel,
        publishedAt: post.publishedAt,
      } satisfies ResolvedGuideArticle,
    };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.publishedAtMs !== a.publishedAtMs) return b.publishedAtMs - a.publishedAtMs;
    return a.index - b.index;
  });

  const seenHrefs = new Set<string>();
  const articles: ResolvedGuideArticle[] = [];
  for (const item of scored) {
    if (seenHrefs.has(item.article.href)) continue;
    seenHrefs.add(item.article.href);
    articles.push(item.article);
    if (articles.length >= maxArticles) break;
  }

  return articles;
}

/**
 * Selecciona hasta `maxArticles` artículos editoriales relevantes y enlaces de subcategoría
 * para reforzar el enlazado interno desde cada calculadora hacia el blog.
 */
export function resolveCalculatorGuides(
  slug: CalculatorSlug,
  blogs: Blog[] | null | undefined,
  maxArticles = 3,
): ResolvedCalculatorGuides {
  const profile = CALCULATOR_GUIDE_PROFILES[slug];
  const articles = selectArticlesByKeywords(profile.keywords, blogs, maxArticles);

  return {
    sectionTitle: profile.sectionTitle,
    sectionSubtitle: profile.sectionSubtitle,
    categoryLinks: profile.categoryLinks,
    articles,
  };
}

/**
 * Obtiene la lista ligera de artículos de Sanity sin romper el render si falla la red.
 */
export async function fetchBlogsPreviewSafe(): Promise<Blog[]> {
  try {
    const data = await client.fetch(
      blogsPreviewQuery,
      {},
      { next: { tags: ["all-blogs", "global-data"] } },
    );
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
