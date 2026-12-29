export interface BuiltInLeadMagnet {
  slug: string;
  title: string;
  filename: string;
  contentType: string;
  buildContent: () => string;
}

export type CalculatorCtaId =
  | "4x1000"
  | "credito"
  | "ahorro"
  | "leasing-vivienda"
  | "rentabilidad"
  | "inversion"
  | "comparador-tarjetas"
  | "conversor-dolares"
  | "prima-cesantias"
  | "comprar-arrendar"
  | "retencion-salario"
  | "freelance-pila"
  | "topes-renta"
  | "liquidacion-laboral"
  | "pension-comparador"
  | "gastos-notariales"
  | "presupuesto-50-30-20"
  | "compra-vehiculo"
  | "inversion-etfs"
  | "compra-cartera"
  | "cdt-escalera"
  | "fpv-afc-etf"
  | "costo-real-tarjeta"
  | "abonos-extra-hipoteca"
  | "ganancia-ocasional"
  | "libertad-financiera"
  | "inversion-inmueble"
  | "regimen-simple"
  | "fondo-educacion"
  | "remesas-freelancers"
  | "seguro-vida-ahorro"
  | "credito-educativo"
  | "costo-empleado-vs-servicios"
  | "credito-usd-vs-cop"
  | "impuesto-dividendos"
  | "factoring-vs-rotativo"
  | "incremento-arriendo-ipc"
  | "leasing-renting-vehicular"
  | "cesantias-retiro";

export interface CalculatorCtaConfig {
  id: CalculatorCtaId;
  leadMagnetSlug: string;
  badge: string;
  headline: string;
  description: string;
  buttonLabel: string;
  proProductId: string;
  proHref: string;
  proLabel: string;
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function toCsv(rows: string[][]): string {
  const body = rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n");
  // BOM UTF-8 para que Excel en Windows/Mac en Colombia reconozca tildes y símbolo $.
  return `\uFEFF${body}\r\n`;
}

export const LEAD_MAGNETS: Record<string, BuiltInLeadMagnet> = {
  "guia-presupuesto-50-30-20-colombia": {
    slug: "guia-presupuesto-50-30-20-colombia",
    title: "Plantilla Gratuita: Presupuesto 50/30/20 + Control 4x1000 Colombia",
    filename: "monopolombiano-presupuesto-50-30-20-y-4x1000-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — GUÍA PRESUPUESTO 50/30/20 + CONTROL 4x1000 (COLOMBIA)", "", "", "", ""],
        ["Instrucciones: Abre en Excel o Google Sheets y reemplaza los valores de ejemplo en la columna Monto COP.", "", "", "", ""],
        ["", "", "", "", ""],
        ["1. RESUMEN MENSUAL 50/30/20", "Categoría", "Meta %", "Monto Presupuestado (COP)", "Monto Real (COP)"],
        ["Ingreso Neto Mensual (Salario + Extras)", "Ingreso", "100%", "4000000", "4000000"],
        ["Arriendo o cuota vivienda", "Necesidades (50%)", "25%", "1000000", ""],
        ["Mercado y alimentación básica", "Necesidades (50%)", "12%", "480000", ""],
        ["Servicios públicos, celular e internet", "Necesidades (50%)", "6%", "240000", ""],
        ["Transporte / gasolina / SOAT prorrateado", "Necesidades (50%)", "7%", "280000", ""],
        ["Salidas, restaurantes y entretenimiento", "Deseos (30%)", "15%", "600000", ""],
        ["Suscripciones, compras y viajes", "Deseos (30%)", "15%", "600000", ""],
        ["Fondo de emergencia (Cuentas EA / CDT)", "Ahorro e Inversión (20%)", "10%", "400000", ""],
        ["Abono extra a deuda más cara o inversión", "Ahorro e Inversión (20%)", "10%", "400000", ""],
        ["", "", "", "", ""],
        ["2. CONTROL DE CUENTAS Y 4x1000 (GMF 0.4%)", "Entidad / Cuenta", "¿Marcada Exenta (350 UVT)?", "Movimientos del Mes (COP)", "4x1000 Estimado (COP)"],
        ["Cuenta Principal (Nómina)", "Bancolombia / Davivienda / Otro", "SI (1 sola cuenta por persona)", "3500000", "0"],
        ["Cuenta Remunerada / Cajita", "Nu / Lulo / Pibank / Bold / Global66", "NO", "1500000", "6000"],
        ["Billetera Digital", "Nequi / Daviplata / RappiPay", "Verificar tope UVT", "800000", "3200"],
        ["", "", "", "", ""],
        ["3. INVENTARIO DE DEUDAS (MÉTODO AVALANCHA)", "Entidad", "Saldo Actual (COP)", "Tasa EA %", "Cuota Mínima (COP)"],
        ["Tarjeta de Crédito 1", "Banco", "2500000", "28.5%", "180000"],
        ["Crédito Libre Inversión", "Banco", "8000000", "19.8%", "340000"],
        ["", "", "", "", ""],
        ["¿Quieres la versión PRO automatizada con fórmulas dinámicas, amortización y dashboard? Visita https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "checklist-vivienda-vis-colombia": {
    slug: "checklist-vivienda-vis-colombia",
    title: "Checklist Gratis: Compra de Vivienda VIS/No VIS y Leasing Colombia",
    filename: "monopolombiano-checklist-vivienda-vis-y-leasing-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — CHECKLIST COMPRADOR DE VIVIENDA VIS / NO VIS Y LEASING (COLOMBIA)", "", "", "", ""],
        ["Instrucciones: Usa esta hoja para validar tus costos reales antes de firmar promesa de compraventa o leasing.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Etapa", "Concepto / Verificación", "Responsable", "Estimado COP", "Estado (Pendiente/Listo)"],
        ["1. Capacidad de Pago", "Cuota mensual máxima <= 30% de ingresos netos del hogar", "Comprador", "0", "Pendiente"],
        ["1. Capacidad de Pago", "Cuota inicial (20% Leasing / 30% Crédito Hipotecario)", "Comprador", "0", "Pendiente"],
        ["1. Capacidad de Pago", "Saldo disponible en Cesantías + Ahorro Programado / AFC", "Comprador / Fondo", "0", "Pendiente"],
        ["2. Comparativo Crédito", "Cotización en Pesos Cuota Fija (tasa EA y seguro de vida/incendio)", "Banco 1", "0", "Pendiente"],
        ["2. Comparativo Crédito", "Cotización en UVR (evaluar riesgo de inflación)", "Banco 2", "0", "Pendiente"],
        ["2. Comparativo Crédito", "Cotización Leasing Habitacional (opción de compra y menor inicial)", "Banco 3", "0", "Pendiente"],
        ["3. Gastos Ocultos de Cierre", "Avalúo comercial y estudio de títulos", "Banco / Perito", "0", "Pendiente"],
        ["3. Gastos Ocultos de Cierre", "Gastos notariales de escrituración (aprox. 0.54% - 1%)", "Notaría", "0", "Pendiente"],
        ["3. Gastos Ocultos de Cierre", "Boleta fiscal / Impuesto de registro + Beneficencia", "Gobernación / Registro", "0", "Pendiente"],
        ["3. Gastos Ocultos de Cierre", "Fondo de reserva para mudanza, adecuaciones y administración", "Comprador", "0", "Pendiente"],
        ["", "", "", "", ""],
        ["¿Quieres el Kit PRO de Vivienda en Excel/Sheets con simulador Pesos vs UVR vs Leasing y abonos a capital? Visita https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "plan-salida-deudas-y-tarjetas-colombia": {
    slug: "plan-salida-deudas-y-tarjetas-colombia",
    title: "Plantilla Gratis: Control de Tarjetas y Plan Salida de Deudas Colombia",
    filename: "monopolombiano-control-tarjetas-y-deudas-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — CONTROL DE TARJETAS Y PLAN SALIDA DE DEUDAS (COLOMBIA)", "", "", "", "", ""],
        ["Instrucciones: Lista tus tarjetas y créditos vigentes, ordena por tasa EA (Avalancha) o saldo (Bola de Nieve) y asigna un abono extra mensual.", "", "", "", "", ""],
        ["", "", "", "", "", ""],
        ["1. INVENTARIO DE TARJETAS DE CRÉDITO", "Banco / Franquicia", "Cuota de Manejo Mensual (COP)", "Fecha de Corte / Pago", "Tasa EA %", "Saldo Actual (COP)"],
        ["Tarjeta Principal (1 cuota / cashback)", "Banco 1 / Visa", "0", "Corte 15 / Pago 05", "27.5%", "850000"],
        ["Tarjeta Secundaria (compras diferidas)", "Banco 2 / Mastercard", "29900", "Corte 20 / Pago 10", "28.9%", "3200000"],
        ["", "", "", "", "", ""],
        ["2. PLAN DE ATAQUE (AVALANCHA VS BOLA DE NIEVE)", "Entidad", "Saldo Actual (COP)", "Tasa EA %", "Cuota Mínima (COP)", "Abono Extra Mensual (COP)"],
        ["Prioridad 1 (Mayor Tasa EA / Avalancha)", "Tarjeta Secundaria", "3200000", "28.9%", "210000", "250000"],
        ["Prioridad 2 (Siguiente Tasa EA)", "Crédito Libre Inversión", "7500000", "21.4%", "320000", "0"],
        ["Prioridad 3 (Menor Tasa EA)", "Crédito Vehículo / Libranza", "14000000", "16.5%", "480000", "0"],
        ["", "", "", "", "", ""],
        ["3. CHECKLIST ANTES DE PEDIR COMPRA DE CARTERA O NUEVA TARJETA", "Criterio a Verificar", "Tu Banco Actual", "Oferta Nueva", "Ahorro Estimado", "Decisión"],
        ["Tasa EA efectiva", "Debe bajar al menos 3 a 5 puntos EA reales", "28.9%", "19.5%", "Calcular en /calculadoras/calculadora-de-credito", "Evaluar"],
        ["Cuota de manejo y seguros", "Sumar cuota de manejo + seguro de vida mensual", "29900", "0", "358800/año", "Revisar"],
        ["Plazo total", "No alargar el plazo solo para bajar la cuota si sube el interés total", "18 meses", "18 meses", "Mantener plazo", "Validar"],
        ["", "", "", "", "", ""],
        ["¿Quieres ordenar tus tarjetas y armar tu plan paso a paso en vivo? Reserva tu Diagnóstico Financiero 1-a-1 en https://monopolombiano.com/recursos", "", "", "", "", ""],
      ]),
  },
  "comparativa-cdt-vs-cuenta-remunerada-colombia": {
    slug: "comparativa-cdt-vs-cuenta-remunerada-colombia",
    title: "Plantilla Gratis: Comparador CDT vs. Cuenta Remunerada Colombia",
    filename: "monopolombiano-comparador-cdt-vs-cuenta-remunerada-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — COMPARADOR CDT VS. CUENTA REMUNERADA Y METAS DE AHORRO (COLOMBIA)", "", "", "", "", ""],
        ["Instrucciones: Abre en Excel o Google Sheets, ingresa tu capital y compara rendimiento neto tras retención y 4x1000.", "", "", "", "", ""],
        ["", "", "", "", "", ""],
        ["1. COMPARATIVO RÁPIDO CDT VS. CUENTA REMUNERADA", "Producto", "Capital Inicial (COP)", "Plazo (Días)", "Tasa EA Bruta %", "Retención en la Fuente / Liquidez"],
        ["Cuenta Remunerada / Cajita (Nu, Lulo, Pibank, Bold, Global66)", "Cuenta EA", "5000000", "180", "9.5%", "7% sobre rendimientos / Liquidez inmediata"],
        ["CDT Digital / Bancario a 6 meses", "CDT Tradicional", "5000000", "180", "10.2%", "4% sobre rendimientos / Dinero quieto hasta vencimiento"],
        ["CDT a 12 meses", "CDT Largo Plazo", "5000000", "360", "10.5%", "4% sobre rendimientos / Revisar 4x1000 al retirar"],
        ["", "", "", "", "", ""],
        ["2. CHECKLIST PARA DECIDIR ANTES DE INVERTIR EN COLOMBIA", "Criterio", "Te conviene Cuenta Remunerada", "Te conviene CDT", "Notas Prácticas", "Estado"],
        ["Objetivo del dinero", "Fondo de emergencia o imprevistos", "SI", "NO", "Necesitas disponibilidad el mismo día", "Revisar"],
        ["Horizonte fijo (6 a 12+ meses)", "Dinero que no tocarás hasta fecha exacta", "Solo si paga más neto", "SI", "Amarra tasa EA fija si tasas van bajando", "Revisar"],
        ["Impacto del 4x1000 (0.4%)", "Movimientos mensuales o cuenta exenta (350 UVT)", "Marca 1 cuenta exenta o usa transferencia interna", "Evalúa si te cobran 4x1000 al abrir y retirar", "En plazos cortos (<90 días) el 4x1000 puede comerse la ganancia", "Revisar"],
        ["Aportes periódicos quincenales", "Ahorras cada mes o quincena", "SI (cajitas permiten abonar)", "NO (CDT suele ser monto único)", "Combina ahorro mensual en cuenta EA y pasa excedentes a CDT", "Revisar"],
        ["", "", "", "", "", ""],
        ["3. TABLA DE METAS DE AHORRO E INVERSIÓN", "Meta Financiera", "Monto Objetivo (COP)", "Aporte Mensual (COP)", "Vehículo (Cuenta EA / CDT / ETF)", "Fecha Objetivo"],
        ["Fondo de emergencia (3 a 6 meses)", "12000000", "600000", "Cuenta Remunerada EA", "2027-06-30"],
        ["Cuota inicial vivienda / inversión", "30000000", "1000000", "CDT + Cuenta AFC/EA", "2028-06-30"],
        ["", "", "", "", "", ""],
        ["Compara las tasas EA vigentes hoy en https://monopolombiano.com/calculadoras/calculadora-de-rentabilidad o da el salto con nuestra Plantilla PRO en https://monopolombiano.com/recursos", "", "", "", "", ""],
      ]),
  },
  "guia-prima-y-cesantias-colombia": {
    slug: "guia-prima-y-cesantias-colombia",
    title: "Plantilla Gratis: Calculadora de Prima, Cesantías y Reparto Inteligente",
    filename: "monopolombiano-prima-cesantias-y-reparto-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — PLANIFICADOR DE PRIMA DE SERVICIOS Y CESANTÍAS (COLOMBIA)", "", "", "", ""],
        ["Instrucciones: Reemplaza salario, auxilio de transporte y días trabajados para organizar el destino de tu prima e intereses de cesantías.", "", "", "", ""],
        ["", "", "", "", ""],
        ["1. LIQUIDACIÓN DE PRESTACIONES SOCIALES", "Concepto", "Fórmula Legal Colombia (CST)", "Valor Estimado (COP)", "Fecha Límite Legal"],
        ["Salario mensual + promedio variable", "Base salarial", "Salario ordinario + comisiones/extras", "2500000", "Mensual"],
        ["Auxilio de transporte 2026 (<= 2 SMMLV)", "Base prestacional", "Incluido por ley en Prima y Cesantías", "249095", "Mensual"],
        ["Prima de servicios semestral (180 días)", "Art. 306 CST", "(Base * Días del semestre) / 360", "1374548", "30 de junio / 20 de diciembre"],
        ["Cesantías anuales (360 días)", "Art. 249 CST", "(Base * Días del año) / 360", "2749095", "14 de febrero (al fondo)"],
        ["Intereses a las cesantías (12% anual)", "Ley 52 de 1975", "(Cesantías * Días * 0.12) / 360", "329891", "31 de enero (directo al empleado)"],
        ["", "", "", "", ""],
        ["2. PLAN DE REPARTO INTELIGENTE DE LA PRIMA (REGLA 50 / 30 / 20)", "Destino", "% Sugerido", "Monto en COP", "Herramienta Monopolombiano"],
        ["Fondo de emergencia o Cuenta Remunerada EA", "Liquidez / Ahorro", "40%", "549819", "/calculadoras/calculadora-de-rentabilidad"],
        ["Abono extra a deuda cara (tarjeta o libre inversión)", "Reducir intereses", "30%", "412364", "/calculadoras/calculadora-de-credito"],
        ["Gastos de temporada / regalos / viajes sin endeudarte", "Disfrute consciente", "30%", "412365", "/calculadoras/calculadora-de-ahorro"],
        ["", "", "", "", ""],
        ["¿Quieres la Plantilla Maestra PRO en Excel/Sheets con presupuesto automático, control 4x1000 y bola de nieve? Visita https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-retencion-y-salario-colombia": {
    slug: "guia-retencion-y-salario-colombia",
    title: "Plantilla Gratis: Retención en la Fuente (UVT 2026) y Salario Neto",
    filename: "monopolombiano-retencion-y-salario-neto-2026-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — DEPURACIÓN DE RETENCIÓN EN LA FUENTE Y SALARIO NETO (COLOMBIA 2026)", "", "", "", ""],
        ["Instrucciones: Reemplaza tu salario bruto y deducciones mensuales para validar tu base en UVT 2026 ($52.374 COP).", "", "", "", ""],
        ["", "", "", "", ""],
        ["1. PARÁMETROS OFICIALES COLOMBIA 2026", "Valor", "Norma / Referencia", "Notas Prácticas", ""],
        ["UVT 2026", "52374", "Resolución DIAN 000238", "Tope exento tabla Art. 383: 95 UVT ($4.975.530)", ""],
        ["SMMLV 2026", "1750905", "Decreto salarial 2026", "FSP aplica desde 4 SMMLV ($7.003.620)", ""],
        ["Salario Integral Mínimo (13 SMMLV)", "22761765", "Art. 132 CST", "IBC 70% = $15.933.236 COP", ""],
        ["", "", "", "", ""],
        ["2. CHECKLIST DE DEDUCCIONES PERMITIDAS (LEY 2277)", "Tope Mensual UVT", "Tope Mensual COP (2026)", "Tu Valor Mensual (COP)", "Estado"],
        ["Aportes obligatorios Salud (4%) + Pensión (4%) + FSP", "INCRNGO sin tope global", "Según IBC", "480000", "Obligatorio"],
        ["Dependiente económico (10% bruto)", "Hasta 32 UVT/mes", "1675968", "0", "Verificar certificado"],
        ["Medicina prepagada / seguros de salud", "Hasta 16 UVT/mes", "837984", "0", "Pedir certificado anual"],
        ["Intereses crédito hipotecario / leasing", "Hasta 100 UVT/mes", "5237400", "0", "Pedir certificado banco"],
        ["Aportes voluntarios AFC / FPV", "Hasta 30% ingreso", "Sujeto a tope global 40% / 1.340 UVT año", "0", "Ideal para cuota inicial"],
        ["", "", "", "", ""],
        ["Simula en vivo tu caso en https://monopolombiano.com/calculadoras/calculadora-retencion-y-salario o agenda un Diagnóstico 1-a-1 en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-tarifa-freelance-pila-colombia": {
    slug: "guia-tarifa-freelance-pila-colombia",
    title: "Plantilla Gratis: Tarifa Freelance y Control PILA 40% (Colombia 2026)",
    filename: "monopolombiano-tarifa-freelance-y-pila-2026-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — CONTROL DE TARIFA FREELANCE Y PILA INDEPENDIENTES (COLOMBIA 2026)", "", "", "", ""],
        ["Instrucciones: Ingresa tus contratos mensuales y controla IBC al 40%, aportes PILA, retención y reserva de vacaciones.", "", "", "", ""],
        ["", "", "", "", ""],
        ["1. PARÁMETROS PILA INDEPENDIENTES 2026", "Valor / Porcentaje", "Base Legal / Regla", "Ejemplo $8.000.000", "Notas"],
        ["SMMLV 2026 (Piso mínimo IBC)", "1750905", "Decreto salarial 2026", "3200000", "IBC = MAX(SMMLV, 40% del ingreso)"],
        ["UVT 2026", "52374", "Resolución DIAN 000238", "Base Art. 383 ET", "Aplica si entregas carta ≤1 trabajador"],
        ["Salud Independiente", "12.5%", "Sobre IBC (40%)", "400000", "Obligatorio mes vencido"],
        ["Pensión Independiente", "16.0%", "Sobre IBC (40%)", "512000", "Obligatorio (FSP si IBC >= 4 SMMLV)"],
        ["ARL Riesgo I (Oficina / Tech)", "0.522%", "Sobre IBC (40%)", "16704", "Desde Riesgo I hasta Riesgo V"],
        ["", "", "", "", ""],
        ["2. RESERVA MENSUAL PARA IGUALAR SALARIO ORDINARIO", "Concepto", "Porcentaje Sugerido", "Valor Mensual (COP)", "Destino Sugerido"],
        ["Planilla PILA mensual", "Seguridad social", "11.6% - 13% del contrato", "928704", "Pagar por operador PILA"],
        ["Provisión Renta / Retención", "Impuesto anual DIAN", "8% - 12% según deducciones", "640000", "Cuenta remunerada EA separada"],
        ["Fondo vacaciones e incapacidades", "15 días hábiles al año", "4.5% - 6% del ingreso", "400000", "Cajita / bolsillo independiente"],
        ["", "", "", "", ""],
        ["Calcula tu tarifa exacta en https://monopolombiano.com/calculadoras/tarifa-freelance-independientes o reserva un Diagnóstico 1-a-1 en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-topes-declarar-renta-colombia": {
    slug: "guia-topes-declarar-renta-colombia",
    title: "Checklist Gratis: Topes para Declarar Renta en Colombia (UVT 2025/2026)",
    filename: "monopolombiano-topes-y-checklist-declarar-renta-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — VERIFICADOR DE TOPES Y CHECKLIST DECLARACIÓN DE RENTA DIAN (COLOMBIA)", "", "", "", ""],
        ["Instrucciones: Revisa los 5 topes en UVT y marca tus documentos soporte antes de tu fecha límite DIAN.", "", "", "", ""],
        ["", "", "", "", ""],
        ["1. TOPES LEGALES PERSONAS NATURALES", "Tope en UVT", "Base 2025 (Declaras 2026 · UVT $49.799)", "Proyección 2026 (UVT $52.374)", "Tu Valor Real (COP)"],
        ["Patrimonio bruto a 31 de diciembre", "Mayor a 4.500 UVT", "224095500", "235683000", ""],
        ["Ingresos brutos totales del año", "Igual o mayor a 1.400 UVT", "69718600", "73323600", ""],
        ["Consumos con tarjeta de crédito", "Mayor a 1.400 UVT", "69718600", "73323600", ""],
        ["Valor total de compras y consumos", "Mayor a 1.400 UVT", "69718600", "73323600", ""],
        ["Consignaciones bancarias, depósitos o inversiones", "Mayor a 1.400 UVT", "69718600", "73323600", ""],
        ["", "", "", "", ""],
        ["2. CHECKLIST DE DOCUMENTOS Y DEDUCCIONES (LEY 2277)", "Documento / Certificado", "Beneficio Tributario", "Aplica (SI/NO)", "Estado"],
        ["Ingresos laborales y retenciones", "Certificado Formulario 220 + extractos", "Descuenta retenciones ya practicadas", "SI", "Pendiente"],
        ["Cuentas, CDTs, cajitas y 4x1000", "Certificados bancarios a dic 31", "50% del GMF (4x1000) es deducible", "SI", "Pendiente"],
        ["Medicina prepagada y dependientes", "Certificado anual prepagada / registro", "Hasta 16 UVT/mes prepagada y 72 UVT/año por dependiente", "Revisar", "Pendiente"],
        ["Intereses de vivienda / Leasing", "Certificado entidad financiera", "Deducible hasta 1.200 UVT anuales", "Revisar", "Pendiente"],
        ["Facturas electrónicas con pago bancario", "Resumen DIAN / facturación electrónica", "1% adicional deducible hasta 240 UVT anuales", "Revisar", "Pendiente"],
        ["", "", "", "", ""],
        ["Verifica tus topes al instante en https://monopolombiano.com/calculadoras/topes-declarar-renta o agenda tu Diagnóstico 1-a-1 en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-liquidacion-laboral-colombia": {
    slug: "guia-liquidacion-laboral-colombia",
    title: "Plantilla Gratis: Checklist Liquidación Laboral e Indemnización Colombia",
    filename: "monopolombiano-checklist-liquidacion-laboral-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — CHECKLIST LIQUIDACIÓN LABORAL E INDEMNIZACIÓN (COLOMBIA 2026)", "", "", "", ""],
        ["Instrucciones: Verifica cada rubro antes de firmar paz y salvo laboral y asigna tu efectivo entre colchón EA y gastos.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Concepto", "Base Legal CST", "Incluye Auxilio Transporte ($249.095)", "Monto Estimado (COP)", "Verificado (SI/NO)"],
        ["Salarios pendientes del último periodo", "Art. 134 CST", "Proporcional si <= 2 SMMLV", "1750000", "Pendiente"],
        ["Prima de servicios proporcional", "Art. 306 CST", "SI (si salario <= 2 SMMLV)", "1166667", "Pendiente"],
        ["Cesantías del año no consignadas", "Art. 249 CST", "SI (si salario <= 2 SMMLV)", "2333333", "Pendiente"],
        ["Intereses a las cesantías (12% anual)", "Ley 52 de 1975", "Calculado sobre cesantías", "186667", "Pendiente"],
        ["Vacaciones no disfrutadas", "Art. 186 / 189 CST", "NO (solo salario ordinario)", "1166667", "Pendiente"],
        ["Indemnización despido sin justa causa", "Art. 64 CST", "NO (30+20 días o 20+15 días)", "8166667", "Pendiente"],
        ["", "", "", "", ""],
        ["Calcula tu liquidación exacta en https://monopolombiano.com/calculadoras/liquidacion-laboral-colombia o agenda un Diagnóstico 1-a-1 en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-pension-colpensiones-vs-rais-colombia": {
    slug: "guia-pension-colpensiones-vs-rais-colombia",
    title: "Guía Gratis: Comparativa Colpensiones vs. RAIS y Brecha Pensional (2,3 SMMLV)",
    filename: "monopolombiano-guia-pension-colpensiones-vs-rais-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — COMPARATIVA PENSIÓN COLPENSIONES VS. RAIS Y PILAR 2,3 SMMLV (2026)", "", "", "", ""],
        ["Instrucciones: Revisa tus semanas en historia laboral, compara tu mesada estimada y planea tu ahorro complementario.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Paso / Variable", "Regla en Colombia (2026)", "Tu Dato Actual", "Meta / Referencia", "Estado"],
        ["Edad de pensión legal", "62 años hombres / 57 años mujeres", "", "Verificar años faltantes", "Pendiente"],
        ["Semanas mínimas Colpensiones", "1.300 hombres / 1.250 mujeres (2026)", "", "Descargar historia laboral", "Pendiente"],
        ["Umbral Pilar Contributivo", "2,3 SMMLV ($4.027.082 COP)", "", "RPM hasta 2,3 + ACCAI excedente", "Pendiente"],
        ["Régimen de Transición Ley 2381", "900 semanas hombres / 750 mujeres", "", "Validar fecha de corte", "Pendiente"],
        ["Aporte neto cuenta RAIS", "11,5% del IBC al ahorro individual", "", "Revisar extracto y multifondo", "Pendiente"],
        ["Ahorro voluntario / FPV / ETF", "Cerrar brecha vs. 80% salario actual", "", "Deducible en retención (AFC/FPV)", "Pendiente"],
        ["", "", "", "", ""],
        ["Simula tu pensión en https://monopolombiano.com/calculadoras/pension-colpensiones-vs-rais o reserva un Diagnóstico 1-a-1 en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-compra-vehiculo-colombia": {
    slug: "guia-compra-vehiculo-colombia",
    title: "Checklist Gratis: Costo Real de Comprar Carro o Moto en Colombia",
    filename: "monopolombiano-checklist-compra-vehiculo-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — CHECKLIST COSTO REAL DE VEHÍCULO EN COLOMBIA (CRÉDITO VS. CONTADO)", "", "", "", ""],
        ["Instrucciones: Reemplaza los valores de ejemplo antes de firmar crédito vehicular o comprar de contado en Colombia.", "", "", "", ""],
        ["", "", "", "", ""],
        ["1. COSTOS INICIALES Y FINANCIACIÓN", "Concepto", "Referencia Colombia", "Valor Estimado (COP)", "Estado"],
        ["Precio vehículo", "Carro / Moto", "Nuevo o usado", "68000000", "Pendiente"],
        ["Cuota inicial (20% - 30%)", "Regla saludable", "Ideal >= 20% para bajar intereses", "13600000", "Pendiente"],
        ["Matrícula o traspaso + retención 1%", "Trámite RUNT / Secretaría", "1.4% - 1.8% del valor", "1224000", "Pendiente"],
        ["", "", "", "", ""],
        ["2. COSTOS ANUALES Y MENSUALES OBLIGATORIOS", "Periodicidad", "Notas Clave", "Valor Anual (COP)", "Equivalente Mensual (COP)"],
        ["SOAT vigente", "Anual", "Tarifa regulada por cilindraje/antigüedad", "520000", "43333"],
        ["Seguro Todo Riesgo", "Anual", "Comparar deducibles y asistencias", "2600000", "216667"],
        ["Impuesto vehicular departamental", "Anual", "1.5% / 2.5% / 3.5% según avalúo", "1700000", "141667"],
        ["Mantenimiento + tecnomecánica", "Anual", "Aceite, llantas, frenos y revisión", "2200000", "183333"],
        ["Gasolina, peajes y parqueadero", "Mensual", "Presupuesto operativo mensual", "7800000", "650000"],
        ["", "", "", "", ""],
        ["Simula crédito vs. contado en https://monopolombiano.com/calculadoras/compra-vehiculo-colombia o descarga la Plantilla PRO en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-inversion-etfs-colombia": {
    slug: "guia-inversion-etfs-colombia",
    title: "Plantilla Gratis: Inversión en ETFs / S&P 500 desde Colombia (TRM y Tributación)",
    filename: "monopolombiano-guia-etfs-y-acciones-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — PLANIFICADOR DE INVERSIÓN EN ETFS Y ACCIONES DESDE COLOMBIA", "", "", "", ""],
        ["Instrucciones: Compara comisiones cambiarias, retención de dividendos y regla tributaria entre MGC local y bróker en USD.", "", "", "", ""],
        ["", "", "", "", ""],
        ["1. PARÁMETROS DEL PORTAFOLIO", "MGC / Bróker Local (BVC)", "Bróker Exterior (EE. UU.)", "Bróker Exterior (UCITS Irlanda)", "Notas"],
        ["Moneda de operación", "COP", "USD", "USD", "MGC replica subyacentes en USD"],
        ["Retención sobre dividendos", "15% - 30% en origen", "30% (Formulario W-8BEN)", "15% (domicilio Irlanda)", "UCITS reduce retención a la mitad"],
        ["Venta / Ganancia ocasional (>2 años)", "Exento Art. 36-1 ET (verificar ETF)", "15% sobre ganancia neta", "15% sobre ganancia neta", "Validar requisitos Art. 36-1 ET"],
        ["Comisión entrada / giro FX", "0.25% - 0.35% + IVA", "0.6% - 2.5% giro + comisión", "0.6% - 2.5% giro + comisión", "Comparar spread TRM"],
        ["", "", "", "", ""],
        ["2. SEGUIMIENTO DE APORTES MENSUALES (DCA)", "Fecha", "Aporte COP", "TRM del Día", "ETF / Fondo"],
        ["Mes 1", "2027-01-15", "800000", "4150", "CSPX / VOO / MGC"],
        ["Mes 2", "2027-02-15", "800000", "4180", "CSPX / VOO / MGC"],
        ["", "", "", "", ""],
        ["Simula tu portafolio en https://monopolombiano.com/calculadoras/inversion-etfs-colombia o reserva tu Diagnóstico 1-a-1 en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-compra-cartera-colombia": {
    slug: "guia-compra-cartera-colombia",
    title: "Plantilla Gratis: Evaluación de Compra de Cartera y Plan de Flujo (Colombia)",
    filename: "monopolombiano-guia-compra-de-cartera-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — EVALUADOR DE COMPRA DE CARTERA Y UNIFICACIÓN DE DEUDAS (COLOMBIA)", "", "", "", ""],
        ["Instrucciones: Lista tus tarjetas y créditos actuales incluyendo cuota de manejo y seguro antes de aceptar una compra de cartera.", "", "", "", ""],
        ["", "", "", "", ""],
        ["1. INVENTARIO DE DEUDAS ACTUALES", "Saldo (COP)", "Tasa EA (%)", "Cuota Mensual (COP)", "Manejo / Seguro Mes (COP)"],
        ["Tarjeta Banco A", "9500000", "28.5", "520000", "32000"],
        ["Tarjeta Banco B", "5500000", "27.8", "310000", "26000"],
        ["Crédito Libre Inversión", "14000000", "19.8", "520000", "35000"],
        ["", "", "", "", ""],
        ["2. CHECKLIST ANTES DE FIRMAR COMPRA DE CARTERA", "Qué validar", "Meta recomendada", "Estado", "Notas"],
        ["Reducción real de tasa EA", "Nueva EA vs. promedio ponderado", "Al menos -4 a -5 puntos EA", "Pendiente", "Validar tasa en pagaré"],
        ["No caer en trampa de plazo largo", "Interés total a nuevo plazo", "Igualar o acortar plazo restante", "Pendiente", "Reinvertir flujo liberado"],
        ["Seguro de deudores y estudio", "Costo mensual + desembolso + 4x1000", "Que no borre el ahorro de tasa", "Pendiente", "Pedir paz y salvo tarjetas"],
        ["", "", "", "", ""],
        ["Simula tu compra de cartera en https://monopolombiano.com/calculadoras/compra-de-cartera-colombia o agenda un Diagnóstico 1-a-1 en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-cdt-escalera-colombia": {
    slug: "guia-cdt-escalera-colombia",
    title: "Plantilla Gratis: Escalera de CDTs (90/180/360 días) y Control Fogafín",
    filename: "monopolombiano-escalera-cdt-y-cajitas-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — PLANIFICADOR DE ESCALERA DE CDTs Y CAJITA REMUNERADA (COLOMBIA)", "", "", "", ""],
        ["Instrucciones: Reparte tu capital entre liquidez 24/7 y CDTs escalonados a 90, 180 y 360 días cuidando el tope Fogafín de $50M por banco.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Tramo", "% Sugerido", "Capital Ejemplo ($20M)", "Retención en la Fuente", "Disponibilidad"],
        ["Cajita Remunerada Líquida", "25%", "5000000", "7% sobre rendimientos diarios", "Inmediata 24/7"],
        ["Peldaño CDT 90 días", "25%", "5000000", "4% sobre intereses al vencer", "Mes 3 (renovable a 360d)"],
        ["Peldaño CDT 180 días", "25%", "5000000", "4% sobre intereses al vencer", "Mes 6 (renovable a 360d)"],
        ["Peldaño CDT 360 días", "25%", "5000000", "4% sobre intereses al vencer", "Mes 12 (renovable a 360d)"],
        ["", "", "", "", ""],
        ["Control Fogafín ($50.000.000 por banco)", "Si tu total > $50M divide entre 2 entidades", "Revisar exención 4x1000 (350 UVT)", "Pendiente", ""],
        ["", "", "", "", ""],
        ["Simula tu escalera en https://monopolombiano.com/calculadoras/cdt-escalera-colombia o descarga la Plantilla PRO en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-fpv-afc-vs-etf-colombia": {
    slug: "guia-fpv-afc-vs-etf-colombia",
    title: "Planificador Tributario Gratis: FPV vs. Cuenta AFC vs. ETF (Ley 2277)",
    filename: "monopolombiano-fpv-vs-afc-vs-etf-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — COMPARADOR FPV VS. CUENTA AFC VS. ETF DIRECTO (LEY 2277 COLOMBIA)", "", "", "", ""],
        ["Instrucciones: Revisa tu cupo en el tope global (40% / 1.340 UVT anuales) antes de aportar por nómina a FPV o AFC.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Vehículo", "Beneficio Art. 383 ET", "Comisión Típica Anual", "Requisito de Retiro Exento", "Ideal para"],
        ["Fondo de Pensión Voluntaria (FPV)", "Sí (dentro de 30% y tope 1.340 UVT)", "1.5% - 2.5% EA", "10 años de permanencia, pensión o vivienda", "Horizontes medios con cupo tributario"],
        ["Cuenta AFC", "Sí (dentro de 30% y tope 1.340 UVT)", "0% comisión de administración", "Compra de vivienda / cuota hipoteca o 10 años", "Cuota inicial o abonos a vivienda"],
        ["ETF Directo / MGC (BVC)", "No deduce retención mensual", "0.07% - 0.30% EA", "Liquidez total (Art. 36-1 ET en MGC)", "Largo plazo >10 años o tope 1.340 UVT lleno"],
        ["", "", "", "", ""],
        ["Regla Ley 2277 (2026 · UVT $52.374)", "Tope 25% exento: 790 UVT/año", "Tope global: menor entre 40% neto o 1.340 UVT/año", "Pendiente verificar en desprendible", ""],
        ["", "", "", "", ""],
        ["Simula tu caso exacto en https://monopolombiano.com/calculadoras/fpv-vs-afc-vs-etf-colombia o agenda un Diagnóstico 1-a-1 en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-costo-real-tarjeta-colombia": {
    slug: "guia-costo-real-tarjeta-colombia",
    title: "Auditoría Gratis: Costo Real Tarjeta en Cuotas vs. Avance vs. Libre Inversión",
    filename: "monopolombiano-costo-real-tarjeta-y-avances-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — AUDITORÍA DE COSTO REAL EN TARJETA DE CRÉDITO (USURA SFC)", "", "", "", ""],
        ["Instrucciones: Compara la TEA real todo incluido antes de diferir compras a 12-36 cuotas o hacer un avance en efectivo.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Alternativa", "Interés desde Día 1", "Costos Fijos Mensuales", "Riesgo Principal", "Recomendación"],
        ["Compra a 1 cuota", "No (periodo de gracia)", "Solo cuota de manejo si aplica", "Atrasarse del pago mínimo total", "Usar tarjeta $0 cuota y pagar total"],
        ["Diferido 12-36 cuotas", "Desde fecha de corte", "Cuota de manejo + seguro deudores", "Tasa cercana a usura SFC (~29% EA)", "Evitar o migrar a libre inversión"],
        ["Avance en efectivo", "Sí (desde el día 1)", "Comisión avance + 4x1000 + seguro + cuota", "Sobrecosto máximo por intereses diarios", "Reemplazar por libre inversión o fondo"],
        ["Crédito Libre Inversión", "Amortización mensual", "Seguro de vida deudores", "Alargar plazo innecesariamente", "Comparar TEA y cuota total"],
        ["", "", "", "", ""],
        ["Simula tu compra o avance en https://monopolombiano.com/calculadoras/costo-real-tarjeta-credito-colombia", "", "", "", ""],
      ]),
  },
  "guia-abonos-extra-hipoteca-colombia": {
    slug: "guia-abonos-extra-hipoteca-colombia",
    title: "Planificador Gratis: Abonos Extra a Hipoteca y Leasing (Pesos y UVR)",
    filename: "monopolombiano-abonos-extra-hipoteca-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — PLANIFICADOR DE ABONOS EXTRA A HIPOTECA / LEASING (COLOMBIA)", "", "", "", ""],
        ["Instrucciones: Registra tus abonos extraordinarios mensuales o con prima/cesantías y solicita por escrito al banco REDUCIR PLAZO.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Estrategia", "Impacto en Intereses", "Impacto en Seguros (Vida/Incendio)", "Liquidez Mensual", "Recomendación Colombia"],
        ["Sin abonos extra", "Pagas 100% de intereses del contrato", "Pagas seguros todo el plazo original", "Cuota base constante (Pesos) o indexada IPC (UVR)", "Solo si tasa subsidiada < rendimiento neto EA"],
        ["Abono extra -> Reducir Plazo", "Ahorro máximo de intereses compuestos", "Ahorras seguros de cada mes eliminado", "Mantienes cuota base + extra cuando puedas", "Opción recomendada (Ley 546 sin penalidad)"],
        ["Abono extra -> Reducir Cuota", "Ahorro menor que reducir plazo", "Sigues pagando seguros todo el plazo", "Baja tu cuota obligatoria mes a mes", "Útil si necesitas liberar flujo de caja"],
        ["", "", "", "", ""],
        ["Simula tu crédito en Pesos o UVR en https://monopolombiano.com/calculadoras/abonos-extra-hipoteca-colombia o revisa el Kit Vivienda PRO en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-ganancia-ocasional-colombia": {
    slug: "guia-ganancia-ocasional-colombia",
    title: "Guía Gratis: Ganancia Ocasional 15%, Retención 1% y Art. 311-1 ET",
    filename: "monopolombiano-ganancia-ocasional-y-venta-inmuebles-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — CHECKLIST GANANCIA OCASIONAL Y VENTA DE ACTIVOS (COLOMBIA)", "", "", "", ""],
        ["Instrucciones: Verifica tus soportes antes de firmar escritura en notaría o liquidar acciones/ETFs para evitar pagar renta ordinaria.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Concepto / Norma ET", "Tarifa / Tope", "Requisito Clave", "Impacto en Flujo", "Verificación"],
        ["Tenencia >= 2 años (Art. 300 ET)", "15% Ganancia Ocasional (Ley 2277)", "Contar 2 años completos entre compra y venta", "Evita tarifa ordinaria de hasta 39%", "Revisar fecha escritura/compra"],
        ["Retención notarial (Art. 398 ET)", "1% sobre precio de venta", "Aplica a persona natural en venta de inmuebles", "Es anticipo descontable en Renta", "Guardar recibo notarial"],
        ["Exención vivienda (Art. 311-1 ET)", "Hasta 5.000 UVT exentas", "Depositar en AFC / FPV o pagar hipoteca", "Reduce o elimina el impuesto del 15%", "Coordinar giro directo en notaría"],
        ["Acciones BVC / MGC (Art. 36-1 ET)", "0% si <= 3% acciones", "Operar vía bolsa colombiana / MGC", "Exento de renta y ganancia ocasional", "Pedir certificado del bróker"],
        ["", "", "", "", ""],
        ["Simula tu venta neta en https://monopolombiano.com/calculadoras/ganancia-ocasional-e-inmuebles-colombia", "", "", "", ""],
      ]),
  },
  "guia-libertad-financiera-colombia": {
    slug: "guia-libertad-financiera-colombia",
    title: "Planificador Gratis: Libertad Financiera (Regla del 4%) en Colombia",
    filename: "monopolombiano-libertad-financiera-regla-4-por-ciento-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — PLANIFICADOR LIBERTAD FINANCIERA (REGLA DEL 4% + IPC + TRM)", "", "", "", ""],
        ["Instrucciones: Calcula tu Número FIRE anual = (Gastos Mensuales Netos * 12) / SWR Efectiva y distribuye tus aportes entre ETFs y cuentas EA.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Tasa de Retiro (SWR)", "Múltiplo de Gastos Anuales", "Perfil Recomendado", "Arrastre Tributario Típico", "Notas Colombia"],
        ["3.5% Conservador", "28.6x", "Retiro temprano (>35 años)", "0% a 10%", "Mayor margen ante inflación IPC y caídas bursátiles"],
        ["4.0% Regla Clásica", "25.0x", "Horizonte estándar (25-30 años)", "0% a 10%", "Combinar ETFs globales + colchón en cuenta EA"],
        ["4.5% Flexible", "22.2x", "Con pensión parcial o ingresos extra", "5% a 15%", "Exige ajustar retiros en años negativos"],
        ["", "", "", "", ""],
        ["Simula tu fecha FIRE en https://monopolombiano.com/calculadoras/libertad-financiera-colombia", "", "", "", ""],
      ]),
  },
  "guia-inversion-inmueble-arriendo-colombia": {
    slug: "guia-inversion-inmueble-arriendo-colombia",
    title: "Plantilla Gratis: Cap Rate, Arriendo Tradicional vs. Renta Corta (Airbnb)",
    filename: "monopolombiano-inversion-inmueble-arriendo-vs-renta-corta-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — EVALUADOR INVERSION INMUEBLE (ARRIENDO VS. RENTA CORTA VS. CDT)", "", "", "", ""],
        ["Instrucciones: Descuenta administración PH, predial, vacancia, mantenimiento e impuestos antes de comparar contra cuentas EA o CDT.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Concepto", "Arriendo Tradicional", "Renta Corta (Airbnb/Booking)", "Cuenta EA / CDT", "Qué verificar"],
        ["Ingresos brutos", "Canon mensual x (1 - vacancia)", "Tarifa noche x 30 x % ocupación", "Tasa EA garantizada", "Verificar reglamento PH (Ley 675) y RNT"],
        ["Gastos operativos", "Admin PH + Predial + Mant.", "Admin + Predial + Servicios + Aseo + 18% plat.", "Retención 7% (EA) / 4% (CDT)", "Proyectar amoblamiento inicial extra"],
        ["Indicador clave", "Cap Rate Neto y Cash-on-Cash", "Ocupación de equilibrio (%)", "Rentabilidad neta libre de gestión", "Comparar patrimonio total a 10 años"],
        ["", "", "", "", ""],
        ["Simula tu inmueble en https://monopolombiano.com/calculadoras/inversion-inmueble-arriendo-vs-renta-corta", "", "", "", ""],
      ]),
  },
  "guia-regimen-simple-vs-ordinario-colombia": {
    slug: "guia-regimen-simple-vs-ordinario-colombia",
    title: "Comparador Gratis: Régimen Simple (RST) vs. Régimen Ordinario en Colombia",
    filename: "monopolombiano-regimen-simple-vs-ordinario-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — COMPARADOR RÉGIMEN SIMPLE (RST) VS. RÉGIMEN ORDINARIO", "", "", "", ""],
        ["Instrucciones: Compara ingresos brutos, costos con factura electrónica, pensión empleador, 0,5% pagos electrónicos y retenciones en la fuente.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Concepto", "Régimen Simple (RST)", "Régimen Ordinario (PN)", "Régimen Ordinario (SAS)", "Referencia Normativa"],
        ["Base gravable", "Ingresos brutos anuales", "Utilidad neta o Renta Exenta 25%", "Utilidad fiscal neta", "Art. 908 ET / Art. 241 ET"],
        ["ICA Territorial", "Incluido en tarifa consolidada", "Se paga aparte (100% deducible)", "Se paga aparte (100% deducible)", "Art. 908 ET"],
        ["Retención en la fuente", "0% (No te practican retefuente)", "Hasta 11% / tabla Art. 383", "2,5% a 11% según actividad", "Art. 911 ET"],
        ["Descuentos clave", "Pensión empleador + 0,5% pagos elec. o GMF", "Costos procedentes o 25% exento (790 UVT)", "Costos procedentes + 50% GMF", "Art. 903 y Art. 912 ET"],
        ["", "", "", "", ""],
        ["Simula tu caso en https://monopolombiano.com/calculadoras/regimen-simple-vs-ordinario-colombia", "", "", "", ""],
      ]),
  },
  "guia-fondo-educacion-colombia": {
    slug: "guia-fondo-educacion-colombia",
    title: "Planificador Gratis: Fondo de Educación Universitaria y Metas USD vs. COP",
    filename: "monopolombiano-fondo-educacion-universitaria-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — PLANIFICADOR FONDO DE EDUCACIÓN Y METAS USD VS. COP", "", "", "", ""],
        ["Instrucciones: Ajusta el costo de la carrera por inflación educativa y TRM para elegir entre Cuenta EA, CDT, ETFs y seguro prepagado.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Vehículo", "Horizonte Ideal", "Moneda", "Impuesto / Retención", "Uso Recomendado"],
        ["Cuenta Remunerada EA", "1 a 3 años", "COP", "7% sobre rendimientos", "Matrículas próximas o reserva de liquidez"],
        ["CDT / Renta Fija", "2 a 5 años", "COP", "4% sobre rendimientos", "Semestres cercanos con tasa fija asegurada"],
        ["ETFs Globales (MGC / USD)", "6 a 18 años", "USD / COP", "0% MGC Art. 36-1 / 15% exterior", "Protección contra inflación educativa y devaluación TRM"],
        ["Seguro / Fideicomiso Prepagado", "5 a 18 años", "COP", "Según póliza", "Congela costo si prefieres cero volatilidad"],
        ["", "", "", "", ""],
        ["Simula tu fondo en https://monopolombiano.com/calculadoras/fondo-educacion-universitaria-colombia", "", "", "", ""],
      ]),
  },
  "guia-remesas-freelancers-colombia": {
    slug: "guia-remesas-freelancers-colombia",
    title: "Comparador Gratis: Remesas y Pagos Internacionales para Freelancers (USD a COP)",
    filename: "monopolombiano-remesas-pagos-freelancers-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — COMPARADOR REMESAS Y PAGOS FREELANCERS (USD A COP)", "", "", "", ""],
        ["Instrucciones: Evalúa spread cambiario sobre TRM, comisión fija/SWIFT, 4x1000 y tope exento de 350 UVT antes de traer tus dólares a Colombia.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Canal", "Spread típico sobre TRM", "Comisión fija / SWIFT", "4x1000 (0,4%)", "Recomendación"],
        ["Global66 / Billetera Multimoneda", "0,5% - 0,8%", "$0 USD", "Aplica sobre >350 UVT al retirar", "Ideal para cobros recurrentes y tarjeta multimoneda"],
        ["Wise + Transferencia local", "0,4% - 0,6%", "~$3,5 USD + 0,55%", "Aplica sobre >350 UVT al retirar", "Tasa cercana a TRM oficial con costo transparente"],
        ["Payoneer / Plataforma Freelance", "2,0% - 3,0%", "$1,5 USD + 0,5%", "Aplica al retirar a banco local", "Útil si el cliente solo paga por plataforma"],
        ["Giro SWIFT Banco Tradicional", "3,0% - 4,5%", "$25 - $37 USD", "Aplica si la cuenta no es exenta", "Evitar para montos bajos/medios por doble castigo"],
        ["", "", "", "", ""],
        ["Simula tus cobros en https://monopolombiano.com/calculadoras/remesas-pagos-freelancers-colombia", "", "", "", ""],
      ]),
  },
  "guia-seguro-vida-ahorro-vs-inversion-colombia": {
    slug: "guia-seguro-vida-ahorro-vs-inversion-colombia",
    title: "Evaluador Gratis: Seguro de Vida con Ahorro vs. Seguro a Término + ETF / CDT",
    filename: "monopolombiano-seguro-vida-ahorro-vs-inversion-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — SEGURO DE VIDA CON AHORRO VS. INVERSIÓN DIRECTA", "", "", "", ""],
        ["Instrucciones: Separa el costo de la protección pura (seguro a término) para medir cuánto pierdes en comisiones e iliquidez en una póliza con ahorro.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Estrategia", "Cobertura Vida", "Comisión / Arrastre anual", "Liquidez", "Impuesto sobre ganancias"],
        ["Seguro de Vida con Ahorro (Dotal)", "Incluida en póliza", "1,8% - 3,0% anual", "Baja (penalidad por rescate anticipado)", "Según condiciones de póliza"],
        ["Seguro a Término + ETFs (MGC / USD)", "Póliza a término pura", "0,10% - 0,30% anual", "Alta (venta T+2 en mercado)", "0% MGC Art. 36-1 / 15% exterior"],
        ["Seguro a Término + CDT", "Póliza a término pura", "0% gestión", "Media (vencimiento 90/180/360d)", "4% retención sobre intereses"],
        ["Seguro a Término + Cuenta EA", "Póliza a término pura", "0% gestión", "Inmediata 24/7", "7% retención sobre intereses"],
        ["", "", "", "", ""],
        ["Simula tu caso en https://monopolombiano.com/calculadoras/seguro-vida-ahorro-vs-inversion-colombia", "", "", "", ""],
      ]),
  },
  "guia-credito-educativo-icetex-colombia": {
    slug: "guia-credito-educativo-icetex-colombia",
    title: "Evaluador Gratis: Crédito Educativo ICETEX vs. Crédito Bancario en Colombia",
    filename: "monopolombiano-credito-educativo-icetex-vs-banco.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — SIMULADOR CRÉDITO EDUCATIVO ICETEX VS. BANCO", "", "", "", ""],
        ["Instrucciones: Evalúa tasa IPC + spread, capitalización en estudios, período de gracia y abonos extra a capital antes de financiar tu carrera o posgrado.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Alternativa", "Tasa de referencia", "Pago en estudios", "Riesgo de capitalización", "Recomendación"],
        ["ICETEX (IPC + 0% a 2%)", "IPC + spread real", "0% / 25% / intereses", "Alto si no pagas intereses en estudio", "Ahorra intereses si abonas intereses mientras estudias"],
        ["Crédito Educativo Bancario", "15% - 20% EA", "Cuota inmediata mensual", "Bajo (amortizas desde mes 1)", "Útil si la familia puede cubrir cuota mensual en estudios"],
        ["Crédito Libre Inversión", "20% - 26% EA", "Cuota inmediata mensual", "Bajo, pero tasa muy costosa", "Evitar salvo montos pequeños o de muy corto plazo"],
        ["", "", "", "", ""],
        ["Simula tu carrera en https://monopolombiano.com/calculadoras/credito-educativo-icetex-vs-banco", "", "", "", ""],
      ]),
  },
  "guia-costo-empleado-vs-servicios-colombia": {
    slug: "guia-costo-empleado-vs-servicios-colombia",
    title: "Matriz Gratis: Costo de Contratar un Empleado vs. Prestación de Servicios (2026)",
    filename: "monopolombiano-costo-empleado-vs-prestacion-servicios.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — COSTO DE CONTRATAR UN EMPLEADO VS. PRESTACIÓN DE SERVICIOS (2026)", "", "", "", ""],
        ["Instrucciones: Estima la carga prestacional y parafiscal real (incluyendo exoneración Art. 114-1 ET <10 SMMLV) y valida riesgo de contrato realidad.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Concepto empleador", "Tarifa / Regla 2026", "Base de cálculo", "Aplica si <10 SMMLV (Art. 114-1)", "Observación"],
        ["Pensión empleador", "12,00%", "IBC (70% en integral)", "SI", "Obligatoria en todo contrato laboral"],
        ["Salud empleador", "8,50%", "IBC", "EXONERADO (0%)", "Aplica si gana >=10 SMMLV o sin exoneración"],
        ["Caja de Compensación (CCF)", "4,00%", "IBC", "SI", "No exonerada por Art. 114-1 ET"],
        ["SENA (2%) + ICBF (3%)", "5,00%", "IBC", "EXONERADO (0%)", "Aplica si gana >=10 SMMLV"],
        ["Prima + Cesantías + Intereses + Vacaciones", "21,83% aprox.", "Salario (+ auxilio excepto vacaciones)", "SI (en ordinario)", "En integral solo aplica 4,17% de vacaciones"],
        ["", "", "", "", ""],
        ["Simula tu nómina en https://monopolombiano.com/calculadoras/costo-empleado-vs-prestacion-servicios", "", "", "", ""],
      ]),
  },
  "guia-credito-usd-vs-cop-colombia": {
    slug: "guia-credito-usd-vs-cop-colombia",
    title: "Matriz Gratis: Crédito y Leasing en Dólares (USD) vs. Pesos (COP)",
    filename: "monopolombiano-credito-dolares-vs-pesos-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — CRÉDITO Y LEASING EN DÓLARES (USD) VS. PESOS (COP)", "", "", "", ""],
        ["Instrucciones: Evalúa tasa fija en pesos vs. deuda en USD sumando devaluación anual proyectada de TRM, spread cambiario y 4x1000.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Variable a validar", "Crédito en Pesos (COP)", "Crédito en Dólares (USD)", "Riesgo clave", "Recomendación"],
        ["Tasa nominal / EA", "Tasa fija en COP (ej. 15% - 17% EA)", "Tasa fija en USD (ej. 8% - 10% EA)", "Diferencial de tasas vs. devaluación", "Calcula el punto de equilibrio de TRM"],
        ["Variación cambiaria (TRM)", "0% (cuota predecible en COP)", "Subida de TRM sube cuota y saldo en pesos", "Choque de +10% o +15% TRM", "Ideal solo si tienes ingresos en USD o forward"],
        ["Spread cambiario y 4x1000", "Sin compra mensual de divisas", "0,3% - 1,0% spread FX + 0,4% GMF opcional", "Encarece cada cuota mes a mes", "Usa cuenta exenta de 4x1000 o canal FX de bajo spread"],
        ["", "", "", "", ""],
        ["Simula tu crédito en https://monopolombiano.com/calculadoras/credito-dolares-vs-pesos-colombia", "", "", "", ""],
      ]),
  },
  "guia-impuesto-dividendos-colombia": {
    slug: "guia-impuesto-dividendos-colombia",
    title: "Matriz Gratis: Impuesto y Retención por Dividendos en Colombia (Ley 2277)",
    filename: "monopolombiano-impuesto-dividendos-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — IMPUESTO Y RETENCIÓN POR DIVIDENDOS EN COLOMBIA (LEY 2277)", "", "", "", ""],
        ["Instrucciones: Verifica si tus dividendos son gravados o no gravados, la retención del 15% (>1.090 UVT) y el descuento tributario del 19% (Art. 254-1 ET).", "", "", "", ""],
        ["", "", "", "", ""],
        ["Escenario / Receptor", "Tarifa previa sociedad", "Retención en la fuente al pago", "Impuesto definitivo renta", "Norma ET"],
        ["PN Residente — No gravados", "0% adicional (ya pagó renta)", "0% <= 1.090 UVT · 15% > 1.090 UVT", "Tabla Art. 241 - Descuento 19% (>1.090 UVT)", "Art. 242 y 254-1 ET"],
        ["PN Residente — Gravados", "35% Art. 240 ET", "35% + 15% sobre el 65% > 1.090 UVT", "Tabla Art. 241 sobre el 65% - Descuento 19%", "Art. 49 par. 2 y 242 ET"],
        ["Sociedad Nacional — No gravados", "0% adicional", "10% trasladable al socio final", "Se traslada retención a PN final", "Art. 242-1 ET"],
        ["No Residente — No gravados", "0% adicional", "20% definitivo", "20% definitivo", "Art. 245 ET"],
        ["", "", "", "", ""],
        ["Simula tus dividendos en https://monopolombiano.com/calculadoras/impuesto-dividendos-colombia", "", "", "", ""],
      ]),
  },
  "guia-factoring-vs-credito-pyme-colombia": {
    slug: "guia-factoring-vs-credito-pyme-colombia",
    title: "Matriz Gratis: Factoring vs. Crédito Rotativo y Liquidez PYME (Colombia)",
    filename: "monopolombiano-factoring-vs-credito-rotativo-pyme-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — FACTORING VS. CRÉDITO ROTATIVO Y LIQUIDEZ PYME (COLOMBIA)", "", "", "", ""],
        ["Instrucciones: Calcula el costo efectivo anual (TEA) real del factoring incluyendo descuento MV, comisión operativa, IVA 19% y 4x1000 frente al rotativo.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Concepto / Parámetro", "Factoring Electrónico (RADIAN)", "Crédito Rotativo Empresarial", "Caja Propia (Cuenta EA)", "Qué revisar antes de firmar"],
        ["Monto base de comparación", "Efectivo neto recibido hoy tras descuentos", "Mismo efectivo neto desembolsado", "Mismo efectivo usado de reserva", "Comparar siempre mismo neto hoy"],
        ["Costo financiero principal", "Tasa descuento MV + comisión % + IVA 19%", "Tasa EA + cuota mensual administración", "Rendimiento dejado de ganar neto (7% ret.)", "Convertir todo a TEA real"],
        ["Liquidez retenida / garantías", "10% - 20% reserva liberada al pago", "Cupo rotativo sin reserva", "Sin deuda ni pago de intereses", "Validar responsabilidad con/sin recurso"],
        ["Uso recomendado", "Descuento pronto pago > costo TEA", "Cuando comisiones factoring > rotativo", "Si tasa EA caja < costo deuda", "Cuidar cupo exento 4x1000"],
        ["", "", "", "", ""],
        ["Simula tu factura en https://monopolombiano.com/calculadoras/factoring-vs-credito-rotativo-colombia o agenda un Diagnóstico 1-a-1 en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-incremento-arriendo-ipc-colombia": {
    slug: "guia-incremento-arriendo-ipc-colombia",
    title: "Guía Gratis: Incremento de Arriendo con IPC y Ley 820 de 2003 (Colombia)",
    filename: "monopolombiano-incremento-arriendo-ipc-ley-820-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — INCREMENTO DE ARRIENDO CON IPC Y LEY 820 DE 2003 (COLOMBIA)", "", "", "", ""],
        ["Instrucciones: Verifica el tope legal de reajuste anual del canon de vivienda urbana, el límite del 1% del valor comercial y tu punto de equilibrio si decides mudarte.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Regla Ley 820 de 2003", "Tope Legal", "Aplica sobre", "Excepción / Aclaración", "Acción recomendada"],
        ["Art. 20 (Reajuste anual)", "Hasta 100% del IPC DANE año anterior", "Solo el canon de arrendamiento", "Solo tras cumplir 12 meses de ejecución", "Pedir soporte escrito del reajuste"],
        ["Art. 18 (Tope comercial)", "Máximo 1% mensual del valor comercial", "Canon mensual vigente", "Valor comercial <= 2x avalúo catastral", "Revisar si el canon ya está cerca del 1%"],
        ["Cuota de administración PH", "No se rige por IPC Ley 820", "Expensas comunes de copropiedad", "Lo fija la asamblea de copropietarios", "Separar canon de administración en recibo"],
        ["Negociación o mudanza", "Contraoferta 1 - 1,5% menor al IPC", "Flujo de caja anual (12 meses)", "Dividir costo de mudanza / ahorro mensual", "Invertir ahorro en cuenta EA líder"],
        ["", "", "", "", ""],
        ["Calcula tu canon legal en https://monopolombiano.com/calculadoras/incremento-arriendo-ipc-colombia o descarga el Kit Vivienda PRO en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-leasing-renting-vehicular-colombia": {
    slug: "guia-leasing-renting-vehicular-colombia",
    title: "Matriz Gratis: Leasing Financiero y Renting Vehicular vs. Compra (Colombia)",
    filename: "monopolombiano-leasing-renting-vehicular-vs-compra-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — LEASING FINANCIERO Y RENTING VEHICULAR VS. COMPRA (COLOMBIA)", "", "", "", ""],
        ["Instrucciones: Compara Contado, Crédito Bancario, Leasing Financiero (opción de compra) y Renting Vehicular con escudo fiscal y costo de oportunidad en cuenta EA.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Variable de comparación", "Compra de Contado", "Crédito Vehicular", "Leasing Financiero", "Renting Vehicular"],
        ["Desembolso inicial típico", "100% del vehículo + 4x1000", "20% - 30% cuota inicial", "10% - 20% canon inicial", "$0 inicial (canon mensual)"],
        ["SOAT, todo riesgo, impuesto y mantenimiento", "Pagados aparte por el dueño", "Pagados aparte + seguro deuda", "Pagados aparte (o financiados)", "Incluidos en canon operativo"],
        ["Escudo fiscal empresa SAS / Renta", "Depreciación 20%/año + gastos", "Intereses + depreciación + gastos", "Intereses + depreciación + gastos", "100% del canon deducible (Art. 107 ET)"],
        ["Propiedad al final del plazo", "Sí (valor residual comercial)", "Sí (valor residual comercial)", "Sí al ejercer opción (1%-10%)", "No ($0 residual, devuelves carro)"],
        ["", "", "", "", ""],
        ["Simula tu vehículo en https://monopolombiano.com/calculadoras/leasing-renting-vehicular-colombia o agenda Diagnóstico 1-a-1 en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
  "guia-cesantias-retiro-inteligente-colombia": {
    slug: "guia-cesantias-retiro-inteligente-colombia",
    title: "Guía Gratis: Cesantías, Intereses 12% y Retiro Parcial Inteligente (Colombia)",
    filename: "monopolombiano-cesantias-intereses-retiro-colombia.csv",
    contentType: "text/csv; charset=utf-8",
    buildContent: () =>
      toCsv([
        ["MONOPOLOMBIANO.COM — CESANTÍAS, INTERESES 12% Y RETIRO PARCIAL (COLOMBIA)", "", "", "", ""],
        ["Instrucciones: Verifica tus fechas legales (31 enero intereses, 14 febrero consignación), revisa si estás en Portafolio Corto Plazo y evalúa retirar para vivienda o educación.", "", "", "", ""],
        ["", "", "", "", ""],
        ["Decisión / Concepto", "Regla en Colombia 2026", "Impacto en tu bolsillo", "Error frecuente", "Recomendación Monopolombiano"],
        ["Intereses a las cesantías (12%)", "Pago directo al empleado hasta 31 enero", "Liquidez libre inmediata", "Gastar sin plan en febrero", "Mover a cuenta EA líder (>9% EA)"],
        ["Consignación cesantías", "1 mes salario+auxilio hasta 14 febrero", "Base incluye auxilio si <= 2 SMMLV", "No revisar el extracto del fondo", "Validar consignación en marzo"],
        ["Portafolio Corto vs. Largo Plazo", "Cambio gratuito en tu fondo", "Diferencia 3% - 4% EA anual", "Dejar saldo años en Corto Plazo", "Usar Largo Plazo si no retiras pronto"],
        ["Retiro parcial vivienda / estudio", "Aplica si deuda evitada > tasa fondo", "Ahorra intereses del 13% - 21% EA", "Quedarse sin colchón (<3 meses)", "Conservar reserva de emergencia"],
        ["", "", "", "", ""],
        ["Simula tus cesantías en https://monopolombiano.com/calculadoras/cesantias-intereses-retiro-colombia o descarga Plantilla PRO en https://monopolombiano.com/recursos", "", "", "", ""],
      ]),
  },
};

export interface FreeLeadMagnetOption {
  slug: string;
  badge: string;
  title: string;
  summary: string;
}

export const FREE_LEAD_MAGNET_OPTIONS: FreeLeadMagnetOption[] = [
  {
    slug: "guia-presupuesto-50-30-20-colombia",
    badge: "Presupuesto + 4x1000",
    title: "Plantilla 50/30/20 + Control de 4x1000 (350 UVT)",
    summary: "Organiza quincenas, cuentas exentas de GMF e inventario inicial de deudas.",
  },
  {
    slug: "comparativa-cdt-vs-cuenta-remunerada-colombia",
    badge: "Ahorro + CDT",
    title: "Comparador CDT vs. Cuenta Remunerada en Colombia",
    summary: "Evalúa retención del 4% vs. 7%, 4x1000 y tabla de metas de ahorro.",
  },
  {
    slug: "plan-salida-deudas-y-tarjetas-colombia",
    badge: "Deudas + Tarjetas",
    title: "Control de Tarjetas y Plan Salida de Deudas",
    summary: "Ordena tus tarjetas por tasa EA (Avalancha / Bola de Nieve) y evalúa compra de cartera.",
  },
  {
    slug: "checklist-vivienda-vis-colombia",
    badge: "Vivienda + Leasing",
    title: "Checklist de Vivienda VIS/No VIS y Gastos Ocultos",
    summary: "Valida cuota inicial, cesantías, escrituración, notaría y boleta fiscal antes de firmar.",
  },
  {
    slug: "guia-prima-y-cesantias-colombia",
    badge: "Prima + Cesantías",
    title: "Planificador de Prima, Cesantías y Reparto 50/30/20",
    summary: "Liquida tus prestaciones y asigna tu prima entre ahorro EA, deudas y disfrute.",
  },
  {
    slug: "guia-retencion-y-salario-colombia",
    badge: "Retención + Salario",
    title: "Guía de Retención en la Fuente (UVT 2026) y Deducciones",
    summary: "Controla deducciones por dependientes, prepagada, hipoteca y AFC bajo Ley 2277.",
  },
  {
    slug: "guia-tarifa-freelance-pila-colombia",
    badge: "Freelance + PILA",
    title: "Control de Tarifa Freelance y PILA 40% (Colombia 2026)",
    summary: "Calcula aportes de salud, pensión, ARL, retención y reserva de vacaciones.",
  },
  {
    slug: "guia-topes-declarar-renta-colombia",
    badge: "Renta + UVT",
    title: "Checklist Topes Declarar Renta DIAN (UVT 2025/2026)",
    summary: "Controla patrimonio, ingresos, tarjetas, consignaciones y deducciones Ley 2277.",
  },
  {
    slug: "guia-liquidacion-laboral-colombia",
    badge: "Liquidación CST",
    title: "Checklist Liquidación Laboral e Indemnización Art. 64 CST",
    summary: "Valida prima, cesantías, vacaciones (sin auxilio) e indemnización antes de firmar.",
  },
  {
    slug: "guia-pension-colpensiones-vs-rais-colombia",
    badge: "Pensión + 2,3 SMMLV",
    title: "Guía Colpensiones vs. RAIS y Plan Brecha Pensional",
    summary: "Revisa semanas, transición, pilar 2,3 SMMLV y ahorro voluntario FPV/ETF.",
  },
  {
    slug: "guia-compra-vehiculo-colombia",
    badge: "Vehículo + SOAT",
    title: "Checklist Costo Real de Comprar Vehículo en Colombia",
    summary: "Valida cuota, SOAT, todo riesgo, impuesto vehicular y crédito vs. contado.",
  },
  {
    slug: "guia-inversion-etfs-colombia",
    badge: "ETFs + TRM",
    title: "Planificador de Inversión en ETFs / S&P 500 desde Colombia",
    summary: "Compara MGC local (Art. 36-1 ET) vs. bróker en USD, dividendos y TRM.",
  },
  {
    slug: "guia-compra-cartera-colombia",
    badge: "Compra de Cartera",
    title: "Evaluador de Compra de Cartera y Unificación de Deudas",
    summary: "Audita tasas EA, cuotas de manejo, seguros y plan para reinvertir el flujo liberado.",
  },
  {
    slug: "guia-cdt-escalera-colombia",
    badge: "CDT Escalera",
    title: "Planificador de Escalera de CDTs (90/180/360d) + Fogafín",
    summary: "Combina cajita remunerada EA y vencimientos trimestrales con retención del 4%.",
  },
  {
    slug: "guia-fpv-afc-vs-etf-colombia",
    badge: "FPV vs. AFC vs. ETF",
    title: "Planificador Tributario FPV vs. Cuenta AFC vs. ETF (Ley 2277)",
    summary: "Evalúa tu cupo en el tope de 1.340 UVT, comisiones compuestas y retención contingente.",
  },
  {
    slug: "guia-costo-real-tarjeta-colombia",
    badge: "Cuotas y Avances",
    title: "Auditoría Costo Real de Tarjeta en Cuotas vs. Avance",
    summary: "Calcula TEA real todo incluido, usura SFC y ahorro frente a libre inversión.",
  },
  {
    slug: "guia-abonos-extra-hipoteca-colombia",
    badge: "Hipoteca + UVR",
    title: "Planificador de Abonos Extra a Hipoteca y Leasing",
    summary: "Compara reducir plazo vs. cuota con abonos mensuales o prima/cesantías en Pesos y UVR.",
  },
  {
    slug: "guia-ganancia-ocasional-colombia",
    badge: "Inmuebles + 15%",
    title: "Checklist Ganancia Ocasional, Retención 1% y Art. 311-1 ET",
    summary: "Estima impuestos en venta de vivienda o acciones, exención 5.000 UVT y liquidez neta.",
  },
  {
    slug: "guia-libertad-financiera-colombia",
    badge: "FIRE + Regla 4%",
    title: "Planificador de Libertad Financiera (SWR + IPC + TRM)",
    summary: "Calcula tu Número FIRE, años hasta el retiro y sensibilidad del 3,5% al 4,5%.",
  },
  {
    slug: "guia-inversion-inmueble-arriendo-colombia",
    badge: "Finca Raíz + Cap Rate",
    title: "Evaluador Arriendo Tradicional vs. Renta Corta vs. CDT",
    summary: "Mide Cap Rate neto, Cash-on-Cash y ocupación mínima antes de comprar para rentar.",
  },
  {
    slug: "guia-regimen-simple-vs-ordinario-colombia",
    badge: "RST vs. Ordinario",
    title: "Comparador Régimen Simple (RST) vs. Régimen Ordinario",
    summary: "Evalúa tarifas Art. 908 ET, anticipos bimestrales, 0,5% pagos electrónicos y retenciones.",
  },
  {
    slug: "guia-fondo-educacion-colombia",
    badge: "Educación + USD",
    title: "Planificador Fondo de Educación y Metas USD vs. COP",
    summary: "Proyecta inflación educativa, TRM y aporte mensual entre Cuenta EA, CDT y ETFs.",
  },
  {
    slug: "guia-remesas-freelancers-colombia",
    badge: "Remesas + USD",
    title: "Comparador Remesas y Pagos Freelancers (Global66 / Wise / SWIFT)",
    summary: "Evalúa spread TRM, comisiones fijas, 4x1000 y tope exento de 350 UVT al traer dólares.",
  },
  {
    slug: "guia-seguro-vida-ahorro-vs-inversion-colombia",
    badge: "Seguro vs. ETF/CDT",
    title: "Matriz Seguro de Vida con Ahorro vs. Inversión Directa",
    summary: "Compara comisiones anuales, rescate anticipado y patrimonio neto separando seguro a término.",
  },
  {
    slug: "guia-credito-educativo-icetex-colombia",
    badge: "ICETEX vs. Banco",
    title: "Evaluador Crédito Educativo ICETEX vs. Crédito Bancario",
    summary: "Mide capitalización de intereses en estudios, período de gracia y abonos extra a capital.",
  },
  {
    slug: "guia-costo-empleado-vs-servicios-colombia",
    badge: "Nómina vs. Servicios",
    title: "Matriz Costo Real de Empleado vs. Prestación de Servicios",
    summary: "Desglosa carga prestacional, parafiscales Art. 114-1 ET y riesgo de contrato realidad.",
  },
  {
    slug: "guia-credito-usd-vs-cop-colombia",
    badge: "USD vs. COP",
    title: "Matriz Crédito y Leasing en Dólares vs. Pesos (Riesgo TRM)",
    summary: "Calcula punto de equilibrio de devaluación, spread cambiario y prueba de estrés TRM.",
  },
  {
    slug: "guia-impuesto-dividendos-colombia",
    badge: "Dividendos Ley 2277",
    title: "Matriz Impuesto y Retención por Dividendos (1.090 UVT)",
    summary: "Estima retención 15%, tabla Art. 241 ET, descuento 19% Art. 254-1 y neto en bolsillo.",
  },
  {
    slug: "guia-factoring-vs-credito-pyme-colombia",
    badge: "Factoring vs. Rotativo",
    title: "Matriz Factoring Electrónico vs. Crédito Rotativo PYME",
    summary: "Calcula TEA real con IVA, 4x1000, reserva, punto de equilibrio y ROI pronto pago.",
  },
  {
    slug: "guia-incremento-arriendo-ipc-colombia",
    badge: "Arriendo IPC Ley 820",
    title: "Guía Incremento de Arriendo con IPC (Ley 820 de 2003)",
    summary: "Valida tope IPC DANE, límite 1% comercial, regla 12 meses y ahorro al negociar o mudarse.",
  },
  {
    slug: "guia-leasing-renting-vehicular-colombia",
    badge: "Leasing vs. Renting",
    title: "Matriz Leasing Financiero y Renting Vehicular vs. Compra",
    summary: "Compara contado, crédito, leasing y renting con escudo fiscal SAS, IVA y costo de oportunidad EA.",
  },
  {
    slug: "guia-cesantias-retiro-inteligente-colombia",
    badge: "Cesantías + Retiro",
    title: "Guía Cesantías, Intereses 12% y Retiro Parcial Inteligente",
    summary: "Liquida 31 ene / 14 feb, compara Corto vs. Largo Plazo y evalúa retirar para vivienda o educación.",
  },
];

export const CALCULATOR_CTA_CONFIG: Record<CalculatorCtaId, CalculatorCtaConfig> = {
  "4x1000": {
    id: "4x1000",
    leadMagnetSlug: "guia-presupuesto-50-30-20-colombia",
    badge: "Descarga gratuita",
    headline: "Descarga la Plantilla 50/30/20 + Control de 4x1000 en Colombia",
    description:
      "Lleva el control de tu cuenta exenta (350 UVT), calcula tus movimientos mensuales y organiza tu presupuesto en Excel o Google Sheets.",
    buttonLabel: "Descargar plantilla gratis (.CSV)",
    proProductId: "plantilla-finanzas-colombia",
    proHref: "/recursos#plantilla-finanzas-colombia",
    proLabel: "Ver Plantilla PRO ($39.000 COP)",
  },
  credito: {
    id: "credito",
    leadMagnetSlug: "plan-salida-deudas-y-tarjetas-colombia",
    badge: "Plan gratuito",
    headline: "Organiza tus cuotas y arma tu plan para salir de deudas",
    description:
      "Recibe gratis nuestra plantilla de control de tarjetas y deudas (Avalancha vs. Bola de Nieve) para evaluar compra de cartera y abonos a capital sin ahorcarte.",
    buttonLabel: "Recibir plan de deudas gratis (.CSV)",
    proProductId: "plantilla-finanzas-colombia",
    proHref: "/recursos#plantilla-finanzas-colombia",
    proLabel: "Plantilla PRO con bola de nieve ($39.000 COP)",
  },
  ahorro: {
    id: "ahorro",
    leadMagnetSlug: "comparativa-cdt-vs-cuenta-remunerada-colombia",
    badge: "Descarga gratuita",
    headline: "Descarga el Comparador CDT vs. Cuenta Remunerada para tu ahorro",
    description:
      "Compara liquidez, retención en la fuente y 4x1000 antes de elegir dónde guardar tu ahorro mensual o tu fondo de emergencia en Colombia.",
    buttonLabel: "Descargar comparador CDT vs. Cuenta (.CSV)",
    proProductId: "plantilla-finanzas-colombia",
    proHref: "/recursos#plantilla-finanzas-colombia",
    proLabel: "Ver Plantilla Maestra PRO ($39.000 COP)",
  },
  "leasing-vivienda": {
    id: "leasing-vivienda",
    leadMagnetSlug: "checklist-vivienda-vis-colombia",
    badge: "Checklist gratuito",
    headline: "Descarga el Checklist de Gastos Ocultos de Vivienda y Leasing",
    description:
      "No firmes sin revisar cuota inicial, escrituración, boleta fiscal, registro y comparativo Pesos vs UVR vs Leasing Habitacional en Colombia.",
    buttonLabel: "Descargar checklist gratis (.CSV)",
    proProductId: "kit-comprador-vivienda",
    proHref: "/recursos#kit-comprador-vivienda",
    proLabel: "Ver Kit PRO Comprador de Vivienda ($39.000 COP)",
  },
  rentabilidad: {
    id: "rentabilidad",
    leadMagnetSlug: "guia-presupuesto-50-30-20-colombia",
    badge: "Descarga gratuita",
    headline: "Compara tus cuentas remuneradas y controla el 4x1000",
    description:
      "Descarga nuestra hoja gratuita para registrar tus cajitas y cuentas EA (Nu, Lulo, Pibank, Bold, Global66) sin que el 4x1000 se coma tu rentabilidad.",
    buttonLabel: "Descargar hoja gratis (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 o Plantilla PRO",
  },
  inversion: {
    id: "inversion",
    leadMagnetSlug: "comparativa-cdt-vs-cuenta-remunerada-colombia",
    badge: "Plantilla gratuita",
    headline: "Decide con números: ¿CDT o Cuenta Remunerada en Colombia?",
    description:
      "Descarga gratis la plantilla comparativa de CDT vs. cuentas remuneradas (retención del 4% vs. 7%, 4x1000 y tabla de metas) para optimizar cada aporte.",
    buttonLabel: "Descargar comparador CDT vs. Cuenta (.CSV)",
    proProductId: "plantilla-finanzas-colombia",
    proHref: "/recursos#plantilla-finanzas-colombia",
    proLabel: "Explorar Plantillas PRO en /recursos",
  },
  "comparador-tarjetas": {
    id: "comparador-tarjetas",
    leadMagnetSlug: "plan-salida-deudas-y-tarjetas-colombia",
    badge: "Plantilla gratuita",
    headline: "Controla tus tarjetas de crédito sin regalar intereses ni cuota de manejo",
    description:
      "Descarga gratis la plantilla de Control de Tarjetas y Plan Salida de Deudas para registrar fechas de corte, cuotas de manejo, tasas EA y evaluar compra de cartera.",
    buttonLabel: "Descargar plantilla de tarjetas (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para ordenar tarjetas",
  },
  "conversor-dolares": {
    id: "conversor-dolares",
    leadMagnetSlug: "guia-presupuesto-50-30-20-colombia",
    badge: "Descarga gratuita",
    headline: "Controla tus gastos en dólares y tu presupuesto mensual en COP",
    description:
      "Descarga gratis la plantilla 50/30/20 + control de 4x1000 para presupuestar compras internacionales, viajes o ingresos en USD sin descuadrar tus cuentas en Colombia.",
    buttonLabel: "Descargar plantilla gratis (.CSV)",
    proProductId: "plantilla-finanzas-colombia",
    proHref: "/recursos#plantilla-finanzas-colombia",
    proLabel: "Ver Plantilla Maestra PRO ($39.000 COP)",
  },
  "prima-cesantias": {
    id: "prima-cesantias",
    leadMagnetSlug: "guia-prima-y-cesantias-colombia",
    badge: "Descarga gratuita",
    headline: "Organiza tu Prima y Cesantías sin malgastarlas en enero",
    description:
      "Descarga gratis nuestra hoja en Excel/Sheets (.CSV) para repartir tu prima entre cuenta remunerada, abono a deudas y gastos sin descuadrar tu flujo.",
    buttonLabel: "Descargar plantilla de prima gratis (.CSV)",
    proProductId: "plantilla-finanzas-colombia",
    proHref: "/recursos#plantilla-finanzas-colombia",
    proLabel: "Ver Plantilla Maestra PRO ($39.000 COP)",
  },
  "comprar-arrendar": {
    id: "comprar-arrendar",
    leadMagnetSlug: "checklist-vivienda-vis-colombia",
    badge: "Checklist gratuito",
    headline: "No firmes vivienda sin revisar estos costos reales en Colombia",
    description:
      "Descarga gratis el Checklist de Vivienda VIS/No VIS y Leasing para validar cuota inicial, escrituración, notaría, boleta fiscal y seguros frente a seguir arrendando.",
    buttonLabel: "Descargar checklist de vivienda (.CSV)",
    proProductId: "kit-comprador-vivienda",
    proHref: "/recursos#kit-comprador-vivienda",
    proLabel: "Ver Kit PRO Comprador de Vivienda ($39.000 COP)",
  },
  "retencion-salario": {
    id: "retencion-salario",
    leadMagnetSlug: "guia-retencion-y-salario-colombia",
    badge: "Guía gratuita UVT 2026",
    headline: "Optimiza tu retención en la fuente y ordena tu flujo neto mensual",
    description:
      "Descarga gratis la guía de depuración salarial (dependientes, medicina prepagada, intereses de vivienda y AFC) para pagar lo justo bajo la Ley 2277.",
    buttonLabel: "Descargar guía de retención (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para optimizar flujo ($110.000 COP)",
  },
  "freelance-pila": {
    id: "freelance-pila",
    leadMagnetSlug: "guia-tarifa-freelance-pila-colombia",
    badge: "Plantilla gratuita PILA 40%",
    headline: "Organiza tu PILA, reserva tributaria y vacaciones como independiente",
    description:
      "Descarga gratis la plantilla en Excel/Sheets (.CSV) para separar tus aportes PILA al 40%, provisión de renta y fondo de días no facturados en Colombia.",
    buttonLabel: "Descargar plantilla freelance (.CSV)",
    proProductId: "plantilla-finanzas-colombia",
    proHref: "/recursos#plantilla-finanzas-colombia",
    proLabel: "Ver Plantilla PRO o Diagnóstico 1-a-1",
  },
  "topes-renta": {
    id: "topes-renta",
    leadMagnetSlug: "guia-topes-declarar-renta-colombia",
    badge: "Checklist DIAN gratis",
    headline: "Prepara tus documentos y controla tus topes de renta sin afanes",
    description:
      "Descarga gratis el checklist en Excel/Sheets (.CSV) con los 5 topes en UVT, soportes bancarios de 4x1000 y deducciones válidas bajo la Ley 2277.",
    buttonLabel: "Descargar checklist de renta (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 o Plantilla PRO",
  },
  "liquidacion-laboral": {
    id: "liquidacion-laboral",
    leadMagnetSlug: "guia-liquidacion-laboral-colombia",
    badge: "Checklist CST gratis",
    headline: "Revisa tu liquidación paso a paso antes de firmar el paz y salvo",
    description:
      "Descarga gratis el checklist en Excel/Sheets (.CSV) para validar prima, cesantías, vacaciones e indemnización Art. 64 CST y organizar tu colchón financiero.",
    buttonLabel: "Descargar checklist de liquidación (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 o Plantilla PRO",
  },
  "pension-comparador": {
    id: "pension-comparador",
    leadMagnetSlug: "guia-pension-colpensiones-vs-rais-colombia",
    badge: "Guía pensional gratis",
    headline: "Lleva el control de tus semanas y cierra tu brecha pensional",
    description:
      "Descarga gratis la guía práctica en Excel/Sheets (.CSV) con requisitos de Colpensiones, RAIS, umbral de 2,3 SMMLV y plan de ahorro voluntario.",
    buttonLabel: "Descargar guía pensional gratis (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 o Plantilla PRO",
  },
  "gastos-notariales": {
    id: "gastos-notariales",
    leadMagnetSlug: "checklist-vivienda-vis-colombia",
    badge: "Checklist de cierre gratis",
    headline: "No firmes escritura sin revisar estos gastos ocultos en Colombia",
    description:
      "Descarga gratis el Checklist de Vivienda VIS/No VIS con notaría, beneficencia, registro ORIP, avalúo, cesantías y cuota inicial antes de escriturar.",
    buttonLabel: "Descargar checklist de escrituración (.CSV)",
    proProductId: "kit-comprador-vivienda",
    proHref: "/recursos#kit-comprador-vivienda",
    proLabel: "Ver Kit PRO Comprador de Vivienda ($39.000 COP)",
  },
  "presupuesto-50-30-20": {
    id: "presupuesto-50-30-20",
    leadMagnetSlug: "guia-presupuesto-50-30-20-colombia",
    badge: "Plantilla 50/30/20 gratis",
    headline: "Lleva tu presupuesto quincenal 50/30/20 y control 4x1000 en Excel",
    description:
      "Descarga gratis la hoja en Excel/Google Sheets (.CSV) para registrar tu quincena, cajitas remuneradas, tope de 350 UVT y salida de deudas.",
    buttonLabel: "Descargar plantilla 50/30/20 gratis (.CSV)",
    proProductId: "plantilla-finanzas-colombia",
    proHref: "/recursos#plantilla-finanzas-colombia",
    proLabel: "Ver Plantilla Maestra PRO ($39.000 COP)",
  },
  "compra-vehiculo": {
    id: "compra-vehiculo",
    leadMagnetSlug: "guia-compra-vehiculo-colombia",
    badge: "Checklist vehículo gratis",
    headline: "Calcula todos los gastos ocultos antes de comprar carro o moto",
    description:
      "Descarga gratis el checklist en Excel/Sheets (.CSV) con matrícula/traspaso, SOAT, todo riesgo, impuesto vehicular y regla del 20% del ingreso.",
    buttonLabel: "Descargar checklist de vehículo (.CSV)",
    proProductId: "plantilla-finanzas-colombia",
    proHref: "/recursos#plantilla-finanzas-colombia",
    proLabel: "Ver Plantilla Maestra PRO ($39.000 COP)",
  },
  "inversion-etfs": {
    id: "inversion-etfs",
    leadMagnetSlug: "guia-inversion-etfs-colombia",
    badge: "Plantilla ETFs gratis",
    headline: "Compara MGC Colombia vs. Bróker en USD y lleva tu control de aportes",
    description:
      "Descarga gratis la hoja en Excel/Sheets (.CSV) con retención de dividendos (15% vs. 30%), Art. 36-1 ET y registro mensual de aportes en TRM.",
    buttonLabel: "Descargar plantilla ETFs gratis (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para tu portafolio",
  },
  "compra-cartera": {
    id: "compra-cartera",
    leadMagnetSlug: "guia-compra-cartera-colombia",
    badge: "Plantilla compra de cartera gratis",
    headline: "Audita tus tarjetas, seguros y plan de compra de cartera en Excel",
    description:
      "Descarga gratis la hoja en Excel/Google Sheets (.CSV) para listar tus deudas actuales, validar si la nueva tasa EA sí conviene y evitar la trampa del plazo largo.",
    buttonLabel: "Descargar guía de compra de cartera (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para tus deudas ($110.000 COP)",
  },
  "cdt-escalera": {
    id: "cdt-escalera",
    leadMagnetSlug: "guia-cdt-escalera-colombia",
    badge: "Plantilla CDT Escalera gratis",
    headline: "Organiza tus vencimientos de CDT (90/180/360 días) y cajita EA en Excel",
    description:
      "Descarga gratis la plantilla en Excel/Sheets (.CSV) para programar tu escalera trimestral de CDTs, controlar retención del 4% y respetar el tope Fogafín de $50M.",
    buttonLabel: "Descargar plantilla CDT Escalera (.CSV)",
    proProductId: "plantilla-finanzas-colombia",
    proHref: "/recursos#plantilla-finanzas-colombia",
    proLabel: "Ver Plantilla Maestra PRO ($39.000 COP)",
  },
  "fpv-afc-etf": {
    id: "fpv-afc-etf",
    leadMagnetSlug: "guia-fpv-afc-vs-etf-colombia",
    badge: "Planificador Ley 2277 gratis",
    headline: "Calcula tu cupo de 1.340 UVT antes de abrir FPV o Cuenta AFC",
    description:
      "Descarga gratis la guía comparativa en Excel/Sheets (.CSV) para contrastar ahorro en retención Art. 383 ET, comisiones de FPV, AFC para vivienda y ETFs.",
    buttonLabel: "Descargar guía FPV vs. AFC vs. ETF (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para optimizar impuestos",
  },
  "costo-real-tarjeta": {
    id: "costo-real-tarjeta",
    leadMagnetSlug: "guia-costo-real-tarjeta-colombia",
    badge: "Auditoría de tarjeta gratis",
    headline: "Audita tus cuotas, avances y seguros antes de financiar con tarjeta",
    description:
      "Descarga gratis la hoja comparativa en Excel/Sheets (.CSV) para medir tu TEA real todo incluido frente a un crédito de libre inversión o una tarjeta sin cuota de manejo.",
    buttonLabel: "Descargar auditoría de tarjeta (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para ordenar deudas",
  },
  "abonos-extra-hipoteca": {
    id: "abonos-extra-hipoteca",
    leadMagnetSlug: "guia-abonos-extra-hipoteca-colombia",
    badge: "Planificador vivienda gratis",
    headline: "Programa tus abonos extra a capital y ahorra años de hipoteca",
    description:
      "Descarga gratis el planificador en Excel/Sheets (.CSV) para organizar tus abonos mensuales o de prima/cesantías solicitando reducción de plazo en Pesos o UVR.",
    buttonLabel: "Descargar planificador de abonos (.CSV)",
    proProductId: "kit-comprador-vivienda",
    proHref: "/recursos#kit-comprador-vivienda",
    proLabel: "Ver Kit PRO Comprador de Vivienda ($39.000 COP)",
  },
  "ganancia-ocasional": {
    id: "ganancia-ocasional",
    leadMagnetSlug: "guia-ganancia-ocasional-colombia",
    badge: "Checklist DIAN gratis",
    headline: "Prepara la venta de tu inmueble o acciones sin sorpresas en renta",
    description:
      "Descarga gratis el checklist en Excel/Sheets (.CSV) con retención notarial del 1%, regla de 2 años (15%), exención Art. 311-1 ET (5.000 UVT) y Art. 36-1 ET.",
    buttonLabel: "Descargar checklist ganancia ocasional (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para tu venta ($110.000 COP)",
  },
  "libertad-financiera": {
    id: "libertad-financiera",
    leadMagnetSlug: "guia-libertad-financiera-colombia",
    badge: "Planificador FIRE gratis",
    headline: "Arma tu hoja de ruta hacia la Libertad Financiera en Colombia",
    description:
      "Descarga gratis la guía en Excel/Sheets (.CSV) con múltiplos de retiro seguro (3,5% / 4,0% / 4,5%), ajuste por IPC, arrastre tributario y TRM.",
    buttonLabel: "Descargar planificador FIRE gratis (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para tu portafolio ($110.000 COP)",
  },
  "inversion-inmueble": {
    id: "inversion-inmueble",
    leadMagnetSlug: "guia-inversion-inmueble-arriendo-colombia",
    badge: "Plantilla finca raíz gratis",
    headline: "Evalúa Cap Rate neto y flujo de caja antes de comprar para arrendar",
    description:
      "Descarga gratis la matriz en Excel/Sheets (.CSV) para comparar arriendo tradicional, renta corta (Airbnb) y cuentas remuneradas EA / CDT.",
    buttonLabel: "Descargar matriz de inmueble gratis (.CSV)",
    proProductId: "kit-comprador-vivienda",
    proHref: "/recursos#kit-comprador-vivienda",
    proLabel: "Ver Kit PRO Comprador de Vivienda ($39.000 COP)",
  },
  "regimen-simple": {
    id: "regimen-simple",
    leadMagnetSlug: "guia-regimen-simple-vs-ordinario-colombia",
    badge: "Guía RST vs. Ordinario gratis",
    headline: "Compara tu carga tributaria y retenciones antes de elegir régimen",
    description:
      "Descarga gratis la matriz en Excel/Sheets (.CSV) con tarifas Art. 908 ET, descuento por pensión empleador, 0,5% de pagos electrónicos y anticipos bimestrales.",
    buttonLabel: "Descargar guía RST vs. Ordinario (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para tu planeación ($110.000 COP)",
  },
  "fondo-educacion": {
    id: "fondo-educacion",
    leadMagnetSlug: "guia-fondo-educacion-colombia",
    badge: "Planificador educativo gratis",
    headline: "Organiza el ahorro universitario de tus hijos en COP o USD",
    description:
      "Descarga gratis la plantilla en Excel/Sheets (.CSV) para seguir tu aporte mensual ajustado por inflación, comparar CDT vs. ETFs y proteger tu meta de la TRM.",
    buttonLabel: "Descargar planificador educativo (.CSV)",
    proProductId: "plantilla-finanzas-colombia",
    proHref: "/recursos#plantilla-finanzas-colombia",
    proLabel: "Ver Plantilla Maestra PRO ($39.000 COP)",
  },
  "remesas-freelancers": {
    id: "remesas-freelancers",
    leadMagnetSlug: "guia-remesas-freelancers-colombia",
    badge: "Comparador USD gratis",
    headline: "Calcula tu neto real al traer dólares a Colombia sin perder en el spread",
    description:
      "Descarga gratis la matriz en Excel/Sheets (.CSV) para comparar Global66, Wise, Payoneer y giros SWIFT, controlar tu exención de 350 UVT en 4x1000 y registrar tus ingresos USD.",
    buttonLabel: "Descargar comparador de remesas (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para freelancers ($110.000 COP)",
  },
  "seguro-vida-ahorro": {
    id: "seguro-vida-ahorro",
    leadMagnetSlug: "guia-seguro-vida-ahorro-vs-inversion-colombia",
    badge: "Evaluador gratuito",
    headline: "Audita comisiones y rescate antes de firmar un seguro de vida con ahorro",
    description:
      "Descarga gratis la hoja comparativa en Excel/Sheets (.CSV) para contrastar pólizas dotales frente a seguro a término + ETFs (MGC Art. 36-1), CDT y cuentas EA.",
    buttonLabel: "Descargar matriz seguro vs. inversión (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para tu portafolio ($110.000 COP)",
  },
  "credito-educativo": {
    id: "credito-educativo",
    leadMagnetSlug: "guia-credito-educativo-icetex-colombia",
    badge: "Evaluador universitario gratis",
    headline: "Evita que la capitalización de intereses duplique tu deuda educativa",
    description:
      "Descarga gratis la matriz en Excel/Sheets (.CSV) para comparar ICETEX (IPC + spread), crédito bancario y un plan de abonos extra al graduarte.",
    buttonLabel: "Descargar matriz crédito educativo (.CSV)",
    proProductId: "plantilla-finanzas-colombia",
    proHref: "/recursos#plantilla-finanzas-colombia",
    proLabel: "Ver Plantilla Maestra PRO ($39.000 COP)",
  },
  "costo-empleado-vs-servicios": {
    id: "costo-empleado-vs-servicios",
    leadMagnetSlug: "guia-costo-empleado-vs-servicios-colombia",
    badge: "Matriz PYME 2026 gratis",
    headline: "Presupuesta tu nómina real en Colombia y evita riesgos de contrato realidad",
    description:
      "Descarga gratis la hoja en Excel/Sheets (.CSV) con seguridad social, parafiscales Art. 114-1 ET, prestaciones sociales y comparación contra prestación de servicios.",
    buttonLabel: "Descargar matriz costo laboral (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para tu flujo ($110.000 COP)",
  },
  "credito-usd-vs-cop": {
    id: "credito-usd-vs-cop",
    leadMagnetSlug: "guia-credito-usd-vs-cop-colombia",
    badge: "Matriz cambiaria gratis",
    headline: "Mide tu riesgo cambiario antes de tomar deuda o leasing en dólares",
    description:
      "Descarga gratis la matriz en Excel/Sheets (.CSV) para evaluar punto de equilibrio de TRM, spread de divisas, 4x1000 y cobertura natural frente a tasa fija en COP.",
    buttonLabel: "Descargar matriz USD vs. COP (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para tu deuda ($110.000 COP)",
  },
  "impuesto-dividendos": {
    id: "impuesto-dividendos",
    leadMagnetSlug: "guia-impuesto-dividendos-colombia",
    badge: "Guía Ley 2277 gratis",
    headline: "Optimiza el retiro de utilidades y dividendos de tu SAS o portafolio",
    description:
      "Descarga gratis la tabla en Excel/Sheets (.CSV) con retención del 15% (>1.090 UVT), descuento del 19% (Art. 254-1 ET) y comparación entre dividendos gravados, no gravados y exterior.",
    buttonLabel: "Descargar tabla de dividendos (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 tributario ($110.000 COP)",
  },
  "factoring-vs-rotativo": {
    id: "factoring-vs-rotativo",
    leadMagnetSlug: "guia-factoring-vs-credito-pyme-colombia",
    badge: "Matriz PYME gratis",
    headline: "Evalúa la TEA real del factoring y protege el flujo de tu empresa",
    description:
      "Descarga gratis la matriz en Excel/Sheets (.CSV) para comparar descuento de facturas (con IVA, reserva y 4x1000) frente a crédito rotativo o liquidez propia en cuenta EA.",
    buttonLabel: "Descargar matriz factoring PYME (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para tu flujo ($110.000 COP)",
  },
  "incremento-arriendo-ipc": {
    id: "incremento-arriendo-ipc",
    leadMagnetSlug: "guia-incremento-arriendo-ipc-colombia",
    badge: "Guía Ley 820 gratis",
    headline: "Negocia tu renovación de arriendo con respaldo de la Ley 820",
    description:
      "Descarga gratis el checklist en Excel/Sheets (.CSV) con tope IPC DANE, regla de 12 meses, límite del 1% comercial (Art. 18) y cálculo de punto de equilibrio si evalúas mudarte.",
    buttonLabel: "Descargar guía arriendo IPC (.CSV)",
    proProductId: "kit-comprador-vivienda",
    proHref: "/recursos#kit-comprador-vivienda",
    proLabel: "Ver Kit PRO Comprador de Vivienda ($39.000 COP)",
  },
  "leasing-renting-vehicular": {
    id: "leasing-renting-vehicular",
    leadMagnetSlug: "guia-leasing-renting-vehicular-colombia",
    badge: "Matriz vehicular gratis",
    headline: "Compara Renting, Leasing, Crédito y Contado antes de firmar",
    description:
      "Descarga gratis la matriz en Excel/Sheets (.CSV) con deducibilidad fiscal (Art. 107 / 137 ET), IVA del 19%, seguros, depreciación y costo de oportunidad en cuenta EA.",
    buttonLabel: "Descargar matriz leasing vs. renting (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos#diagnostico-financiero-1a1",
    proLabel: "Diagnóstico 1-a-1 para tu compra ($110.000 COP)",
  },
  "cesantias-retiro": {
    id: "cesantias-retiro",
    leadMagnetSlug: "guia-cesantias-retiro-inteligente-colombia",
    badge: "Guía cesantías gratis",
    headline: "Sácale el máximo provecho a tus cesantías e intereses del 12%",
    description:
      "Descarga gratis la guía en Excel/Sheets (.CSV) con fechas 31 de enero / 14 de febrero, comparativa Corto vs. Largo Plazo y checklist para retiro parcial de vivienda o estudio.",
    buttonLabel: "Descargar guía cesantías (.CSV)",
    proProductId: "plantilla-finanzas-colombia",
    proHref: "/recursos#plantilla-finanzas-colombia",
    proLabel: "Ver Plantilla Maestra Finanzas PRO ($39.000 COP)",
  },
};

export function getLeadMagnetBySlug(slug: string): BuiltInLeadMagnet | undefined {
  return LEAD_MAGNETS[slug.trim()];
}

export function getCalculatorCtaConfig(calculatorId: CalculatorCtaId): CalculatorCtaConfig {
  return CALCULATOR_CTA_CONFIG[calculatorId];
}
