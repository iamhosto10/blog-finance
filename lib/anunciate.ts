export interface MediaKitPackage {
  id: string;
  badge: string;
  title: string;
  priceLabel: string;
  billingCycle: string;
  summary: string;
  deliverables: string[];
  idealFor: string;
}

export const MEDIA_KIT_PACKAGES: MediaKitPackage[] = [
  {
    id: "patrocinio-calculadoras",
    badge: "Mayor intención",
    title: "Patrocinio en Calculadoras y Comparadores",
    priceLabel: "$650.000 COP",
    billingCycle: "por mes · cupos por categoría",
    summary:
      "Presencia destacada dentro de nuestras calculadoras de rentabilidad bancaria, 4x1000, vivienda o comparador de 20 tarjetas de crédito en Colombia.",
    deliverables: [
      "Módulo patrocinado contextual debajo de los resultados de cálculo",
      "Botón directo de solicitud con parámetros UTM y medición GA4",
      "Aviso transparente de marca aliada integrado al diseño del sitio",
      "Reporte mensual de clics salientes e impresiones",
    ],
    idealFor: "Neobancos, billeteras digitales, fiduciarias y CDT",
  },
  {
    id: "contenido-patrocinado",
    badge: "SEO + Newsletter",
    title: "Artículo Patrocinado + Mención en Newsletter",
    priceLabel: "$450.000 COP",
    billingCycle: "pago único por campaña",
    summary:
      "Guía práctica redactada con enfoque Colombia (tasas EA, UVT, 4x1000, requisitos reales) optimizada para posicionamiento orgánico y difusión a suscriptores.",
    deliverables: [
      "Artículo evergreen en Economía Hoy, Finanzas Personales o Tips Financieros",
      "Datos estructurados JSON-LD y enlaces contextuales a tu producto",
      "Mención destacada en nuestra lista de correo de finanzas personales",
      "Revisión editorial previa a la publicación",
    ],
    idealFor: "Apps tributarias, fintechs de inversión, seguros y educación financiera",
  },
  {
    id: "afiliacion-cpa",
    badge: "Por desempeño",
    title: "Alianza de Afiliados / Referidos (CPA / CPL)",
    priceLabel: "Comisión CPA",
    billingCycle: "a medida según producto",
    summary:
      "Integramos tu enlace oficial de referido o afiliación en nuestras 7 calculadoras bancarias y en el comparador de tarjetas de crédito.",
    deliverables: [
      "Integración de botón directo con rel='sponsored nofollow' y tracking",
      "Ubicación en las fichas de producto de alto tráfico orgánico",
      "Compatibilidad con enlaces con UTM, códigos de referido o redes CPA",
      "Sin costo fijo de entrada para programas aprobados",
    ],
    idealFor: "Tarjetas de crédito, cuentas remuneradas, brókers y remesas",
  },
  {
    id: "paquete-lanzamiento-fintech",
    badge: "Cobertura 360°",
    title: "Paquete Lanzamiento Fintech 360°",
    priceLabel: "$1.100.000 COP",
    billingCycle: "por mes · máximo 2 marcas/mes",
    summary:
      "Combina visibilidad continua en calculadoras, contenido SEO dedicado y captación directa para lanzamientos o campañas trimestrales en Colombia.",
    deliverables: [
      "Patrocinio en 2 calculadoras o comparadores estratégicos",
      "1 artículo guía SEO optimizado para búsquedas en Colombia",
      "Integración de enlace de conversión / referido en todo el embudo",
      "Acompañamiento directo para ajustar copy y llamados a la acción",
    ],
    idealFor: "Lanzamientos de producto, campañas de captación y constructoras",
  },
];

export const BUDGET_RANGES = [
  "Menos de $500.000 COP",
  "$500.000 – $1.500.000 COP",
  "$1.500.000 – $3.000.000 COP",
  "Más de $3.000.000 COP",
  "Modelo CPA / Referidos",
] as const;

export const AUDIENCE_HIGHLIGHTS = [
  {
    value: "46",
    label: "Calculadoras activas",
    detail: "Rentabilidad bancaria, CDT escalera (90/180/360d), 4x1000, presupuesto 50/30/20, crédito, compra de cartera, costo real de tarjeta/avances, factoring vs. crédito rotativo PYME, crédito en dólares (USD) vs. pesos (COP), crédito educativo ICETEX vs. banco, compra de vehículo y leasing/renting vehicular, ahorro, fondo de educación (USD/COP), inversión, ETFs (TRM), seguro de vida con ahorro vs. inversión directa, libertad financiera (Regla del 4% + IPC), FPV vs. AFC vs. ETF (Ley 2277), remesas y pagos freelancers (Global66/Wise/Payoneer/SWIFT), prima/cesantías y retiro parcial Corto vs. Largo Plazo, liquidación laboral, costo de contratar empleado vs. prestación de servicios, pensión Colpensiones vs. RAIS, retención salarial, tarifa freelance PILA, Régimen Simple (RST) vs. Ordinario, impuesto y retención por dividendos (Ley 2277), topes DIAN de renta, ganancia ocasional en venta de inmuebles/acciones, incremento de arriendo con IPC (Ley 820), abonos extra a hipoteca (Pesos y UVR), inversión en inmueble para arriendo vs. renta corta y gastos notariales/vivienda VIS/Leasing.",
  },
  {
    value: "20+",
    label: "Tarjetas y cuentas comparadas",
    detail: "Comparativa de tasas EA reales y beneficios de bancos tradicionales y neobancos.",
  },
  {
    value: "100%",
    label: "Enfoque Colombia",
    detail: "Contenido en COP, UVT, Fogafín, retención del 7% y reglas del sistema financiero local.",
  },
];

export function findAdPackageById(id: string): MediaKitPackage | undefined {
  return MEDIA_KIT_PACKAGES.find((item) => item.id === id);
}
