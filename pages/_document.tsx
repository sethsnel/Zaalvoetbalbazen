import { Html, Head, Main, NextScript } from 'next/document'

import { themeBootScript } from '../lib/themeManager'
import { themeChoiceBootScript, themeCssBootScript } from '../lib/themes'

export default function Document() {
  return (
    <Html lang="nl">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript + ';' + themeChoiceBootScript }} />
      </Head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeCssBootScript }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
