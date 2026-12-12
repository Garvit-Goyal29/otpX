import ApiKey from "../model/apiKeySchema.js";
import OTP from "../model/otpSchema.js";
import { hashText } from "../service/encryption.js";
import { resolveApiKey } from "../service/resolveApiKey.js";

async function verify(req, res) {
  try {
    const { requestId, otp, apiKey } = req.body || {};

    if (!requestId || !otp || !apiKey) {
      return res.status(400).json({
        success: false,
        message: "requestId, otp, and apiKey are required",
      });
    }

    const resolved = await resolveApiKey(apiKey);
    if (!resolved) {
      return res.status(401).json({
        success: false,
        message: "Invalid API key!",
      });
    }

    const { sender, apiKeyDoc } = resolved;

    const otpRecord = await OTP.findOne({
      requestId,
      senderId: sender._id,
    });

    if (!otpRecord) {
      return res.status(404).json({
        success: false,
        message: "OTP request not found",
      });
    }

    if (otpRecord.expiresAt <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "OTP expired",
      });
    }

    if (otpRecord.attempts >= 5) {
      return res.status(429).json({
        success: false,
        message: "Too many failed attempts. Request a new OTP.",
      });
    }

    if (otpRecord.otp !== hashText(String(otp).trim())) {
      otpRecord.attempts += 1;
      await otpRecord.save();
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    const deletedOtp = await OTP.findOneAndDelete({ _id: otpRecord._id });
    if (!deletedOtp) {
      return res.status(400).json({
        success: false,
        message: "OTP already verified or expired",
      });
    }

    await ApiKey.updateOne(
      { _id: apiKeyDoc._id },
      { $inc: { verifiedCount: 1 }, $set: { lastUsedAt: new Date() } }
    );

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      userEmail: deletedOtp.userEmail,
    });
  } catch (err) {
    console.error("Verify error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export default verify;
