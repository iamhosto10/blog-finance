import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildAnunciateConfirmationEmail,
  buildRecursosConfirmationEmail,
  buildSubscriberWelcomeEmail,
  getEmailFrom,
  resolveLeadMagnetForSource,
} from "../lib/emails";

const { mockUpsertSubscriber, mockResendSend } = vi.hoisted(() => ({
  mockUpsertSubscriber: vi.fn(),
  mockResendSend: vi.fn(),
}));

vi.mock("@/lib/sanity", () => ({
  client: {
    fetch: vi.fn(),
    createIfNotExists: vi.fn(),
    patch: vi.fn(),
  },
}));

vi.mock("@/lib/subscribers", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/subscribers")>();
  return {
    ...actual,
    upsertSubscriber: mockUpsertSubscriber,
  };
});

vi.mock("resend", () => ({
  Resend: class {
    emails = {
      send: mockResendSend,
    };
  },
}));

import { POST as postSubscribe } from "../app/api/subscribe/route";
import { POST as postRecursos } from "../app/api/recursos/route";

describe("Correos automáticos de bienvenida y confirmación (Resend)", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    mockUpsertSubscriber.mockReset();
    mockResendSend.mockReset();
    delete process.env.EMAIL_FROM;
    delete process.env.SITE_URL;
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.EMAIL_TO = "dueno@monopolombiano.com";
    process.env.SANITY_TOKEN = "sk_test";
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = "proj_test";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("usa info@monopolombiano.com como remitente por defecto y respeta EMAIL_FROM si está definido", () => {
    expect(getEmailFrom()).toBe("Monopolombiano <info@monopolombiano.com>");
    expect(getEmailFrom("Monopolombiano Leads")).toBe(
      "Monopolombiano Leads <info@monopolombiano.com>",
    );

    process.env.EMAIL_FROM = "hola@monopolombiano.com";
    expect(getEmailFrom("Monopolombiano")).toBe("Monopolombiano <hola@monopolombiano.com>");

    process.env.EMAIL_FROM = "Equipo <equipo@monopolombiano.com>";
    expect(getEmailFrom("Monopolombiano")).toBe("Equipo <equipo@monopolombiano.com>");
  });

  it("selecciona el lead magnet correcto según el origen de suscripción", () => {
    const vivienda = resolveLeadMagnetForSource("calc_leasing-vivienda_lead_magnet");
    expect(vivienda.isCalculatorLead).toBe(true);
    expect(vivienda.leadMagnet.slug).toBe("checklist-vivienda-vis-colombia");

    const presupuesto = resolveLeadMagnetForSource("footer_newsletter");
    expect(presupuesto.isCalculatorLead).toBe(false);
    expect(presupuesto.leadMagnet.slug).toBe("guia-presupuesto-50-30-20-colombia");

    const cdt = resolveLeadMagnetForSource("calc_inversion_lead");
    expect(cdt.isCalculatorLead).toBe(true);
    expect(cdt.leadMagnet.slug).toBe("comparativa-cdt-vs-cuenta-remunerada-colombia");

    const ahorro = resolveLeadMagnetForSource("calc_ahorro_lead");
    expect(ahorro.isCalculatorLead).toBe(true);
    expect(ahorro.leadMagnet.slug).toBe("comparativa-cdt-vs-cuenta-remunerada-colombia");

    const comprarArrendar = resolveLeadMagnetForSource("calc_comprar-arrendar_lead_magnet");
    expect(comprarArrendar.isCalculatorLead).toBe(true);
    expect(comprarArrendar.leadMagnet.slug).toBe("checklist-vivienda-vis-colombia");

    const retencion = resolveLeadMagnetForSource("calc_retencion-salario_lead_magnet");
    expect(retencion.isCalculatorLead).toBe(true);
    expect(retencion.leadMagnet.slug).toBe("guia-retencion-y-salario-colombia");

    const freelance = resolveLeadMagnetForSource("calc_freelance-pila_lead_magnet");
    expect(freelance.isCalculatorLead).toBe(true);
    expect(freelance.leadMagnet.slug).toBe("guia-tarifa-freelance-pila-colombia");

    const renta = resolveLeadMagnetForSource("calc_topes-renta_lead_magnet");
    expect(renta.isCalculatorLead).toBe(true);
    expect(renta.leadMagnet.slug).toBe("guia-topes-declarar-renta-colombia");

    const liquidacion = resolveLeadMagnetForSource("calc_liquidacion-laboral_lead_magnet");
    expect(liquidacion.isCalculatorLead).toBe(true);
    expect(liquidacion.leadMagnet.slug).toBe("guia-liquidacion-laboral-colombia");

    const pension = resolveLeadMagnetForSource("calc_pension-comparador_lead_magnet");
    expect(pension.isCalculatorLead).toBe(true);
    expect(pension.leadMagnet.slug).toBe("guia-pension-colpensiones-vs-rais-colombia");

    const notarial = resolveLeadMagnetForSource("calc_gastos-notariales_lead_magnet");
    expect(notarial.isCalculatorLead).toBe(true);
    expect(notarial.leadMagnet.slug).toBe("checklist-vivienda-vis-colombia");

    const presupuestoCalc = resolveLeadMagnetForSource("calc_presupuesto-50-30-20_lead_magnet");
    expect(presupuestoCalc.isCalculatorLead).toBe(true);
    expect(presupuestoCalc.leadMagnet.slug).toBe("guia-presupuesto-50-30-20-colombia");

    const vehiculo = resolveLeadMagnetForSource("calc_compra-vehiculo_lead_magnet");
    expect(vehiculo.isCalculatorLead).toBe(true);
    expect(vehiculo.leadMagnet.slug).toBe("guia-compra-vehiculo-colombia");

    const etfs = resolveLeadMagnetForSource("calc_inversion-etfs_lead_magnet");
    expect(etfs.isCalculatorLead).toBe(true);
    expect(etfs.leadMagnet.slug).toBe("guia-inversion-etfs-colombia");

    const cartera = resolveLeadMagnetForSource("calc_compra-cartera_lead_magnet");
    expect(cartera.isCalculatorLead).toBe(true);
    expect(cartera.leadMagnet.slug).toBe("guia-compra-cartera-colombia");

    const cdtEscalera = resolveLeadMagnetForSource("calc_cdt-escalera_lead_magnet");
    expect(cdtEscalera.isCalculatorLead).toBe(true);
    expect(cdtEscalera.leadMagnet.slug).toBe("guia-cdt-escalera-colombia");

    const fpvAfc = resolveLeadMagnetForSource("calc_fpv-afc-etf_lead_magnet");
    expect(fpvAfc.isCalculatorLead).toBe(true);
    expect(fpvAfc.leadMagnet.slug).toBe("guia-fpv-afc-vs-etf-colombia");

    const costoTarjeta = resolveLeadMagnetForSource("calc_costo-real-tarjeta_lead_magnet");
    expect(costoTarjeta.isCalculatorLead).toBe(true);
    expect(costoTarjeta.leadMagnet.slug).toBe("guia-costo-real-tarjeta-colombia");

    const abonosHipoteca = resolveLeadMagnetForSource("calc_abonos-extra-hipoteca_lead_magnet");
    expect(abonosHipoteca.isCalculatorLead).toBe(true);
    expect(abonosHipoteca.leadMagnet.slug).toBe("guia-abonos-extra-hipoteca-colombia");

    const gananciaOcasional = resolveLeadMagnetForSource("calc_ganancia-ocasional_lead_magnet");
    expect(gananciaOcasional.isCalculatorLead).toBe(true);
    expect(gananciaOcasional.leadMagnet.slug).toBe("guia-ganancia-ocasional-colombia");

    const libertadFinanciera = resolveLeadMagnetForSource("calc_libertad-financiera_lead_magnet");
    expect(libertadFinanciera.isCalculatorLead).toBe(true);
    expect(libertadFinanciera.leadMagnet.slug).toBe("guia-libertad-financiera-colombia");

    const inversionInmueble = resolveLeadMagnetForSource("calc_inversion-inmueble_lead_magnet");
    expect(inversionInmueble.isCalculatorLead).toBe(true);
    expect(inversionInmueble.leadMagnet.slug).toBe("guia-inversion-inmueble-arriendo-colombia");

    const regimenSimple = resolveLeadMagnetForSource("calc_regimen-simple_lead_magnet");
    expect(regimenSimple.isCalculatorLead).toBe(true);
    expect(regimenSimple.leadMagnet.slug).toBe("guia-regimen-simple-vs-ordinario-colombia");

    const fondoEducacion = resolveLeadMagnetForSource("calc_fondo-educacion_lead_magnet");
    expect(fondoEducacion.isCalculatorLead).toBe(true);
    expect(fondoEducacion.leadMagnet.slug).toBe("guia-fondo-educacion-colombia");

    const remesas = resolveLeadMagnetForSource("calc_remesas-freelancers_lead_magnet");
    expect(remesas.isCalculatorLead).toBe(true);
    expect(remesas.leadMagnet.slug).toBe("guia-remesas-freelancers-colombia");

    const seguroVida = resolveLeadMagnetForSource("calc_seguro-vida-ahorro_lead_magnet");
    expect(seguroVida.isCalculatorLead).toBe(true);
    expect(seguroVida.leadMagnet.slug).toBe("guia-seguro-vida-ahorro-vs-inversion-colombia");

    const creditoEducativo = resolveLeadMagnetForSource("calc_credito-educativo_lead_magnet");
    expect(creditoEducativo.isCalculatorLead).toBe(true);
    expect(creditoEducativo.leadMagnet.slug).toBe("guia-credito-educativo-icetex-colombia");

    const costoEmpleado = resolveLeadMagnetForSource("calc_costo-empleado-vs-servicios_lead_magnet");
    expect(costoEmpleado.isCalculatorLead).toBe(true);
    expect(costoEmpleado.leadMagnet.slug).toBe("guia-costo-empleado-vs-servicios-colombia");

    const creditoUsd = resolveLeadMagnetForSource("calc_credito-usd-vs-cop_lead_magnet");
    expect(creditoUsd.isCalculatorLead).toBe(true);
    expect(creditoUsd.leadMagnet.slug).toBe("guia-credito-usd-vs-cop-colombia");

    const dividendos = resolveLeadMagnetForSource("calc_impuesto-dividendos_lead_magnet");
    expect(dividendos.isCalculatorLead).toBe(true);
    expect(dividendos.leadMagnet.slug).toBe("guia-impuesto-dividendos-colombia");

    const factoring = resolveLeadMagnetForSource("calc_factoring-vs-rotativo_lead_magnet");
    expect(factoring.isCalculatorLead).toBe(true);
    expect(factoring.leadMagnet.slug).toBe("guia-factoring-vs-credito-pyme-colombia");

    const arriendoIpc = resolveLeadMagnetForSource("calc_incremento-arriendo-ipc_lead_magnet");
    expect(arriendoIpc.isCalculatorLead).toBe(true);
    expect(arriendoIpc.leadMagnet.slug).toBe("guia-incremento-arriendo-ipc-colombia");

    const leasingVehicular = resolveLeadMagnetForSource("calc_leasing-renting-vehicular_lead_magnet");
    expect(leasingVehicular.isCalculatorLead).toBe(true);
    expect(leasingVehicular.leadMagnet.slug).toBe("guia-leasing-renting-vehicular-colombia");

    const cesantiasRetiro = resolveLeadMagnetForSource("calc_cesantias-retiro_lead_magnet");
    expect(cesantiasRetiro.isCalculatorLead).toBe(true);
    expect(cesantiasRetiro.leadMagnet.slug).toBe("guia-cesantias-retiro-inteligente-colombia");
  });

  it("escapa HTML en las plantillas de confirmación de /recursos y /anunciate", () => {
    const rec = buildRecursosConfirmationEmail({
      name: "<script>alert(1)</script>Ana",
      productTitle: "Plantilla PRO",
      priceFormatted: "$39.000 COP",
      paymentPreference: "PSE / Nequi",
    });
    expect(rec.html).not.toContain("<script>");
    expect(rec.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;Ana");

    const b2b = buildAnunciateConfirmationEmail({
      contactName: "Carlos",
      company: "<b>Banco</b>",
      packageTitle: "Patrocinio",
      priceLabel: "$650.000 COP / mes",
    });
    expect(b2b.html).not.toContain("<b>Banco</b>");
    expect(b2b.html).toContain("&lt;b&gt;Banco&lt;/b&gt;");

    const welcome = buildSubscriberWelcomeEmail({
      source: "calc_leasing-vivienda_lead_magnet",
      alreadySubscribed: false,
    });
    expect(welcome.html).toContain("/api/files/checklist-vivienda-vis-colombia");
    expect(welcome.html).toContain("https://monopolombiano.com/icon.png");
    expect(welcome.html).toContain("#327e41");
    expect(welcome.html).toContain("#fbd028");
  });

  it("POST /api/subscribe envía alerta al dueño y correo de bienvenida al suscriptor desde info@monopolombiano.com", async () => {
    mockUpsertSubscriber.mockResolvedValueOnce({
      id: "subscriber-123",
      email: "lector@ejemplo.co",
      source: "footer_newsletter",
      alreadySubscribed: false,
      persisted: true,
    });
    mockResendSend.mockResolvedValue({ id: "email-ok" });

    const req = new Request("https://monopolombiano.com/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "Lector@Ejemplo.co",
        source: "footer_newsletter",
      }),
    });

    const res = await postSubscribe(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.welcomeEmailSent).toBe(true);

    expect(mockResendSend).toHaveBeenCalledTimes(2);
    expect(mockResendSend.mock.calls[0][0]).toMatchObject({
      from: "Monopolombiano Leads <info@monopolombiano.com>",
      to: "dueno@monopolombiano.com",
      replyTo: "lector@ejemplo.co",
    });
    expect(mockResendSend.mock.calls[1][0]).toMatchObject({
      from: "Monopolombiano <info@monopolombiano.com>",
      to: "lector@ejemplo.co",
      replyTo: "dueno@monopolombiano.com",
    });
    expect(mockResendSend.mock.calls[1][0].html).toContain(
      "https://monopolombiano.com/api/files/guia-presupuesto-50-30-20-colombia",
    );
  });

  it("POST /api/subscribe no falla si el correo de bienvenida al usuario devuelve error", async () => {
    mockUpsertSubscriber.mockResolvedValueOnce({
      id: "subscriber-456",
      email: "otro@ejemplo.co",
      source: "footer_newsletter",
      alreadySubscribed: false,
      persisted: true,
    });
    mockResendSend
      .mockResolvedValueOnce({ id: "admin-ok" })
      .mockRejectedValueOnce(new Error("Bounce"));

    const req = new Request("https://monopolombiano.com/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "otro@ejemplo.co",
        source: "footer_newsletter",
      }),
    });

    const res = await postSubscribe(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.welcomeEmailSent).toBe(false);
  });

  it("POST /api/recursos envía alerta al dueño y confirmación con datos Bre-B al comprador desde info@monopolombiano.com", async () => {
    mockUpsertSubscriber.mockResolvedValueOnce({
      id: "subscriber-789",
      email: "comprador@ejemplo.co",
      source: "recursos_plantilla-finanzas-colombia",
      alreadySubscribed: false,
      persisted: true,
    });
    mockResendSend.mockResolvedValue({ id: "email-rec" });

    const req = new Request("https://monopolombiano.com/api/recursos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Laura Martínez",
        email: "comprador@ejemplo.co",
        productId: "plantilla-finanzas-colombia",
        paymentPreference: "Transferencia Bre-B (inmediata)",
      }),
    });

    const res = await postRecursos(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.confirmationEmailSent).toBe(true);
    expect(data.breb).toEqual({
      key: "gerav0400@gmail.com",
      bank: "Lulo Bank",
      holder: "Gerardo Ramirez",
    });

    expect(mockResendSend).toHaveBeenCalledTimes(2);
    expect(mockResendSend.mock.calls[0][0]).toMatchObject({
      from: "Monopolombiano Recursos <info@monopolombiano.com>",
      to: "dueno@monopolombiano.com",
      replyTo: "comprador@ejemplo.co",
    });
    expect(mockResendSend.mock.calls[1][0]).toMatchObject({
      from: "Monopolombiano <info@monopolombiano.com>",
      to: "comprador@ejemplo.co",
      replyTo: "dueno@monopolombiano.com",
    });
    expect(mockResendSend.mock.calls[1][0].html).toContain("Laura Mart");
    expect(mockResendSend.mock.calls[1][0].html).toContain("gerav0400@gmail.com");
    expect(mockResendSend.mock.calls[1][0].html).toContain("Lulo Bank");
    expect(mockResendSend.mock.calls[1][0].html).toContain("Gerardo Ramirez");
  });
});
