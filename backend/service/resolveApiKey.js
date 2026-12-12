import ApiKey from "../model/apiKeySchema.js";
import { hashText } from "./encryption.js";

/** Find an active API key (by SHA-256 hash) and its linked SMTP sender. */
export async function resolveApiKey(rawKey, { includeSecret = false } = {}) {
  const hashedKey = hashText(rawKey);

  const apiKeyDoc = await ApiKey.findOne({ key: hashedKey, isActive: true }).populate({
    path: "senderId",
    select: includeSecret ? "+appPass" : undefined,
  });

  if (!apiKeyDoc || !apiKeyDoc.senderId || !apiKeyDoc.senderId.isActive) {
    return null;
  }

  return {
    sender: apiKeyDoc.senderId,
    apiKeyDoc,
  };
}
