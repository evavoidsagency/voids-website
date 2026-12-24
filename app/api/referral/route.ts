import { NextResponse } from "next/server";
import { Resend } from "resend";
import { field, missingFields } from "@/lib/company-mail";

// "Geef je tip door" on /talent: someone from the community tells us who they referred (€ 150 reward).
// The friend names them too, in question 14 of the talent pool form or by mail. The team compares the two.
const TO_ADDRESS = "contact@voids.agency";
const FROM_ADDRESS = "VOIDS website <noreply@voids.agency>";

const line = (value: unknown) => field(value).replace(/\s+/g, " ").slice(0, 200);

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return missingFields();

  // Honeypot: real visitors never fill this hidden field.
  if (field(body.website)) return NextResponse.json({ ok: true });

  const name = line(body.name);
  const email = line(body.email);
  const friend = line(body.friend);
  if (!name || !friend || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !body.consent) return missingFields();

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Referral form: RESEND_API_KEY env var is not set.");
    return NextResponse.json({ error: "Mail is not configured" }, { status: 500 });
  }

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: FROM_ADDRESS,
      to: TO_ADDRESS,
      replyTo: email,
      subject: `Nieuwe tip: ${name} draagt ${friend} aan`,
      text: [
        `Tip van: ${name}`,
        `E-mail: ${email}`,
        `Aangedragen: ${friend}`,
        `Vacature of soort rol: ${line(body.role) || "-"}`,
        `Doorgegeven op: ${new Date().toLocaleString("nl-NL", { timeZone: "Europe/Amsterdam" })}`,
        "",
        `Check of ${friend} bij de aanmelding (vraag 14) of per mail ook ${name} noemt.`,
      ].join("\n"),
    });
    if (error) throw new Error(JSON.stringify(error));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Referral form send failed:", err);
    return NextResponse.json({ error: "Failed to send" }, { status: 502 });
  }
}
