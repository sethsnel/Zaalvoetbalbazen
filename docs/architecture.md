# Actuele architectuur

De huidige structuur en werkwijze zijn uitgebreider vastgelegd in [CLAUDE.md](../CLAUDE.md). Lees dat bestand voor domeinconventies, UI-richtlijnen en aandachtspunten. Dit overzicht beschrijft de actuele inrichting, niet de historische motivatie van keuzes.

## Structuur en techniek

- `pages/`: Next.js 15 Pages Router (geen App Router), met pagina's en server-side API-routes. React 18 en TypeScript.
- `components/` en `components/ui/`: gedeelde UI en shadcn-componenten; Tailwind CSS 4.
- `lib/`: domein- en datalogica, Firebase-clientcode, serverhelpers en een mock-datalaag in `lib/mock/`.
- `styles/` en `public/`: styling, statische bestanden en service worker.
- `next.config.js`, `middleware.ts` en `vercel.json`: configuratie rond de app en deployment. Vercel-previews gebruiken de mockmodus, volgens [README.md](../README.md).

De manifesten bevatten Firebase en Firebase Admin. Behandel integraties en gegevensgrenzen zorgvuldig: test uitsluitend met synthetische gegevens; stuur geen echte pushberichten.

## Ontwikkeling en verificatie

`package.json` vereist Node.js 24.x en het project gebruikt pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm lint
pnpm build
```

Gebruik voor lokale ontwikkeling altijd de mockmodus zoals beschreven in [README.md](../README.md): stel `NEXT_PUBLIC_MOCK_DATA=1` in via het genegeerde lokale ontwikkelconfiguratiebestand. Controleer dat de UI het testdatalabel toont. `pnpm codespaces-dev` is de alternatieve dev-server zonder HTTPS. De manifesten bevatten geen apart testscript. Volg voor UI-wijzigingen de schermbreedte- en themachecks in CLAUDE.md. Doe geen aanroepen naar productie bij verificatie en voorkom onnodige pushes vanwege de bestaande Vercel-buildlimieten.

De commando's zijn gecontroleerd aan de hand van de manifesten/documentatie, niet uitgevoerd bij deze documentatiewijziging.
