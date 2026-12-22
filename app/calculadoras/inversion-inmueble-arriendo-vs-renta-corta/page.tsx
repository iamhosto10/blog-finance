import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import RentalPropertyCalculator from "@/components/CommonComponents/RentalPropertyCalculator";
import Tag from "@/components/CommonComponents/Tag";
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
    "Simulador Inversión en Inmueble: Arriendo Tradicional vs. Renta Corta vs. Cuenta EA / CDT | Monopolombiano",
  description:
    "Calcula Cap Rate bruto y neto, Cash-on-Cash y patrimonio a 10 años al invertir en vivienda para arriendo tradicional vs. renta corta (Airbnb/Booking) frente a cuentas remuneradas EA y CDT en Colombia.",
  keywords: [
    "calculadora inversion inmueble arriendo colombia",
    "renta corta airbnb vs arriendo tradicional colombia",
    "cap rate y cash on cash inmuebles colombia",
    "invertir en finca raiz o cdt colombia",
    "rentabilidad neta apartamento para arrendar",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Arriendo Tradicional vs. Renta Corta (Airbnb) vs. Cuenta EA en Colombia | Monopolombiano",
    description:
      "Compara flujo mensual neto, Cap Rate, ocupación de equilibrio y patrimonio acumulado frente a cuentas EA y CDTs.",
    url: "https://monopolombiano.com/calculadoras/inversion-inmueble-arriendo-vs-renta-corta",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Simulador de Inversión en Inmueble para Arriendo en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/inversion-inmueble-arriendo-vs-renta-corta",
  },
  twitter: {
    card: "summary_large_image",
    title: "Inversión en Inmueble: Arriendo vs. Renta Corta vs. CDT",
    description:
      "Mide Cap Rate neto, Cash-on-Cash y patrimonio proyectado en Colombia frente a cuentas EA.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "Cap Rate Bruto vs. Cap Rate Neto Operativo (NOI)",
    description:
      "Muchos inversionistas dividen el canon anual entre el precio del apartamento (Cap Rate bruto del 6%–8%), pero al descontar administración PH, predial, vacancia y mantenimiento, el Cap Rate neto real suele caer 1,5 a 2,5 puntos porcentuales.",
  },
  {
    title: "La verdad financiera de la renta corta (Airbnb / Booking) en Colombia",
    description:
      "Aunque la tarifa por noche luce alta, exige amoblamiento inicial, servicios públicos e internet, comisión de plataforma/operador (15%–25%), aseo y verificar que el reglamento de Propiedad Horizontal (Ley 675) permita vivienda turística con RNT.",
  },
  {
    title: "Cuándo gana el CDT o la Cuenta Remunerada EA frente al inmueble",
    description:
      "Si compras con hipoteca cara (>11,5% EA) y el arriendo neto no cubre la cuota, pones flujo de tu bolsillo todos los meses mientras una cuenta EA o CDT rinde con liquidez y sin vacancia. El inmueble suele ganar solo con buena valorización, compra de oportunidad o renta corta con alta ocupación.",
  },
  {
    title: "No olvides costos de cierre, abonos extra y ganancia ocasional al vender",
    description:
      "Antes de comprar calcula los derechos notariales y registro, evalúa reducir años con abonos extraordinarios y revisa la ganancia ocasional del 15% si vendes en el futuro.",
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
  const guides = resolveCalculatorGuides(
    "inversion-inmueble-arriendo-vs-renta-corta",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["inversion-inmueble-arriendo-vs-renta-corta"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Simulador de Inversión en Inmueble: Arriendo Tradicional vs. Renta Corta vs. Cuenta EA",
          description:
            "Calcula Cap Rate neto, Cash-on-Cash, ocupación de equilibrio en renta corta y patrimonio proyectado frente a cuentas remuneradas EA y CDT.",
          slug: "inversion-inmueble-arriendo-vs-renta-corta",
          faqs,
        })}
      />

      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            SIMULADOR DE{" "}
            <span className="text-primary">INVERSIÓN EN INMUEBLE</span>:
            ARRIENDO VS. RENTA CORTA
          </h1>
          <p className="font-canva-sans text-base leading-relaxed text-tertiary md:text-lg">
            Compara con cifras reales de Colombia si conviene más comprar para{" "}
            <strong>arriendo tradicional</strong>, operar{" "}
            <strong>renta corta (Airbnb/Booking)</strong> o invertir en{" "}
            <Link
              href="/calculadoras/calculadora-de-rentabilidad"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              cuentas remuneradas EA / CDTs
            </Link>
            . Complementa tu análisis con{" "}
            <Link
              href="/calculadoras/gastos-notariales-y-escrituracion"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              gastos notariales
            </Link>{" "}
            y{" "}
            <Link
              href="/calculadoras/ganancia-ocasional-e-inmuebles-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              ganancia ocasional al vender
            </Link>
            .
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <RentalPropertyCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="inversion-inmueble" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="inversion-inmueble-arriendo-vs-renta-corta"
        guides={guides}
      />
    </div>
  );
}
