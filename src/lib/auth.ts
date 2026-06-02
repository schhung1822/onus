import bcrypt from "bcryptjs";
import crypto from "crypto";

const JWT_SECRET = process.env.JWT_SECRET || "gym-and-personal-training-super-secret-key-2026";

/**
 * Hashes a plaintext password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

/**
 * Comapres a plaintext password against a hash using bcrypt
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

/**
 * Generates a standard JWT-like secure token signed with HS256
 */
export function generateToken(payload: {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  role: string;
}): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" }), "utf8").toString("base64url");
  const payloadStr = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 }), "utf8").toString("base64url");

  const signature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${header}.${payloadStr}`)
    .digest("base64url");

  return `${header}.${payloadStr}.${signature}`;
}

/**
 * Verifies and decodes a signed token. Returns the payload or null if invalid or expired.
 */
export function verifyToken(token: string): {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  role: string;
  exp: number;
} | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [header, payload, signature] = parts;

    const expectedSig = crypto
      .createHmac("sha256", JWT_SECRET)
      .update(`${header}.${payload}`)
      .digest("base64url");

    if (signature !== expectedSig) return null;

    const decodedPayload = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));

    // Check expiration
    if (decodedPayload.exp && Date.now() > decodedPayload.exp) {
      return null;
    }

    return decodedPayload;
  } catch (err) {
    return null;
  }
}
