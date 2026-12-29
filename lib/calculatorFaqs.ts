import type { FaqEntry } from "./structuredData";

export type NonBankCalculatorFaqKey =
  | "calculadora-de-rentabilidad"
  | "calculadora-de-credito"
  | "calculadora-de-ahorro"
  | "simulador-de-inversion"
  | "simulador-de-leasing-y-vivienda"
  | "comparador-de-tarjetas"
  | "conversor-dolares"
  | "calculadora-de-prima-y-cesantias"
  | "comprar-o-arrendar-vivienda"
  | "calculadora-retencion-y-salario"
  | "tarifa-freelance-independientes"
  | "topes-declarar-renta"
  | "liquidacion-laboral-colombia"
  | "pension-colpensiones-vs-rais"
  | "gastos-notariales-y-escrituracion"
  | "presupuesto-50-30-20-colombia"
  | "compra-vehiculo-colombia"
  | "inversion-etfs-colombia"
  | "compra-de-cartera-colombia"
  | "cdt-escalera-colombia"
  | "fpv-vs-afc-vs-etf-colombia"
  | "costo-real-tarjeta-credito-colombia"
  | "abonos-extra-hipoteca-colombia"
  | "ganancia-ocasional-e-inmuebles-colombia"
  | "libertad-financiera-colombia"
  | "inversion-inmueble-arriendo-vs-renta-corta"
  | "regimen-simple-vs-ordinario-colombia"
  | "fondo-educacion-universitaria-colombia"
  | "remesas-pagos-freelancers-colombia"
  | "seguro-vida-ahorro-vs-inversion-colombia"
  | "credito-educativo-icetex-vs-banco"
  | "costo-empleado-vs-prestacion-servicios"
  | "credito-dolares-vs-pesos-colombia"
  | "impuesto-dividendos-colombia"
  | "factoring-vs-credito-rotativo-colombia"
  | "incremento-arriendo-ipc-colombia"
  | "leasing-renting-vehicular-colombia"
  | "cesantias-intereses-retiro-colombia";

export const CALCULATOR_FAQS: Record<NonBankCalculatorFaqKey, FaqEntry[]> = {
  "calculadora-de-rentabilidad": [
    {
      title: "¿Cómo saber qué cuenta de ahorros paga más en Colombia hoy?",
      description:
        "No basta con mirar la tasa Efectiva Anual (EA) bruta: debes comparar la ganancia neta descontando la retención en la fuente del 7% sobre rendimientos financieros y, si tu cuenta no está exenta, el 4x1000 (0,4%) al retirar tu dinero.",
    },
    {
      title: "¿Las cuentas de Nu, Lulo, Pibank, Bold, Global66, Rappi y Banco Popular tienen seguro Fogafín?",
      description:
        "Las cuentas de ahorro de entidades vigiladas por la Superintendencia Financiera de Colombia cuentan con el seguro de depósitos de Fogafín hasta por $50 millones por depositante en cada entidad, lo que te permite diversificar montos mayores entre varios bancos.",
    },
    {
      title: "¿Puedo tener más de una cuenta exenta del 4x1000?",
      description:
        "Por regla general solo puedes marcar una cuenta bancaria exenta del 4x1000 (hasta 350 UVT mensuales por titular según la Ley 2277). Por eso conviene revisar si los rendimientos de una cuenta nueva compensan el 0,4% del retiro.",
    },
    {
      title: "¿Qué conviene más en Colombia: un CDT o una Cuenta Remunerada?",
      description:
        "Depende de tu liquidez y del rendimiento neto después de impuestos: los CDTs en Colombia tienen retención en la fuente del 4% sobre intereses y amarran una tasa fija durante el plazo elegido, mientras que las cuentas remuneradas aplican 7% cuando el interés diario supera el umbral UVT vigente pero te dan disponibilidad inmediata 24/7.",
    },
    {
      title: "¿Cómo diversificar un fondo de emergencia mayor a $50 millones con Fogafín?",
      description:
        "Como el seguro de depósitos de Fogafín cubre hasta $50.000.000 COP por depositante en cada entidad vigilada, puedes repartir tu colchón entre las 2 o 3 cuentas remuneradas mejor ubicadas sin superar $50M en cada banco y dejar la cuenta principal marcada como exenta del 4x1000.",
    },
    {
      title: "¿Cómo sé si mi cuenta remunerada, CDT o FIC realmente le gana a la inflación en Colombia?",
      description:
        "Debes calcular la rentabilidad real mediante la fórmula de Fisher: ((1 + tasa neta después de retención, comisión y 4x1000) / (1 + inflación anual IPC)) - 1. Si una cuenta paga 9,5% EA neta y la inflación es del 5,2%, tu rentabilidad real es aproximadamente 4,09% EA.",
    },
  ],
  "calculadora-de-credito": [
    {
      title: "¿Qué diferencia hay entre tasa Efectiva Anual (EA) y Tasa Mensual Vencida (MV)?",
      description:
        "En Colombia los bancos expresan los créditos en Tasa Efectiva Anual (EA) o Nominal Anual, pero la cuota se liquida mes a mes usando la tasa mensual equivalente: (1 + EA)^(1/12) - 1. Nuestra calculadora realiza esa conversión automáticamente.",
    },
    {
      title: "¿Conviene más cuota fija o abono constante a capital?",
      description:
        "La cuota fija facilita el presupuesto porque pagas lo mismo cada mes (sin contar seguros variables), mientras que el abono constante a capital empieza con cuotas más altas pero reduce más rápido el saldo y te ahorra intereses totales.",
    },
    {
      title: "¿Cómo afecta el seguro de vida deudores a la cuota mensual?",
      description:
        "Además de capital e intereses, las entidades financieras cobran mensualmente un seguro de vida deudores (y otros seguros según el crédito). Ingresarlo en el simulador te muestra el valor real que saldrá de tu bolsillo cada mes.",
    },
    {
      title: "¿Cuándo conviene hacer una compra de cartera en Colombia?",
      description:
        "Conviene cuando la nueva tasa EA reduce al menos 3 a 5 puntos porcentuales frente a tu crédito o tarjeta actual, conservas el mismo plazo restante (sin alargarlo innecesariamente) y el nuevo seguro o cuota de manejo no borra el ahorro en intereses.",
    },
    {
      title: "Al hacer abonos extraordinarios a capital, ¿es mejor reducir plazo o reducir cuota?",
      description:
        "Reducir plazo genera el mayor ahorro total en intereses porque bajas el capital más rápido y pagas menos meses de deuda y seguros. Reducir cuota solo conviene si necesitas aliviar el flujo de caja mensual de inmediato.",
    },
    {
      title: "¿Qué método conviene más para salir de varias deudas en Colombia: Avalancha o Bola de Nieve?",
      description:
        "El método Avalancha prioriza la deuda con mayor tasa EA (generalmente tarjetas de crédito o avances cerca del 28% EA) y logra el mayor ahorro matemático en intereses. El método Bola de Nieve ataca primero el saldo más pequeño para liberar una cuota rápido y ganar impulso psicológico; en ambos casos, debes sumar la cuota liberada de cada deuda cerrada al abono de la siguiente.",
    },
  ],
  "calculadora-de-ahorro": [
    {
      title: "¿Cómo funciona el interés compuesto en una meta de ahorro?",
      description:
        "El interés compuesto reinvierte los rendimientos generados cada periodo para que empiecen a producir nuevos intereses sobre el capital acumulado y tus aportes mensuales, acelerando el crecimiento de tu ahorro con el tiempo.",
    },
    {
      title: "¿Qué tasa EA debería usar para simular mi ahorro en Colombia?",
      description:
        "Puedes ingresar la tasa Efectiva Anual (EA) real de tu cuenta remunerada, cajita, bolsillo o CDT vigente en Colombia (por ejemplo entre 7% y 11% EA) para proyectar escenarios conservadores y compararlos antes de invertir.",
    },
    {
      title: "¿Cuánto debería ahorrar al mes según la regla 50/30/20?",
      description:
        "Como referencia práctica en Colombia, destina el 50% de tu ingreso neto a necesidades básicas, 30% a deseos o estilo de vida y al menos el 20% a ahorro, fondo de emergencia o abono extra a deudas.",
    },
    {
      title: "¿Cómo calcular cuánto ahorrar al mes teniendo en cuenta la inflación (IPC) en Colombia?",
      description:
        "Debes proyectar tu meta futura multiplicándola por (1 + inflación anual)^(años) y luego calcular el aporte mensual necesario según la tasa EA de tu cuenta o CDT. Nuestro planificador inverso realiza ese ajuste automáticamente para proteger tu poder adquisitivo.",
    },
  ],
  "simulador-de-inversion": [
    {
      title: "¿Qué diferencia hay entre ahorrar en una cuenta EA y simular una inversión a largo plazo?",
      description:
        "Una cuenta remunerada ofrece liquidez diaria con tasa variable, mientras que inversiones como CDTs, fondos de inversión colectiva (FIC) o ETFs buscan preservar o multiplicar capital a mediano y largo plazo asumiendo distintos plazos y volatilidad.",
    },
    {
      title: "¿Debo descontar inflación e impuestos en mis proyecciones de inversión?",
      description:
        "Sí. Para conocer tu rentabilidad real, compara la tasa proyectada frente a la inflación anual en Colombia (IPC) y ten en cuenta la retención en la fuente aplicable según el vehículo de inversión.",
    },
    {
      title: "¿Cómo influyen los aportes mensuales periódicos en el resultado final?",
      description:
        "Mantener aportes constantes cada mes suaviza el impacto de la tasa y multiplica el efecto del interés compuesto; incluso montos pequeños sostenidos durante varios años superan a un aporte único inicial.",
    },
    {
      title: "¿Qué es la rentabilidad real de una inversión después de inflación (IPC)?",
      description:
        "La rentabilidad real mide cuánto crece tu poder de compra por encima del IPC anual en Colombia: se calcula con la fórmula de Fisher ((1 + tasa EA) / (1 + inflación)) - 1. Si inviertes al 10% EA con un IPC del 5,2%, tu rentabilidad real bruta es del 4,56% anual.",
    },
  ],
  "simulador-de-leasing-y-vivienda": [
    {
      title: "¿Cuál es la principal diferencia entre crédito hipotecario y leasing habitacional en Colombia?",
      description:
        "En el crédito hipotecario el inmueble queda a tu nombre desde el inicio con financiación habitual de hasta el 70% (80% en VIS), mientras que en el leasing habitacional el banco es propietario durante el contrato y te permite financiar hasta el 80% u 85% con opción de compra al final.",
    },
    {
      title: "¿Qué gastos adicionales debo contemplar al comprar vivienda además de la cuota?",
      description:
        "Debes incluir cuota inicial, avalúo, estudio de títulos, gastos notariales de escrituración, impuesto de registro, boleta fiscal/beneficencia y los seguros obligatorios de vida e incendio y terremoto.",
    },
    {
      title: "¿Es mejor financiar vivienda en Pesos Cuota Fija o en UVR?",
      description:
        "En Pesos Cuota Fija conoces desde el primer día el valor exacto de tu cuota de capital e intereses. En UVR la cuota inicial suele ser más baja, pero tanto la cuota como el saldo en pesos suben o bajan según la inflación (IPC).",
    },
    {
      title: "¿Cuánto efectivo debo tener además de la cuota inicial para escriturar?",
      description:
        "Además de la cuota inicial (habitualmente 20% en leasing o 30% en hipotecario, descontando subsidios y cesantías), reserva entre un 2% y un 3,5% del valor del inmueble para avalúo, estudio de títulos, notaría, boleta fiscal y registro.",
    },
    {
      title: "¿Cómo saber en qué año una cuota en UVR supera a una en Pesos Cuota Fija?",
      description:
        "Aunque la cuota inicial en UVR suele arrancar entre un 20% y un 30% más baja que en Pesos, se ajusta cada mes con la inflación (IPC). Con una inflación del 5% anual o superior, la cuota UVR suele alcanzar y superar a la de Pesos entre los años 6 y 9 del crédito.",
    },
  ],
  "comparador-de-tarjetas": [
    {
      title: "¿En qué debo fijarme antes de elegir una tarjeta de crédito en Colombia?",
      description:
        "Revisa cuatro variables clave: cuota de manejo (y si tiene exoneración por compras o por los primeros meses), tasa de interés EA frente a la tasa de usura vigente, comisiones por avances y beneficios reales como cashback o millas.",
    },
    {
      title: "¿Si pago mis compras a 1 sola cuota pago intereses?",
      description:
        "En la mayoría de tarjetas de crédito en Colombia, las compras diferidas a 1 cuota pagadas antes de la fecha límite no generan intereses corrientes (excepto en avances en efectivo o tarjetas que cobran interés desde el día 1; revisa el contrato de tu banco).",
    },
    {
      title: "¿Cómo elegir entre tarjeta con cashback, millas o cero cuota de manejo?",
      description:
        "Si gastas poco al mes o estás construyendo historial crediticio, prioriza cero cuota de manejo. Si concentras gastos altos y pagas todo a 1 cuota, calcula si el porcentaje de cashback o millas supera el costo anual de la cuota de manejo.",
    },
    {
      title: "¿Cuánto cuesta realmente diferir una compra con tarjeta de crédito a 12 o 24 cuotas?",
      description:
        "Con tasas cercanas al 28% EA en Colombia, diferir una compra a 12 meses agrega alrededor de un 14% a 15% en intereses (y a 24 meses cerca de un 29%), sin contar la cuota de manejo mensual. Siempre que puedas, paga a 1 cuota ($0 interés) o compara primero una compra de cartera con menor tasa EA.",
    },
  ],
  "conversor-dolares": [
    {
      title: "¿Qué es la TRM y cada cuánto cambia en Colombia?",
      description:
        "La Tasa Representativa del Mercado (TRM) es el indicador oficial del valor del dólar estadounidense frente al peso colombiano calculado por la Superintendencia Financiera con base en las operaciones cambiarias del día hábil anterior.",
    },
    {
      title: "¿Por qué mi banco o tarjeta me cobra un dólar distinto a la TRM oficial?",
      description:
        "Los bancos, billeteras y casas de cambio aplican su propia tasa de compra/venta o un margen (spread) sobre la TRM vigente en el momento en que se liquida la compra internacional, transferencia o retiro.",
    },
    {
      title: "¿Cómo ahorrar dinero al pagar compras o suscripciones en dólares desde Colombia?",
      description:
        "Compara siempre la TRM del día contra la tasa que aplica tu tarjeta, evita la conversión dinámica de divisas en datáfonos del exterior (elige pagar en USD) y evalúa cuentas multimoneda o tarjetas sin recargo por compras internacionales.",
    },
    {
      title: "¿Qué es la conversión dinámica de divisas (DCC) y por qué encarece tus pagos en USD?",
      description:
        "La conversión dinámica de divisas ocurre cuando un datáfono o comercio extranjero te ofrece cobrar en pesos colombianos (COP) en lugar de dólares (USD). Ese cambio instantáneo suele incluir un margen oculto del 4% al 8% sobre la TRM, mucho más caro que dejar que tu banco o cuenta multimoneda liquide la compra en USD.",
    },
  ],
  "calculadora-de-prima-y-cesantias": [
    {
      title: "¿Cómo se calcula la prima de servicios en Colombia?",
      description:
        "Según el artículo 306 del Código Sustantivo del Trabajo, la prima equivale a un mes de salario por cada año trabajado (pagada mitad en junio y mitad en diciembre): (Salario base mensual con auxilio de transporte si aplica × días trabajados en el semestre) ÷ 360. Se paga hasta el 30 de junio y hasta el 20 de diciembre.",
    },
    {
      title: "¿El auxilio de transporte se incluye en la prima y las cesantías en 2026?",
      description:
        "Sí. Quienes devengan hasta 2 SMMLV ($3.501.810 COP en 2026) reciben auxilio de transporte ($249.095 COP en 2026), y por ley debe sumarse al salario base tanto para liquidar la prima de servicios como las cesantías e intereses.",
    },
    {
      title: "¿Cuándo se pagan las cesantías y los intereses a las cesantías?",
      description:
        "Los intereses a las cesantías (12% anual proporcional a los días trabajados) se pagan directamente al trabajador a más tardar el 31 de enero. Las cesantías (un mes de salario base por año trabajado) las consigna el empleador en el fondo elegido hasta el 14 de febrero.",
    },
    {
      title: "¿Qué conviene hacer con la prima de junio o diciembre en Colombia?",
      description:
        "Lo más recomendable es dividirla con propósito: destinar una parte a pagar deudas con tasas altas (tarjetas o créditos de consumo), otra parte a fortalecer tu fondo de emergencia en una cuenta remunerada EA o CDT, y reservar un porcentaje definido para gastos de temporada.",
    },
    {
      title: "¿Cuándo conviene retirar las cesantías para vivienda o educación en lugar de dejarlas en el fondo?",
      description:
        "Por ley solo puedes retirarlas parcialmente para compra/mejora de vivienda, liberación de hipoteca o educación superior (o totalmente al terminar el contrato). Financieramente conviene retirarlas cuando evitan un crédito hipotecario o educativo cuya tasa EA (12%–24% EA) supera la rentabilidad promedio del fondo (~7%–9% EA).",
    },
  ],
  "comprar-o-arrendar-vivienda": [
    {
      title: "¿En Colombia siempre conviene más comprar vivienda que arrendar?",
      description:
        "No siempre. Aunque culturalmente se suele pensar que arrendar es 'botar la plata', si las tasas hipotecarias están altas frente a arriendos moderados y el horizonte es corto (menos de 5 a 7 años), invertir la cuota inicial y el ahorro mensual en cuentas remuneradas o CDTs puede construir mayor patrimonio neto.",
    },
    {
      title: "¿Qué costos ocultos debe incluir una comparación justa entre comprar y arrendar?",
      description:
        "Además de la cuota inicial (20% en leasing o 30% en crédito hipotecario) y la cuota mensual del banco, debes incluir entre 2% y 3% de gastos de escrituración/notaría/registro al comprar, administración, impuesto predial anual y mantenimiento, además de comparar frente al incremento anual del arriendo por IPC.",
    },
    {
      title: "¿Cómo se calcula el punto de equilibrio entre comprar y arrendar?",
      description:
        "Es el año a partir del cual el patrimonio neto del comprador (valor proyectado del inmueble menos saldo restante del crédito) iguala o supera al portafolio acumulado por el arrendatario que invirtió su cuota inicial y la diferencia mensual entre ambos egresos.",
    },
  ],
  "calculadora-retencion-y-salario": [
    {
      title: "¿Desde qué salario se paga retención en la fuente en Colombia en 2026?",
      description:
        "Bajo la tabla del Art. 383 del Estatuto Tributario, la base gravable laboral empieza a pagar retención a partir de 95 UVT mensuales ($4.975.530 COP con UVT 2026 de $52.374 COP). Tras descontar aportes obligatorios a salud y pensión (8%) y la renta exenta del 25%, un salario ordinario sin deducciones extra suele empezar a tener retención cerca de los $7.000.000 COP mensuales.",
    },
    {
      title: "¿Qué deducciones reducen legalmente la retención en la fuente mensual?",
      description:
        "Puedes restar aportes obligatorios a salud, pensión y FSP (como ingresos no constitutivos de renta), más deducciones por un dependiente económico (hasta 32 UVT/mes), medicina prepagada (hasta 16 UVT/mes), intereses de vivienda (hasta 100 UVT/mes) y aportes voluntarios a cuentas AFC o fondos de pensiones voluntarias, respetando el límite global de la Ley 2277 (40% del ingreso neto o 1.340 UVT/año).",
    },
    {
      title: "¿Cómo funciona el salario integral en Colombia y cuál es el mínimo en 2026?",
      description:
        "El salario integral exige un mínimo de 13 SMMLV ($22.761.765 COP en 2026): 10 SMMLV corresponden al factor salarial y 3 SMMLV (30%) al factor prestacional que incluye prima y cesantías. Su principal ventaja es que los aportes a salud, pensión y FSP se liquidan sobre el 70% del salario (IBC).",
    },
    {
      title: "¿Cuándo se descuenta el Fondo de Solidaridad Pensional (FSP)?",
      description:
        "Cuando tu Ingreso Base de Cotización (IBC) es igual o superior a 4 SMMLV ($7.003.620 COP en 2026), aportas un porcentaje adicional a pensión que va desde el 1,0% hasta el 2,0% según el rango de SMMLV.",
    },
  ],
  "tarifa-freelance-independientes": [
    {
      title: "¿Cómo se calcula la seguridad social (PILA) de un trabajador independiente en Colombia?",
      description:
        "El Ingreso Base de Cotización (IBC) corresponde al 40% del valor mensual bruto del contrato o ingresos netos, con un mínimo de 1 SMMLV ($1.750.905 COP en 2026) y un máximo de 25 SMMLV. Sobre ese IBC aportas 12,5% a salud, 16% a pensión, ARL según tu nivel de riesgo (desde 0,522% en Riesgo I) y FSP si tu IBC llega a 4 SMMLV o más.",
    },
    {
      title: "¿Qué diferencia hay entre retención por Art. 383 ET y tarifa de honorarios del 10% u 11%?",
      description:
        "Si entregas a tu contratante la manifestación bajo gravedad de juramento de que no vinculas 2 o más trabajadores por 90 días o más, te aplican la tabla progresiva del Art. 383 ET (donde descuentas tu PILA y la renta exenta del 25%), pagando mucho menos que el 10% u 11% pleno sobre el total facturado.",
    },
    {
      title: "¿Cuánto debo cobrar como freelance para igualar un salario ordinario en Colombia?",
      description:
        "Por regla práctica necesitas cobrar entre 1,35x y 1,55x del salario ordinario mensual equivalente, porque como independiente asumes el 100% de salud, pensión y ARL, no recibes prima de servicios, cesantías ni intereses del 12%, y debes provisionar tus días de vacaciones o incapacidad sin pago.",
    },
  ],
  "topes-declarar-renta": [
    {
      title: "¿Cuáles son los topes para declarar renta como persona natural en Colombia?",
      description:
        "Debes presentar declaración si en el año gravable superas cualquiera de estos 5 topes en UVT o eres responsable de IVA: patrimonio bruto superior a 4.500 UVT ($224.095.500 COP para año gravable 2025 con UVT $49.799, o $235.683.000 COP con UVT 2026 de $52.374), ingresos brutos iguales o superiores a 1.400 UVT, consumos con tarjeta de crédito, compras totales o consignaciones bancarias superiores a 1.400 UVT ($69.718.600 en 2025 / $73.323.600 en 2026).",
    },
    {
      title: "¿Transferir dinero entre mis propias cuentas o renovar un CDT cuenta como consignación?",
      description:
        "Sí suma en el reporte bruto de movimientos bancarios que recibe la DIAN. Si el acumulado de consignaciones, billeteras digitales e inversiones supera las 1.400 UVT debes presentar la declaración, aunque esos traslados entre cuentas propias no son ingreso gravado y no generan impuesto por sí solos si conservas tus extractos.",
    },
    {
      title: "¿Estar obligado a declarar renta significa que siempre debo pagar impuesto?",
      description:
        "No. Declarar es la obligación formal de reportar tus ingresos, patrimonio y deducciones ante la DIAN. Muchas personas declaran con saldo a pagar $0 o incluso saldo a favor gracias a aportes de salud y pensión, renta exenta del 25%, medicina prepagada, dependientes, intereses de vivienda y las retenciones en la fuente ya descontadas.",
    },
    {
      title: "¿Qué pasa si supero los topes y no presento la declaración de renta a tiempo?",
      description:
        "Se genera sanción por extemporaneidad (mínimo 10 UVT en 2026 = $523.740 COP, incluso si tu impuesto a cargo es $0) más intereses moratorios si había saldo por pagar. Por eso conviene verificar tus topes y preparar los certificados bancarios y Formulario 220 con anticipación.",
    },
  ],
  "liquidacion-laboral-colombia": [
    {
      title: "¿Qué conceptos me deben pagar en la liquidación laboral por renuncia voluntaria en Colombia?",
      description:
        "Si renuncias voluntariamente no recibes indemnización, pero la empresa sí debe pagarte los días de salario trabajados del último periodo, prima de servicios proporcional del semestre, cesantías del año no consignadas al fondo, intereses a las cesantías del 12% anual y las vacaciones causadas y no disfrutadas.",
    },
    {
      title: "¿Cómo se calcula la indemnización por despido sin justa causa (Art. 64 CST)?",
      description:
        "En contrato a término indefinido, si tu salario es inferior a 10 SMMLV ($17.509.050 COP en 2026) te corresponden 30 días de salario por el primer año (o fracción) y 20 días adicionales por cada año siguiente proporcional. Si ganas 10 SMMLV o más, corresponden 20 días por el primer año y 15 días por cada año adicional proporcional. En contrato a término fijo equivale a los salarios del tiempo faltante para terminar el plazo pactado.",
    },
    {
      title: "¿El auxilio de transporte entra en vacaciones o en la indemnización por despido?",
      description:
        "No. El auxilio de transporte ($249.095 COP en 2026 para salarios hasta 2 SMMLV) se suma únicamente para liquidar prima de servicios y cesantías, pero se excluye al calcular vacaciones compensadas en dinero e indemnización del Art. 64 CST.",
    },
  ],
  "pension-colpensiones-vs-rais": [
    {
      title: "¿Cuándo conviene más Colpensiones (RPM) frente a un Fondo Privado (RAIS) en Colombia?",
      description:
        "Bajo la Ley 100/797, si logras completar las semanas exigidas (1.300 en hombres / 1.250 en mujeres en 2026) y tienes ingresos medios o altos en los últimos 10 años, Colpensiones suele entregar una tasa de reemplazo mayor (entre 55% y 80% del IBL). En cambio, en el RAIS puedes pensionarte anticipadamente si tu capital alcanza o acceder a Garantía de Pensión Mínima con 1.150 semanas (150 semanas menos) o recibir devolución de saldos si no completas semanas.",
    },
    {
      title: "¿Cómo funciona el umbral de 2,3 SMMLV de la Reforma Pensional (Ley 2381)?",
      description:
        "En el Pilar Contributivo mixto, los primeros 2,3 SMMLV de tu ingreso base de cotización ($4.027.082 COP en 2026) cotizan en Colpensiones (Componente de Prima Media) y el excedente por encima de 2,3 SMMLV cotiza en una Administradora del Componente Complementario de Ahorro Individual (ACCAI). Quienes ya tenían 900 semanas (hombres) o 750 semanas (mujeres) al corte legal conservan el régimen de transición.",
    },
    {
      title: "¿Qué porcentaje de mi cotización entra realmente a mi cuenta individual en un Fondo Privado?",
      description:
        "Del 16% de aporte obligatorio a pensión (12% empleador y 4% trabajador), el 11,5% se deposita en tu cuenta de ahorro individual (CAI) y el 4,5% restante financia el seguro previsional de invalidez y sobrevivencia, la comisión de administración y el Fondo de Garantía de Pensión Mínima.",
    },
  ],
  "gastos-notariales-y-escrituracion": [
    {
      title: "¿Cuánto cuestan en total los gastos de escrituración al comprar vivienda en Colombia?",
      description:
        "Por lo general debes presupuestar entre 2,0% y 3,5% del valor del inmueble en vivienda No VIS con crédito hipotecario (incluyendo 50% de derechos notariales de compraventa, 100% de constitución de hipoteca, boleta fiscal o beneficencia departamental, registro ORIP, avalúo y estudio de títulos), y entre 1,4% y 2,2% en vivienda VIS.",
    },
    {
      title: "¿Quién paga los gastos notariales, la beneficencia, el registro y la retención en la fuente?",
      description:
        "Los derechos notariales de la compraventa suelen dividirse 50% comprador y 50% vendedor. Si el vendedor es persona natural en vivienda usada, asume el 1% de retención en la fuente en notaría; el comprador asume el 100% de la hipoteca, beneficencia departamental, registro en Instrumentos Públicos, avalúo y estudio de títulos.",
    },
    {
      title: "¿Los subsidios de Caja de Compensación y las cesantías sirven para la cuota inicial?",
      description:
        "Sí. En vivienda VIS (hasta 135 SMMLV o 150 SMMLV en aglomeraciones urbanas) puedes sumar el subsidio de tu Caja de Compensación (20 o 30 SMMLV según ingresos) más tus cesantías y ahorro programado AFC para reducir el efectivo faltante de cuota inicial.",
    },
  ],
  "presupuesto-50-30-20-colombia": [
    {
      title: "¿Cómo funciona la regla de presupuesto 50/30/20 en Colombia si me pagan por quincena?",
      description:
        "Consiste en dividir tus ingresos netos quincenales en tres bloques: 50% para necesidades esenciales (arriendo, mercado, servicios, transporte), 30% para estilo de vida y ocio, y 20% para ahorro, fondo de emergencia o abono extra a deudas. Lo ideal es transferir ese 20% a tus cajitas el mismo día que recibes cada quincena.",
    },
    {
      title: "¿Qué pasa si mi arriendo y gastos fijos superan el 50% del sueldo?",
      description:
        "En ciudades principales es frecuente que los gastos fijos lleguen al 55% o 60%. En ese caso conviene usar la variante 60/20/20, ajustando temporalmente el bloque de estilo de vida al 20% para no sacrificar tu meta mensual de ahorro ni atrasarte en deudas.",
    },
    {
      title: "¿Cómo evitar el 4x1000 al repartir mi quincena entre varias cuentas o cajitas?",
      description:
        "Recibe tu nómina en tu cuenta principal marcada como exenta del 4x1000 (hasta 350 UVT = $18.330.900 COP mensuales en 2026) y aprovecha las cajitas o bolsillos internos del mismo banco para no generar retiros gravados al mover tu ahorro.",
    },
  ],
  "compra-vehiculo-colombia": [
    {
      title: "¿Cuándo conviene comprar carro o moto a crédito vs. de contado en Colombia?",
      description:
        "Si la tasa EA del crédito vehicular (habitualmente entre 15% y 22% EA) supera el rendimiento neto de una cuenta remunerada o CDT (aproximadamente 8%–10% EA tras retención del 7%), pagar de contado ahorra millones en intereses. Solo conviene financiar si consigues una tasa promocional subsidiada por debajo del rendimiento neto de tu capital.",
    },
    {
      title: "¿Qué gastos fijos anuales debo sumar además de la cuota del crédito?",
      description:
        "Debes incluir SOAT, seguro todo riesgo (obligatorio si el vehículo queda pignorado), impuesto vehicular departamental (1,5%, 2,5% o 3,5% según avalúo; motos hasta 125 cc están exentas del impuesto departamental), mantenimiento preventivo, revisión técnico-mecánica y depreciación anual.",
    },
    {
      title: "¿Cuánto debería ganar para comprar carro sin descuadrar mis finanzas?",
      description:
        "Una referencia práctica es la regla del 20%: que la suma de cuota del crédito más seguro todo riesgo, SOAT prorrateado, impuesto, mantenimiento y gasolina/parqueadero no supere el 20% de tus ingresos netos mensuales.",
    },
  ],
  "inversion-etfs-colombia": [
    {
      title: "¿Qué conviene más desde Colombia: invertir en ETFs por el MGC (Trii/BVC) o en bróker del exterior en USD?",
      description:
        "Depende de tus costos cambiarios, horizonte y tributación. En el Mercado Global Colombiano (MGC) operas en pesos colombianos y las acciones/ETFs que cumplan los requisitos del Art. 36-1 del Estatuto Tributario pueden estar exentos de ganancia ocasional en venta, mientras que en un bróker del exterior en USD tienes acceso a miles de ETFs (incluidos UCITS domiciliados en Irlanda con 15% de retención en dividendos frente al 30% de EE. UU.), pagando spread de giro y hasta 15% de ganancia ocasional al vender después de 2 años.",
    },
    {
      title: "¿Cuál es la diferencia tributaria en dividendos entre un ETF domiciliado en EE. UU. (VOO) y uno UCITS en Irlanda (CSPX)?",
      description:
        "Para residentes fiscales en Colombia sin tratado de doble tributación con Estados Unidos, los ETFs domiciliados en EE. UU. sufren una retención automática del 30% sobre dividendos, mientras que muchos ETFs irlandeses UCITS acumulan o reciben dividendos de acciones estadounidenses con una retención interna del 15%.",
    },
    {
      title: "¿Cómo afecta la TRM y la inflación a mi inversión en ETFs desde Colombia?",
      description:
        "Aunque un ETF cotice en dólares, tu poder de compra local depende tanto del retorno del índice en USD como de la variación de la TRM frente al peso colombiano y de la inflación (IPC) en Colombia. Por eso el simulador muestra el saldo proyectado en COP, en USD y en poder adquisitivo real de hoy.",
    },
  ],
  "compra-de-cartera-colombia": [
    {
      title: "¿Cuándo conviene realmente una compra de cartera en Colombia?",
      description:
        "Conviene cuando la nueva tasa EA es al menos 3 a 5 puntos porcentuales menor que tu tasa promedio ponderada actual, eliminas cuotas de manejo repetidas y mantienes un plazo igual o más corto (o reinviertes el flujo liberado como abono extra a capital).",
    },
    {
      title: "¿Por qué puede salir más cara una compra de cartera si bajo la cuota mensual?",
      description:
        "Si alargas el plazo a 48 o 60 meses, la cuota mensual disminuye pero pagas intereses y seguro de deudores durante muchos meses adicionales, elevando el total pagado frente a tus créditos vigentes.",
    },
    {
      title: "¿Qué pasa si mejor aplico el método Avalancha sin cambiar de banco?",
      description:
        "Cuando la oferta de compra de cartera tiene tasa alta o costos de desembolso elevados, ordenar tus tarjetas y créditos de mayor a menor tasa EA y reciclar cada cuota liberada puede ahorrarte intereses sin abrir un nuevo crédito.",
    },
  ],
  "cdt-escalera-colombia": [
    {
      title: "¿Qué es una escalera de CDTs y por qué combinarla con una cajita remunerada?",
      description:
        "Consiste en dividir tu ahorro entre una cuenta remunerada líquida y varios CDTs a 90, 180 y 360 días. Así tienes efectivo inmediato en la cajita y liberas un CDT cada trimestre sin penalidades mientras aseguras tasas fijas largas.",
    },
    {
      title: "¿Qué impuestos pagan los CDTs frente a las cuentas remuneradas en Colombia?",
      description:
        "Los CDTs tienen retención en la fuente del 4% sobre intereses ganados al vencimiento, mientras que en cuentas remuneradas la tarifa general es del 7% cuando los rendimientos diarios superan el umbral UVT. Además, revisa el 4x1000 al mover capital entre entidades distintas.",
    },
    {
      title: "¿La escalera de CDTs está cubierta por el seguro de depósitos Fogafín?",
      description:
        "Sí, tanto CDTs como cuentas de ahorro en entidades vigiladas en Colombia cuentan con cobertura Fogafín de hasta $50.000.000 COP por depositante en cada banco. Si superas ese monto, divide tus tramos entre dos o más entidades.",
    },
  ],
  "fpv-vs-afc-vs-etf-colombia": [
    {
      title: "¿Cuánto puedo deducir realmente con FPV o Cuenta AFC bajo la Ley 2277?",
      description:
        "Aunque los aportes voluntarios a FPV o AFC pueden llegar hasta el 30% del ingreso laboral (máximo 3.800 UVT al año), la Ley 2277 fija un tope global del 40% del ingreso neto sin exceder 1.340 UVT anuales sumando el 25% exento y demás deducciones. Si ya llenas ese tope, el aporte adicional no baja la retención mensual.",
    },
    {
      title: "¿Cuándo conviene más invertir directo en ETFs que usar un Fondo de Pensión Voluntaria?",
      description:
        "En horizontes largos (12 a 20 años) o cuando tu tope global de 1.340 UVT ya está saturado, la comisión anual típica de un FPV (1,5% a 2,5% EA) suele superar el beneficio tributario inicial frente a un ETF de bajo costo (0,07% a 0,30% EA), especialmente si operas en el MGC con potencial exención del Art. 36-1 ET.",
    },
    {
      title: "¿Cuándo es mejor la Cuenta AFC frente al FPV?",
      description:
        "Si tu meta es comprar vivienda o amortizar un crédito hipotecario/leasing habitacional en Colombia, la Cuenta AFC te da el mismo ahorro en retención en la fuente sin cobrar comisión anual de administración de fondo y sin exigir esperar 10 años para conservar la exención.",
    },
  ],
  "costo-real-tarjeta-credito-colombia": [
    {
      title: "¿Por qué un avance en efectivo es mucho más caro que una compra a 1 cuota?",
      description:
        "Las compras nacionales a 1 cuota tienen periodo de gracia sin intereses hasta el pago del extracto; en cambio, un avance en efectivo cobra intereses diarios desde el día 1, comisión fija por retiro o transferencia y, en muchos casos, 4x1000 sobre el efectivo.",
    },
    {
      title: "¿Cómo influyen la cuota de manejo y el seguro en la TEA real de mi tarjeta?",
      description:
        "Para compras de $1.000.000 a $4.000.000 COP, sumar $28.000 de cuota de manejo y $9.000 de seguro mensual puede elevar tu costo financiero efectivo muy por encima de la tasa de usura nominal anunciada en el extracto.",
    },
    {
      title: "¿Qué hago si ya diferí compras a 18 o 36 cuotas con tasa cercana a usura?",
      description:
        "Evalúa trasladar el saldo con una compra de cartera o un crédito de libre inversión a menor tasa EA, o consolida tus deudas para cancelar las tarjetas con cuota de manejo alta.",
    },
  ],
  "abonos-extra-hipoteca-colombia": [
    {
      title: "¿Es mejor reducir plazo o reducir cuota al abonar extra a la hipoteca?",
      description:
        "Reducir plazo casi siempre ahorra mucho más dinero: mantienes tu cuota actual pero recortas meses o años completos, eliminando intereses futuros y los seguros de vida e incendio de esas cuotas.",
    },
    {
      title: "¿Los bancos en Colombia cobran multa por hacer abonos extraordinarios a vivienda?",
      description:
        "No. Bajo la Ley 546 de 1999 los créditos de vivienda en Colombia permiten prepagos parciales o totales en cualquier momento sin sanción económica; solo debes indicar por escrito si quieres reducir plazo o cuota.",
    },
    {
      title: "¿Cuándo conviene invertir la prima o cesantías en cuenta EA en lugar de abonar a la hipoteca?",
      description:
        "Solo si tu crédito tiene tasa subsidiada (como FRECH o Mi Casa Ya) inferior al rendimiento neto después de retención del 7% de tu cuenta remunerada o CDT, o si aún no cuentas con tu fondo de emergencia líquido.",
    },
  ],
  "ganancia-ocasional-e-inmuebles-colombia": [
    {
      title: "¿Cuál es la diferencia entre vender un inmueble antes o después de 2 años en Colombia?",
      description:
        "Si lo poseíste por 2 años o más, la utilidad paga tarifa de ganancia ocasional del 15% (Ley 2277). Si lo vendes antes de cumplir 2 años, tributa como renta líquida ordinaria con tu tarifa marginal (que puede subir hasta 39%).",
    },
    {
      title: "¿La retención del 1% en la notaría es el impuesto definitivo?",
      description:
        "No. La retención notarial del 1% sobre el precio de venta (Art. 398 ET) es un anticipo del impuesto que descuentas en tu declaración de renta; si tu impuesto definitivo es menor, genera saldo a favor.",
    },
    {
      title: "¿Cómo funciona la exención de 5.000 UVT del Art. 311-1 ET al vender vivienda?",
      description:
        "Las primeras 5.000 UVT de ganancia ocasional al vender tu casa o apartamento de habitación pueden quedar exentas si el dinero se deposita en Cuenta AFC o FPV para comprar vivienda o pagar tu crédito hipotecario vigente.",
    },
  ],
  "libertad-financiera-colombia": [
    {
      title: "¿La regla del 4% funciona igual en Colombia con inflación más alta?",
      description:
        "La regla del 4% asume un portafolio diversificado (acciones globales + renta fija) cuyos retiros crecen cada año con el IPC. Como Colombia tiene mayor inflación local y volatilidad cambiaria frente al dólar, usar un SWR conservador (3,5% a 4,0%) y descontar el IPC te da un plan mucho más realista.",
    },
    {
      title: "¿Debo contar mi futura pensión de Colpensiones o RAIS dentro de mi meta FIRE?",
      description:
        "Sí. Si proyectas recibir una mesada pensional a partir de los 57 o 62 años, puedes restarla de tus gastos mensuales objetivo para conocer exactamente la brecha mensual que tu portafolio de inversiones debe cubrir.",
    },
    {
      title: "¿Es mejor invertir para Libertad Financiera en cuentas EA o en ETFs?",
      description:
        "Las cuentas remuneradas EA y CDTs son ideales para tu fondo de emergencia (6–12 meses de gastos), pero su retorno real neto tras retención del 7% e inflación suele ser bajo para retiros de 20–40 años. Combinar liquidez en EA con ETFs de bajo costo acelera la fecha FIRE.",
    },
  ],
  "inversion-inmueble-arriendo-vs-renta-corta": [
    {
      title: "¿Cuál es un buen Cap Rate neto para un inmueble en arriendo en Colombia?",
      description:
        "Después de restar administración PH, impuesto predial, seguro, vacancia y mantenimiento, un Cap Rate neto operativo entre 5,5% y 7,5% anual en arriendo tradicional (antes de valorización) suele considerarse saludable en ciudades principales de Colombia.",
    },
    {
      title: "¿Qué requisitos legales necesito para operar renta corta (Airbnb) en Colombia?",
      description:
        "Debes verificar que el reglamento de Propiedad Horizontal (Ley 675) autorice explícitamente la vivienda turística, inscribirte en el Registro Nacional de Turismo (RNT), llevar tarjeta de registro de alojamiento y declarar los ingresos netos en renta.",
    },
    {
      title: "¿Cuándo conviene más dejar la cuota inicial en una Cuenta EA o CDT?",
      description:
        "Si compras con crédito a tasas superiores al 11,5% EA, el flujo mensual neto puede ser negativo durante varios años y exigir aportes mensuales adicionales. En horizontes menores a 5 años o con baja valorización esperada, una cuenta EA o CDT puede superar en patrimonio líquido al inmueble.",
    },
  ],
  "regimen-simple-vs-ordinario-colombia": [
    {
      title: "¿Cuándo suele convenir más el Régimen Simple (RST) frente al Régimen Ordinario?",
      description:
        "Generalmente conviene cuando tienes pocos costos y gastos deducibles frente a tus ingresos brutos (márgenes netos altos), recibes la mayoría de tus pagos por medios electrónicos (descuento del 0,5%) o contratas empleados (descuento del 100% de pensión empleador), ya que las tarifas del RST van sobre ingresos brutos pero son mucho más bajas que las marginales del Ordinario.",
    },
    {
      title: "¿Qué pasa con las retenciones en la fuente si me inscribo al Régimen Simple?",
      description:
        "Por el Art. 911 del Estatuto Tributario, los contribuyentes del RST no están sujetos a retención en la fuente a título de renta ni ICA cuando facturan (salvo retenciones laborales si tienes empleados o IVA cuando aplique), lo que mejora tu liquidez mensual frente al Régimen Ordinario.",
    },
    {
      title: "¿Hasta qué fecha puedo inscribirme al Régimen Simple de Tributación?",
      description:
        "Si ya estás inscrito en el RUT, el plazo general para optar por el RST vence el último día hábil de febrero de cada año gravable. Si apenas creas empresa o te inscribes por primera vez en el RUT sin actividades previas, puedes elegirlo al momento de la inscripción.",
    },
  ],
  "fondo-educacion-universitaria-colombia": [
    {
      title: "¿Cuánto suben las matrículas universitarias cada año en Colombia?",
      description:
        "Históricamente las universidades privadas en Colombia ajustan sus matrículas cerca del IPC anual más 1% a 2% adicional, por lo que proyectar entre 5,5% y 7,5% de inflación educativa anual en COP ofrece un margen prudente.",
    },
    {
      title: "¿Conviene ahorrar en dólares (ETFs) o en pesos (CDT / Cuenta EA) para la educación?",
      description:
        "Depende del plazo y la moneda de la meta: si faltan menos de 4 años o la matrícula es inminente, un CDT o Cuenta EA evita caídas de mercado justo antes de pagar. Si faltan 6 a 18 años o el posgrado será en el exterior, los ETFs en USD/MGC protegen mejor contra la inflación educativa y la devaluación de la TRM.",
    },
    {
      title: "¿Un seguro educativo prepagado es mejor que invertir por mi cuenta?",
      description:
        "Un seguro o fideicomiso educativo prepagado elimina el riesgo de que la matrícula suba más de lo esperado, pero exige entregar un capital alto hoy o pagar primas fijas con poca flexibilidad si tu hijo recibe beca o estudia otra carrera. Comparar su costo hoy contra la proyección de un portafolio en ETFs o CDT te ayuda a decidir con números.",
    },
  ],
  "remesas-pagos-freelancers-colombia": [
    {
      title: "¿Cuál es la forma más barata de recibir pagos en dólares en Colombia?",
      description:
        "Depende del monto y si tu cliente paga por ACH/transferencia local en EE. UU. o tarjeta: plataformas multimoneda como Global66 o Wise suelen cobrar spreads entre 0,4% y 0,8% sobre la TRM con costos fijos bajos, frente al 3%–4,5% de spread y US$25–$37 de giro SWIFT en bancos tradicionales.",
    },
    {
      title: "¿Los pagos que recibo del exterior pagan 4x1000 en Colombia?",
      description:
        "Cuando conviertes y retiras o transfieres los pesos desde una cuenta colombiana que no está marcada como exenta, aplica el 4x1000 (0,4%). Si marcas tu cuenta de ahorros principal como exenta ante la entidad, los primeros 350 UVT mensuales (~$18,3M COP en 2026) quedan libres del impuesto.",
    },
    {
      title: "¿Debo declarar renta o pagar PILA por ingresos recibidos en dólares como freelancer?",
      description:
        "Sí. Si eres residente fiscal en Colombia debes sumar tus ingresos recibidos en el exterior (en moneda extranjera convertida a COP) para validar topes de renta y liquidar tu PILA sobre el 40% del ingreso neto mensual, o evaluar el Régimen Simple de Tributación.",
    },
  ],
  "seguro-vida-ahorro-vs-inversion-colombia": [
    {
      title: "¿Qué diferencia hay entre un seguro de vida con ahorro y un seguro a término?",
      description:
        "El seguro a término cubre únicamente fallecimiento o incapacidad durante un plazo pactado con una prima mucho más económica y sin componente de inversión. El seguro con ahorro (o dotal) cobra una prima más alta para destinar parte al ahorro, pero descuenta costos de gestión y suele penalizar retiros anticipados.",
    },
    {
      title: "¿Cuándo conviene separar seguro a término e invertir la diferencia en ETFs o CDT?",
      description:
        "En horizontes de 10 a 25 años, si tienes disciplina para invertir mensualmente la diferencia de prima en ETFs de bajo costo (por ejemplo vía MGC con Art. 36-1 ET) o CDTs, la ausencia de comisiones de póliza del 2% anual suele generar un patrimonio neto significativamente mayor manteniendo exactamente la misma cobertura familiar.",
    },
    {
      title: "¿Qué pasa si cancelo un seguro de vida con ahorro antes de cumplir el plazo?",
      description:
        "Las pólizas combinadas aplican tablas de rescate o cargos por cancelación anticipada especialmente durante los primeros 5 a 10 años, por lo que podrías recibir menos capital del aportado. En cambio, un CDT escalonado, una cuenta EA o ETFs líquidos conservan tu liquidez separada de la póliza.",
    },
  ],
  "credito-educativo-icetex-vs-banco": [
    {
      title: "¿Conviene más ICETEX o un crédito educativo bancario en Colombia?",
      description:
        "ICETEX suele tener tasas más bajas ligadas al IPC y período de gracia tras graduarse, pero si no pagas intereses mientras estudias el saldo se capitaliza. El crédito bancario cobra mayor tasa EA y exige cuota desde el primer semestre, pero evitas que la deuda crezca durante la carrera.",
    },
    {
      title: "¿Qué significa capitalizar intereses en el ICETEX?",
      description:
        "Significa que los intereses causados durante los semestres de estudio y el período de gracia que no se pagan mensualmente se suman al capital adeudado al graduarse, generando intereses sobre un saldo mayor durante la etapa de amortización.",
    },
    {
      title: "¿Puedo hacer abonos extra a capital al ICETEX o al banco sin penalidad?",
      description:
        "Sí. En Colombia los créditos educativos permiten abonos extraordinarios a capital para reducir el plazo total o bajar el valor de la cuota sin sanciones por prepago en las líneas vigentes.",
    },
  ],
  "costo-empleado-vs-prestacion-servicios": [
    {
      title: "¿Cuánto cuesta en total contratar un empleado con salario mínimo en Colombia en 2026?",
      description:
        "Con el SMMLV 2026 ($1.750.905 COP) y auxilio de transporte ($249.095 COP), aplicando exoneración del Art. 114-1 ET, el costo mensual total incluyendo pensión (12%), ARL, Caja (4%), prima, cesantías, intereses, vacaciones y dotación ronda los $2,7 a $2,8 millones COP mensuales (~55% sobre el básico).",
    },
    {
      title: "¿Cuándo aplica la exoneración de aportes del Art. 114-1 del Estatuto Tributario?",
      description:
        "Las sociedades y empleadores con dos o más trabajadores quedan exonerados de aportar 8,5% de salud, 2% de SENA y 3% de ICBF por cada empleado que devengue menos de 10 SMMLV ($17.509.050 COP en 2026). Si el salario iguala o supera 10 SMMLV, esos aportes vuelven a causarse.",
    },
    {
      title: "¿Cuándo existe riesgo de contrato realidad en prestación de servicios?",
      description:
        "Cuando se configuran los tres elementos del Art. 23 CST: prestación personal del servicio, remuneración y subordinación continua (cumplimiento de horario fijo, órdenes directas o exclusividad). En ese caso la empresa se expone a pagar retroactivamente prestaciones, aportes e indemnizaciones.",
    },
  ],
  "credito-dolares-vs-pesos-colombia": [
    {
      title: "¿Cuándo conviene tomar un crédito o leasing en dólares en lugar de pesos?",
      description:
        "Suele convenir únicamente cuando la devaluación anual promedio del peso frente al dólar durante la vida del crédito más el spread cambiario resulta inferior a la brecha entre la tasa EA en pesos y la tasa EA en dólares, o cuando tienes ingresos directos en USD (cobertura natural).",
    },
    {
      title: "¿Qué pasa con mi deuda en dólares si la TRM sube de golpe un 15%?",
      description:
        "Tanto tu cuota mensual convertida a pesos como el saldo insoluto equivalente en COP suben en esa misma proporción, pudiendo borrar en pocos meses todo el ahorro inicial obtenido por tener una tasa nominal más baja en USD.",
    },
    {
      title: "¿Puedo cubrir el riesgo cambiario de un crédito en dólares en Colombia?",
      description:
        "Sí. Empresas y prestatarios pueden evaluar coberturas cambiarias (forwards peso/dólar) con su banco o mantener un fondo de reserva líquido en cuenta remunerada EA equivalente a varios meses de cuota para absorber picos temporales de la TRM.",
    },
  ],
  "impuesto-dividendos-colombia": [
    {
      title: "¿Cuánto pagan de impuesto los dividendos en Colombia según la Ley 2277?",
      description:
        "Para personas naturales residentes, los dividendos no gravados se suman a la renta líquida cedular y tributan según la tabla del Art. 241 ET (0% a 39%), aplicando un descuento tributario del 19% sobre el exceso de 1.090 UVT (Art. 254-1 ET). Además sufren retención anticipada del 15% al pago sobre el monto que supere 1.090 UVT.",
    },
    {
      title: "¿Cuál es la diferencia entre dividendos gravados y no gravados?",
      description:
        "Los no gravados provienen de utilidades que ya pagaron impuesto de renta (35%) en cabeza de la sociedad colombiana. Los gravados no pagaron impuesto en la empresa, por lo que primero sufren el 35% del Art. 240 ET y sobre el 65% restante aplica la tabla de dividendos del accionista.",
    },
    {
      title: "¿Cómo tributan los dividendos de acciones o ETFs del exterior en Colombia?",
      description:
        "Un residente fiscal colombiano debe incluirlos en su declaración de renta bajo la tabla Art. 241 ET y puede descontar la retención efectivamente pagada en el exterior (Art. 254 ET) hasta el límite del impuesto colombiano atribuible a ese dividendo.",
    },
  ],
  "factoring-vs-credito-rotativo-colombia": [
    {
      title: "¿Qué es más barato para una PYME en Colombia: factoring o crédito rotativo?",
      description:
        "Depende del plazo y las comisiones adicionales. Un factoring sin comisiones fijas altas al 1,3%–1,5% MV puede competir o superar a un crédito rotativo del 22%–24% EA; pero si el factoring cobra 1% de estructuración más IVA sobre el 100% de la factura a 30–45 días, su TEA efectiva suele superar el 35%–45% EA.",
    },
    {
      title: "¿Por qué la comisión fija del factoring lleva IVA del 19% en Colombia?",
      description:
        "Aunque los intereses o el descuento puro de títulos valores suelen estar excluidos de IVA, las comisiones de estructuración, administración de cartera o plataforma operativa facturadas aparte sí causan IVA del 19%, reduciendo el efectivo neto desembolsado.",
    },
    {
      title: "¿Conviene usar liquidez propia en cuenta EA en lugar de hacer factoring?",
      description:
        "Si tu empresa tiene reserva líquida que rinde 9%–10% EA (neto tras retención del 7%) y el factoring o crédito rotativo cuesta 22%–35% EA, usar tu caja propia ahorra un diferencial financiero muy alto siempre que mantengas un colchón operativo mínimo.",
    },
  ],
  "incremento-arriendo-ipc-colombia": [
    {
      title: "¿Cuánto es lo máximo que puede subir el arriendo en Colombia según la Ley 820 de 2003?",
      description:
        "Para contratos de vivienda urbana, el canon solo puede incrementarse cada 12 meses de ejecución y máximo en un porcentaje igual al 100% del IPC certificado por el DANE para el año calendario inmediatamente anterior (Art. 20 Ley 820), respetando además que el canon no supere el 1% del valor comercial del inmueble (Art. 18).",
    },
    {
      title: "¿Qué pasa si el propietario exige un aumento superior al IPC o antes de cumplir 12 meses?",
      description:
        "Ese aumento excede el límite legal para vivienda urbana. El arrendatario puede solicitar por escrito el ajuste estrictamente al IPC DANE al cumplir los 12 meses o, en caso de desacuerdo formal, acudir a la autoridad competente o terminar el contrato sin penalidad si se cumplen las causales legales.",
    },
    {
      title: "¿La cuota de administración del conjunto sube el mismo porcentaje del IPC?",
      description:
        "No. El tope del IPC de la Ley 820 regula únicamente el canon de arrendamiento. La administración de propiedad horizontal la define la asamblea de copropietarios cada año según el presupuesto del edificio (usualmente influenciada por salario mínimo e IPC).",
    },
  ],
  "leasing-renting-vehicular-colombia": [
    {
      title: "¿Qué es mejor en Colombia para adquirir vehículo: leasing financiero o renting?",
      description:
        "El leasing financiero suele convenir cuando deseas quedarte con el carro al final pagando una opción de compra baja (1%–10%) o eres persona natural sin deducción en renta. El renting suele ganar en empresas SAS e independientes que deducen el 100% del canon en renta, descuentan el IVA del 19% (si aplica) y evitan inmovilizar capital ni gestionar mantenimiento o reventa.",
    },
    {
      title: "¿Qué incluye normalmente el canon mensual de renting vehicular?",
      description:
        "Por lo general cubre el uso del vehículo, SOAT, póliza todo riesgo, impuesto vehicular anual, revisiones preventivas de mantenimiento y asistencia en ruta; en nuestro simulador puedes activar o desactivar este bloque y el IVA del 19% según la cotización exacta.",
    },
    {
      title: "¿Por qué la compra de contado puede salir más cara económicamente que financiar o usar renting?",
      description:
        "Porque al entregar $120M o $160M el día cero pierdes los rendimientos netos que ese capital habría generado durante 3 a 5 años en una cuenta remunerada EA o CDT, mientras el vehículo se deprecia cada año.",
    },
  ],
  "cesantias-intereses-retiro-colombia": [
    {
      title: "¿Cuándo deben pagar los intereses a las cesantías y consignar las cesantías en 2026?",
      description:
        "El empleador debe pagar directamente al trabajador los intereses del 12% anual proporcional máximo el 31 de enero, y consignar el valor de las cesantías en el fondo elegido (Porvenir, Protección, Colfondos, Skandia o FNA) a más tardar el 14 de febrero.",
    },
    {
      title: "¿Qué diferencia hay entre Portafolio Corto Plazo y Largo Plazo en el fondo de cesantías?",
      description:
        "El Portafolio Corto Plazo prioriza liquidez inmediata con rentabilidad conservadora cercana a la inflación, mientras que el Portafolio Largo Plazo busca mayor rendimiento compuesto a mediano y largo plazo. Si no vas a retirar tus cesantías pronto, dejarlas en Corto Plazo suele costar millones en rendimiento perdido.",
    },
    {
      title: "¿Conviene retirar cesantías para abonar a una hipoteca o crédito de estudio?",
      description:
        "Sí suele convenir cuando la tasa Efectiva Anual de tu crédito hipotecario (12%–15% EA) o de consumo/educación (18%–22% EA) supera lo que rinde el Portafolio Largo Plazo de tu fondo, siempre que conserves un colchón líquido de al menos 3 meses de gastos esenciales ante eventual desempleo.",
    },
  ],
};
