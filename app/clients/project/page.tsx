import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { fetchClientProject } from '@/lib/client-project'
import { ProjectEmpty, ProjectStatus } from '@/components/portal/ProjectStatus'

export const dynamic = 'force-dynamic'

export default async function ClientProjectPage() {
  const session = await auth()
  if (!session?.user) redirect('/clients/login')

  // The client always comes from the session, never from the URL.
  const clientId = (session.user as { clientId?: string }).clientId
  if (!clientId) redirect('/clients/dashboard')

  const project = await fetchClientProject(clientId)

  return (
    <main className="min-h-screen bg-[#F8F9FA]">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <Link href="/clients/dashboard" className="inline-flex items-center gap-1 text-sm text-[#219EBC] hover:text-[#023047] mb-8">
          <ArrowLeft size={14} /> Back to dashboard
        </Link>
        {project ? <ProjectStatus project={project} /> : (
          <>
            <h1 className="text-3xl font-bold text-[#023047] mb-6">Your project</h1>
            <ProjectEmpty />
          </>
        )}
      </div>
    </main>
  )
}
