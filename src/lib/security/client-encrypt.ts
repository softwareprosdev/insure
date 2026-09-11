/**
 * Browser-side half of the SSN end-to-end encryption flow. Encrypts with
 * the server's RSA-OAEP public key using the Web Crypto API so the
 * plaintext SSN never leaves the browser — see
 * src/lib/security/crypto.ts#decryptSsnFromClient for the server half.
 */

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const b64 = pem
    .replace(/-----BEGIN PUBLIC KEY-----/, "")
    .replace(/-----END PUBLIC KEY-----/, "")
    .replace(/\s+/g, "");
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

let cachedKey: Promise<CryptoKey> | null = null;

async function importPublicKey(pem: string): Promise<CryptoKey> {
  if (!cachedKey) {
    cachedKey = crypto.subtle.importKey(
      "spki",
      pemToArrayBuffer(pem),
      { name: "RSA-OAEP", hash: "SHA-256" },
      false,
      ["encrypt"],
    );
  }
  return cachedKey;
}

/** Encrypts `plaintext` (e.g. an SSN) and returns a base64 ciphertext. */
export async function encryptForServer(publicKeyPem: string, plaintext: string): Promise<string> {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    throw new Error("encryptForServer must run in a browser with Web Crypto support");
  }
  const key = await importPublicKey(publicKeyPem);
  const encoded = new TextEncoder().encode(plaintext);
  const ciphertext = await crypto.subtle.encrypt({ name: "RSA-OAEP" }, key, encoded);
  const bytes = new Uint8Array(ciphertext);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
