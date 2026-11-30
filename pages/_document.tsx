import { Html, Head, Main, NextScript } from 'next/document'

import { themeBootScript } from '../lib/themeManager'
import { themeChoiceBootScript } from '../lib/themes'

export default function Document() {
  return (
    <Html lang="nl">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript + ';' + themeChoiceBootScript }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
