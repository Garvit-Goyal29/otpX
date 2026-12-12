import SmtpSender from "../model/smtpSenderSchema.js";
import ApiKey, { generateApiKey, maskApiKey } from "../model/apiKeySchema.js";
import createTransporter from "../service/mailService.js";
import { encrypt, hashText } from "../service/encryption.js";
import { getSmtpConfig } from "../service/smtpConfig.js";

async function registration(req, res) {
  try {
    const { smtpProvider, smtpEmail, appPass } = req.body || {};
    const normalizedEmail =
      typeof smtpEmail === "string" ? smtpEmail.trim().toLowerCase() : "";

    if (!smtpProvider || !normalizedEmail || !appPass) {
      return res.status(400).json({
        success: false,
        message: "smtpProvider, smtpEmail, and appPass are required",
      });
    }

    const existing = await SmtpSender.findOne({ smtpEmail: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: existing.userId
          ? "This SMTP email is already registered under an otpX account. Log in to manage it."
          : "A guest API key already exists for this email. Log in or sign up to reclaim and manage keys in the Dashboard.",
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
      console.error("SMTP verification failed:", smtpErr.message);
      return res.status(400).json({
        success: false,
        message: "SMTP verification failed. Check your email or app password.",
      });
    }

    const sender = await SmtpSender.create({
      userId: null,
      smtpProvider,
      smtpHost: config.host,
      port: config.port,
      smtpEmail: normalizedEmail,
      appPass: encrypt(appPass),
    });

    const apiKey = generateApiKey();
    await ApiKey.create({
      userId: null,
      senderId: sender._id,
      name: "Guest Key",
      key: hashText(apiKey),
      keyPreview: maskApiKey(apiKey),
    });

    return res.status(201).json({
      success: true,
      message: "SMTP registered successfully",
      senderId: sender._id,
      apiKey,
    });
  } catch (err) {
    console.error("Registration error:", err);
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "A guest API key already exists for this email. Log in to manage keys in the Dashboard.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
}

export default registration;
