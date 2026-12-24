/** Like fetch, but with a readable message when the server can't be reached. */
export async function fetchFromServer(
  url: string,
  init?: RequestInit
): Promise<Response> {
  try {
    return await fetch(url, init)
  } catch (error) {
    // The browser only says "Failed to fetch" for a lost connection.
    if (error instanceof TypeError) {
      throw new Error("Could not reach the server. Please try again.")
    }
    throw error
  }
}
