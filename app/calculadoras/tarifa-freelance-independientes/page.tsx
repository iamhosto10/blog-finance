import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import FreelancePilaCalculator from "@/components/CommonComponents/FreelancePilaCalculator";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import Tag from "@/components/CommonComponents/Tag";
import { CALCULATOR_FAQS } from "@/lib/calculatorFaqs";
import {
  fetchBlogsPreviewSafe,
  resolveCalculatorGuides,
} from "@/lib/calculatorGuides";
import { buildCalculatorJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title:
    "Calculadora de Tarifa Freelance y PILA Independientes (IBC 40% / UVT 2026) | Monopolombiano",
  description:
    "Calcula gratis tu seguridad social PILA en Colombia (IBC al 40%, salud 12,5%, pensión 16%, ARL y FSP), compara retención Art. 383 vs. 10%/11% y descubre cuánto cobrar como freelance para igualar un salario ordinario.",
  keywords: [
    "calculadora pila independientes colombia 2026",
    "ibc 40 por ciento independientes",
    "calculadora tarifa freelance colombia",
    "prestacion de servicios vs salario ordinario",
    "retencion en la fuente honorarios 11 vs art 383",
    "seguridad social trabajadores independientes",
    "smmlv 2026 pila independientes",
    "cuanto cobrar como freelance colombia",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora de Tarifa Freelance y PILA Independientes 2026 | Monopolombiano",
    description:
      "Simula tu planilla PILA con IBC al 40%, retención Art. 383 vs. honorarios y tarifa mensual o por hora para igualar un contrato laboral en Colombia.",
    url: "https://monopolombiano.com/calculadoras/tarifa-freelance-independientes",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de Tarifa Freelance y Seguridad Social PILA en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/tarifa-freelance-independientes",
  },
  twitter: {
    card: "summary_large_image",
    title: "Calculadora de Tarifa Freelance y PILA 2026 en Colombia",
    description:
      "Liquida PILA al 40% de IBC, compara Art. 383 vs. 11% y calcula tu tarifa mínima mensual y por hora.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "IBC al 40% y piso mínimo de 1 SMMLV",
    description:
      "En Colombia los independientes por prestación de servicios cotizan sobre el 40% del valor mensual del contrato, sin que ese IBC sea inferior a 1 SMMLV ($1.750.905 COP en 2026) ni superior a 25 SMMLV.",
  },
  {
    title: "Salud (12,5%), Pensión (16%), ARL y FSP",
    description:
      "Sobre el IBC pagas el 12,5% a salud, 16% a pensión, ARL según tu nivel de riesgo (desde 0,522% en Riesgo I hasta 6,96% en Riesgo V) y Fondo de Solidaridad Pensional entre 1% y 2% si tu IBC supera 4 SMMLV.",
  },
  {
    title: "Art. 383 ET vs. Honorarios 10% u 11%",
    description:
      "Si certificas que no vinculas 2 o más trabajadores por 90 días o más, tu pagador aplica la tabla progresiva del Art. 383 ET (UVT 2026: $52.374 COP) descontando PILA y renta exenta del 25%, en lugar de retener el 10% u 11% pleno.",
  },
  {
    title: "¿Por qué cobrar ~1,35x a 1,55x frente a un salario?",
    description:
      "Como independiente asumes el 100% de tu seguridad social, no recibes prima de servicios, cesantías ni intereses del 12%, y tampoco tienes vacaciones ni incapacidades remuneradas por un empleador.",
  },
  { title: "", description: "" },
];

export default async function Page() {
  const blogs = await fetchBlogsPreviewSafe();
  const guides = resolveCalculatorGuides(
    "tarifa-freelance-independientes",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["tarifa-freelance-independientes"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Tarifa Freelance y PILA Independientes en Colombia",
          description:
            "Calcula aportes PILA sobre IBC del 40%, retención Art. 383 ET vs. honorarios 10%/11% y tarifa mensual o por hora para igualar un salario ordinario en Colombia.",
          slug: "tarifa-freelance-independientes",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA DE{" "}
            <span className="text-primary">TARIFA FREELANCE Y PILA</span> EN COLOMBIA
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Liquida tu planilla <strong>PILA como independiente (IBC 40%)</strong> en 2026,
            compara retención <strong>Art. 383 ET vs. 10%/11%</strong> y descubre la{" "}
            <strong>tarifa mensual y por hora</strong> que necesitas cobrar para igualar un
            salario ordinario.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <FreelancePilaCalculator />

        <CalculatorResultCta calculatorId="freelance-pila" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="tarifa-freelance-independientes"
        guides={guides}
      />
    </div>
  );
}
