"use client";

import Logo from "./Logo";
import DesktopMenu from "./DesktopMenu";
import MobileMenu from "./MobileMenu";

export type SubCategory = { label: string; href: string };

const menuItems = [
  {
    label: "FINANZAS PERSONALES",
    href: "/finanzas-personales",
    subCategories: [
      {
        label: "Guías por meta financiera",
        href: "/guias",
      },
      {
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
      },
      { label: "Inversión", href: "/finanzas-personales/inversion" },
      {
        label: "Deudas y créditos",
        href: "/finanzas-personales/deudas-y-creditos",
      },
      {
        label: "Comprar vivienda",
        href: "/finanzas-personales/comprar-vivienda",
      },
      {
        label: "Finanzas en pareja",
        href: "/finanzas-personales/finanzas-en-pareja",
      },
      {
        label: "Educación financiera",
        href: "/finanzas-personales/educacion-financiera",
      },
    ],
  },
  {
    label: "ECONOMIA HOY",
    href: "/economia-hoy",
    subCategories: [
      { label: "Bancos en Colombia", href: "/economia-hoy/bancos-en-colombia" },
      {
        label: "Cripto y nuevas tecnologías",
        href: "/economia-hoy/cripto-y-nuevas-tecnologias",
      },
      { label: "Economía del país", href: "/economia-hoy/economia-del-pais" },
      { label: "Regulaciones", href: "/economia-hoy/regulaciones" },
      { label: "Tasas de interés", href: "/economia-hoy/tasas-de-interes" },
      { label: "Impuestos", href: "/economia-hoy/impuestos" },
    ],
  },
  {
    label: "TIPS FINANCIEROS",
    href: "/tips-financieros",
    subCategories: [
      { label: "Cajeros y bancos", href: "/tips-financieros/cajeros-y-bancos" },
      {
        label: "Compras y ahorro diario",
        href: "/tips-financieros/compras-y-ahorro-diario",
      },
      {
        label: "Seguridad financiera",
        href: "/tips-financieros/seguridad-financiera",
      },
      {
        label: "Apps y herramientas útiles",
        href: "/tips-financieros/apps-y-herramientas-utiles",
      },
      {
        label: "Manejo del dinero en el extranjero",
        href: "/tips-financieros/manejo-de-dinero-en-el-extranjero",
      },
      {
        label: "Historial crediticio",
        href: "/tips-financieros/historial-crediticio",
      },
    ],
  },
  {
    label: "CALCULADORAS",
    href: "/calculadoras",
    subCategories: [
      {
        label: "Calculadora de rentabilidad",
        href: "/calculadoras/calculadora-de-rentabilidad",
      },
      {
        label: "Calculadora de crédito",
        href: "/calculadoras/calculadora-de-credito",
      },
      {
        label: "Calculadora de ahorro",
        href: "/calculadoras/calculadora-de-ahorro",
      },
      {
        label: "Simulador de inversión",
        href: "/calculadoras/simulador-de-inversion",
      },
      {
        label: "Comparador de tarjetas",
        href: "/calculadoras/comparador-de-tarjetas",
      },
      {
        label: "Simulador de leasing y vivienda",
        href: "/calculadoras/simulador-de-leasing-y-vivienda",
      },
      {
        label: "Comprar vs. arrendar vivienda",
        href: "/calculadoras/comprar-o-arrendar-vivienda",
      },
      {
        label: "Calculadora 4X1000",
        href: "/calculadoras/4x1000",
      },
      {
        label: "Conversor de dolares",
        href: "/calculadoras/conversor-dolares",
      },
      {
        label: "Calculadora de prima y cesantías",
        href: "/calculadoras/calculadora-de-prima-y-cesantias",
      },
      {
        label: "Retención y salario integral",
        href: "/calculadoras/calculadora-retencion-y-salario",
      },
      {
        label: "Tarifa freelance y PILA",
        href: "/calculadoras/tarifa-freelance-independientes",
      },
      {
        label: "Topes declarar renta (UVT)",
        href: "/calculadoras/topes-declarar-renta",
      },
      {
        label: "Liquidación laboral Colombia",
        href: "/calculadoras/liquidacion-laboral-colombia",
      },
      {
        label: "Pensión Colpensiones vs. RAIS",
        href: "/calculadoras/pension-colpensiones-vs-rais",
      },
      {
        label: "Gastos notariales y escritura",
        href: "/calculadoras/gastos-notariales-y-escrituracion",
      },
      {
        label: "Presupuesto quincenal 50/30/20",
        href: "/calculadoras/presupuesto-50-30-20-colombia",
      },
      {
        label: "Compra de vehículo (crédito vs. contado)",
        href: "/calculadoras/compra-vehiculo-colombia",
      },
      {
        label: "Inversión en ETFs y S&P 500 (TRM)",
        href: "/calculadoras/inversion-etfs-colombia",
      },
      {
        label: "Compra de cartera y deudas",
        href: "/calculadoras/compra-de-cartera-colombia",
      },
      {
        label: "CDT escalera (90/180/360 días)",
        href: "/calculadoras/cdt-escalera-colombia",
      },
      {
        label: "FPV vs. Cuenta AFC vs. ETF",
        href: "/calculadoras/fpv-vs-afc-vs-etf-colombia",
      },
      {
        label: "Costo real tarjeta y avances",
        href: "/calculadoras/costo-real-tarjeta-credito-colombia",
      },
      {
        label: "Abonos extra a hipoteca / UVR",
        href: "/calculadoras/abonos-extra-hipoteca-colombia",
      },
      {
        label: "Ganancia ocasional e inmuebles",
        href: "/calculadoras/ganancia-ocasional-e-inmuebles-colombia",
      },
      {
        label: "Libertad financiera (Regla 4%)",
        href: "/calculadoras/libertad-financiera-colombia",
      },
      {
        label: "Inversión inmueble (Arriendo vs. Airbnb)",
        href: "/calculadoras/inversion-inmueble-arriendo-vs-renta-corta",
      },
      {
        label: "Régimen Simple (RST) vs. Ordinario",
        href: "/calculadoras/regimen-simple-vs-ordinario-colombia",
      },
      {
        label: "Fondo de educación (USD vs. COP)",
        href: "/calculadoras/fondo-educacion-universitaria-colombia",
      },
      {
        label: "Remesas y pagos freelancers (USD)",
        href: "/calculadoras/remesas-pagos-freelancers-colombia",
      },
      {
        label: "Seguro con ahorro vs. inversión",
        href: "/calculadoras/seguro-vida-ahorro-vs-inversion-colombia",
      },
      {
        label: "Crédito educativo ICETEX vs. banco",
        href: "/calculadoras/credito-educativo-icetex-vs-banco",
      },
      {
        label: "Costo empleado vs. servicios",
        href: "/calculadoras/costo-empleado-vs-prestacion-servicios",
      },
      {
        label: "Crédito dólares vs. pesos",
        href: "/calculadoras/credito-dolares-vs-pesos-colombia",
      },
      {
        label: "Impuesto a dividendos",
        href: "/calculadoras/impuesto-dividendos-colombia",
      },
      {
        label: "Factoring vs. crédito rotativo",
        href: "/calculadoras/factoring-vs-credito-rotativo-colombia",
      },
      {
        label: "Incremento arriendo IPC (Ley 820)",
        href: "/calculadoras/incremento-arriendo-ipc-colombia",
      },
      {
        label: "Leasing y renting vehicular",
        href: "/calculadoras/leasing-renting-vehicular-colombia",
      },
      {
        label: "Cesantías e intereses (retiro)",
        href: "/calculadoras/cesantias-intereses-retiro-colombia",
      },
    ],
  },
  {
    label: "RECURSOS",
    href: "/recursos",
    subCategories: [
      {
        label: "Plantilla Finanzas Colombia",
        href: "/recursos#solicitar-recurso",
      },
      {
        label: "Kit Comprador de Vivienda",
        href: "/recursos#solicitar-recurso",
      },
      {
        label: "Diagnóstico Financiero 1-a-1",
        href: "/recursos#solicitar-recurso",
      },
      {
        label: "Anúnciate / Media Kit",
        href: "/anunciate",
      },
    ],
  },
];

interface NavbarProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  pathname: string;
}

export default function Navbar({ open, setOpen, pathname }: NavbarProps) {
  return (
    <header>
      {/* Desktop */}
      <nav className="hidden lg:flex w-full items-center relative z-10 px-1">
        <DesktopMenu
          menuItems={menuItems.slice(0, 2)}
          pathname={pathname}
          first
        />
        <Logo />
        <DesktopMenu menuItems={menuItems.slice(2)} pathname={pathname} />
      </nav>

      {/* Mobile */}
      <nav className="block lg:hidden relative z-10">
        <MobileMenu open={open} setOpen={setOpen} menuItems={menuItems} />
      </nav>
    </header>
  );
}
