import { ChevronRight } from "lucide-react";
import Link from "next/link";

const items = [
  {
    title: "Calculadoras de Rentabilidad",
    subtitle: "🏦 Simula las rentabilidades de Bancos",
    icon: "/icons/cdt.svg",
    href: "calculadoras/calculadora-de-rentabilidad",
  },
  {
    title: "Calculadora de Crédito",
    subtitle: "📊 Proyecta tus pagos mensuales",
    icon: "/icons/calculadora.svg",
    href: "calculadoras/calculadora-de-credito",
  },
  {
    title: "Calculadora de Ahorro",
    subtitle: "🔮 Visualiza el crecimiento de tu ahorro",
    icon: "/icons/conversor.svg",
    href: "calculadoras/calculadora-de-ahorro",
  },
  {
    title: "Simulador de Inversión",
    subtitle: "🧮 Visualiza tus ganancias potenciales",
    icon: "/icons/cdt.svg",
    href: "calculadoras/simulador-de-inversion",
  },
  {
    title: "Comparador de Tarjetas",
    subtitle: "💳 Encuentra la tarjeta ideal",
    icon: "/icons/cdt.svg",
    href: "calculadoras/comparador-de-tarjetas",
  },
  {
    title: "Simulador de Leasing y Vivienda",
    subtitle: "🏠 Calcula tus cuotas hipotecarias",
    icon: "/icons/cdt.svg",
    href: "calculadoras/simulador-de-leasing-y-vivienda",
  },
  {
    title: "Calculadora de 4x1000",
    subtitle: "🏦 Descubre cuánto pagas en 4x1000",
    icon: "/icons/cdt.svg",
    href: "calculadoras/4x1000",
  },
  {
    title: "Conversor de Dolares",
    subtitle: "🔄 Calcula el cambio actual USD-COP",
    icon: "/icons/cdt.svg",
    href: "calculadoras/conversor-dolares",
  },
  {
    title: "Calculadora de Prima y Cesantías",
    subtitle: "💼 Liquida prima, cesantías e intereses",
    icon: "/icons/calculadora.svg",
    href: "calculadoras/calculadora-de-prima-y-cesantias",
  },
  {
    title: "Comprar vs. Arrendar Vivienda",
    subtitle: "🏡 ¿Conviene comprar o arrendar hoy?",
    icon: "/icons/cdt.svg",
    href: "calculadoras/comprar-o-arrendar-vivienda",
  },
  {
    title: "Retención y Salario Neto 2026",
    subtitle: "🧾 Calcula Art. 383 ET e Integral",
    icon: "/icons/calculadora.svg",
    href: "calculadoras/calculadora-retencion-y-salario",
  },
  {
    title: "Tarifa Freelance y PILA 40%",
    subtitle: "🧑‍💻 Liquida IBC, ARL y tarifa/hora",
    icon: "/icons/calculadora.svg",
    href: "calculadoras/tarifa-freelance-independientes",
  },
  {
    title: "Topes Declarar Renta DIAN",
    subtitle: "🧾 Valida patrimonio, ingresos y UVT",
    icon: "/icons/calculadora.svg",
    href: "calculadoras/topes-declarar-renta",
  },
  {
    title: "Liquidación Laboral CST 2026",
    subtitle: "💼 Prima, cesantías e indemnización",
    icon: "/icons/calculadora.svg",
    href: "calculadoras/liquidacion-laboral-colombia",
  },
  {
    title: "Pensión Colpensiones vs. RAIS",
    subtitle: "📈 Compara mesada y pilar 2,3 SMMLV",
    icon: "/icons/cdt.svg",
    href: "calculadoras/pension-colpensiones-vs-rais",
  },
  {
    title: "Gastos Notariales y Escritura",
    subtitle: "🏡 Calcula notaría, registro y subsidio",
    icon: "/icons/cdt.svg",
    href: "calculadoras/gastos-notariales-y-escrituracion",
  },
  {
    title: "Presupuesto Quincenal 50/30/20",
    subtitle: "💰 Reparte tu sueldo en cajitas EA",
    icon: "/icons/calculadora.svg",
    href: "calculadoras/presupuesto-50-30-20-colombia",
  },
  {
    title: "Compra de Vehículo Colombia",
    subtitle: "🚗 Crédito vs. contado, SOAT y seguro",
    icon: "/icons/calculadora.svg",
    href: "calculadoras/compra-vehiculo-colombia",
  },
  {
    title: "Inversión ETFs y S&P 500 (TRM)",
    subtitle: "🌎 MGC Colombia vs. bróker en USD",
    icon: "/icons/cdt.svg",
    href: "calculadoras/inversion-etfs-colombia",
  },
  {
    title: "Compra de Cartera Colombia",
    subtitle: "💳 Unifica deudas, seguros y Avalancha",
    icon: "/icons/credito.svg",
    href: "calculadoras/compra-de-cartera-colombia",
  },
  {
    title: "CDT Escalera (90/180/360d)",
    subtitle: "🪜 Liquidez trimestral + cajita EA",
    icon: "/icons/cdt.svg",
    href: "calculadoras/cdt-escalera-colombia",
  },
  {
    title: "FPV vs. AFC vs. ETF Directo",
    subtitle: "🧾 Tope 1.340 UVT vs. comisiones",
    icon: "/icons/cdt.svg",
    href: "calculadoras/fpv-vs-afc-vs-etf-colombia",
  },
  {
    title: "Costo Real Tarjeta y Avances",
    subtitle: "💳 Cuotas, usura SFC vs. libre inversión",
    icon: "/icons/credito.svg",
    href: "calculadoras/costo-real-tarjeta-credito-colombia",
  },
  {
    title: "Abonos Extra a Hipoteca",
    subtitle: "🏡 Reduce años y seguros en Pesos/UVR",
    icon: "/icons/cdt.svg",
    href: "calculadoras/abonos-extra-hipoteca-colombia",
  },
  {
    title: "Ganancia Ocasional Colombia",
    subtitle: "🧾 Retención 1%, 15% y Art. 311-1 ET",
    icon: "/icons/calculadora.svg",
    href: "calculadoras/ganancia-ocasional-e-inmuebles-colombia",
  },
  {
    title: "Libertad Financiera (FIRE 4%)",
    subtitle: "🔥 Meta ajustada por IPC, SWR y TRM",
    icon: "/icons/cdt.svg",
    href: "calculadoras/libertad-financiera-colombia",
  },
  {
    title: "Inmueble: Arriendo vs. Airbnb",
    subtitle: "🏢 Cap Rate neto y Cash-on-Cash vs. EA",
    icon: "/icons/cdt.svg",
    href: "calculadoras/inversion-inmueble-arriendo-vs-renta-corta",
  },
  {
    title: "Régimen Simple vs. Ordinario",
    subtitle: "🧾 Tarifas RST, 0,5% pagos y retenciones",
    icon: "/icons/calculadora.svg",
    href: "calculadoras/regimen-simple-vs-ordinario-colombia",
  },
  {
    title: "Fondo Educación (USD vs. COP)",
    subtitle: "🎓 Inflación educativa, TRM, CDT y ETF",
    icon: "/icons/cdt.svg",
    href: "calculadoras/fondo-educacion-universitaria-colombia",
  },
  {
    title: "Remesas Freelancers (USD a COP)",
    subtitle: "🌎 Global66, Wise, Payoneer y SWIFT",
    icon: "/icons/dolar.svg",
    href: "calculadoras/remesas-pagos-freelancers-colombia",
  },
  {
    title: "Seguro con Ahorro vs. Inversión",
    subtitle: "🛡️ Término + ETFs/CDT vs. póliza dotal",
    icon: "/icons/cdt.svg",
    href: "calculadoras/seguro-vida-ahorro-vs-inversion-colombia",
  },
  {
    title: "ICETEX vs. Crédito Bancario",
    subtitle: "🎓 Tasa IPC, gracia y abonos a capital",
    icon: "/icons/credito.svg",
    href: "calculadoras/credito-educativo-icetex-vs-banco",
  },
  {
    title: "Costo Empleado vs. Servicios",
    subtitle: "💼 Nómina 2026 (Art. 114-1) vs. honorarios",
    icon: "/icons/calculadora.svg",
    href: "calculadoras/costo-empleado-vs-prestacion-servicios",
  },
  {
    title: "Crédito Dólares vs. Pesos",
    subtitle: "💵 Riesgo TRM, equilibrio y estrés FX",
    icon: "/icons/dolar.svg",
    href: "calculadoras/credito-dolares-vs-pesos-colombia",
  },
  {
    title: "Impuesto a Dividendos",
    subtitle: "🧾 Ley 2277: 1.090 UVT, 15% y 19%",
    icon: "/icons/calculadora.svg",
    href: "calculadoras/impuesto-dividendos-colombia",
  },
  {
    title: "Factoring vs. Rotativo PYME",
    subtitle: "💼 TEA real factura, IVA y pronto pago",
    icon: "/icons/credito.svg",
    href: "calculadoras/factoring-vs-credito-rotativo-colombia",
  },
  {
    title: "Arriendo con IPC (Ley 820)",
    subtitle: "🏠 Tope legal DANE, 1% y mudanza",
    icon: "/icons/calculadora.svg",
    href: "calculadoras/incremento-arriendo-ipc-colombia",
  },
  {
    title: "Leasing y Renting Vehicular",
    subtitle: "🚗 Escudo fiscal SAS vs. crédito/contado",
    icon: "/icons/credito.svg",
    href: "calculadoras/leasing-renting-vehicular-colombia",
  },
  {
    title: "Cesantías y Retiro Parcial",
    subtitle: "🏦 Corto vs. Largo Plazo e intereses 12%",
    icon: "/assets/calculadoras/calculadoraDeAhorro.png",
    href: "calculadoras/cesantias-intereses-retiro-colombia",
  },
];

// Carrusel infinito animado solo con CSS (.animate-marquee): antes se hacía
// setState en cada frame, lo que re-renderizaba React 60 veces por segundo.
// Se pausa con hover/foco; con "reducir movimiento" queda como scroll manual.
export default function InfiniteSlider() {
  return (
    <div className="w-full py-6 overflow-hidden motion-reduce:overflow-x-auto">
      {/* Separación con pr-4 en cada tarjeta (no gap) para que -50% caiga
          exacto al inicio de la segunda copia y el bucle no "salte". */}
      <div className="flex w-max animate-marquee">
        {[...items, ...items].map((item, index) => (
          <Link
            href={"/" + item.href}
            key={index}
            className="shrink-0 pr-4"
            aria-hidden={index >= items.length ? true : undefined}
            tabIndex={index >= items.length ? -1 : undefined}
          >
            <div className="flex items-center justify-between border border-secondary rounded-xl h-20 lg:h-auto px-4 py-3 gap-4 w-[300px] sm:w-[350px] flex-shrink-0 bg-white shadow-sm hover:scale-105 transition-all">
              <div className="flex items-center gap-3">
                <div>
                  <h2 className="font-semibold font-agrandir">{item.title}</h2>
                  <p className="font-canva-sans text-xs sm:text-sm text-gray-600">
                    {item.subtitle}
                  </p>
                </div>
              </div>
              <div className="bg-secondary p-2 rounded-full">
                <ChevronRight className="text-white" size={20} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
