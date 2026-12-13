import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import SalaryWithholdingCalculator from "@/components/CommonComponents/SalaryWithholdingCalculator";
import Tag from "@/components/CommonComponents/Tag";
import { CALCULATOR_FAQS } from "@/lib/calculatorFaqs";
import {
  fetchBlogsPreviewSafe,
  resolveCalculatorGuides,
} from "@/lib/calculatorGuides";
import { buildCalculatorJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title:
    "Calculadora de Retención en la Fuente (Salarios 2026) y Salario Integral | Monopolombiano",
  description:
    "Calcula gratis tu salario neto en Colombia (UVT 2026: $52.374 COP), aportes de salud, pensión, Fondo de Solidaridad Pensional (FSP), retención Art. 383 ET y compara salario integral vs. ordinario.",
  keywords: [
    "calculadora retencion en la fuente salarios 2026",
    "retencion en la fuente 2026 colombia",
    "uvt 2026 retencion salarios",
    "salario integral vs ordinario colombia",
    "calculadora salario neto colombia 2026",
    "fondo de solidaridad pensional tabla",
    "articulo 383 estatuto tributario",
    "deducciones retencion dependientes prepagada",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora de Retención en la Fuente y Salario Neto 2026 | Monopolombiano",
    description:
      "Simula en segundos tus descuentos de salud, pensión, FSP y retención en la fuente Art. 383 ET en Colombia con UVT 2026 y compara salario integral vs. ordinario.",
    url: "https://monopolombiano.com/calculadoras/calculadora-retencion-y-salario",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de Retención en la Fuente y Salario Integral en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/calculadora-retencion-y-salario",
  },
  twitter: {
    card: "summary_large_image",
    title: "Calculadora de Retención en la Fuente 2026 en Colombia",
    description:
      "Calcula salario neto, FSP, retención Art. 383 ET (UVT 2026) y compara salario integral vs. ordinario.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "Aportes obligatorios (Salud, Pensión y FSP)",
    description:
      "En salario ordinario aportas 4% a salud y 4% a pensión sobre el 100% del salario. Desde 4 SMMLV se suma el Fondo de Solidaridad Pensional (entre 1% y 2%). En salario integral el IBC es el 70%.",
  },
  {
    title: "Tabla Art. 383 ET y UVT 2026 ($52.374 COP)",
    description:
      "Los ingresos laborales depurados de hasta 95 UVT mensuales tienen retención del 0%. A partir de 95 UVT aplican tarifas marginales progresivas desde el 19% hasta el 39%.",
  },
  {
    title: "Límites de Ley 2277 (790 y 1.340 UVT)",
    description:
      "La renta exenta del 25% tiene tope anual de 790 UVT (~65,83 UVT/mes), y la suma de deducciones (dependientes, medicina prepagada, intereses de vivienda y AFC) más rentas exentas no puede superar el 40% del ingreso neto ni 1.340 UVT al año.",
  },
  {
    title: "Salario Integral (13 SMMLV en 2026)",
    description:
      "En 2026 el mínimo integral es $22.761.765 COP (10 SMMLV salariales + 3 SMMLV prestacionales). Incluye prima y cesantías dentro del pago mensual, pero conserva vacaciones y permite cotizar seguridad social sobre el 70%.",
  },
  { title: "", description: "" },
];

export default async function Page() {
  const blogs = await fetchBlogsPreviewSafe();
  const guides = resolveCalculatorGuides("calculadora-retencion-y-salario", blogs);
  const faqs = CALCULATOR_FAQS["calculadora-retencion-y-salario"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Retención en la Fuente y Salario Integral en Colombia",
          description:
            "Simula aportes de salud, pensión, Fondo de Solidaridad Pensional y retención en la fuente Art. 383 ET con UVT 2026 ($52.374 COP) y compara salario ordinario vs. integral.",
          slug: "calculadora-retencion-y-salario",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA DE <span className="text-primary">RETENCIÓN Y SALARIO NETO</span> EN COLOMBIA
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Calcula tu <strong>salario neto mensual</strong> en 2026 descontando{" "}
            <strong>salud, pensión, Fondo de Solidaridad Pensional (FSP)</strong> y{" "}
            <strong>retención en la fuente (Art. 383 ET)</strong>, y compara al instante si te
            conviene más un esquema <strong>ordinario o integral</strong>.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <SalaryWithholdingCalculator />

        <CalculatorResultCta calculatorId="retencion-salario" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="calculadora-retencion-y-salario"
        guides={guides}
      />
    </div>
  );
}
