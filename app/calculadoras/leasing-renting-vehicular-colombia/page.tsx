import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import Tag from "@/components/CommonComponents/Tag";
import VehicleLeasingRentingCalculator from "@/components/CommonComponents/VehicleLeasingRentingCalculator";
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
    "Simulador de Leasing Financiero y Renting Vehicular vs. Compra Directa en Colombia | Monopolombiano",
  description:
    "Compara compra de contado, crédito vehicular, leasing financiero con opción de compra y renting todo incluido en Colombia con escudo fiscal de renta, IVA y costo de oportunidad en cuenta EA.",
  keywords: [
    "simulador leasing vehicular vs renting colombia",
    "renting vs credito vehicular colombia",
    "leasing financiero carro empresa sas impuestos colombia",
    "calculadora renting carros colombia iva renta",
    "comprar carro contado o renting colombia",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Simulador de Leasing Financiero y Renting Vehicular vs. Compra | Monopolombiano",
    description:
      "Evalúa flujo de caja, escudo fiscal en renta, IVA 19%, SOAT/seguros y valor residual antes de elegir entre renting, leasing, crédito o contado.",
    url: "https://monopolombiano.com/calculadoras/leasing-renting-vehicular-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Simulador de Leasing Financiero y Renting Vehicular en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/leasing-renting-vehicular-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Leasing Financiero y Renting Vehicular vs. Compra en Colombia",
    description:
      "Calcula el costo económico real de tener carro por renting, leasing, crédito o contado en Colombia.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "Diferencia clave entre Leasing Financiero y Renting Vehicular en Colombia",
    description:
      "En el leasing financiero financias el carro con una entidad bancaria, pagas seguros y mantenimiento aparte y tienes una opción de compra final (1% a 10%) para quedarte con el activo. En el renting (arrendamiento operativo) pagas un canon mensual todo incluido y devuelves el vehículo al final.",
  },
  {
    title: "¿Por qué una empresa SAS o independiente ahorra impuestos con Renting o Leasing?",
    description:
      "Cuando el vehículo se usa para la actividad productora de renta (Art. 107 ET), el canon operativo de renting es 100% deducible en renta, y en crédito o leasing se deducen intereses, depreciación fiscal (hasta 20% anual, Art. 137 ET) y gastos de mantenimiento y seguros.",
  },
  {
    title: "El costo invisible de comprar carro de contado en Colombia",
    description:
      "Pagar $120 millones de contado evita intereses bancarios, pero inmoviliza un capital que en una cuenta remunerada EA en Colombia podría generar decenas de millones en rendimientos netos durante 4 años mientras el vehículo se deprecia.",
  },
  {
    title: "Cuándo conviene más Leasing con opción del 1% o Crédito vs. Renting",
    description:
      "Para personas naturales que no pueden deducir el canon en renta ni descontar el IVA del 19%, conservar el vehículo al final suele compensar el mantenimiento. En cambio, para flotas SAS o empresas que priorizan liquidez y cero riesgo de reventa, el renting suele ganar.",
  },
  { title: "", description: "" },
];

async function fetchProfitabilitySafe(): Promise<Partial<ProfitabilityRatesMap> | null> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) {
    return null;
  }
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

export default async function VehicleLeasingRentingPage() {
  const [profitability, blogs] = await Promise.all([
    fetchProfitabilitySafe(),
    fetchBlogsPreviewSafe(),
  ]);
  const guides = resolveCalculatorGuides(
    "leasing-renting-vehicular-colombia",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["leasing-renting-vehicular-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Simulador de Leasing Financiero y Renting Vehicular vs. Compra Directa en Colombia",
          description:
            "Compara compra de contado, crédito vehicular, leasing financiero y renting operativo con deducción en renta, IVA 19%, gastos anuales y costo de oportunidad en cuenta EA.",
          slug: "leasing-renting-vehicular-colombia",
          faqs,
        })}
      />

      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            LEASING FINANCIERO Y{" "}
            <span className="text-primary">RENTING VEHICULAR</span> VS. COMPRA
            EN COLOMBIA
          </h1>
          <p className="font-canva-sans text-base leading-relaxed text-tertiary md:text-lg">
            Compara contado, crédito bancario, leasing con opción de compra y
            renting todo incluido con impuestos reales en Colombia. También
            puedes revisar nuestro{" "}
            <Link
              href="/calculadoras/compra-vehiculo-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              simulador básico de compra de vehículo
            </Link>{" "}
            o evaluar tu estructura tributaria en{" "}
            <Link
              href="/calculadoras/regimen-simple-vs-ordinario-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              Régimen Simple vs. Ordinario
            </Link>
            .
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <VehicleLeasingRentingCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="leasing-renting-vehicular" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>

      <CalculatorRelatedGuides
        calculatorSlug="leasing-renting-vehicular-colombia"
        guides={guides}
      />
    </div>
  );
}
