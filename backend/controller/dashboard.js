import SmtpSender from "../model/smtpSenderSchema.js";
import ApiKey, { generateApiKey, maskApiKey } from "../model/apiKeySchema.js";
import createTransporter from "../service/mailService.js";
import { encrypt, hashText } from "../service/encryption.js";
import { getSmtpConfig } from "../service/smtpConfig.js";

function formatKeyMeta(doc, senderOverride = null) {
  const sender = senderOverride || doc.senderId;
  return {
    id: doc._id,
    name: doc.name,
    keyPreview: doc.keyPreview,
    sentCount: doc.sentCount,
    verifiedCount: doc.verifiedCount,
    lastUsedAt: doc.lastUsedAt,
    isActive: doc.isActive,
    createdAt: doc.createdAt,
    senderId: sender?._id || doc.senderId,
    smtpEmail: sender?.smtpEmail || "",
    smtpProvider: sender?.smtpProvider || "",
  };
}

/** GET /api/dashboard/overview — Load senders, keys, and usage totals for the logged-in user. */
export async function getOverview(req, res) {
  try {
    const userId = req.user.id;

    const [senders, keys, guestMatch] = await Promise.all([
      SmtpSender.find({ userId }).sort({ createdAt: -1 }),
      ApiKey.find({ userId })
        .populate("senderId", "smtpProvider smtpEmail port")
        .sort({ createdAt: -1 }),
      SmtpSender.exists({ userId: null, smtpEmail: req.user.email }),
    ]);

    const totalSent = keys.reduce((sum, k) => sum + (k.sentCount || 0), 0);
    const totalVerified = keys.reduce((sum, k) => sum + (k.verifiedCount || 0), 0);

    return res.status(200).json({
      success: true,
      stats: {
        totalSenders: senders.length,
        totalKeys: keys.length,
        totalSent,
        totalVerified,
      },
      hasGuestKeyForLoginEmail: Boolean(guestMatch),
      senders: senders.map((s) => ({
        id: s._id,
        smtpProvider: s.smtpProvider,
        smtpEmail: s.smtpEmail,
        port: s.port,
        isActive: s.isActive,
        createdAt: s.createdAt,
      })),
      keys: keys.map((k) => formatKeyMeta(k)),
    });
  } catch (err) {
    console.error("Dashboard overview error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard data",
    });
  }
}

/** GET /api/dashboard/check-guest?email=... — Check if an email has an unclaimed guest key. */
export async function checkGuestEmail(req, res) {
  try {
    const raw =
      typeof req.query.email === "string"
        ? req.query.email.trim().toLowerCase()
        : "";
    if (!raw) {
      return res.status(200).json({ success: true, hasGuest: false });
    }

    const exists = await SmtpSender.exists({
      userId: null,
      smtpEmail: raw,
    });

    return res.status(200).json({
      success: true,
      hasGuest: Boolean(exists),
    });
  } catch {
    return res.status(200).json({ success: true, hasGuest: false });
  }
}

/** POST /api/dashboard/senders — Verify SMTP live, claim any unclaimed guest record, and save sender. */
export async function addSender(req, res) {
  try {
    const userId = req.user.id;
    const { smtpProvider, smtpEmail, appPass, keyName } = req.body || {};
    const normalizedEmail =
      typeof smtpEmail === "string" ? smtpEmail.trim().toLowerCase() : "";

    if (!smtpProvider || !normalizedEmail || !appPass) {
      return res.status(400).json({
        success: false,
        message: "smtpProvider, smtpEmail, and appPass are required",
      });
    }

    const existing = await SmtpSender.findOne({ smtpEmail: normalizedEmail });
    if (existing?.userId && String(existing.userId) !== String(userId)) {
      return res.status(409).json({
        success: false,
        message: "This SMTP email is already claimed by another otpX account.",
      });
    }

    const config = getSmtpConfig(smtpProvider);
    if (!config) {
      return res.status(400).json({
        success: false,
        message: "Unsupported SMTP provider",
      });
    }

    const transporter = createTransporter(
      { host: config.host, port: Number(config.port), secure: config.secure },
      normalizedEmail,
      appPass
    );
    try {
      await transporter.verify();
    } catch (smtpErr) {
      console.error("Dashboard SMTP verification failed:", smtpErr.message);
      return res.status(400).json({
        success: false,
        message: "SMTP verification failed. Check your email or app password.",
      });
    }

    let sender = existing;
    let claimedGuest = false;
    let updatedExisting = false;

    const encryptedPass = encrypt(appPass);

    if (sender && String(sender.userId) === String(userId)) {
      sender.smtpProvider = smtpProvider;
      sender.smtpHost = config.host;
      sender.port = config.port;
      sender.appPass = encryptedPass;
      await sender.save();
      updatedExisting = true;
    } else if (sender) {
      // Unclaimed guest record: delete old guest key and claim under this account
      await ApiKey.deleteMany({ senderId: sender._id, userId: null });
      sender.userId = userId;
      sender.smtpProvider = smtpProvider;
      sender.smtpHost = config.host;
      sender.port = config.port;
      sender.appPass = encryptedPass;
      await sender.save();
      claimedGuest = true;
    } else {
      sender = await SmtpSender.create({
        userId,
        smtpProvider,
        smtpHost: config.host,
        port: config.port,
        smtpEmail: normalizedEmail,
        appPass: encryptedPass,
      });
    }

    let createdKey = null;
    let keyMeta = null;
    const existingKeyCount = updatedExisting
      ? await ApiKey.countDocuments({ userId, senderId: sender._id })
      : 0;

    if (!updatedExisting || existingKeyCount === 0) {
      const rawKey = generateApiKey();
      const keyDoc = await ApiKey.create({
        userId,
        senderId: sender._id,
        name: (keyName || "Default Key").trim() || "Default Key",
        key: hashText(rawKey),
        keyPreview: maskApiKey(rawKey),
      });
      createdKey = rawKey;
      keyMeta = formatKeyMeta(keyDoc, sender);
    }

    return res.status(updatedExisting ? 200 : 201).json({
      success: true,
      claimedGuest,
      updatedExisting,
      message: claimedGuest
        ? "Existing guest SMTP claimed under your account and new API key generated."
        : updatedExisting && createdKey
          ? "SMTP credentials verified and new API key generated."
          : updatedExisting
            ? "SMTP credentials verified and updated."
            : "SMTP sender added and API key generated.",
      sender: {
        id: sender._id,
        smtpProvider: sender.smtpProvider,
        smtpEmail: sender.smtpEmail,
        port: sender.port,
        isActive: sender.isActive,
        createdAt: sender.createdAt,
      },
      apiKey: createdKey,
      keyMeta,
    });
  } catch (err) {
    console.error("Add sender error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to save SMTP sender",
    });
  }
}

/** DELETE /api/dashboard/senders/:id — Remove an SMTP sender and all its API keys. */
export async function deleteSender(req, res) {
  try {
    const userId = req.user.id;
    const sender = await SmtpSender.findOneAndDelete({
      _id: req.params.id,
      userId,
    });

    if (!sender) {
      return res.status(404).json({
        success: false,
        message: "SMTP sender not found",
      });
    }

    await ApiKey.deleteMany({ senderId: sender._id, userId });

    return res.status(200).json({
      success: true,
      message: "SMTP sender and linked API keys deleted",
    });
  } catch (err) {
    console.error("Delete sender error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to delete SMTP sender",
    });
  }
}

/** POST /api/dashboard/keys — Issue a new API key linked to one of the user's SMTP senders. */
export async function createKey(req, res) {
  try {
    const userId = req.user.id;
    const { senderId, name } = req.body || {};

    if (!senderId) {
      return res.status(400).json({
        success: false,
        message: "Select an SMTP sender for this API key",
      });
    }

    const sender = await SmtpSender.findOne({ _id: senderId, userId });
    if (!sender) {
      return res.status(404).json({
        success: false,
        message: "SMTP sender not found",
      });
    }

    const rawKey = generateApiKey();
    const keyDoc = await ApiKey.create({
      userId,
      senderId: sender._id,
      name: (name || "API Key").trim() || "API Key",
      key: hashText(rawKey),
      keyPreview: maskApiKey(rawKey),
    });

    return res.status(201).json({
      success: true,
      message: "API key created",
      apiKey: rawKey,
      keyMeta: formatKeyMeta(keyDoc, sender),
    });
  } catch (err) {
    console.error("Create key error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to create API key",
    });
  }
}

/** POST /api/dashboard/keys/:id/rotate — Replace an API key secret while preserving stats. */
export async function rotateKey(req, res) {
  try {
    const userId = req.user.id;
    const keyDoc = await ApiKey.findOne({ _id: req.params.id, userId }).populate(
      "senderId",
      "smtpProvider smtpEmail port"
    );

    if (!keyDoc) {
      return res.status(404).json({
        success: false,
        message: "API key not found",
      });
    }

    const rawKey = generateApiKey();
    keyDoc.key = hashText(rawKey);
    keyDoc.keyPreview = maskApiKey(rawKey);
    await keyDoc.save();

    return res.status(200).json({
      success: true,
      message: "API key rotated. Previous key is now invalid.",
      apiKey: rawKey,
      keyMeta: formatKeyMeta(keyDoc),
    });
  } catch (err) {
    console.error("Rotate key error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to rotate API key",
    });
  }
}

/** DELETE /api/dashboard/keys/:id — Permanently revoke and delete an API key. */
export async function deleteKey(req, res) {
  try {
    const userId = req.user.id;
    const deleted = await ApiKey.findOneAndDelete({
      _id: req.params.id,
      userId,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "API key not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "API key deleted",
    });
  } catch (err) {
    console.error("Delete key error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to delete API key",
    });
  }
}
