export const COOKIE = "accidents_session";

/** Cookie value = SHA-256 of the password, so the password itself never sits in the cookie. */
export async function sessionToken() {
  const pw = process.env.GALLERY_PASSWORD;
  if (!pw) return null;
  const data = new TextEncoder().encode(`accidents:${pw}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}
