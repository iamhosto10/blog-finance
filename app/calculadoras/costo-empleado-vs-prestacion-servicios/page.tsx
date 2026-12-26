import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import EmployerHiringCostCalculator from "@/components/CommonComponents/EmployerHiringCostCalculator";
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
    "Calculadora Costo de Contratar un Empleado vs. Prestación de Servicios en Colombia 2026 | Monopolombiano",
  description:
    "Calcula el costo real de nómina para empresas y PYMEs en Colombia: salud, pensión (12%), ARL, Caja (4%), SENA/ICBF con exoneración Art. 114-1 ET, prima, cesantías, vacaciones y dotación frente a prestación de servicios.",
  keywords: [
    "costo contratar empleado colombia 2026",
    "nomina vs prestacion de servicios colombia",
    "exoneracion aportes art 114-1 10 smmlv",
    "factor prestacional colombia calculadora",
    "cuanto cuesta un empleado salario minimo 2026",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Costo de Contratar un Empleado vs. Prestación de Servicios en Colombia 2026 | Monopolombiano",
    description:
      "Desglose completo de aportes del empleador, prestaciones sociales, exoneración Art. 114-1 ET y comparación frente a honorarios por prestación de servicios.",
    url: "https://monopolombiano.com/calculadoras/costo-empleado-vs-prestacion-servicios",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora Costo de Contratar un Empleado vs Prestación de Servicios en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/costo-empleado-vs-prestacion-servicios",
  },
  twitter: {
    card: "summary_large_image",
    title: "Costo de Contratar un Empleado vs. Prestación de Servicios (2026)",
    description:
      "Calcula el costo mensual y anual total de nómina en Colombia (Art. 114-1 ET) frente a honorarios de prestación de servicios.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Por qué un empleado cuesta entre 38% y 55% más que el salario básico?",
    description:
      "Además del salario básico y el auxilio de transporte ($249.095 en 2026 hasta 2 SMMLV), el empleador debe aprovisionar cada mes prima de servicios (8,33%), cesantías (8,33%), intereses (1%), vacaciones (4,17%), pensión (12%), caja de compensación (4%), ARL y, en salarios de 10 o más SMMLV, salud (8,5%), SENA (2%) e ICBF (3%).",
  },
  {
    title: "Cómo funciona la exoneración del Art. 114-1 del Estatuto Tributario",
    description:
      "Las sociedades (como S.A.S.) y personas naturales empleadoras con dos o más trabajadores están exoneradas de pagar el 8,5% de salud, el 2% de SENA y el 3% de ICBF por cada trabajador que devengue menos de 10 SMMLV ($17.509.050 en 2026). Al superar ese umbral, el costo patronal sube de golpe en 13,5% del IBC.",
  },
  {
    title: "Riesgo de Contrato Realidad (Art. 23 del Código Sustantivo del Trabajo)",
    description:
      "Contratar por prestación de servicios únicamente es válido cuando existe autonomía técnica, ausencia de horario impuesto y no hay subordinación continuada. Si el contratista cumple horario y recibe órdenes directas, existe riesgo alto de condena laboral retroactiva.",
  },
  {
    title: "Calcula ambos lados del contrato",
    description:
      "Si quieres revisar cuánto recibe neto el trabajador tras retención Art. 383 o cuánto le queda al contratista tras pagar PILA sobre el 40% de sus honorarios, revisa nuestras calculadoras de Retención y Salario Integral y Tarifa Freelance PILA 40%.",
  },
  { title: "", description: "" },
];

async function fetchProfitabilitySafe(): Promise<Partial<ProfitabilityRatesMap> | null> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) return null;
  try {
    return await client.fetch<Partial<ProfitabilityRatesMap>>(
      profitabilityQuery,
      {},
      { next: { tags: ["profitability"] } },
    );
  } catch {
    return null;
  }
}

export default async function CostoEmpleadoVsPrestacionServiciosPage() {
  const [profitability, blogs] = await Promise.all([
    fetchProfitabilitySafe(),
    fetchBlogsPreviewSafe(),
  ]);
  const guides = resolveCalculatorGuides(
    "costo-empleado-vs-prestacion-servicios",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["costo-empleado-vs-prestacion-servicios"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Costo de Contratar un Empleado vs. Prestación de Servicios en Colombia",
          description:
            "Calcula aportes patronales (salud, pensión, ARL, Caja, SENA/ICBF con Art. 114-1 ET) y prestaciones sociales en 2026 frente a prestación de servicios.",
          slug: "costo-empleado-vs-prestacion-servicios",
          faqs,
        })}
      />

      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            COSTO DE{" "}
            <span className="text-primary">CONTRATAR UN EMPLEADO</span> VS.
            PRESTACIÓN DE SERVICIOS
          </h1>
          <p className="font-canva-sans text-base leading-relaxed text-tertiary md:text-lg">
            Estima la carga prestacional y parafiscal real de tu nómina en
            Colombia (2026) con exoneración Art. 114-1 ET y compárala contra
            honorarios de servicios, junto con{" "}
            <Link
              href="/calculadoras/tarifa-freelance-independientes"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              tarifa freelance PILA 40%
            </Link>{" "}
            y{" "}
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

        <EmployerHiringCostCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="costo-empleado-vs-servicios" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>

      <CalculatorRelatedGuides
        calculatorSlug="costo-empleado-vs-prestacion-servicios"
        guides={guides}
      />
    </div>
  );
}
