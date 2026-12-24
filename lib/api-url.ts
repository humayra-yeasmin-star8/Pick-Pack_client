/**
 * Address of the API, without a slash at the end.
 *
 * - On your computer, both sides use NEXT_PUBLIC_API_URL.
 * - On the live site only API_URL is set. Pages built on the server call the
 *   API directly, and the browser calls this website, which passes the request
 *   on (see next.config.ts). That keeps the login cookie on one address.
 */
export function getApiBaseUrl(): string {
  const fallback = "http://localhost:5000"
  const url =
    typeof window === "undefined"
      ? process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || fallback
      : process.env.NEXT_PUBLIC_API_URL || window.location.origin
  return url.replace(/\/$/, "")
}
