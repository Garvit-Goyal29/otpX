import crypto from "crypto";
import "dotenv/config";

const ALGORITHM = "aes-256-gcm";

/** One-way SHA-256 hash for API keys and OTPs (fast DB lookup, never reversible). */
export function hashText(text) {
  return crypto.createHash("sha256").update(String(text)).digest("hex");
}

function getEncryptionKey() {
  const hex = process.env.ENCRYPTION_KEY;
  if (!hex || hex.length !== 64) {
    throw new Error("ENCRYPTION_KEY must be a 64-character hex string");
  }
  return Buffer.from(hex, "hex");
}

/** Encrypt text (like SMTP App Password) so only our server can decrypt it back. */
export function encrypt(text) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

/** Decrypt an encrypted string back to plain text. */
export function decrypt(savedText) {
  const [ivHex, tagHex, dataHex] = String(savedText).split(":");
  if (!ivHex || !tagHex || !dataHex) {
    throw new Error("Invalid encrypted data format");
  }

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    getEncryptionKey(),
    Buffer.from(ivHex, "hex")
  );
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}
