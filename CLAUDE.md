# Zaalvoetbalbazen

Web-app waarmee een vaste groep vrienden hun wekelijkse zaalvoetbal organiseert. De app draait per **seizoen**: een admin zet vooraf een reeks **sessies** (datums) klaar, en elke week geven de spelers per sessie aan of ze **aanwezig of afwezig** zijn. Er kunnen ook **gasten** worden aangemeld. Er zijn momenteel ~2 groepen die de app gebruiken (elke groep = een eigen seizoen).

De app is in het Nederlands. UI-teksten, variabelenamen en commentaar zijn deels Nederlands ("aanwezigheid", "seizoen", "sessie", "gast").

## Tech stack

- **Next.js 15** (`15.1.11`) met de **Pages Router** (niet de App Router) — alle pagina's staan in `pages/`.
- **React 18**, **TypeScript 5.9** (`strict: true`).
- **Firebase** als volledige backend:
  - **Authentication** — Google sign-in (redirect) + e-mail magic link + e-mail/wachtwoord.
  - **Realtime Database** — alle applicatiedata (geen Firestore).
  - **Cloud Storage** — profielfoto's onder `profilePictures/{userId}/`.
  - **Cloud Messaging (FCM)** — push-notificaties / herinneringen.
- **Tailwind CSS v4** + **shadcn/ui** (componenten in `components/ui/`), iconen via `lucide-react`. Bootstrap is verwijderd.
- **three.js** alleen voor de 3D-bal en 3D-vlag van de FIFA-thema's, lazy geladen (zit niet in de gewone bundel).
- **dayjs** voor datums (locale `nl`). Tijden worden overal als **unix-timestamp (seconden)** opgeslagen en gebruikt als sleutel.
- Gehost op **Vercel**; package manager is **pnpm**.

## Commands

```bash
pnpm dev          # dev-server op https://localhost:3000 (experimental HTTPS — nodig voor FCM/service worker)
pnpm codespaces-dev  # zelfde maar zonder HTTPS (voor Codespaces)
pnpm build        # productie-build
pnpm start        # productie-server
pnpm lint         # next lint (eslint, config: next/core-web-vitals)
```

> HTTPS lokaal is bewust: service workers en push-notificaties werken niet over plain HTTP. Certificaten staan in `certificates/`; alternatief is `pnpm dev-ssl` (local-ssl-proxy op poort 3001).

## Projectstructuur

```
pages/                  Next.js Pages Router
  _app.tsx              Root: auth-gate, navbars, theme-init, <Head>
  index.tsx             Overzicht komende sessies (eerstvolgende / komende weken / toekomst)
  [season]/[session].tsx  Detailpagina van één sessie: aan-/afmelden, gasten, deelnemerslijsten
  aanwezigheid.tsx      Aanwezigheidsstatistieken per speler
  verleden.tsx          Historische sessies
  profiel.tsx / voorkeuren.tsx / wachtwoord-wijzigen.tsx   Gebruikersinstellingen
  seizoenen.tsx         ADMIN: seizoenen aanmaken + actief seizoen kiezen
  sessie-management.tsx ADMIN: sessiedatums toevoegen/verwijderen
  api/                  Server-side API routes (gebruiken firebase-admin)
    send-reminders.ts   Fan-out: zoekt sessies ~2 dagen vooruit, triggert per device send-reminder
    send-reminder.ts    Stuurt één FCM-push naar één device
    send.ts
components/             Herbruikbare React-componenten (loginForm, navbars, registerGuest, ...)
lib/                    Data-/domeinlaag (zie hieronder)
  server/               Server-only DB-helpers (firebase-admin)
styles/                 globals.css + Home.module.css (CSS Modules)
public/                 firebase-messaging-sw.js (FCM service worker), assets
```

## Datamodel (Realtime Database)

Types staan in `lib/DBOTypes.ts`. De boomstructuur:

```
appSettings
  title, activeSeason, sessionLimit
  seasons: { [seasonKey]: seasonKey }    # seasonKey is URL-encoded
  admins:  { [userId]: true }
seasons/{seasonKey}
  title
  dates:    { [unixTs]: unixTs }         # de geplande sessiedatums
  sessions: { [unixTs]: { [userId]: ParticipantData } }
  notifications: { [userId]: { [tokenId]: DeviceSubscription } }
profiles/{userId}      { name, email, profilePic }
notifications/{userId} { [token]: DeviceSubscription }   # client-side mirror
```

`ParticipantData = { responded_at, isPresent, guests: string[] }`. Een speler die niet in `sessions/{date}` voorkomt heeft **nog niet gereageerd**.

Belangrijk: een datum bestaat zowel onder `dates` (geplande sessie) als — zodra iemand reageert — onder `sessions`. Bij het verwijderen van een datum worden **beide** opgeruimd (zie `removeSessionDate`).

## Architectuur & patterns

**Data-access via custom hooks in `lib/`.** Er is geen aparte state-manager. Elk stuk data heeft een hook die:
1. abonneert op een Realtime Database-pad met `onValue(...)` in een `useEffect`,
2. de snapshot in `useLocalStorage` cachet (zie hieronder), en
3. schrijf-functies teruggeeft die direct `set`/`update`/`remove` op de DB aanroepen.

Voorbeelden: `useSessionData` (join/leave/gast), `useSeasonDates`, `useSessions`, `useProfiles`, `useAppSettings`, `useNotificationManagement`. Volg dit patroon voor nieuwe data: voeg een hook toe aan de relevante `*DBO.ts` in plaats van DB-calls in componenten te zetten.

**`useLocalStorage` als state-+-cache (`lib/useLocalStorage.tsx`).** Bijna alle hooks gebruiken dit i.p.v. `useState`, zodat data direct uit localStorage komt bij herladen en pas daarna door de live DB-snapshot wordt overschreven. Houd hier rekening mee: state overleeft een refresh.

**Auth & rollen (`lib/useUser.ts`).** Rollen komen uit Firebase **custom claims** (`admin` / `contributor` / `reader`) op de ID-token. `UserProfile` levert `hasAdminRights()` / `hasContributeRights()`. Daarnaast bestaat een tweede admin-check via `appSettings.admins[userId]` (`useAppSettings().isAdmin()`) — beide worden gebruikt, let op het verschil.

**Auth-gate in `_app.tsx`.** De hele app zit achter login. Volgorde: settings laden → niet ingelogd → `LoginForm`; ingelogd maar geen profielnaam → `UpdateProfile` (onboarding); anders de echte pagina met navbars. Navbars worden `dynamic(..., { ssr: false })` geladen.

**Client vs server Firebase.** Twee aparte init-bestanden:
- `lib/firebaseConfig.ts` — client SDK (auth, messaging, database via `seasonDBO`). Gebruikt `NEXT_PUBLIC_*` env-vars.
- `lib/firebaseServerConfig.ts` — `firebase-admin` voor API routes (messaging + database). Gebruikt secrets (`FIREBASE_PRIVATE_KEY`, `FIREBASE_CLIENT_EMAIL`). Singleton via `global.__firebaseAdmin` om hot-reload-dubbeling te voorkomen.

Server-side DB-helpers staan in `lib/server/realtimeDatabase.ts` (promisified `once('value')`). Gebruik deze in `pages/api/*`, niet de client-hooks.

**Push-notificaties.** Devices registreren een FCM-token via `lib/useNotifications.ts` → opgeslagen onder `notifications`. De service worker is `public/firebase-messaging-sw.js`. Een **GitHub Actions cron** (`.github/workflows/send-reminders.yaml`, dagelijks 08:00 UTC) roept `/api/send-reminders` aan, die per gebruiker/device `/api/send-reminder` triggert.

**Datum-conventies.** Alles is unix-seconden (`dayjs().unix()`). "Eerstvolgende" sessie = datum > `now - 12h` (zodat een sessie op de speeldag zelf zichtbaar blijft). Weergave met `dayjs.unix(ts).format('D MMMM')`.

## Conventies & let-op-punten

- **Seizoensleutels zijn URL-encoded** (`encodeURI`) want ze worden gebruikt als DB-key én als route-segment (`/[season]/[session]`). Decode (`decodeURI`) alleen voor weergave.
- Mobiele en desktop-navigatie zijn aparte componenten (`navbarMobile` / `navbarDesktop`); alleen de balk die bij de schermbreedte past wordt gerenderd. Op mobiel is de tabbalk een zwevende glazen balk (iOS 26-stijl) en staat je aanwezig/afwezig-status als balk erboven.
- Er staan verspreid `//@ts-ignore`'s en `console.info`-debugregels; dit is een hobby-/vriendenproject, geen strakke enterprise-codebase. Houd het pragmatisch maar voeg geen nieuwe `@ts-ignore` toe als het te vermijden is.
- `tsconfig` staat op `strict`, maar veel waarden zijn optioneel/nullable (DB kan `null` teruggeven) — gebruik `?.` en fallbacks (`|| {}`, `?? ''`) zoals de bestaande code doet.
- Profielfoto-fallback is een hardcoded placeholder-URL die ook in `next.config.js` `images.remotePatterns` staat — nieuwe externe image-hosts moeten daar toegevoegd worden.
- CSS: Tailwind-utilities en shadcn-componenten. Thema-CSS staat per thema in `styles/themes/` en is gescoped op de themaklasse op `<html>`; laat thema's niet in elkaars selectors lekken.

## Twee ingangen: leden en admin

- **Leden** gebruiken de app vooral op hun telefoon: reageren (aanwezig/afwezig) op het overzicht of de sessiepagina, gasten aanmelden, zien wie er komt.
- **Admins** (beheerders) hebben dezelfde app plus een extra tab **Beheer** (sessies, seizoenen, aanwezigheid). Die tab is alleen zichtbaar voor admins.
- **Beide ingangen zijn mobile first.** Ontwerp en test eerst op een telefoonbreedte (~390px), daarna desktop. Desktop mag niet vergeten worden: geen afgekapte achtergronden of balken die alleen op mobiel kloppen.
- Admin-checks: er zijn twee mechanismen, custom claims (`hasAdminRights()`) en `appSettings.admins` (`isAdmin()`); de Beheer-tab gebruikt `isAdmin()`.

## Mock-modus (lokaal testen en Vercel-previews)

- `lib/db.ts` is de enige plek die `firebase/database` importeert. In mock-modus gaat alle data naar een nepdatabase in localStorage (`lib/mock/`), met nepspelers en een nep-login als admin. Rechts staat dan het label **Testdata** met Reset.
- Aan: lokaal met `NEXT_PUBLIC_MOCK_DATA=1` (in `.env.development.local`, niet gecommit), en **altijd** op Vercel-previews (bepaald bij de build in `next.config.js`, fail-closed). Productie gebruikt altijd de echte data.
- `middleware.ts` blokkeert `/api/*` (pushberichten) in mock-modus en op previews.
- Roep `/api/*` nooit aan op code zonder die blokkade (main, productie, een preview van een branch zonder mock-modus): `/api/send` stuurt dan een echt pushbericht. Lees eerst wat een API-route doet voor je hem aanroept.
- Lokaal zonder die vlag praat de app met de **echte** database van de groep. Test nieuwe features dus altijd in mock-modus.

## Ontwerpprincipes

De app voelt als een iOS-app. Bij twijfel geldt de **Apple Human Interface Guidelines** (HIG) als referentie, en Nielsen's 10 heuristieken als toets (consistentie, herkennen boven onthouden, zichtbare status).

- **Tikdoelen minimaal 44×44 pt** (HIG), voor élk interactief element: knoppen, tabs, toggles, switches, chevrons. Dat zit in de componenten zelf (`Button` is 44px hoog, ook `size="sm"`; kleinere visuele elementen krijgen een groter tikvlak via `::after`). Controleer het met een meting, niet op het oog.
- **Duidelijke staten op elke knop**: hover iets donkerder, ingedrukt (active) kleiner en donkerder, focus-ring voor het toetsenbord. Uitgeschakeld = het hele element 50% doorzichtig; een gekozen optie houdt zijn kleur, zodat je nog ziet wat er gekozen was. Kan een knop iets niet, dan zegt hij waarom (toast) in plaats van stil grijs te blijven.
- **Semantisch het juiste component kiezen**: wat iets *betekent* bepaalt welk component het is, niet hoe het eruit moet zien:
  - **Tabs** (`components/ui/tabs.tsx`): wisselen tussen schermen van hetzelfde soort (de speeldatums, de tabs van Beheer). Tabs zijn links met `aria-current`.
  - **ToggleGroup** (`components/ui/toggle-group.tsx`) = SelectButton: een keuze maken (Aanwezig / Afwezig). Nooit voor navigatie.
  - **Button**: een actie. **Link**: naar een andere pagina.
  - **Toast** (`toast()` uit `lib/toast.ts`): korte melding, met eventueel één actie (bv. "Ongedaan maken").
- **Bestaat er een shadcn-component voor, gebruik dat.** Zoek het op met de shadcn MCP-server (`.mcp.json` in deze repo; `npx shadcn@latest mcp`) of `npx shadcn@latest search|view|add`, haal de officiële code op en pas daarna alleen het uiterlijk aan via varianten. Bouw geen eigen versie van iets wat shadcn al heeft, en gebruik geen losse library die zijn eigen knoppen tekent.
- **Radix is de enige componentbibliotheek** (`components.json`: style new-york, alle `components/ui/` op `@radix-ui/*`). Staat een shadcn-link onder `/docs/components/base/...` of bestaat een item alleen in de `base-*`-stijlen, dan is dat Base UI: installeer het niet, maar meld het en los het op met de Radix-versie van shadcn of door het Radix-component uit te breiden. Nooit een tweede componentbibliotheek ernaast (Base UI, MUI, Headless UI, ...). (2 dec 2026: `@base-ui/react` toegevoegd voor een gestapelde Toast; Diederick: "dit is dus heel dom, denken dat je nog een component library ernaast gaat installeren".)
- **Consistentie (Nielsen #4, Consistency and standards): hetzelfde ding heeft overal dezelfde verschijningsvorm.** Gebruik altijd hetzelfde component en laat niet op elke plek een andere variant ontstaan. Voorbeeld: het aantal aanwezigen is overal `CountBadge` (`components/ui/count-badge.tsx`), op het overzicht, de sessiepagina en in Beheer; de kleur volgt `MIN_PLAYERS` (`lib/sessionCounts.ts`): rood onder 8, oranje onder 12, groen vanaf 12.
- **iOS-lijsten**: kop boven een lijst = titel (`text-xl`, `font-semibold`) met het aantal klein en grijs ernaast, geen haakjes; een toelichting ("Nog 2 spelers nodig") klein en grijs direct eronder; een actie (+ Gast) rechts naast de kop. Een kop is nooit groter of dikker dan de paginatitel.
- **Terug gaat naar waar je vandaan kwam** (Overzicht, Historie, Beheer), als echte stap terug in de browsergeschiedenis; op mobiel en desktop dezelfde ronde knop.
- **Niets mag de pagina breder maken dan het scherm.** Iets dat buiten beeld schuift (paginawissel, swipen) zit in een `overflow-x-clip`-laag; anders zoomt een mobiele browser even uit.
- **Precies één primaire knop per scherm of dialoog.** Alle andere acties zijn secundair (rustige kleur of outline), ook in een rij knoppen onderaan.
- **Acties in een menu = één icoonknop ⋯** (horizontale ellipsis, `aria-label="Meer acties"`), nooit een knop met de tekst "Acties ▾".
- **Iets kiezen uit een lijst opent een sheet (mobiel) of dialog (desktop)**, geen popover onder de knop. Een korte lijst acties achter ⋯ mag wel een dropdown zijn.
- **Laat zien waar het over gaat.** Vraagt een scherm iets te doen met wat de gebruiker eerder gaf of koos (een foto, een datum, een gast), toon het dan klein en grijs naast de actie.
- **Progressive disclosure alleen met kennis van gebruik.** Iets achter een klik, tab of ⋯ zetten kan pas als je weet hoe vaak mensen het nodig hebben; anders blijft het zichtbaar.
- **Diepte en schaduw volgens Josh Comeau**: schaduwen gelaagd en getint naar de achtergrondkleur ([designing shadows](https://www.joshwcomeau.com/css/designing-shadows/)), een 3D-knop met losse lagen voor schaduw, rand en voorkant ([3D button](https://www.joshwcomeau.com/animation/3d-button/)). Geldt voor glas en de FIFA-thema's.
- **Iconen tonen het echte ding** dat de gebruiker herkent (lucide), niet een letterlijke vertaling van een woord.
- **Een ontwerpoordeel is relatief aan de standaard.** "Zachter", "duidelijker" of "donkerder hover" ten opzichte van de standaard van shadcn, Tailwind of de HIG, en noem die standaard erbij.
- **Sessies in het verleden staan op slot** (vanaf de dag ná de speeldag): niemand wijzigt nog aanwezigheid of gasten.

## UI-regels

- **Thema's** (Profiel → Thema, per apparaat in localStorage): Glas (standaard), Zaal, FIFA 2000, FIFA 2002; elk met licht en donker. Nieuwe UI moet in alle vier werken.
- Alles wat verschijnt, verdwijnt of inklapt krijgt een transitie (fade of slide). Bij `prefers-reduced-motion` alleen een korte fade.
- Formulieren (sessie toevoegen, gast aanmelden) openen als **bottom sheet** op mobiel en als **dialog** op desktop, nooit inline uitklappen.
- **Responsiveness via Tailwind.** Mobile first: de class zonder prefix is mobiel, `md:` (768px) is desktop, bv. `flex-col md:flex-row`. Geen `@media`-breakpoints in eigen CSS en geen CSS die op een device-class op `<html>` leunt.
- **Zo min mogelijk eigen CSS.** Styling staat als Tailwind-classes in de componenten. `styles/globals.css` alleen voor design tokens (CSS-variabelen), basisstijlen en wat Tailwind niet kan (keyframes, view transitions). Thema-CSS zet vooral tokens per thema en zo min mogelijk losse regels.
- **Typografie alleen uit de Tailwind-schaal.** Lettergroottes: `text-xs`, `text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl`, `text-3xl`, `text-4xl`; nooit `text-[13px]` of andere losse maten. Diktes: `font-normal`, `font-medium`, `font-semibold`, `font-bold`; geen `<b>` (dat maakt tekst `bolder` dan zijn omgeving). Een kop is nooit dikker of groter dan de paginatitel erboven. Een thema mag maten alleen via dezelfde schaal aanpassen (`md:r2000:text-3xl!`).
- **Eén component = overal hetzelfde.** Een knop, toggle, tab of kaart ziet er op elk scherm, op mobiel en desktop, hetzelfde uit; alleen het thema mag kleuren en vormen voor de hele app veranderen.
  - Gebruik altijd het component uit `components/ui/` (`Button`, `ToggleGroup`, `Card`, ...), geen eigen `<button>` met eigen styling.
  - Dat geldt ook voor meldingen: gebruik de shadcn Toast (`components/ui/toast.tsx`, via `toast()` uit `lib/toast.ts`); de actieknop daarin is onze `Button`. Geen losse library die zelf knoppen tekent (zoals sonner).
  - Het uiterlijk (kleur, hoogte, radius, rand, schaduw, lettergrootte) staat alleen in het component zelf. Is er een andere look nodig, voeg dan een `variant` of `size` toe in `components/ui/`.
  - `className` op de plek waar je het component gebruikt is alleen voor layout: breedte, marge, flex, positie.
  - Schermbreedte bepaalt alleen de indeling (tabbalk onder vs. menu boven, één of twee kolommen), nooit hoe een component eruitziet. Thema-CSS stijlt een component voor alle breedtes tegelijk.
  - Klopt een component op één plek niet, los het dan op in het component, niet op die ene plek.
- **Controleer elke UI-wijziging op 390px én 1280px, in alle vier de thema's, licht en donker.** Een component moet er in alle combinaties hetzelfde uitzien; alleen de indeling mag verschillen.
- **Werkwijze bij UI-werk:**
  - Een visuele keuze eerst als opties laten zien (huidig vs. voorstel, liefst als klikbare HTML-versie van het echte scherm), pas daarna bouwen. Elke optie met welke Nielsen-heuristiek hij helpt of schaadt.
  - Gebouwd vanaf een ontwerp: leg elk element en elke stand (rust, hover, focus, ingedrukt, uitgeschakeld) naast het ontwerp en meet; zeg wat niet geverifieerd is.
  - Eerst zelf testen (Playwright tegen de dev-server, screenshots bekijken, meten), pas dan iemand anders laten testen.
  - Een klacht over één component: los het op in het component en zoek waar hetzelfde nog meer misgaat. Komen er veel pleisters op hetzelfde onderdeel, toets dan het concept zelf.
  - Benoem een verschil met het UI-element zelf, in één zin ("de teller in de kop telt gasten mee, die in Beheer niet").
- Business rule: in de avatar-stapel op de home-widget (Eerstvolgende) staan spelers **met profielfoto eerst**. De lijsten op de sessiepagina houden hun volgorde (wie het eerst reageerde), behalve dat jijzelf altijd bovenaan je eigen lijst staat.

## Deployment

- **Gratis Vercel-account (Hobby).** Elke push naar een branch met een PR bouwt een preview, en dat telt mee voor een daglimiet van het hele account. Raak je die, dan weigert Vercel 24 uur lang nieuwe builds ("Deployment rate limited"), ook voor productie. Het project staat in twee Vercel-projecten, dus elke push telt dubbel.
- **Daarom: commits sparen en in één keer pushen.** Werk lokaal (mock-modus) en verzamel fixes in lokale commits. Push pas als een geheel af is, niet na elk wissewasje. Bij gestapelde PR's: herstapel lokaal en push de stapel één keer, niet na elke tussenstap. Liever geen lege commits of "redeploy" om een preview te forceren.

- **Vercel** host de Next.js-app op `zaalvoetbalbazen.nl`.
- `vercel.json` + `next.config.js` rewriten `/__/auth/*` naar de Firebase auth-domain (nodig voor Google redirect-login op een custom domein).
- Env-vars (zie `.env.example`): client `NEXT_PUBLIC_FIREBASE_*`, server `FIREBASE_PRIVATE_KEY` / `FIREBASE_CLIENT_EMAIL`, en `BACKEND_URL` (voor de reminder-fan-out). Advies: zet de server-geheimen in Vercel alleen op **Production**, zodat een preview nooit bij de echte data kan.
- CodeQL-security-scan draait via GitHub Actions op elke push/PR naar `main`.
