# Gecureerde vacatures: zo werken we

Gecureerde vacatures zijn vacatures van andere bedrijven die VOIDS selecteert omdat ze passen bij onze doelgroep. Ze staan op het jobboard met het label **Gecureerd**. VOIDS werft er niet voor: studenten solliciteren altijd op de eigen pagina van het bedrijf.

Dit is geen juridisch advies. Als dit een groot onderdeel van de site wordt, laat de aanpak dan één keer door een jurist toetsen.

## Wat jij doet, stap voor stap

1. **Kies de vacature.** Alleen vacatures van de eigen career-pagina van het bedrijf, van hun vacaturesysteem (Homerun, Greenhouse, Lever, Recruitee) of die het bedrijf zelf naar ons stuurt. Nooit LinkedIn, Indeed, Nationale Vacaturebank of andere jobboards als bron, en nooit iets achter een login.
2. **Staat het bedrijf al in "Gecureerde bedrijven"** (Notion, naast de vacaturelijst)? Dan hoef je niet opnieuw te mailen: de afstemming geldt per bedrijf, ook voor latere vacatures. Zo niet, doe dit **dezelfde dag dat de vacature online komt**:
   - Maak een regel met de bedrijfsnaam, **precies hetzelfde gespeld** als bij Bedrijf in de vacaturelijst.
   - Stuur het mailtje (zie [CURATED_MAIL.md](CURATED_MAIL.md)): "we hebben jullie vacature geplaatst, vinden jullie dit niet okay, laat het weten, en voor de toekomst ook".
   - Zet Afstemming op **Mail verstuurd** en vul Mail verstuurd op in. Pas daarna komt de vacature online, dus je kunt de mail niet vergeten.
3. **Maak de regel in Notion** (database "VOIDS Vacatures") met Soort = **Gecureerd**. Vul in:
   - Functietitel, Bedrijf, Type, Vakgebied, Stad, Werkvorm, Uren en Salaris: de feiten van de vacature.
   - **Over de rol**: een eigen tekst van VOIDS, twee of drie zinnen over waarom dit past bij studenten. In je eigen woorden, nergens overgenomen of licht aangepast van de tekst van het bedrijf. Voor de Engelse site ook About the role (EN) en Title (EN).
   - **Bron-URL**: de link naar de originele vacaturepagina. De sollicitatieknop gaat hier naartoe.
   - **Bron**: Career-pagina, Vacaturesysteem of Zelf aangeleverd.
   - **Laatst gecontroleerd**: de datum van vandaag.
   - Taken, Wij zoeken en Wij bieden laat je leeg. De site toont die bij gecureerde vacatures toch niet.
   - Status op **Live**.
4. **Reageert het bedrijf?** (zet je op hun regel in Gecureerde bedrijven)
   - Geen reactie: niets doen. De vacatures blijven online.
   - Ze zeggen ja: zet Afstemming op **Akkoord** (voor de administratie, de site doet hetzelfde als bij Mail verstuurd).
   - Ze hebben bezwaar: zet Afstemming **direct** op **Bezwaar**. Alle vacatures van dit bedrijf gaan offline en we plaatsen er geen meer.
5. **Elke week:** open de bron-URL, zie je dat de vacature nog open staat, zet dan Laatst gecontroleerd op vandaag. Is hij dicht, zet Status op **Gesloten**.

## Wat de site zelf afdwingt

Je hoeft hier niet aan te denken, de site toont een gecureerde vacature alleen als dit allemaal klopt:

| Regel | Wat er gebeurt als het niet klopt |
| --- | --- |
| Bron-URL is een https-link en Bron is ingevuld | Vacature verdwijnt |
| Over de rol (eigen tekst) is ingevuld | Vacature verdwijnt |
| Bedrijf staat in Gecureerde bedrijven met Mail verstuurd of Akkoord | Vacature verdwijnt (geen regel, Nog niet gemaild of Bezwaar tonen niet) |
| Laatst gecontroleerd is niet ouder dan 14 dagen | Vacature verdwijnt vanzelf, ook als je het vergeet |
| Maximaal 3 weken online (zoals op Linktree), geteld vanaf Online vanaf, of vanaf de dag dat de Notion-regel is gemaakt | Vacature verdwijnt vanzelf. Wil je hem langer laten staan, maak dan een nieuwe regel of zet Online vanaf op een latere datum na een nieuwe controle |
| Logo | Zoals op Linktree altijd getoond, uit `public/logos` (bestandsnaam = bedrijfsnaam in kleine letters met streepjes). Staat er geen logobestand, dan de beginletter |
| Kan de bedrijvenlijst niet gelezen worden | Gecureerde vacatures blijven offline, de rest van het jobboard blijft gewoon staan |
| Sollicitatieknop | Gaat altijd naar de Bron-URL, nooit naar een formulier van VOIDS |
| Taken, Wij zoeken, Wij bieden | Worden bij gecureerde vacatures nooit getoond |
| Label en uitleg | Label Gecureerd, bronvermelding, controledatum en de zin dat VOIDS er niet voor werft |
| Verwijderverzoek | Mailadres in elke vacature en onder de lijst |

Waarom een vacature niet online komt, staat in de serverlog (`Vacancies: curated vacancy ... not shown: ...`).

## Wat we nooit doen

- Tekst, taken of eisenlijsten van het bedrijf overnemen.
- Namen of contactgegevens van recruiters of contactpersonen plaatsen.
- Het logo van een bedrijf gebruiken dat bezwaar heeft gemaakt (die vacatures staan sowieso offline).
- Doen alsof VOIDS voor het bedrijf werft of met het bedrijf samenwerkt.
- Een vacature laten staan nadat hij dicht is of nadat het bedrijf bezwaar maakte.

## Een bedrijf vraagt om verwijdering

Zet Afstemming van dat bedrijf direct op Bezwaar (en eventueel de Status van de vacature op Gesloten), en antwoord het bedrijf kort dat het gedaan is. Op de site staat de belofte dat we het binnen één werkdag doen.

## Waar dit in de code zit

- Regels en velden: `app/api/vacancies/route.ts` (`companyState`, `curatedProblem`, `CURATED_MAX_AGE_DAYS`, `CURATED_MAX_ONLINE_DAYS`). Heeft de Notion-integratie toegang tot de database "Gecureerde bedrijven" nodig (deel die met de integratie, net als de vacaturelijst); optioneel `NOTION_COMPANIES_DATA_SOURCE_ID`.
- Weergave: `public/site/jobboard.html` (label, drawer, nootje onder de lijst).
- Mail: [CURATED_MAIL.md](CURATED_MAIL.md).
