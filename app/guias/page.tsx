import JsonLd from "@/components/CommonComponents/JsonLd";
import { fetchBlogsPreviewSafe } from "@/lib/calculatorGuides";
import {
  FINANCIAL_GOALS,
  GUIAS_FAQS,
  resolveFinancialGoalsHub,
} from "@/lib/financialGoals";
import {
  buildCollectionPageJsonLd,
  buildSubcategoryMetadata,
} from "@/lib/structuredData";
import GuiasClient from "./GuiasClient";

export const metadata = buildSubcategoryMetadata({
  title: "Guías Financieras por Meta en Colombia",
  description:
    "Explora las 15 calculadoras gratuitas, artículos clave y plantillas descargables de Monopolombiano organizados por meta financiera: ahorro y rentabilidad, deudas y tarjetas, compra de vivienda e impuestos 4x1000 y dólar.",
  keywords: [
    "guías finanzas personales Colombia",
    "calculadoras financieras por meta",
    "mejor cuenta de ahorros Colombia",
    "salir de deudas Colombia",
    "comprar vivienda VIS leasing Colombia",
    "calculadora 4x1000 y dólar TRM",
  ],
  path: "/guias",
  openGraphDescription:
    "Ruta guiada con las 15 calculadoras, artículos y plantillas gratuitas de Monopolombiano según tu objetivo financiero en Colombia.",
  twitterDescription:
    "Calculadoras, guías y plantillas gratuitas organizadas por meta financiera en Colombia.",
});

export default async function GuiasPage() {
  const blogs = await fetchBlogsPreviewSafe();
  const resolvedGoals = resolveFinancialGoalsHub(blogs, 3);

  const itemEntries = FINANCIAL_GOALS.flatMap((goal) =>
    goal.calculators.map((calc) => ({
      name: calc.label,
      url: calc.href,
      description: `${goal.shortLabel}: ${calc.summary}`,
    })),
  );

  const jsonLd = buildCollectionPageJsonLd({
    name: "Guías Financieras por Meta en Colombia",
    description:
      "Hub editorial y de herramientas gratuitas organizado por objetivo financiero en Colombia.",
    path: "/guias",
    items: itemEntries,
    faqs: GUIAS_FAQS,
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <GuiasClient goals={resolvedGoals} />
    </>
  );
}
