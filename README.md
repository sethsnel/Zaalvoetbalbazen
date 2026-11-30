[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://github.com/codespaces/new?hide_repo_select=true&ref=preview&repo=536759582&machine=basicLinux32gb&devcontainer_path=.devcontainer%2Fdevcontainer.json&location=WestEurope)

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
```


Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Testen met nep-data (mock-modus)

`.env.local` wijst naar de echte Firebase-database van de groep. Wil je lokaal klikken zonder de echte data te raken, zet dan in `.env.development.local` (staat in `.gitignore`):

```bash
NEXT_PUBLIC_MOCK_DATA=1
```

Dan:
- leest en schrijft de app alleen in een nep-database in `localStorage` (`lib/mock/`), met nep-spelers en een seizoen met maandag-sessies;
- ben je automatisch ingelogd als testgebruiker (admin), zonder Firebase Auth;
- gaan profielfoto's en push-registratie niet naar Firebase;
- zie je rechtsboven het label "Testdata" met een knop om de nep-data terug te zetten.

Haal de regel weg (of zet hem op `0`) en herstart `pnpm dev` om weer op de echte data te werken.

Elke Vercel-deployment die niet productie is (PR-previews, branch-deploys) staat altijd in mock-modus: `next.config.js` beslist dat bij de build op basis van `VERCEL` en `VERCEL_ENV` (fail-closed: ontbreekt `VERCEL_ENV`, dan faalt de build; `NEXT_PUBLIC_MOCK_DATA=1` op productie ook). De API-routes (push-berichten) zijn in mock-modus en op previews geblokkeerd (`middleware.ts`). Productie blijft op de echte data.

You can start editing the page by modifying `pages/index.tsx`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/api-routes/introduction) can be accessed on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in `pages/api/hello.ts`.

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/api-routes/introduction) instead of React pages.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!
