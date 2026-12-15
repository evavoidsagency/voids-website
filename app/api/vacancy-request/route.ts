import { field, missingFields, sendCompanyMail } from "@/lib/company-mail";

// "Vacature plaatsen?" on /companies/community-jobboard. The service is fixed by the page.
const SCOPES: Record<string, string> = {
  advertise: "Alleen adverteren",
  both: "Ook werving en selectie",
  unsure: "Weet ik nog niet",
};

export async function POST(request: Request) {
  const body = await request.json();
  const name = field(body.name);
  const company = field(body.company);
  const email = field(body.email);
  const details = field(body.details);
  const scope = SCOPES[field(body.scope)];

  if (!name || !company || !email || !details || !scope || !body.consent) return missingFields();

  return sendCompanyMail({
    service: "vacature",
    route: "jobboard-formulier",
    name,
    company,
    email,
    rows: [
      ["Alleen adverteren of ook werving en selectie", scope],
      ["Rol", field(body.role)],
    ],
    text: ["Details", details],
  });
}
