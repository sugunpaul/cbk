import { forgetCard } from "@/lib/saved-cards";

/** Deletes the stored record. Returns an error message, or null when it is gone. */
export async function deleteDetails(token: string): Promise<string | null> {
  try {
    const response = await fetch("/api/promise-card", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
      signal: AbortSignal.timeout(35_000),
    });
    const body = await response.json();
    if (!response.ok) return body.message;
    forgetCard(token);
    return null;
  } catch {
    return "We couldn't reach our server. Check your connection and try again.";
  }
}
