import crypto from "crypto";
import mongoose from "mongoose";

const apiKeySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SmtpSender",
      required: true,
      index: true,
    },
    name: {
      type: String,
      default: "Default Key",
      trim: true,
    },
    key: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
    keyPreview: {
      type: String,
      required: true,
    },
    sentCount: {
      type: Number,
      default: 0,
    },
    verifiedCount: {
      type: Number,
      default: 0,
    },
    lastUsedAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export function generateApiKey() {
  return "optx_" + crypto.randomBytes(32).toString("hex");
}

export function maskApiKey(rawKey) {
  if (!rawKey || rawKey.length < 14) return "optx_****";
  return `${rawKey.slice(0, 9)}...${rawKey.slice(-4)}`;
}

const ApiKey = mongoose.model("ApiKey", apiKeySchema);

export default ApiKey;
