import express from "express";
import { login, me, resendOtp, signup, verifyOtp } from "../controller/auth.js";
import requireAuth from "../middleware/authMiddleware.js";
import { authLimiter } from "../middleware/rateLimiters.js";

const router = express.Router();

router.post("/auth/signup", authLimiter, signup);
router.post("/auth/verify-otp", authLimiter, verifyOtp);
router.post("/auth/resend-otp", authLimiter, resendOtp);
router.post("/auth/login", authLimiter, login);
router.get("/auth/me", requireAuth, me);

export default router;
