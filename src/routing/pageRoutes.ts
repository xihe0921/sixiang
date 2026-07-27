export function isDomainRoute(pathname: string) {
  return /^\/domain\/[^/]+\/?$/.test(pathname)
}
