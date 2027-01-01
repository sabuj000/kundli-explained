import { cookies, headers } from 'next/headers'
import { App } from '../components/App'
import { isConfigured } from '../lib/ask/provider'
import { chooseLanguage } from '../lib/i18n'

export const dynamic = 'force-dynamic' // reads the key setting and the visitor's language when the page is opened

export default async function Page({ searchParams }: { searchParams: Promise<{ lang?: string | string[] }> }) {
  const [{ lang }, saved, asked] = await Promise.all([searchParams, cookies(), headers()])
  return <App canAsk={isConfigured()} initialLanguage={chooseLanguage(lang, saved.get('language')?.value, asked.get('accept-language'))} />
}
