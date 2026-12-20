import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import Tag from "@/components/CommonComponents/Tag";
import VehiclePurchaseCalculator from "@/components/CommonComponents/VehiclePurchaseCalculator";
import { CALCULATOR_FAQS } from "@/lib/calculatorFaqs";
import {
  fetchBlogsPreviewSafe,
  resolveCalculatorGuides,
} from "@/lib/calculatorGuides";
import type { ProfitabilityRatesMap } from "@/lib/profitabilityRanking";
import { profitabilityQuery } from "@/lib/queries";
import { client } from "@/lib/sanity";
import { buildCalculatorJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title:
    "Simulador Compra de Vehículo en Colombia (Crédito vs. Contado) 2026 | Monopolombiano",
  description:
    "Calcula el costo real mensual y a 5 años de comprar carro o moto en Colombia: crédito vehicular vs. contado, SOAT, seguro todo riesgo, impuesto vehicular, depreciación y costo de oportunidad en cuentas EA.",
  keywords: [
    "simulador credito vehiculo colombia",
    "comprar carro credito o contado colombia",
    "cuanto cuesta mantener un carro en colombia",
    "calculadora soat seguro todo riesgo impuesto vehicular",
    "costo real tener moto o carro colombia",
    "credito automotriz tasa ea colombia",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Simulador Compra de Vehículo en Colombia (Crédito vs. Contado) | Monopolombiano",
    description:
      "Compara comprar carro o moto a crédito vs. de contado incluyendo SOAT, todo riesgo, impuesto, gasolina, depreciación y costo de oportunidad.",
    url: "https://monopolombiano.com/calculadoras/compra-vehiculo-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Simulador de Compra de Vehículo en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/compra-vehiculo-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Simulador Compra de Vehículo Colombia (Crédito vs. Contado)",
    description:
      "Calcula cuota, SOAT, todo riesgo, impuesto, depreciación y costo de oportunidad antes de comprar carro o moto.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "El error más común: mirar solo la cuota del crédito",
    description:
      "Además de la cuota mensual del banco, tener carro o moto en Colombia exige sumar SOAT, seguro todo riesgo (obligatorio si queda pignorado), impuesto vehicular anual, mantenimiento, tecnomecánica, parqueadero, gasolina y pérdida por depreciación.",
  },
  {
    title: "¿Cuándo gana financiar frente a pagar de contado?",
    description:
      "Con tasas comerciales habituales (15%–22% EA), pagar de contado ahorra millones frente a un crédito. Solo si accedes a una tasa promocional subsidiada por debajo del rendimiento neto de tu cuenta remunerada (~8%–10% EA tras retención del 7%) puede convenir financiar e invertir la liquidez.",
  },
  {
    title: "Tarifas de impuesto vehicular departamental en Colombia",
    description:
      "El impuesto sobre vehículos automotores se liquida anualmente en rangos del 1,5%, 2,5% y 3,5% según el avalúo comercial del Ministerio de Transporte. Las motocicletas de hasta 125 cc están exentas del impuesto departamental (solo pagan derechos de semaforización según municipio).",
  },
  {
    title: "La regla del 20% para proteger tu flujo de caja",
    description:
      "Procura que la suma de la cuota del crédito más seguro todo riesgo, SOAT prorrateado, impuesto, mantenimiento y gasolina/parqueadero no supere el 20% de tus ingresos netos mensuales.",
  },
  { title: "", description: "" },
];

async function fetchProfitabilitySafe(): Promise<Partial<ProfitabilityRatesMap> | null> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) return null;
  try {
    const data = await client.fetch<Partial<ProfitabilityRatesMap>>(
      profitabilityQuery,
      {},
      { next: { tags: ["profitability", "global-data"] } },
    );
    return data ?? null;
  } catch {
    return null;
  }
}

export default async function Page() {
  const [blogs, profitability] = await Promise.all([
    fetchBlogsPreviewSafe(),
    fetchProfitabilitySafe(),
  ]);
  const guides = resolveCalculatorGuides("compra-vehiculo-colombia", blogs);
  const faqs = CALCULATOR_FAQS["compra-vehiculo-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Simulador de Compra de Vehículo en Colombia (Crédito vs. Contado)",
          description:
            "Calcula el costo real mensual y multianual de comprar carro o moto en Colombia incluyendo crédito vehicular, SOAT, seguro todo riesgo, impuesto, mantenimiento y costo de oportunidad.",
          slug: "compra-vehiculo-colombia",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            SIMULADOR DE COMPRA DE{" "}
            <span className="text-primary">VEHÍCULO EN COLOMBIA</span>
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Compara <strong>crédito vehicular vs. pago de contado</strong>{" "}
            sumando SOAT, seguro todo riesgo, impuesto, mantenimiento,
            depreciación y el{" "}
            <strong>costo de oportunidad en cuentas EA</strong>.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <VehiclePurchaseCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="compra-vehiculo" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="compra-vehiculo-colombia"
        guides={guides}
      />
    </div>
  );
}
