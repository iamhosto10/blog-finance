import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import CesantiasWithdrawalCalculator from "@/components/CommonComponents/CesantiasWithdrawalCalculator";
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
    "Simulador de Cesantías, Intereses 12% y Retiro Parcial vs. Largo Plazo en Colombia | Monopolombiano",
  description:
    "Liquida tus cesantías (14 de febrero) e intereses del 12% (31 de enero) con SMMLV 2026 y simula si te conviene retirarlas para vivienda o educación o dejarlas en Portafolio Largo Plazo.",
  keywords: [
    "simulador retiro parcial cesantias vivienda educacion colombia",
    "calculadora cesantias e intereses 2026",
    "portafolio corto plazo vs largo plazo cesantias",
    "retirar cesantias para abonar hipoteca colombia",
    "intereses cesantias 31 de enero 14 de febrero",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Simulador de Cesantías, Intereses 12% y Retiro Parcial en Colombia | Monopolombiano",
    description:
      "Calcula tus cesantías e intereses del año y descubre si retirar parcialmente para vivienda o estudio te ahorra más dinero que mantenerlas en Largo Plazo.",
    url: "https://monopolombiano.com/calculadoras/cesantias-intereses-retiro-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Simulador de Cesantías e Intereses y Retiro Parcial en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/cesantias-intereses-retiro-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cesantías, Intereses 12% y Retiro Parcial en Colombia",
    description:
      "Compara retirar cesantías para vivienda/educación vs. mantenerlas en Portafolio Largo o Corto Plazo.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "Fechas clave en Colombia: 31 de enero (intereses) y 14 de febrero (cesantías)",
    description:
      "Tu empleador debe pagarte directamente los intereses a las cesantías (12% anual proporcional) máximo el 31 de enero, y consignar las cesantías causadas en tu fondo (Porvenir, Protección, Colfondos, Skandia o FNA) a más tardar el 14 de febrero.",
  },
  {
    title: "La trampa silenciosa del Portafolio Corto Plazo en los fondos de cesantías",
    description:
      "Por defecto o para retiros inminentes, muchas personas dejan sus cesantías años enteros en Portafolio Corto Plazo, que suele rendir cerca de la inflación. Si no planeas retirarlas en los próximos 12 meses, mover el saldo al Portafolio Largo Plazo suele sumar millones en el tiempo.",
  },
  {
    title: "¿Cuándo sí conviene hacer un retiro parcial de cesantías para vivienda o educación?",
    description:
      "Si tienes una hipoteca, leasing habitacional o necesitas pagar matrícula y la alternativa es un crédito al 13%–22% EA, retirar cesantías para abonar o evitar deuda suele dar un beneficio neto positivo frente a lo que rinde el fondo, siempre que conserves al menos 3 meses de colchón ante desempleo.",
  },
  {
    title: "Auxilio de transporte 2026 en la base de liquidación de cesantías",
    description:
      "Quienes ganan hasta 2 SMMLV 2026 ($3.501.810 COP) incluyen el auxilio de transporte ($249.095 COP) dentro de la base para liquidar cesantías e intereses, además del promedio de salario variable (comisiones, horas extras y recargos).",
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

export default async function CesantiasWithdrawalPage() {
  const [profitability, blogs] = await Promise.all([
    fetchProfitabilitySafe(),
    fetchBlogsPreviewSafe(),
  ]);
  const guides = resolveCalculatorGuides(
    "cesantias-intereses-retiro-colombia",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["cesantias-intereses-retiro-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Simulador de Cesantías, Intereses 12% y Retiro Parcial vs. Largo Plazo en Colombia",
          description:
            "Calcula tus cesantías e intereses del 12% (Ley 52 de 1975) y proyecta el impacto de un retiro parcial para vivienda o educación frente a Portafolio Corto y Largo Plazo.",
          slug: "cesantias-intereses-retiro-colombia",
          faqs,
        })}
      />

      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            SIMULADOR DE <span className="text-primary">CESANTÍAS</span>,
            INTERESES Y RETIRO PARCIAL
          </h1>
          <p className="font-canva-sans text-base leading-relaxed text-tertiary md:text-lg">
            Liquida tus cesantías (14 de febrero) e intereses del 12% (31 de
            enero) y decide con números si te conviene retirarlas para vivienda
            o estudio o dejarlas en Portafolio Largo Plazo. Complementa tu
            análisis con nuestra{" "}
            <Link
              href="/calculadoras/calculadora-de-prima-y-cesantias"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              calculadora de prima semestral
            </Link>{" "}
            y el{" "}
            <Link
              href="/calculadoras/abonos-extra-hipoteca-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              simulador de abonos extra a hipoteca
            </Link>
            .
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <CesantiasWithdrawalCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="cesantias-retiro" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>

      <CalculatorRelatedGuides
        calculatorSlug="cesantias-intereses-retiro-colombia"
        guides={guides}
      />
    </div>
  );
}
