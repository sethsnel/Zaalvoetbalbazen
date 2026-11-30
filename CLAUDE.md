# Zaalvoetbalbazen

Web-app waarmee een vaste groep vrienden hun wekelijkse zaalvoetbal organiseert. De app draait per **seizoen**: een admin zet vooraf een reeks **sessies** (datums) klaar, en elke week geven de spelers per sessie aan of ze **aanwezig of afwezig** zijn. Er kunnen ook **gasten** worden aangemeld. Er zijn momenteel ~2 groepen die de app gebruiken (elke groep = een eigen seizoen).

De app is in het Nederlands. UI-teksten, variabelenamen en commentaar zijn deels Nederlands ("aanwezigheid", "seizoen", "sessie", "gast").

## Tech stack

- **Next.js 15** (`15.1.11`) met de **Pages Router** (niet de App Router) — alle pagina's staan in `pages/`.
- **React 18**, **TypeScript** (`strict: true`, target `es5`).
- **Firebase** als volledige backend:
  - **Authentication** — Google sign-in (redirect) + e-mail magic link + e-mail/wachtwoord.
  - **Realtime Database** — alle applicatiedata (geen Firestore).
  - **Cloud Storage** — profielfoto's onder `profilePictures/{userId}/`.
  - **Cloud Messaging (FCM)** — push-notificaties / herinneringen.
- **Bootstrap 5** voor styling (incl. dark mode via `data-bs-theme`), plus `react-icons`.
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
- Mobiele en desktop-navigatie zijn aparte componenten (`navbarMobile` / `navbarDesktop`); de sessiepagina heeft ook een mobiele sticky-bottom variant van de aanwezig/afwezig-toggle.
- Er staan verspreid `//@ts-ignore`'s en `console.info`-debugregels; dit is een hobby-/vriendenproject, geen strakke enterprise-codebase. Houd het pragmatisch maar voeg geen nieuwe `@ts-ignore` toe als het te vermijden is.
- `tsconfig` staat op `strict`, maar veel waarden zijn optioneel/nullable (DB kan `null` teruggeven) — gebruik `?.` en fallbacks (`|| {}`, `?? ''`) zoals de bestaande code doet.
- Profielfoto-fallback is een hardcoded placeholder-URL die ook in `next.config.js` `images.remotePatterns` staat — nieuwe externe image-hosts moeten daar toegevoegd worden.
- CSS: combineer Bootstrap-utility-classes met `styles.X` uit `Home.module.css`. Geen Tailwind.

## Deployment

- **Vercel** host de Next.js-app op `zaalvoetbalbazen.nl`.
- `vercel.json` + `next.config.js` rewriten `/__/auth/*` naar de Firebase auth-domain (nodig voor Google redirect-login op een custom domein).
- Env-vars (zie `.env.example`): client `NEXT_PUBLIC_FIREBASE_*`, server `FIREBASE_PRIVATE_KEY` / `FIREBASE_CLIENT_EMAIL`, en `BACKEND_URL` (voor de reminder-fan-out).
- CodeQL-security-scan draait via GitHub Actions op elke push/PR naar `main`.
