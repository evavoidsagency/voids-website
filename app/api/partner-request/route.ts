import { field, missingFields, sendCompanyMail } from "@/lib/company-mail";

// Application form on /companies/partnerships. The service is fixed by the page.
export async function POST(request: Request) {
  const body = await request.json();
  const name = field(body.name);
  const company = field(body.company);
  const email = field(body.email);

  if (!name || !company || !email || !body.consent) return missingFields();

  return sendCompanyMail({
    service: "partnership",
    route: "partnerships-formulier",
    name,
    company,
    email,
    rows: [
      ["Sector", field(body.sector)],
      ["Aantal medewerkers", field(body.size)],
      ["Juniors/werkstudenten nu", field(body.juniors)],
      ["Doel", field(body.goal)],
    ],
    text: ["Toelichting", field(body.note)],
  });
}
