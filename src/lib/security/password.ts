import "server-only";
import { hash, verify } from "@node-rs/argon2";

/**
 * Password hashing — Argon2i, tuned per OWASP's minimum recommendation for
 * the Argon2i variant (m=12288 KiB, t=3, p=1). Argon2i is optimized against
 * side-channel attacks (as opposed to Argon2id's hybrid/GPU-cracking
 * resistance profile); we use it here because it was specifically
 * requested for this app's threat model.
 *
 * `algorithm: 1` is @node-rs/argon2's `Algorithm.Argon2i` — imported as a
 * plain number instead of the library's const enum, since const enums
 * can't cross module boundaries under Next.js's isolatedModules build.
 */
const ARGON2I_OPTIONS = {
  algorithm: 1,
  memoryCost: 12288,
  timeCost: 3,
  parallelism: 1,
};

export async function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2I_OPTIONS);
}

export async function verifyPassword(hashed: string, password: string): Promise<boolean> {
  try {
    return await verify(hashed, password, ARGON2I_OPTIONS);
  } catch {
    return false;
  }
}
