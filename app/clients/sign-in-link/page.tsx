import Link from 'next/link'
import { getDb } from '@/lib/supabase'
import { magicLinkIsLive } from '@/lib/portal-magic-link'
import ContinueButton from './ContinueButton'

export const dynamic = 'force-dynamic'

// Opening this page never uses the link up (mail scanners open links). Only the button does.
export default async function SignInLinkPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams
  const db = getDb()
  let live = false
  try {
    live = !!db && (await magicLinkIsLive(db, token, new Date()))
  } catch {
    live = false
  }

  return (
    <main className="min-h-screen bg-[#F8F9FA] flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <Link href="/" className="text-2xl font-bold tracking-tight inline-block mb-6">
            <span className="text-[#023047]">Decoded</span><span className="text-[#FFB703]">Ops</span>
          </Link>
          {live ? (
            <>
              <h1 className="text-2xl font-bold text-[#023047] mb-2">Sign in to the portal</h1>
              <p className="text-sm text-[#5a7d8f]">Press Continue to finish signing in.</p>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-[#023047] mb-2">This link has expired</h1>
              <p className="text-sm text-[#5a7d8f]">Sign-in links work once and last 15 minutes. Ask for a new one.</p>
            </>
          )}
        </div>
        {live ? (
          <ContinueButton token={token as string} />
        ) : (
          <Link
            href="/clients/login"
            className="block w-full text-center px-5 py-3 bg-[#FFB703] text-[#023047] rounded-lg hover:bg-[#FB8500] hover:text-white transition-colors text-sm font-bold"
          >
            Email me a new link
          </Link>
        )}
      </div>
    </main>
  )
}
