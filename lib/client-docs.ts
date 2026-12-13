import { hubFetch } from '@/lib/hub-fetch'

export interface HubDoc {
  id: string
  doc_type: string
  doc_number: string
  title: string
  description: string | null
  html_content: string | null
  created_at: string
  updated_at: string
  status?: string
  client_signature?: string
  client_signed_date?: string
}

export const ALL_CLIENT_IDS = ['tacklebag', 'cobra-workwear', 'hanicks', 'cwear', 'scotshirts', 'key-supplies', 'david-sharp', 'duncan-stewart-textiles']

/**
 * Server-only. The clientId must come from the session. Returns the documents that loaded;
 * `failed` is true when any hub call failed (so an empty list is not mistaken for "no documents").
 */
export async function loadHubDocs(clientId: string): Promise<{ docs: HubDoc[]; failed: boolean }> {
  const hubUrl = process.env.HUB_API_URL
  if (!hubUrl) return { docs: [], failed: true }
  const ids = clientId === 'admin' ? ALL_CLIENT_IDS : [clientId]
  const results = await Promise.all(
    ids.map(async (id): Promise<{ docs: HubDoc[]; failed: boolean }> => {
      try {
        const r = await hubFetch(`${hubUrl}/api/public/client-docs?clientId=${encodeURIComponent(id)}`, { cache: 'no-store' })
        if (!r.ok) {
          console.error(`[hub] ${r.status} fetching docs for ${id}`)
          return { docs: [], failed: true }
        }
        const json = await r.json()
        return Array.isArray(json) ? { docs: json as HubDoc[], failed: false } : { docs: [], failed: true }
      } catch {
        return { docs: [], failed: true }
      }
    })
  )
  const docs = results.flatMap(r => r.docs).sort((a, b) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )
  return { docs, failed: results.some(r => r.failed) }
}
