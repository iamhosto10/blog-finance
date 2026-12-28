import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import RentIncreaseIpcCalculator from "@/components/CommonComponents/RentIncreaseIpcCalculator";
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
    "Calculadora de Incremento de Arriendo con IPC 2027 (Ley 820 de 2003) en Colombia | Monopolombiano",
  description:
    "Calcula el aumento legal máximo de tu arriendo en Colombia según el IPC DANE, valida el tope del 1% del valor comercial (Art. 18 Ley 820), detecta cobros ilegales y evalúa renovar vs. mudarte.",
  keywords: [
    "calculadora aumento arriendo ipc 2027 colombia",
    "incremento arriendo ley 820 de 2003 colombia",
    "tope 1 por ciento valor comercial arriendo colombia",
    "cuanto puede subir el arriendo en colombia",
    "negociar canon de arrendamiento ipc dane",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora de Incremento de Arriendo con IPC (Ley 820) | Monopolombiano",
    description:
      "Verifica cuánto puede subir tu arriendo legalmente en Colombia, detecta incrementos por encima del IPC y compara renovar vs. mudarte.",
    url: "https://monopolombiano.com/calculadoras/incremento-arriendo-ipc-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de Incremento de Arriendo con IPC en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/incremento-arriendo-ipc-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Incremento de Arriendo con IPC en Colombia (Ley 820 de 2003)",
    description:
      "Calcula tu canon máximo legal con IPC DANE, tope 1% comercial y ahorro si negocias o te mudas.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Cuánto puede subir el arriendo de vivienda urbana en Colombia según la Ley 820?",
    description:
      "El artículo 20 de la Ley 820 de 2003 establece que el canon de arrendamiento de vivienda urbana solo puede reajustarse cada 12 meses de ejecución del contrato y hasta en un porcentaje igual al 100% del IPC certificado por el DANE para el año calendario inmediatamente anterior.",
  },
  {
    title: "El tope olvidado: el 1% del valor comercial del inmueble (Art. 18)",
    description:
      "Ningún canon de vivienda urbana en Colombia puede superar el 1% del valor comercial del inmueble ni de la parte arrendada. El valor comercial tampoco puede exceder el doble del avalúo catastral vigente.",
  },
  {
    title: "¿La cuota de administración PH sube por el IPC de la Ley 820?",
    description:
      "No. El IPC de la Ley 820 aplica exclusivamente al canon de arrendamiento. La cuota de administración en propiedad horizontal la aprueba la asamblea de copropietarios según el presupuesto anual del edificio o conjunto.",
  },
  {
    title: "Cuándo vale la pena negociar por debajo del IPC o mudarse",
    description:
      "Si tienes historial de pago puntual, ofrecer una renovación rápida a 1–1,5 puntos por debajo del IPC suele ahorrarle al propietario semanas de vacancia y comisión inmobiliaria. Si el alza excede el mercado, divide el costo de mudanza entre el ahorro mensual para saber en cuántos meses recuperas el trasteo.",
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

export default async function IncrementoArriendoIpcPage() {
  const [profitability, blogs] = await Promise.all([
    fetchProfitabilitySafe(),
    fetchBlogsPreviewSafe(),
  ]);
  const guides = resolveCalculatorGuides(
    "incremento-arriendo-ipc-colombia",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["incremento-arriendo-ipc-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Incremento de Arriendo con IPC (Ley 820 de 2003) en Colombia",
          description:
            "Calcula el incremento legal máximo de arriendo según el IPC DANE, valida la regla de 12 meses y el tope del 1% del valor comercial, y compara renovar frente a mudarte.",
          slug: "incremento-arriendo-ipc-colombia",
          faqs,
        })}
      />

      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            INCREMENTO DE{" "}
            <span className="text-primary">ARRIENDO CON IPC</span> EN COLOMBIA
            (LEY 820)
          </h1>
          <p className="font-canva-sans text-base leading-relaxed text-tertiary md:text-lg">
            Verifica cuál es el canon máximo legal de renovación según el IPC
            DANE y la Ley 820 de 2003, detecta alzas injustificadas y evalúa tu
            siguiente paso con{" "}
            <Link
              href="/calculadoras/comprar-o-arrendar-vivienda"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              Comprar vs. Arrendar
            </Link>{" "}
            y el{" "}
            <Link
              href="/calculadoras/presupuesto-50-30-20-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              Presupuesto 50/30/20
            </Link>
            .
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <RentIncreaseIpcCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="incremento-arriendo-ipc" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>

      <CalculatorRelatedGuides
        calculatorSlug="incremento-arriendo-ipc-colombia"
        guides={guides}
      />
    </div>
  );
}
