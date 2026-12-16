import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import IncomeTaxThresholdCalculator from "@/components/CommonComponents/IncomeTaxThresholdCalculator";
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
    "Verificador de Topes para Declarar Renta en Colombia (UVT 2025 y 2026) | Monopolombiano",
  description:
    "Verifica gratis en segundos si debes declarar renta ante la DIAN en 2026 (UVT 2025 $49.799 y planeación UVT 2026 $52.374): revisa patrimonio bruto (4.500 UVT), ingresos, tarjetas, compras y consignaciones (1.400 UVT).",
  keywords: [
    "topes declaracion de renta 2026 colombia",
    "quienes deben declarar renta en 2026",
    "calculadora topes renta dian",
    "1400 uvt 2025 2026 colombia",
    "4500 uvt patrimonio bruto",
    "consignaciones para declarar renta colombia",
    "verificador declaracion de renta personas naturales",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Verificador de Topes Declaración de Renta Colombia (UVT 2025 / 2026) | Monopolombiano",
    description:
      "Comprueba en 30 segundos los 5 topes oficiales de la DIAN para personas naturales, revisa tu margen restante y descarga el checklist de documentos.",
    url: "https://monopolombiano.com/calculadoras/topes-declarar-renta",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Verificador de Topes para Declarar Renta en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/topes-declarar-renta",
  },
  twitter: {
    card: "summary_large_image",
    title: "Verificador de Topes Declaración de Renta Colombia 2026",
    description:
      "Valida los 5 topes DIAN (4.500 UVT patrimonio y 1.400 UVT ingresos, tarjetas, compras y consignaciones) al instante.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "Patrimonio bruto superior a 4.500 UVT",
    description:
      "Equivale a $224.095.500 COP (UVT 2025 para declarar en 2026) o $235.683.000 COP (UVT 2026). Se mide sobre bienes y cuentas a 31 de diciembre SIN restar tus deudas.",
  },
  {
    title: "Ingresos, tarjetas, compras o consignaciones > 1.400 UVT",
    description:
      "Equivale a $69.718.600 COP (UVT 2025) o $73.323.600 COP (UVT 2026). Basta con superar uno solo de estos cuatro montos acumulados en el año para quedar obligado a declarar.",
  },
  {
    title: "¡Ojo con transferencias entre tus propias cuentas!",
    description:
      "Para el tope de consignaciones bancarias, la DIAN suma el total de abonos recibidos en todas tus cuentas y billeteras digitales, incluso si moviste dinero entre cuentas propias.",
  },
  {
    title: "Declarar renta no siempre significa pagar impuesto",
    description:
      "Superar un tope te obliga a presentar la declaración, pero tras restar aportes obligatorios, dependientes, medicina prepagada, intereses hipotecarios y retenciones practicadas, tu saldo a pagar puede ser $0.",
  },
  { title: "", description: "" },
];

export default async function Page() {
  const blogs = await fetchBlogsPreviewSafe();
  const guides = resolveCalculatorGuides("topes-declarar-renta", blogs);
  const faqs = CALCULATOR_FAQS["topes-declarar-renta"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Verificador de Topes para Declarar Renta Personas Naturales en Colombia",
          description:
            "Verifica los 5 topes cuantitativos de la DIAN (4.500 UVT en patrimonio bruto y 1.400 UVT en ingresos, tarjetas, compras y consignaciones) para año gravable 2025 y planeación 2026.",
          slug: "topes-declarar-renta",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            VERIFICADOR DE{" "}
            <span className="text-primary">TOPES DECLARACIÓN DE RENTA</span> EN
            COLOMBIA
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Comprueba gratis si superas los{" "}
            <strong>5 topes oficiales de la DIAN</strong> (patrimonio 4.500 UVT
            e ingresos, tarjetas, compras o consignaciones de 1.400 UVT) para{" "}
            <strong>declarar en 2026</strong> o planear tu año gravable 2026.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <IncomeTaxThresholdCalculator />

        <CalculatorResultCta calculatorId="topes-renta" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="topes-declarar-renta"
        guides={guides}
      />
    </div>
  );
}
