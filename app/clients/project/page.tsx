import { getPortalSession } from '@/lib/portal-preview'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { loadClientProject } from '@/lib/client-project'
import { ProjectEmpty, ProjectStatus } from '@/components/portal/ProjectStatus'

export const dynamic = 'force-dynamic'

export default async function ClientProjectPage() {
  const session = await getPortalSession()
  if (!session?.user) redirect('/clients/login')

  // The client always comes from the session, never from the URL.
  const clientId = (session.user as { clientId?: string }).clientId
  if (!clientId) redirect('/clients/dashboard')

  const { project, failed } = await loadClientProject(clientId)

  return (
    <main className="min-h-screen bg-[#F8F9FA]">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <Link href="/clients/dashboard" className="inline-flex items-center gap-1 text-sm text-[#219EBC] hover:text-[#023047] mb-8">
          <ArrowLeft size={14} /> Back to dashboard
        </Link>
        {project ? <ProjectStatus project={project} /> : (
          <>
            <h1 className="text-3xl font-bold text-[#023047] mb-6">Your project</h1>
            {failed ? (
              <div role="status" className="p-5 rounded-xl border border-[#d4e8f0] bg-white text-[#023047]">
                <p className="font-semibold mb-1">We could not load your project just now.</p>
                <p className="text-sm text-[#5a7d8f]">
                  Nothing is lost. Please refresh in a minute, or email support@decodedops.co.uk.
                </p>
              </div>
            ) : <ProjectEmpty />}
          </>
        )}
      </div>
    </main>
  )
}
