import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import FactoringVsCreditCalculator from "@/components/CommonComponents/FactoringVsCreditCalculator";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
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
    "Simulador de Factoring vs. Crédito Rotativo y Liquidez PYME en Colombia | Monopolombiano",
  description:
    "Calcula la TEA real del factoring de facturas electrónicas (tasa mensual, anticipo, comisión, IVA 19% y 4x1000) frente al crédito rotativo empresarial y caja propia en cuenta EA.",
  keywords: [
    "calculadora factoring vs credito rotativo colombia",
    "simulador factoring facturas electronicas pyme colombia",
    "costo efectivo factoring tasa ea colombia",
    "capital de trabajo factoring o sobregiro colombia",
    "liquidez pyme descuento pronto pago colombia",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Simulador de Factoring vs. Crédito Rotativo y Liquidez PYME | Monopolombiano",
    description:
      "Compara descuento de facturas electrónicas, crédito rotativo y reserva propia en cuenta EA antes de financiar tu capital de trabajo en Colombia.",
    url: "https://monopolombiano.com/calculadoras/factoring-vs-credito-rotativo-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Simulador de Factoring vs Crédito Rotativo en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/factoring-vs-credito-rotativo-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Factoring vs. Crédito Rotativo para PYMEs en Colombia",
    description:
      "Descubre la tasa efectiva anual real del factoring sumando comisiones, IVA y 4x1000 frente al rotativo.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Por qué una tasa de factoring del 1,8% MV puede superar el 30% EA?",
    description:
      "Porque además de la tasa de descuento mensual sobre el anticipo, muchas operaciones cobran una comisión fija de estructuración o administración sobre el 100% de la factura más IVA del 19%, reduciendo el efectivo neto recibido hoy.",
  },
  {
    title: "Cómo comparar factoring frente a crédito rotativo en igualdad de condiciones",
    description:
      "La comparación correcta exige tomar exactamente el mismo efectivo neto que recibes hoy al descontar la factura y medir cuánto cuesta pedir ese mismo monto en un cupo rotativo durante los mismos días hasta el pago del cliente.",
  },
  {
    title: "Qué pasa con el porcentaje de reserva en el factoring con o sin recurso",
    description:
      "En Colombia suelen anticipar entre el 80% y el 90% de la factura electrónica en RADIAN. El 10%–20% restante actúa como reserva y se libera cuando tu pagador cancela la factura, descontando intereses adicionales si hubo mora.",
  },
  {
    title: "Cuándo vale la pena financiar liquidez para capturar pronto pago",
    description:
      "Si un proveedor te ofrece 4% o 5% de descuento por pago de contado y el costo todo incluido del factoring o del rotativo a 30–60 días es de 1,8%–2,5%, tomar la liquidez genera utilidad neta positiva para tu flujo de caja.",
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

export default async function FactoringVsCreditPage() {
  const [profitability, blogs] = await Promise.all([
    fetchProfitabilitySafe(),
    fetchBlogsPreviewSafe(),
  ]);
  const guides = resolveCalculatorGuides(
    "factoring-vs-credito-rotativo-colombia",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["factoring-vs-credito-rotativo-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Simulador de Factoring vs. Crédito Rotativo y Liquidez PYME en Colombia",
          description:
            "Compara el costo financiero efectivo (TEA real) del descuento de facturas (factoring) frente al crédito rotativo y al uso de caja propia en cuenta EA.",
          slug: "factoring-vs-credito-rotativo-colombia",
          faqs,
        })}
      />

      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            FACTORING VS.{" "}
            <span className="text-primary">CRÉDITO ROTATIVO</span> PARA PYMES EN
            COLOMBIA
          </h1>
          <p className="font-canva-sans text-base leading-relaxed text-tertiary md:text-lg">
            Calcula el costo real todo incluido de adelantar tus facturas
            electrónicas frente a usar un cupo rotativo o liquidez propia, y
            evalúa el impacto junto a nuestro{" "}
            <Link
              href="/calculadoras/costo-empleado-vs-prestacion-servicios"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              simulador de nómina PYME
            </Link>{" "}
            y el{" "}
            <Link
              href="/calculadoras/regimen-simple-vs-ordinario-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              Régimen Simple (RST)
            </Link>
            .
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <FactoringVsCreditCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="factoring-vs-rotativo" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>

      <CalculatorRelatedGuides
        calculatorSlug="factoring-vs-credito-rotativo-colombia"
        guides={guides}
      />
    </div>
  );
}
