import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import PensionComparisonCalculator from "@/components/CommonComponents/PensionComparisonCalculator";
import Tag from "@/components/CommonComponents/Tag";
import { CALCULATOR_FAQS } from "@/lib/calculatorFaqs";
import {
  fetchBlogsPreviewSafe,
  resolveCalculatorGuides,
} from "@/lib/calculatorGuides";
import { buildCalculatorJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title:
    "Calculadora de Pensión Colpensiones vs. Fondo Privado (RAIS) y 2,3 SMMLV | Monopolombiano",
  description:
    "Compara gratis tu pensión estimada en Colpensiones (RPM), Fondo Privado (RAIS) y el Pilar Contributivo de 2,3 SMMLV ($4.027.082 COP en 2026). Calcula semanas, tasa de reemplazo y ahorro voluntario necesario.",
  keywords: [
    "calculadora pension colombia",
    "colpensiones vs fondo privado rais",
    "reforma pensional 2.3 smmlv calculadora",
    "como calcular pension colpensiones",
    "semanas cotizadas pension mujeres 2026",
    "regimen de transicion pension colombia",
    "brecha pensional colombia",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora de Pensión Colpensiones vs. Fondo Privado (RAIS) | Monopolombiano",
    description:
      "Simula en segundos tu mesada pensional en Colpensiones, Fondo Privado (RAIS) y el esquema mixto de 2,3 SMMLV en Colombia.",
    url: "https://monopolombiano.com/calculadoras/pension-colpensiones-vs-rais",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de Pensión Colpensiones vs. RAIS en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/pension-colpensiones-vs-rais",
  },
  twitter: {
    card: "summary_large_image",
    title: "Calculadora de Pensión Colpensiones vs. RAIS en Colombia",
    description:
      "Proyecta tu pensión en Colpensiones, Fondo Privado y Reforma Pensional (2,3 SMMLV).",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "Fórmula de Colpensiones (Art. 34 Ley 100 / 797)",
    description:
      "La tasa de reemplazo arranca en 65,5% - 0,5 × (IBL en SMMLV) al cumplir las semanas mínimas (1.300 hombres / 1.250 mujeres en 2026) y suma +1,5% por cada 50 semanas adicionales hasta un tope del 80%.",
  },
  {
    title: "Aporte real en Fondo Privado (RAIS)",
    description:
      "Del 16% de aporte obligatorio, el 11,5% entra directamente a tu cuenta de ahorro individual (el 4,5% restante cubre seguro previsional, comisión y Fondo de Garantía de Pensión Mínima de 1.150 semanas).",
  },
  {
    title: "Pilar Contributivo mixto de 2,3 SMMLV",
    description:
      "Bajo el esquema de pilares de la Ley 2381, los primeros 2,3 SMMLV ($4.027.082 COP en 2026) cotizan en Colpensiones y el excedente salarial va a una ACCAI de ahorro individual, salvo quienes queden en transición (900 semanas hombres / 750 mujeres).",
  },
  {
    title: "Cómo cerrar tu brecha pensional antes del retiro",
    description:
      "Si tu salario supera 3 o 4 SMMLV, la pensión obligatoria suele cubrir entre el 45% y el 65% de tu ingreso. Construir un portafolio privado o aportes voluntarios FPV (deducibles en retención) cierra esa diferencia.",
  },
  { title: "", description: "" },
];

export default async function Page() {
  const blogs = await fetchBlogsPreviewSafe();
  const guides = resolveCalculatorGuides("pension-colpensiones-vs-rais", blogs);
  const faqs = CALCULATOR_FAQS["pension-colpensiones-vs-rais"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Pensión Colpensiones vs. Fondo Privado (RAIS) en Colombia",
          description:
            "Compara tu mesada estimada en Colpensiones (RPM), Fondo Privado (RAIS) y el Pilar Contributivo de 2,3 SMMLV en Colombia, y calcula el ahorro mensual para cerrar tu brecha pensional.",
          slug: "pension-colpensiones-vs-rais",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA DE{" "}
            <span className="text-primary">PENSIÓN COLPENSIONES VS. RAIS</span>{" "}
            EN COLOMBIA
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Proyecta gratis tu mesada en <strong>Colpensiones</strong>,{" "}
            <strong>Fondo Privado (RAIS)</strong> y el esquema de{" "}
            <strong>2,3 SMMLV</strong>, valida tus semanas y descubre cuánto
            ahorrar al mes para no perder calidad de vida al retirarte.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <PensionComparisonCalculator />

        <CalculatorResultCta calculatorId="pension-comparador" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="pension-colpensiones-vs-rais"
        guides={guides}
      />
    </div>
  );
}
