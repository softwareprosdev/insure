import "server-only";
import crypto from "node:crypto";

/**
 * Field-level encryption at rest (AES-256-GCM).
 *
 * Used for sensitive fields (SSNs, etc.) stored in the database. Each call
 * produces a fresh random IV; the IV and auth tag travel alongside the
 * ciphertext so a single symmetric key (FIELD_ENCRYPTION_KEY) can decrypt
 * every row. Rotate the key by re-encrypting existing rows with a new key —
 * this module intentionally has no "current key id" versioning since the
 * table is small; add one before scaling key rotation.
 */

function getFieldKey(): Buffer {
  const raw = process.env.FIELD_ENCRYPTION_KEY;
  if (!raw) {
    throw new Error("FIELD_ENCRYPTION_KEY is not set");
  }
  const key = Buffer.from(raw, "base64");
  if (key.length !== 32) {
    throw new Error("FIELD_ENCRYPTION_KEY must decode to 32 bytes (AES-256)");
  }
  return key;
}

export type EncryptedEnvelope = {
  v: 1;
  iv: string; // base64
  tag: string; // base64
  ciphertext: string; // base64
};

export function encryptField(plaintext: string): string {
  const key = getFieldKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  const envelope: EncryptedEnvelope = {
    v: 1,
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    ciphertext: ciphertext.toString("base64"),
  };
  return JSON.stringify(envelope);
}

export function decryptField(serialized: string): string {
  const key = getFieldKey();
  const envelope = JSON.parse(serialized) as EncryptedEnvelope;
  const iv = Buffer.from(envelope.iv, "base64");
  const tag = Buffer.from(envelope.tag, "base64");
  const ciphertext = Buffer.from(envelope.ciphertext, "base64");

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return plaintext.toString("utf8");
}

/**
 * End-to-end encryption for the single most sensitive field we collect
 * (Social Security Number, on life-insurance quotes).
 *
 * The browser encrypts the SSN with the server's RSA-OAEP *public* key
 * (see public.ts / the NEXT_PUBLIC_RSA_PUBLIC_KEY_B64 env var) before it is
 * ever put on the wire — the plaintext SSN never appears in a network
 * request body, a load balancer log, or a browser devtools capture. Only
 * this module, holding the private key, can recover it, and it immediately
 * re-wraps the recovered plaintext with encryptField() for storage so the
 * RSA private key is never needed again to read historical data.
 */
export function decryptSsnFromClient(base64Ciphertext: string): string {
  const privB64 = process.env.RSA_PRIVATE_KEY_B64;
  if (!privB64) {
    throw new Error("RSA_PRIVATE_KEY_B64 is not set");
  }
  const privateKey = Buffer.from(privB64, "base64").toString("utf8");
  const buffer = Buffer.from(base64Ciphertext, "base64");

  const decrypted = crypto.privateDecrypt(
    {
      key: privateKey,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: "sha256",
    },
    buffer,
  );
  return decrypted.toString("utf8");
}

/** One-way hash of an IP address for audit logs — never store raw IPs. */
export function hashIp(ip: string): string {
  const pepper = process.env.BETTER_AUTH_SECRET ?? "insecure-dev-pepper";
  return crypto.createHash("sha256").update(`${pepper}:${ip}`).digest("hex");
}

export function maskSsn(ssn: string): string {
  const digits = ssn.replace(/\D/g, "");
  if (digits.length !== 9) return "***-**-****";
  return `***-**-${digits.slice(5)}`;
}
