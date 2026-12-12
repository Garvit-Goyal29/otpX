import express from "express";
import verify from "../controller/verify.js";
import send from "../controller/send.js";
import { sendOtpLimiter, verifyOtpLimiter } from "../middleware/rateLimiters.js";

const router = express.Router();
router.post("/send", sendOtpLimiter, send);
router.post("/verify", verifyOtpLimiter, verify);

export default router;