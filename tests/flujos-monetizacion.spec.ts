import { test, expect } from "@playwright/test";

test.describe("Flujos críticos de monetización y comparadores", () => {
  test("Calculadora de rentabilidad muestra ranking cruzado y comparador CDT vs Cuenta Remunerada", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/calculadora-de-rentabilidad");

    await expect(page.locator("#comparador-cruzado-titulo")).toBeVisible();
    await expect(page.locator("#cdt-vs-cuenta-titulo")).toBeVisible();

    const rateInput = page.locator("#cdt-rate-input");
    await rateInput.fill("14.0");

    const verdict = page.getByTestId("cdt-vs-account-verdict");
    await expect(verdict).toContainText("14.00% EA");
    await expect(verdict).toContainText("CDT");

    const capitalInput = page.locator("#cdt-capital-input");
    await capitalInput.fill("20000000");
    await expect(page.getByTestId("cdt-vs-cdt-card")).toBeVisible();
    await expect(page.getByTestId("cdt-vs-account-card")).toBeVisible();
  });

  test("Comparador de tarjetas permite filtrar tarjetas destacadas sin cuota de manejo", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/comparador-de-tarjetas");

    await expect(
      page.getByRole("heading", { name: /COMPARADOR DE TARJETAS/i }),
    ).toBeVisible();

    const noFeeTab = page.getByRole("tab", { name: "$0 Cuota de manejo" });
    if (await noFeeTab.isVisible()) {
      await noFeeTab.click();
      await expect(noFeeTab).toHaveAttribute("aria-selected", "true");

      const comparePairButton = page.getByRole("button", {
        name: /Comparar Top 2 sin cuota/i,
      });
      await comparePairButton.click();
      await expect(page.getByText("FICHA TÉCNICA")).toBeVisible();
    }
  });

  test("Vitrina /recursos preselecciona por URL y muestra datos Bre-B al enviar solicitud", async ({
    page,
  }) => {
    await page.route("**/api/recursos", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          productTitle: "Kit Comprador de Vivienda VIS / No VIS y Leasing",
          priceFormatted: "$39.000 COP",
          breb: {
            key: "@llave-prueba-breb",
            bank: "Lulo Bank",
            holder: "Monopolombiano",
          },
        }),
      });
    });

    await page.goto("http://localhost:3000/recursos?producto=kit-comprador-vivienda");

    await expect(
      page.getByRole("heading", {
        name: /Plantillas financieras y asesoría 1-a-1/i,
      }),
    ).toBeVisible();

    await expect(page.locator("#recurso-producto")).toHaveValue(
      "kit-comprador-vivienda",
    );

    await page.locator("#recurso-nombre").fill("Camila Prueba");
    await page.locator("#recurso-correo").fill("camila@example.com");
    await page.getByRole("button", { name: /SOLICITAR \$39\.000 COP/i }).click();

    await expect(
      page.getByText("Datos para transferencia inmediata vía Bre-B"),
    ).toBeVisible();
    await expect(page.getByText("@llave-prueba-breb")).toBeVisible();
  });

  test("Media Kit /anunciate selecciona formato B2B y envía solicitud comercial", async ({
    page,
  }) => {
    await page.route("**/api/anunciate", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          packageTitle: "Patrocinio en Calculadoras Financieras",
        }),
      });
    });

    await page.goto("http://localhost:3000/anunciate");

    await expect(page.locator("#formatos-pauta-titulo")).toBeVisible();

    await page.locator("#b2b-company").fill("Fintech Prueba S.A.S.");
    await page.locator("#b2b-contact").fill("Laura Gómez");
    await page.locator("#b2b-email").fill("laura@fintechprueba.co");
    await page
      .getByRole("button", { name: "Enviar solicitud comercial" })
      .click();

    await expect(
      page.getByText(/Propuesta recibida para Fintech Prueba S\.A\.S\./i),
    ).toBeVisible();
  });

  test("Hub /guias filtra metas financieras y enlaza a calculadoras y /recursos", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/guias");

    await expect(page.locator("#guias-hub-titulo")).toBeVisible();

    const housingTab = page.getByRole("tab", { name: "Comprar Vivienda" });
    await housingTab.click();
    await expect(housingTab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#comprar-vivienda")).toBeVisible();
    await expect(page.locator("#ahorro-rentabilidad")).toBeHidden();
  });

  test("Página 404 ofrece recuperación hacia comparadores, /guias y /recursos", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/ruta-que-no-existe-prueba-404");

    await expect(
      page.getByRole("heading", {
        name: /Esta página cambió de lugar o ya no existe/i,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Mejor cuenta hoy en Colombia/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Plantillas PRO y Asesoría 1-a-1/i }),
    ).toBeVisible();
  });

  test("Home enlaza hacia /guias y calculadoras de ahorro/inversión integran mini-simulador de impacto neto", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/");

    const hubLink = page.getByRole("link", { name: /Ver hub \/guias/i });
    await expect(hubLink).toBeVisible();
    await expect(hubLink).toHaveAttribute("href", "/guias");

    await page.goto("http://localhost:3000/calculadoras/calculadora-de-ahorro");
    await expect(page.locator("#mini-simulador-impacto-titulo")).toBeVisible();

    const gmfSwitch = page.getByRole("switch");
    const initialNetText = await page
      .getByTestId("net-impact-net-gain")
      .textContent();
    await gmfSwitch.click();
    await expect(gmfSwitch).toHaveAttribute("aria-checked", "true");
    const afterGmfText = await page
      .getByTestId("net-impact-net-gain")
      .textContent();
    expect(afterGmfText).not.toBe(initialNetText);
  });

  test("Calculadora de crédito incluye simulador de compra de cartera y enlace a /guias", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/calculadora-de-credito");

    await expect(page.locator("#compra-cartera-titulo")).toBeVisible();
    const verdict = page.getByTestId("debt-buyout-verdict");
    await expect(verdict).toContainText("Ahorras");

    await page
      .getByRole("button", { name: /Consolidar deudas \(\$25M @ 25%\)/i })
      .click();
    await expect(page.getByTestId("debt-buyout-new-card")).toContainText("15.8% EA");

    await expect(
      page.getByRole("link", { name: /Todas las guías por meta/i }),
    ).toHaveAttribute("href", "/guias");
  });

  test("Simulador de vivienda incluye guía de cuota inicial, subsidio y gastos de cierre", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/simulador-de-leasing-y-vivienda",
    );

    await expect(page.locator("#cuota-inicial-titulo")).toBeVisible();
    await expect(page.getByTestId("housing-planner-cash-needed")).toBeVisible();

    const leasingTab = page.getByRole("tab", {
      name: /Leasing Habitacional/i,
    });
    await leasingTab.click();
    await expect(leasingTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("housing-planner-loan")).toContainText("80%");
    await expect(
      page.getByRole("link", { name: /Ver Kit Comprador de Vivienda/i }),
    ).toBeVisible();
  });

  test("Conversor de dólares incluye comparador de sobrecosto por compras en USD", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/conversor-dolares");

    await expect(page.locator("#sobrecosto-usd-titulo")).toBeVisible();
    await expect(page.getByTestId("usd-overcost-verdict")).toContainText(
      "Ahorrarías",
    );

    const dccTab = page.getByRole("tab", { name: "DCC (Pagar en COP)" });
    await dccTab.click();
    await expect(dccTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("usd-overcost-card-total")).toContainText(
      "+6.0%",
    );
  });

  test("Calculadora 4x1000 incluye simulador de exención 350 UVT y punto de equilibrio", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/4x1000");

    await expect(page.locator("#simulador-350-uvt-titulo")).toBeVisible();
    await expect(page.getByTestId("gmf-exemption-verdict")).toContainText(
      "$18,330,900",
    );
    await expect(page.getByTestId("gmf-breakeven-verdict")).toContainText(
      "recuperas el 4x1000",
    );

    const exemptSwitch = page.locator("#gmf-exempt-switch");
    await exemptSwitch.click();
    await expect(exemptSwitch).toHaveAttribute("aria-checked", "false");
    await expect(page.getByTestId("gmf-exemption-verdict")).toContainText(
      "$60,000 / mes",
    );
  });

  test("Calculadoras bancarias muestran meta de ingreso mensual, presets y captura visible", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/lulo");

    await expect(page.locator("#meta-ingreso-mensual-titulo")).toBeVisible();
    await expect(page.getByTestId("bank-goal-capital")).toBeVisible();

    const initialCapital = await page.getByTestId("bank-goal-capital").textContent();
    await page.getByRole("button", { name: "$1M/mes" }).click();
    const updatedCapital = await page.getByTestId("bank-goal-capital").textContent();
    expect(updatedCapital).not.toBe(initialCapital);

    await page.getByRole("button", { name: "$5M" }).click();
    await expect(page.getByText("Valor total (neto)")).toBeVisible();

    await expect(
      page.getByPlaceholder("tu@correo.com para recibirla gratis"),
    ).toBeVisible();
  });

  test("Calculadora de ahorro e inversión ofrecen presets 1-clic, captura visible y meta con IPC", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/calculadora-de-ahorro",
    );

    await expect(page.locator("#meta-ahorro-inflacion-titulo")).toBeVisible();
    await expect(
      page.getByPlaceholder("tu@correo.com para recibirla gratis"),
    ).toBeVisible();

    const initialMonthly = await page
      .getByTestId("savings-goal-monthly")
      .textContent();
    await page.getByRole("button", { name: "Cuota inicial ($40M)" }).click();
    const updatedMonthly = await page
      .getByTestId("savings-goal-monthly")
      .textContent();
    expect(updatedMonthly).not.toBe(initialMonthly);

    await page
      .getByRole("button", { name: /Fondo de emergencia \(\$2M \+ \$400k\/mes\)/i })
      .click();
    await expect(page.getByText("RESULTADOS")).toBeVisible();

    await page.goto(
      "http://localhost:3000/calculadoras/simulador-de-inversion",
    );
    await expect(page.locator("#meta-ahorro-inflacion-titulo")).toBeVisible();
    await expect(page.getByTestId("savings-goal-real-rate")).toBeVisible();
  });

  test("Vitrina /recursos permite descargar gratis las 4 plantillas base como downsell", async ({
    page,
  }) => {
    await page.route("**/api/subscribe", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          alreadySubscribed: false,
          persisted: true,
          welcomeEmailSent: true,
        }),
      });
    });

    await page.goto("http://localhost:3000/recursos");

    await expect(page.locator("#plantillas-gratis-titulo")).toBeVisible();
    await page
      .getByRole("radio", { name: /Comparador CDT vs\. Cuenta Remunerada/i })
      .click();

    await page.locator("#recursos-free-email").fill("ahorrador@example.com");
    await page
      .getByRole("button", { name: "Descargar plantilla gratis" })
      .click();

    await expect(
      page.getByText(/Tu descarga ha comenzado automáticamente/i),
    ).toBeVisible();
  });
});
