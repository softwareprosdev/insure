/**
 * Client-safe accessor for the RSA-OAEP public key used to encrypt the SSN
 * field in the browser before submission. Safe to import from client
 * components — only the PEM public key (NEXT_PUBLIC_*) is exposed here.
 */
export function getPublicKeyPem(): string | null {
  const b64 = process.env.NEXT_PUBLIC_RSA_PUBLIC_KEY_B64;
  if (!b64) return null;
  return Buffer.from(b64, "base64").toString("utf8");
}
