import type { Metadata } from 'next'
import Link from 'next/link'
import { setPasswordLinkLooksLive } from '@/lib/portal-invite'
import SetPasswordForm from './SetPasswordForm'

export const metadata: Metadata = {
  title: 'Set your password',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

const BAD_LINK = 'This link has expired or has already been used. Email support@decodedops.co.uk and we will send a new one.'

export default async function SetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  const { token } = await searchParams
  const value = Array.isArray(token) ? token[0] : token
  const usable = setPasswordLinkLooksLive(value)

  return (
    <main className="min-h-screen bg-[#F8F9FA] flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <Link href="/" className="text-2xl font-bold tracking-tight inline-block mb-6">
            <span className="text-[#023047]">Decoded</span><span className="text-[#FFB703]">Ops</span>
          </Link>
          <h1 className="text-2xl font-bold text-[#023047] mb-2">Set your password</h1>
          {usable && <p className="text-sm text-[#5a7d8f]">Choose a password of at least 12 characters.</p>}
        </div>
        {usable ? (
          <SetPasswordForm token={value as string} />
        ) : (
          <div className="text-sm rounded-lg px-4 py-2.5 text-[#FB8500] bg-[rgba(251,133,0,0.08)] border border-[rgba(251,133,0,0.25)]">
            {BAD_LINK}
          </div>
        )}
      </div>
    </main>
  )
}
