import { NextResponse } from "next/server";
import { Resend } from "resend";

/**
 * Every form a company can fill in sends the same kind of mail: the service and the
 * route (which form or button) in the subject and at the top of the body, then the fields.
 * Subject: "Nieuwe aanvraag van {Bedrijf}: {Dienst} (via {Route})".
 */
const TO_ADDRESS = "contact@voids.agency";
const FROM_ADDRESS = "VOIDS website <noreply@voids.agency>";
const MAX_TEXT = 5000;

/** `short` goes in the subject, `full` in the body. */
export const SERVICES = {
  vacature: { short: "Vacature delen", full: "Vacature delen in de community" },
  ws: { short: "Werving en selectie", full: "Werving en selectie" },
  partnership: { short: "Partnership", full: "Partnership" },
  anders: { short: "Iets anders", full: "Iets anders" },
} as const;

export type ServiceKey = keyof typeof SERVICES;

export type CompanyMail = {
  service: ServiceKey;
  route: string;
  name: string;
  company: string;
  email: string;
  /** Extra fields, in order. Empty values are shown as "-". */
  rows?: [label: string, value: string][];
  /** The free text field, shown last. */
  text: [label: string, value: string];
};

/** Form values come from the browser: only accept strings, trimmed and capped. */
export function field(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, MAX_TEXT) : "";
}

export function missingFields() {
  return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
}

export async function sendCompanyMail(mail: CompanyMail) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.error(`Company form (${mail.route}): RESEND_API_KEY env var is not set.`);
    return NextResponse.json({ error: "Mail is not configured" }, { status: 500 });
  }

  const service = SERVICES[mail.service];
  const rows: [string, string][] = [
    ["Dienst", service.full],
    ["Route", mail.route],
    ["Naam", mail.name],
    ["Bedrijf", mail.company],
    ["E-mail", mail.email],
    ...(mail.rows ?? []),
  ];
  const [textLabel, text] = mail.text;
  const sender = (mail.company || mail.name).replace(/\s+/g, " ");

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: FROM_ADDRESS,
      to: TO_ADDRESS,
      replyTo: mail.email,
      subject: `Nieuwe aanvraag van ${sender}: ${service.short} (via ${mail.route})`,
      text: `${rows.map(([k, v]) => `${k}: ${v || "-"}`).join("\n")}\n\n${textLabel}:\n${text || "-"}`,
      html: `${rows.map(([k, v]) => `<p><strong>${k}:</strong> ${escapeHtml(v || "-")}</p>`).join("")}<p><strong>${textLabel}:</strong></p><p>${escapeHtml(text || "-").replace(/\n/g, "<br>")}</p>`,
    });
    if (error) {
      console.error(`Company form (${mail.route}) send failed:`, error);
      return NextResponse.json({ error: "Failed to send" }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(`Company form (${mail.route}) send failed:`, err);
    return NextResponse.json({ error: "Failed to send" }, { status: 502 });
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
