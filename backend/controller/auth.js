import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import OtpX from "otpx-sdk";
import User from "../model/userSchema.js";
import { getJwtSecret } from "../middleware/authMiddleware.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getOtpX() {
  const apiKey = process.env.OTPX_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("OTPX_API_KEY is not configured in environment variables");
  }
  return new OtpX(apiKey);
}

function sendAuthResponse(res, user, status, message, rememberMe = true) {
  const token = jwt.sign(
    { id: user._id.toString(), email: user.email },
    getJwtSecret(),
    { expiresIn: rememberMe === false ? "1d" : "7d" }
  );

  return res.status(status).json({
    success: true,
    message,
    token,
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
    },
  });
}

function sendSdkError(res, err, fallbackMessage, status = 502) {
  const message = err?.message || fallbackMessage;
  const code = message.includes("OTPX_API_KEY") ? 500 : status;
  return res.status(code).json({ success: false, message });
}

/** POST /api/auth/signup — Save unverified user and send 6-digit OTP via otpx-sdk. */
export async function signup(req, res) {
  try {
    const { firstName, lastName, email, password } = req.body || {};
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!firstName?.trim()) {
      return res.status(400).json({ success: false, message: "First name is required" });
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: "Valid email address is required" });
    }
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
    }

    const existing = await User.findOne({ email: cleanEmail });
    if (existing?.isVerified) {
      return res.status(409).json({ success: false, message: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userFields = {
      firstName: firstName.trim(),
      lastName: typeof lastName === "string" ? lastName.trim() : "",
      email: cleanEmail,
      password: hashedPassword,
      isVerified: false,
    };

    if (existing) {
      Object.assign(existing, userFields);
      await existing.save();
    } else {
      await User.create(userFields);
    }

    let otpRes;
    try {
      otpRes = await getOtpX().send(cleanEmail);
    } catch (err) {
      return sendSdkError(res, err, "Failed to send verification code");
    }

    return res.status(201).json({
      success: true,
      requiresVerification: true,
      message: "Verification code sent to your email via otpx-sdk.",
      requestId: otpRes.requestId,
      expiresIn: otpRes.expiresIn || 300,
      email: cleanEmail,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: "Email is already registered" });
    }
    return res.status(500).json({ success: false, message: "Signup failed" });
  }
}

/** POST /api/auth/verify-otp — Verify signup OTP via otpx-sdk, mark verified, and issue JWT. */
export async function verifyOtp(req, res) {
  try {
    const { email, requestId, otp } = req.body || {};
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanOtp = String(otp ?? "").trim();

    if (!cleanEmail || !requestId || !cleanOtp) {
      return res.status(400).json({
        success: false,
        message: "Email, requestId, and 6-digit OTP are required",
      });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(404).json({ success: false, message: "Account not found. Please sign up first." });
    }

    let result;
    try {
      result = await getOtpX().verify(requestId, cleanOtp);
    } catch (err) {
      return sendSdkError(res, err, "Invalid or expired verification code", 400);
    }

    if (!result?.success || String(result.userEmail || "").trim().toLowerCase() !== cleanEmail) {
      return res.status(400).json({
        success: false,
        message: "Verification email mismatch. Please request a new code.",
      });
    }

    if (!user.isVerified) {
      user.isVerified = true;
      await user.save();
    }

    return sendAuthResponse(res, user, 200, "Email verified via otpx-sdk.");
  } catch {
    return res.status(500).json({ success: false, message: "OTP verification failed" });
  }
}

/** POST /api/auth/resend-otp — Resend signup OTP via otpx-sdk. */
export async function resendOtp(req, res) {
  try {
    const cleanEmail = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: "Valid email address is required" });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(404).json({ success: false, message: "Account not found" });
    }
    if (user.isVerified) {
      return res.status(400).json({ success: false, message: "Email is already verified. Please log in." });
    }

    let otpRes;
    try {
      otpRes = await getOtpX().send(cleanEmail);
    } catch (err) {
      return sendSdkError(res, err, "Failed to resend verification code");
    }

    return res.status(200).json({
      success: true,
      message: "New verification code sent via otpx-sdk.",
      requestId: otpRes.requestId,
      expiresIn: otpRes.expiresIn || 300,
      email: cleanEmail,
    });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to resend verification code" });
  }
}

/** POST /api/auth/login — Verify email + password and issue JWT directly (no OTP step). */
export async function login(req, res) {
  try {
    const { email, password, rememberMe } = req.body || {};
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!cleanEmail || typeof password !== "string" || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email: cleanEmail }).select("+password");
    const valid = user && (await bcrypt.compare(password, user.password));
    if (!valid) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    return sendAuthResponse(res, user, 200, "Logged in successfully", rememberMe);
  } catch {
    return res.status(500).json({ success: false, message: "Login failed" });
  }
}

/** GET /api/auth/me — Return the currently authenticated developer. */
export async function me(req, res) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
      },
    });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to fetch user" });
  }
}
