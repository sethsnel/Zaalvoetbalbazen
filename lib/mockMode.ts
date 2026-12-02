/**
 * Mock mode: the app talks to a fake database in localStorage instead of Firebase.
 * Decided at build time in next.config.js (fail-closed): on for every Vercel deployment that is
 * not production, and locally with NEXT_PUBLIC_MOCK_DATA=1 (e.g. in .env.development.local).
 * Production always uses the live data.
 */
export const IS_MOCK = process.env.ZVB_MOCK === "1" || process.env.NEXT_PUBLIC_MOCK_DATA === "1"

/*
 * De mock-code (nep-database, testgebruiker, seed-data, het Testdata-label) hoort niet in de productie-bundel.
 * Daarom laden lib/db.ts, lib/useUser.ts, components/loginForm.tsx en pages/_app.tsx die met
 *   process.env.ZVB_MOCK === "1" ? require("...") : null
 * Die voorwaarde is bij het bouwen een vaste waarde (next.config.js zet ZVB_MOCK, ook voor NEXT_PUBLIC_MOCK_DATA=1),
 * dus webpack laat de require in productie helemaal weg. Fail-closed: staat NEXT_PUBLIC_MOCK_DATA aan zonder ZVB_MOCK,
 * dan stoppen we liever dan stilletjes de echte database te gebruiken.
 */
if (process.env.NEXT_PUBLIC_MOCK_DATA === "1" && process.env.ZVB_MOCK !== "1") {
  throw new Error("NEXT_PUBLIC_MOCK_DATA=1 but ZVB_MOCK is not set: next.config.js did not see the mock flag.")
}
