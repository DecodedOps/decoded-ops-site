/** Client paths that are reachable without a session. */
export function isPublicClientPath(pathname: string): boolean {
  return (
    pathname === '/clients/login' ||
    pathname === '/clients/set-password' ||
    pathname === '/clients/set-password/' ||
    pathname === '/clients/forgot-password' ||
    pathname === '/clients/forgot-password/'
  )
}
