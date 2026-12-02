/**
 * Licht/donker volgt het systeem (prefers-color-scheme) en wisselt live mee.
 * Zet de klasse .dark op <html> voor Tailwind/shadcn.
 *
 * Eerder werd de systeemstand als keuze in localStorage('theme') bewaard en
 * daarna weer overschreven zodra het systeem wisselde; er is geen eigen keuze
 * in de app, dus die opslag is weg.
 */
export const initializeTheme = () => {
  if (typeof window === 'undefined') return

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
  const apply = () => {
    const dark = mediaQuery.matches
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  }

  apply()
  try { localStorage.removeItem('theme') } catch { /* geen opslag beschikbaar */ }
  mediaQuery.addEventListener('change', apply)
  return () => mediaQuery.removeEventListener('change', apply)
}

/** Inline in <head>: zet .dark vóór de eerste paint, zodat er geen witte flits is. */
export const themeBootScript = `(function(){try{var d=window.matchMedia('(prefers-color-scheme: dark)').matches;var e=document.documentElement;e.classList.toggle('dark',d);e.style.colorScheme=d?'dark':'light'}catch(e){}})()`
