import { field, missingFields, sendCompanyMail } from "@/lib/company-mail";

// Request form on /companies/recruitment-selection. The service is fixed by the page.
const WORKPLACES: Record<string, string> = {
  office: "Op kantoor",
  hybrid: "Hybride",
  remote: "Remote",
};

export async function POST(request: Request) {
  const body = await request.json();
  const name = field(body.name);
  const company = field(body.company);
  const email = field(body.email);
  const role = field(body.role);
  const hours = field(body.hours);
  const start = field(body.start);
  const workplace = WORKPLACES[field(body.workplace)];

  if (!name || !company || !email || !role || !hours || !start || !workplace || !body.consent) return missingFields();

  return sendCompanyMail({
    service: "ws",
    route: "ws-formulier",
    name,
    company,
    email,
    rows: [
      ["Rol", role],
      ["Uren per week", hours],
      ["Gewenste startdatum", start],
      ["Werkplek", workplace],
    ],
    text: ["Toelichting", field(body.note)],
  });
}
