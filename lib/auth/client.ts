import { fetchFromServer } from "@/lib/fetch";
import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

// Public URL of the Express API (origin only, no trailing slash).
// Configure it in web/.env as NEXT_PUBLIC_API_URL.
const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/$/, "");

export const authClient = createAuthClient({
  // Must be the API origin; Better Auth appends basePath below.
  baseURL: apiBaseUrl,
  // Must match basePath in api/src/modules/auth/auth.ts.
  basePath: "/api/v1/auth",
  plugins: [
    // Mirrors additionalFields.user in api/src/modules/auth/auth.ts so role is typed.
    inferAdditionalFields({
      user: {
        role: {
          type: "string",
          required: false,
        },
      },
    }),
  ],
  fetchOptions: {
    // Sends the Better Auth session cookie on cross-origin requests to the API.
    credentials: "include",
  },
});

/**
 * Use as `.catch(connectionFailed)` on login and register calls, so a lost
 * connection shows a message like any other error.
 */
export function connectionFailed() {
  return {
    data: null,
    error: {
      code: "NETWORK",
      message: "Could not reach the server. Please try again.",
    },
  };
}

/**
 * Checks whether a user with the given email exists.
 * Backs the login/register pre-checks; the API exposes
 * GET /api/v1/auth/user-exists?email=<email>.
 */
export async function userEmailExists(email: string): Promise<boolean> {
  const response = await fetchFromServer(
    `${apiBaseUrl}/api/v1/auth/user-exists?email=${encodeURIComponent(email)}`,
    { credentials: "include" },
  );
  if (!response.ok) {
    throw new Error("Email check failed.");
  }
  const data = (await response.json()) as { exists?: boolean };
  return Boolean(data.exists);
}

export function getSafeRedirectPath(
  rawPath: string | null | undefined,
  fallback = "/",
): string {
  if (!rawPath) return fallback;
  if (
    !rawPath.startsWith("/") ||
    rawPath.startsWith("//") ||
    rawPath.includes("\\")
  ) {
    return fallback;
  }
  return rawPath;
}

/**
 * Resolves a frontend path to an absolute URL using the active browser origin.
 * Needed for Better Auth OAuth flows when the API runs on a separate origin,
 * because relative callbackURLs resolve against the backend baseURL.
 */
export function getAuthCallbackURL(path = "/"): string {
  const safePath = getSafeRedirectPath(path, "/");
  if (typeof window === "undefined") {
    return safePath;
  }
  return new URL(safePath, window.location.origin).toString();
}
