import { SERVICES, type ServiceKey, field, missingFields, sendCompanyMail } from "@/lib/company-mail";

// General contact form on /about#contact: the only form where the visitor picks the service.
// `route` is the button that brought them here (?route=... in the link).
const ROUTES = ["contact-header", "contact-blog", "overzicht-meer-info"];
const DEFAULT_ROUTE = "contact-pagina";

export async function POST(request: Request) {
  const body = await request.json();
  const name = field(body.name);
  const email = field(body.email);
  const message = field(body.message);
  const service = field(body.service);

  if (!name || !email || !body.consent || !Object.hasOwn(SERVICES, service) || (service === "anders" && !message)) {
    return missingFields();
  }

  return sendCompanyMail({
    service: service as ServiceKey,
    route: ROUTES.includes(body.route) ? body.route : DEFAULT_ROUTE,
    name,
    company: field(body.company),
    email,
    text: ["Bericht", message],
  });
}
