import bcrypt from "bcryptjs";
import { createHash } from "crypto";

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function comparePassword(
  plain: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

// SHA-256 hash for refresh tokens / opaque tokens at rest. Not reversible.
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
