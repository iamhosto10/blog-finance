import { Resend } from "resend";
import { getEmailFrom } from "@/lib/emails";
import { escapeHtml, isValidEmail } from "@/lib/subscribers";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const nombre = typeof body?.nombre === "string" ? body.nombre.trim().slice(0, 80) : "";
    const apellido = typeof body?.apellido === "string" ? body.apellido.trim().slice(0, 80) : "";
    const safeEmail = typeof body?.correo === "string" ? body.correo.trim() : "";
    const mensaje = typeof body?.mensaje === "string" ? body.mensaje.trim().slice(0, 2000) : "";
    const motivo =
      typeof body?.motivo === "string" && body.motivo.trim()
        ? body.motivo.trim().slice(0, 80)
        : "Consulta general";

    if (!nombre || !apellido || !mensaje) {
      return Response.json(
        { ok: false, error: "Por favor completa tu nombre, apellido y mensaje." },
        { status: 400 },
      );
    }

    if (!isValidEmail(safeEmail)) {
      return Response.json(
        { ok: false, error: "Ingresa un correo electrónico válido." },
        { status: 400 },
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    const emailTo = process.env.EMAIL_TO;

    if (!apiKey || !emailTo) {
      return Response.json(
        { ok: false, error: "Servicio de contacto no configurado." },
        { status: 500 },
      );
    }

    const resend = new Resend(apiKey);

    await resend.emails.send({
      from: getEmailFrom("Formulario Web"),
      to: emailTo,
      replyTo: safeEmail,
      subject: `Nuevo mensaje (${motivo}) — Monopolombiano`,
      html: `
      <h2>Nuevo mensaje recibido desde Sobre Nosotros</h2>
      <p><strong>Motivo:</strong> ${escapeHtml(motivo)}</p>
      <p><strong>Nombre:</strong> ${escapeHtml(nombre)}</p>
      <p><strong>Apellido:</strong> ${escapeHtml(apellido)}</p>
      <p><strong>Correo:</strong> ${escapeHtml(safeEmail)}</p>
      <p><strong>Mensaje:</strong><br>${escapeHtml(mensaje)}</p>
    `,
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Error enviando formulario de contacto:", error);
    return Response.json(
      { ok: false, error: "No pudimos enviar tu mensaje. Intenta nuevamente." },
      { status: 500 },
    );
  }
}
