import { redirect } from 'next/navigation';

// The project plan page is hidden until it runs from live work items. Anyone who
// opens the old link goes back to the dashboard. (DecodedOps/decoded-ops-hub#207)
export default function ClientProjectPage() {
  redirect('/clients/dashboard');
}
