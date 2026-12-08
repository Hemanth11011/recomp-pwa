export const AUTH_COOKIE_NAME = "recomp_session";

export async function createSessionToken(secret: string): Promise<string> {
  const data = new TextEncoder().encode(`authorized:${secret}`);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function verifySessionToken(
  token: string | undefined,
  secret: string | undefined,
): Promise<boolean> {
  if (!token || !secret) return false;
  const expected = await createSessionToken(secret);
  return token === expected;
}
