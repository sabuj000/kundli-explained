import { App } from '../components/App'
import { isConfigured } from '../lib/ask/provider'

export const dynamic = 'force-dynamic' // reads the key setting when the page is opened

export default function Page() {
  return <App canAsk={isConfigured()} />
}
