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
