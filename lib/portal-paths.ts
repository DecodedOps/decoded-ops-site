/** Client paths that are reachable without a session. */
export function isPublicClientPath(pathname: string): boolean {
  return (
    pathname === '/clients/login' ||
    pathname === '/clients/preview' ||
    pathname === '/clients/preview/exit' ||
    pathname === '/clients/set-password' ||
    pathname === '/clients/set-password/' ||
    pathname === '/clients/forgot-password' ||
    pathname === '/clients/forgot-password/' ||
    pathname === '/clients/sign-in-link' ||
    pathname === '/clients/sign-in-link/'
  )
}
