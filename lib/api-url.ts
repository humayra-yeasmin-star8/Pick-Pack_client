const LOCAL_HOSTS = ["localhost", "127.0.0.1"]

/**
 * Address of the API, without a slash at the end.
 *
 * - On your computer, both sides use NEXT_PUBLIC_API_URL.
 * - On the live site, pages built on the server call API_URL directly, and the
 *   browser always calls this website, which passes the request on (see
 *   next.config.ts). Calling the API directly would lose the login cookie.
 */
export function getApiBaseUrl(): string {
  const localUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
  let url = localUrl
  if (typeof window === "undefined") {
    url = process.env.API_URL || localUrl
  } else if (!LOCAL_HOSTS.includes(window.location.hostname)) {
    url = window.location.origin
  }
  return url.replace(/\/$/, "")
}
