import { Html, Head, Main, NextScript } from 'next/document'

import { themeBootScript } from '../lib/themeManager'
import { themeChoiceBootScript, themeCssBootScript } from '../lib/themes'

export default function Document() {
  // md:r2002:before = de grote vervaagde bal van FIFA 2002 (html::before) is op desktop groter;
  // md:[--goal-top] = in Zaal staat het doel op desktop onder de menubalk
  return (
    <Html lang="nl" className="md:r2002:before:-mt-[450px]! md:r2002:before:-left-[280px]! md:r2002:before:size-[900px]!">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript + ';' + themeChoiceBootScript }} />
      </Head>
      <body className="md:[--goal-top:56px]">
        <script dangerouslySetInnerHTML={{ __html: themeCssBootScript }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
