import Simulators from "@/components/Simulators/Simulators";
import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorCards from "@/components/CommonComponents/Cards/CalculatorCards";
import JsonLd from "@/components/CommonComponents/JsonLd";
import { formatRentabilidadCardInterest } from "@/lib/profitabilityCopy";
import { BANK_DIRECTORY, type ProfitabilityRatesMap } from "@/lib/profitabilityRanking";
import { profitabilityQuery } from "@/lib/queries";
import { client } from "@/lib/sanity";
import { buildCollectionPageJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "Calculadoras Financieras en Línea | Monopolombiano",
  description:
    "Accede a todas nuestras calculadoras financieras en línea. Calcula tu ahorro, inversión, crédito, leasing, 4x1000, conversión de dólares y más. Herramientas diseñadas para Colombia que te ayudan a tomar mejores decisiones con tu dinero.",
  keywords: [
    "calculadoras financieras",
    "calculadora de ahorro",
    "simulador de inversión",
    "calculadora de crédito",
    "simulador de leasing y vivienda",
    "calculadora 4x1000",
    "conversor de dólares",
    "comparador de tarjetas",
    "calculadoras Colombia",
    "herramientas financieras online",
    "planificación financiera personal",
    "tasa de interés Colombia",
  ],
  openGraph: {
    title: "Calculadoras Financieras en Línea | Monopolombiano",
    description:
      "Haz tus cuentas con nuestras calculadoras financieras diseñadas para Colombia. Calcula ahorro, inversión, crédito, 4x1000, dólar-peso y más en segundos.",
    url: "https://monopolombiano.com/calculadoras",
    siteName: "Monopolombiano",
    locale: "es_CO",
    type: "website",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadoras Financieras Monopolombiano",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Calculadoras Financieras en Línea | Monopolombiano",
    description:
      "Explora nuestras calculadoras financieras para Colombia: ahorro, inversión, crédito, leasing, 4x1000, dólar y más. Herramientas gratuitas para tu bolsillo.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
  alternates: {
    canonical: "https://monopolombiano.com/calculadoras",
  },
};

const subcategories = [
  {
    label: "Calculadoras de rentabilidad",
    href: "/calculadoras/calculadora-de-rentabilidad",
    description:
      "Compara cuánto ganarías con tu ahorro en distintos bancos y descubre cuál ofrece la mejor rentabilidad para tu dinero.",
    icon: "/assets/calculadoras/calculadoraDeRentabilidad.png",
    buttonText: "Calcular",
  },
  {
    label: "Calculadora de crédito",
    href: "/calculadoras/calculadora-de-credito",
    description:
      "Simula tus cuotas y conoce cuánto pagarás por tu crédito o tarjeta. Compara plazos, tasas e intereses para elegir la opción más conveniente.",
    icon: "/assets/calculadoras/calculadoraDeCredito.png",
    buttonText: "Calcular",
  },
  {
    label: "Calculadora de ahorro",
    href: "/calculadoras/calculadora-de-ahorro",
    description:
      "Proyecta cuánto crecerá tu dinero con el tiempo. Ingresa tu ahorro inicial, aportes y tasa de interés para ver cómo el interés compuesto impulsa tus metas financieras.",
    icon: "/assets/calculadoras/calculadoraDeAhorro.png",
    buttonText: "Ahorrar",
  },
  {
    label: "Simulador de inversión",
    href: "/calculadoras/simulador-de-inversion",
    description:
      "Estima cuánto crecerá tu inversión con el tiempo. Ingresa tus aportes, tasa y plazo para ver cómo el interés compuesto hace crecer tu capital.",
    icon: "/assets/calculadoras/simuladorDeInversion.png",
    buttonText: "Simular",
  },
  {
    label: "Comparador de tarjetas",
    href: "/calculadoras/comparador-de-tarjetas",
    description:
      "Compara tarjetas bancarias y elige la que mejor se adapte a ti. Analiza comisiones, beneficios y valoraciones para tomar decisiones más acertadas.",
    icon: "/assets/calculadoras/comparadorDeTarjetas.png",
    buttonText: "Comparar",
  },
  {
    label: "Simulador de leasing y vivienda",
    href: "/calculadoras/simulador-de-leasing-y-vivienda",
    description:
      "Simula tu crédito o leasing de vivienda y conoce tus cuotas, intereses y pagos mensuales. Visualiza cómo evoluciona tu deuda y planifica mejor tu compra.",
    icon: "/assets/calculadoras/simuladorDeLeasingYVivienda.png",
    buttonText: "Simular",
  },
  {
    label: "Calculadora 4X1000",
    href: "/calculadoras/4x1000",
    description:
      "Calcula fácilmente cuánto pagas por el 4x1000 en tus transacciones. Ingresa el monto y conoce el valor exacto del impuesto que descuentan tus bancos.",
    icon: "/assets/calculadoras/calculadora4x1000.png",
    buttonText: "Calcular",
  },
  {
    label: "Conversor de dolares",
    href: "/calculadoras/conversor-dolares",
    description:
      "Convierte dólares a pesos colombianos al instante con la tasa de cambio actual. Ideal para compras, viajes o transacciones internacionales.",
    icon: "/assets/calculadoras/conversorDeDolares.png",
    buttonText: "Convertir",
  },
  {
    label: "Calculadora de Prima y Cesantías",
    href: "/calculadoras/calculadora-de-prima-y-cesantias",
    description:
      "Liquida gratis tu prima de junio o diciembre, cesantías e intereses del 12% en Colombia con auxilio de transporte 2026 y proyecta cuánto rinde en tu cuenta.",
    icon: "/assets/calculadoras/calculadoraDeAhorro.png",
    buttonText: "Liquidar",
  },
  {
    label: "Comprar vs. Arrendar Vivienda",
    href: "/calculadoras/comprar-o-arrendar-vivienda",
    description:
      "Compara tu patrimonio neto a 5, 10 o 15 años entre comprar inmueble con crédito/leasing en Colombia o arrendar e invertir la cuota inicial en cuentas EA.",
    icon: "/assets/calculadoras/simuladorDeLeasingYVivienda.png",
    buttonText: "Comparar",
  },
  {
    label: "Retención y Salario Integral",
    href: "/calculadoras/calculadora-retencion-y-salario",
    description:
      "Calcula gratis tu salario neto 2026 (UVT $52.374), aportes de salud, pensión, FSP y retención Art. 383 ET, y compara salario ordinario vs. integral.",
    icon: "/assets/calculadoras/calculadora4x1000.png",
    buttonText: "Calcular",
  },
  {
    label: "Tarifa Freelance y PILA",
    href: "/calculadoras/tarifa-freelance-independientes",
    description:
      "Liquida PILA al 40% de IBC (salud, pensión, ARL y FSP), compara retención Art. 383 vs. 10%/11% y calcula tu tarifa mínima mensual o por hora.",
    icon: "/assets/calculadoras/calculadoraDeCredito.png",
    buttonText: "Calcular",
  },
  {
    label: "Topes Declarar Renta (UVT)",
    href: "/calculadoras/topes-declarar-renta",
    description:
      "Verifica en segundos si superas alguno de los 5 topes DIAN en UVT (4.500 UVT patrimonio y 1.400 UVT ingresos, tarjeta, compras o consignaciones).",
    icon: "/assets/calculadoras/calculadora4x1000.png",
    buttonText: "Verificar",
  },
  {
    label: "Liquidación Laboral Colombia",
    href: "/calculadoras/liquidacion-laboral-colombia",
    description:
      "Calcula salario pendiente, prima, cesantías, intereses del 12%, vacaciones e indemnización Art. 64 CST por despido, renuncia o mutuo acuerdo.",
    icon: "/assets/calculadoras/calculadoraDeAhorro.png",
    buttonText: "Liquidar",
  },
  {
    label: "Pensión Colpensiones vs. RAIS",
    href: "/calculadoras/pension-colpensiones-vs-rais",
    description:
      "Compara tu mesada estimada en Colpensiones, Fondo Privado (RAIS) y el esquema de 2,3 SMMLV, y calcula cuánto ahorrar para cerrar tu brecha.",
    icon: "/assets/calculadoras/simuladorDeInversion.png",
    buttonText: "Comparar",
  },
  {
    label: "Gastos Notariales y Escrituración",
    href: "/calculadoras/gastos-notariales-y-escrituracion",
    description:
      "Calcula notaría, beneficencia (boleta fiscal), registro ORIP, avalúo, estudio de títulos y cuota inicial neta con subsidio o cesantías VIS/No VIS.",
    icon: "/assets/calculadoras/simuladorDeLeasingYVivienda.png",
    buttonText: "Calcular",
  },
  {
    label: "Presupuesto Quincenal 50/30/20",
    href: "/calculadoras/presupuesto-50-30-20-colombia",
    description:
      "Divide tu ingreso quincenal o mensual entre necesidades, estilo de vida y ahorro/deudas, detecta fugas y proyecta tus cajitas en cuentas EA.",
    icon: "/assets/calculadoras/calculadoraDeAhorro.png",
    buttonText: "Organizar",
  },
  {
    label: "Compra de Vehículo (Crédito vs. Contado)",
    href: "/calculadoras/compra-vehiculo-colombia",
    description:
      "Calcula el costo real de comprar carro o moto en Colombia: cuota, SOAT, seguro todo riesgo, impuesto vehicular, depreciación y costo de oportunidad.",
    icon: "/assets/calculadoras/calculadoraDeCredito.png",
    buttonText: "Simular",
  },
  {
    label: "Inversión en ETFs y S&P 500 (TRM)",
    href: "/calculadoras/inversion-etfs-colombia",
    description:
      "Compara invertir en ETFs internacionales por MGC Colombia (Art. 36-1 ET) vs. bróker en USD ajustando TRM, dividendos e inflación.",
    icon: "/assets/calculadoras/simuladorDeInversion.png",
    buttonText: "Proyectar",
  },
  {
    label: "Compra de Cartera y Deudas",
    href: "/calculadoras/compra-de-cartera-colombia",
    description:
      "Compara consolidar hasta 5 tarjetas o créditos frente a seguir por separado o aplicar Avalancha, incluyendo seguros y cuotas de manejo.",
    icon: "/assets/calculadoras/calculadoraDeCredito.png",
    buttonText: "Comparar",
  },
  {
    label: "CDT Escalera (90/180/360 días)",
    href: "/calculadoras/cdt-escalera-colombia",
    description:
      "Combina cajita remunerada EA en vivo con CDTs a 90, 180 y 360 días para obtener liquidez trimestral, retención del 4% y alerta Fogafín.",
    icon: "/assets/calculadoras/calculadoraDeRentabilidad.png",
    buttonText: "Simular",
  },
  {
    label: "FPV vs. Cuenta AFC vs. ETF Directo",
    href: "/calculadoras/fpv-vs-afc-vs-etf-colombia",
    description:
      "Mide tu ahorro en retención en la fuente (Ley 2277, tope 1.340 UVT) frente a comisiones en FPV, AFC para vivienda e inversión directa en ETFs.",
    icon: "/assets/calculadoras/simuladorDeInversion.png",
    buttonText: "Comparar",
  },
  {
    label: "Costo Real Tarjeta (Cuotas vs. Avance)",
    href: "/calculadoras/costo-real-tarjeta-credito-colombia",
    description:
      "Calcula el costo total y TEA real todo incluido de diferir a 6–36 cuotas o hacer avances (interés día 1, cuota de manejo y usura) vs. libre inversión.",
    icon: "/assets/calculadoras/comparadorDeTarjetas.png",
    buttonText: "Simular",
  },
  {
    label: "Abonos Extra a Hipoteca / Leasing",
    href: "/calculadoras/abonos-extra-hipoteca-colombia",
    description:
      "Simula reducir plazo vs. reducir cuota en créditos de vivienda en Pesos y UVR con abonos mensuales o prima/cesantías frente a una cuenta EA.",
    icon: "/assets/calculadoras/simuladorDeLeasingYVivienda.png",
    buttonText: "Simular",
  },
  {
    label: "Ganancia Ocasional e Inmuebles",
    href: "/calculadoras/ganancia-ocasional-e-inmuebles-colombia",
    description:
      "Calcula retención notarial del 1%, tarifa del 15% de ganancia ocasional, exención Art. 311-1 ET (5.000 UVT) y Art. 36-1 ET en Colombia.",
    icon: "/assets/calculadoras/calculadora4x1000.png",
    buttonText: "Calcular",
  },
  {
    label: "Libertad Financiera (Regla 4%)",
    href: "/calculadoras/libertad-financiera-colombia",
    description:
      "Estima tu Número FIRE en COP y USD, retiro seguro (3,5%–4,5%) ajustado por IPC, impuestos y pensión parcial frente a cuentas EA.",
    icon: "/assets/calculadoras/simuladorDeInversion.png",
    buttonText: "Calcular",
  },
  {
    label: "Inversión Inmueble: Arriendo vs. Renta Corta",
    href: "/calculadoras/inversion-inmueble-arriendo-vs-renta-corta",
    description:
      "Calcula Cap Rate neto, Cash-on-Cash, ocupación de equilibrio en Airbnb/Booking y patrimonio a 10 años frente a cuenta EA y CDT.",
    icon: "/assets/calculadoras/simuladorDeLeasingYVivienda.png",
    buttonText: "Simular",
  },
  {
    label: "Régimen Simple (RST) vs. Ordinario",
    href: "/calculadoras/regimen-simple-vs-ordinario-colombia",
    description:
      "Compara impuesto anual, ICA consolidado, retenciones, anticipos bimestrales y descuentos (0,5% pagos electrónicos / pensión) para PN y SAS.",
    icon: "/assets/calculadoras/calculadora4x1000.png",
    buttonText: "Comparar",
  },
  {
    label: "Fondo de Educación y Metas USD vs. COP",
    href: "/calculadoras/fondo-educacion-universitaria-colombia",
    description:
      "Proyecta el costo futuro de universidad o posgrado ajustado por inflación educativa y TRM comparando Cuenta EA, CDT, ETFs y seguro prepagado.",
    icon: "/assets/calculadoras/calculadoraDeAhorro.png",
    buttonText: "Proyectar",
  },
  {
    label: "Remesas y Pagos Freelancers (USD a COP)",
    href: "/calculadoras/remesas-pagos-freelancers-colombia",
    description:
      "Compara cuánto COP neto recibes entre Global66, Wise, Payoneer y giro SWIFT bancario descontando spread sobre TRM, comisiones y 4x1000 (350 UVT).",
    icon: "/assets/calculadoras/conversorDeDolares.png",
    buttonText: "Comparar",
  },
  {
    label: "Seguro de Vida con Ahorro vs. Inversión",
    href: "/calculadoras/seguro-vida-ahorro-vs-inversion-colombia",
    description:
      "Evalúa comisiones anuales, rescate anticipado y patrimonio real entre un seguro dotal y separar seguro a término + ETFs (MGC), CDT o Cuenta EA.",
    icon: "/assets/calculadoras/simuladorDeInversion.png",
    buttonText: "Comparar",
  },
  {
    label: "Crédito Educativo ICETEX vs. Banco",
    href: "/calculadoras/credito-educativo-icetex-vs-banco",
    description:
      "Compara tasa IPC + spread, período de gracia, capitalización en época de estudios y abonos extra a capital entre ICETEX, crédito bancario y libre inversión.",
    icon: "/assets/calculadoras/calculadoraDeCredito.png",
    buttonText: "Simular",
  },
  {
    label: "Costo Empleado vs. Prestación de Servicios",
    href: "/calculadoras/costo-empleado-vs-prestacion-servicios",
    description:
      "Calcula el costo real de nómina (salud, pensión 12%, ARL, Caja, SENA/ICBF con Art. 114-1 ET, prima, cesantías y vacaciones) frente a honorarios.",
    icon: "/assets/calculadoras/calculadora4x1000.png",
    buttonText: "Calcular",
  },
  {
    label: "Crédito en Dólares (USD) vs. Pesos (COP)",
    href: "/calculadoras/credito-dolares-vs-pesos-colombia",
    description:
      "Evalúa si una tasa baja en dólares compensa la devaluación de la TRM, el spread cambiario y el 4x1000 frente a tasa fija en pesos.",
    icon: "/assets/calculadoras/conversorDeDolares.png",
    buttonText: "Simular",
  },
  {
    label: "Impuesto y Retención por Dividendos",
    href: "/calculadoras/impuesto-dividendos-colombia",
    description:
      "Calcula retención del 15% (>1.090 UVT), impuesto marginal Art. 241 ET, descuento del 19% (Art. 254-1) y neto en bolsillo bajo la Ley 2277.",
    icon: "/assets/calculadoras/calculadora4x1000.png",
    buttonText: "Calcular",
  },
  {
    label: "Factoring vs. Crédito Rotativo PYME",
    href: "/calculadoras/factoring-vs-credito-rotativo-colombia",
    description:
      "Compara la TEA real de descontar facturas electrónicas (tasa MV, anticipo, comisión, IVA y 4x1000) frente a crédito rotativo y caja propia EA.",
    icon: "/assets/calculadoras/calculadoraDeCredito.png",
    buttonText: "Simular",
  },
  {
    label: "Incremento de Arriendo con IPC (Ley 820)",
    href: "/calculadoras/incremento-arriendo-ipc-colombia",
    description:
      "Verifica el alza máxima legal del canon con IPC DANE, regla de 12 meses y tope del 1% comercial (Art. 18) para negociar o decidir si mudarte.",
    icon: "/assets/calculadoras/simuladorDeLeasingYVivienda.png",
    buttonText: "Calcular",
  },
  {
    label: "Leasing y Renting Vehicular vs. Compra",
    href: "/calculadoras/leasing-renting-vehicular-colombia",
    description:
      "Compara contado, crédito, leasing financiero con opción de compra y renting todo incluido con escudo fiscal SAS, IVA y cuenta EA.",
    icon: "/assets/calculadoras/calculadoraDeCredito.png",
    buttonText: "Simular",
  },
  {
    label: "Cesantías, Intereses y Retiro Parcial",
    href: "/calculadoras/cesantias-intereses-retiro-colombia",
    description:
      "Liquida cesantías (14 feb) e intereses 12% (31 ene) y compara retirar para vivienda/estudio vs. mantener en Portafolio Corto o Largo Plazo.",
    icon: "/assets/calculadoras/calculadoraDeAhorro.png",
    buttonText: "Calcular",
  },
];

async function fetchProfitabilitySafe(): Promise<Partial<ProfitabilityRatesMap> | null> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) return null;
  try {
    return await client.fetch(
      profitabilityQuery,
      {},
      { next: { tags: ["profitability"] } },
    );
  } catch (error) {
    console.error("Error cargando tasas de rentabilidad para /calculadoras:", error);
    return null;
  }
}

const Page = async () => {
  const profitability = await fetchProfitabilitySafe();
  return (
    <>
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: "Calculadoras Financieras en Línea",
          description:
            "Herramientas financieras gratuitas para Colombia: rentabilidad bancaria, crédito, ahorro, inversión, comparador de tarjetas, leasing y vivienda, 4x1000 y dólar TRM.",
          path: "/calculadoras",
          items: subcategories.map((item) => ({
            name: item.label,
            url: item.href,
            description: item.description,
          })),
        })}
      />
      <div className="container mx-auto flex flex-col gap-16">
        <h1 className="text-center font-agrandir text-secondary font-bold text-2xl lg:text-4xl 2xl:text-6xl">
          Calculadoras
        </h1>
        <p className="text-center font-canva-sans text-tertiary text-lg lg:text-lg 2xl:text-3xl">
          Haz tus cuentas con nuestras calculadoras financieras en línea,
          diseñadas especialmente para Colombia. Calcula cuánto puedes ahorrar
          cada mes, los intereses de tus créditos, el impuesto del 4x1000, la
          rentabilidad de tus inversiones o convierte dólares a pesos
          colombianos al instante. Estas herramientas te ayudarán a planear
          mejor tu dinero y tomar decisiones financieras informadas sin
          complicaciones.
          <br />
          <br />
          <span className="font-bold">Herramientas disponibles: </span>
          calculadora de ahorro, inversión, intereses, 4x1000, dólar-peso, y
          mucho más.
        </p>
        <div className="rounded-2xl border border-secondary/20 bg-primary-foreground px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="font-canva-sans text-sm md:text-base text-tertiary">
            <strong className="text-secondary font-agrandir">
              ¿No sabes por cuál calculadora empezar?
            </strong>{" "}
            Explora nuestras 24 herramientas organizadas por meta financiera o accede a plantillas PRO en Excel y Sheets.
          </p>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/guias"
              className="rounded-xl bg-primary px-4 py-2 text-xs md:text-sm font-agrandir font-bold text-secondary hover:bg-primary/90 transition-colors"
            >
              Ver Guías por Meta
            </Link>
            <Link
              href="/recursos"
              className="rounded-xl bg-secondary px-4 py-2 text-xs md:text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
            >
              Plantillas PRO
            </Link>
          </div>
        </div>
        <CalculatorCards subcategories={subcategories} />

        {/* Directorio rápido de las 7 calculadoras bancarias con tasa EA */}
        <section
          id="bancos-tasas-ea"
          aria-labelledby="bancos-tasas-ea-titulo"
          className="rounded-3xl border border-secondary/20 bg-white p-5 md:p-7 shadow-sm space-y-4"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <h2
                id="bancos-tasas-ea-titulo"
                className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
              >
                Simuladores por banco en Colombia (Tasas EA reales)
              </h2>
              <p className="font-canva-sans text-xs md:text-sm text-tertiary/80">
                Entra directo a la calculadora de cada entidad para proyectar rendimientos netos con retención del 7%.
              </p>
            </div>
            <Link
              href="/calculadoras/calculadora-de-rentabilidad"
              className="text-xs md:text-sm font-agrandir font-bold text-secondary hover:underline shrink-0"
            >
              Ver ranking neto completo →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
            {BANK_DIRECTORY.map((bank) => {
              const rateLabel = formatRentabilidadCardInterest(profitability?.[bank.key]);
              return (
                <Link
                  key={bank.key}
                  href={bank.href}
                  className="rounded-2xl border border-secondary/15 bg-primary-foreground p-3 flex flex-col gap-1 hover:border-secondary hover:bg-primary/20 transition-colors"
                >
                  <span className="font-agrandir font-bold text-sm text-secondary">
                    {bank.label}
                  </span>
                  <span className="font-canva-sans text-xs text-tertiary/85">
                    {rateLabel ? `${rateLabel}% EA` : "Simular tasa"}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />
        <div className="w-full shadow-2xl rounded-xl p-6 bg-tertiary-foreground my-6">
          <Simulators />
        </div>
      </div>
    </>
  );
};

export default Page;
