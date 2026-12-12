import crypto from "crypto";
import ApiKey from "../model/apiKeySchema.js";
import OTP from "../model/otpSchema.js";
import createTransporter from "../service/mailService.js";
import { decrypt, hashText } from "../service/encryption.js";
import { resolveApiKey } from "../service/resolveApiKey.js";

async function send(req, res) {
  try {
    const { userEmail, apiKey } = req.body || {};

    if (!userEmail || !apiKey) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const resolved = await resolveApiKey(apiKey, { includeSecret: true });
    if (!resolved) {
      return res.status(401).json({
        message: "Invalid API key!",
      });
    }

    const { sender, apiKeyDoc } = resolved;
    const { smtpHost, port, smtpEmail, appPass } = sender;

    const config = {
      host: smtpHost,
      port: Number(port),
      secure: Number(port) === 465,
    };

    const transporter = createTransporter(config, smtpEmail, decrypt(appPass));

    const otp = crypto.randomInt(100000, 1000000).toString();
    const requestId = crypto.randomUUID();

    const otpData = await OTP.create({
      senderId: sender._id,
      requestId,
      userEmail: String(userEmail).trim().toLowerCase(),
      otp: hashText(otp),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    try {
      await transporter.sendMail({
        from: smtpEmail,
        to: userEmail,
        subject: "OTP Verification",
        text: `Your verification code is ${otp}.\nValid for 5 minutes.`,
      });
    } catch (err) {
      console.error("SMTP send error:", err.message);
      await OTP.deleteOne({ _id: otpData._id });

      return res.status(502).json({
        success: false,
        message: "OTP email sending failed",
      });
    }

    await ApiKey.updateOne(
      { _id: apiKeyDoc._id },
      { $inc: { sentCount: 1 }, $set: { lastUsedAt: new Date() } }
    );

    return res.status(200).json({
      success: true,
      message: "OTP email accepted by SMTP server",
      requestId,
      expiresIn: 300,
    });
  } catch (err) {
    console.log(err.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export default send;
