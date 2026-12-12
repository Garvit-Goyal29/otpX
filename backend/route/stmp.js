import express from "express";
import registration from "../controller/registration.js";
import { getPublicStats } from "../controller/stats.js";
import { authLimiter, dashboardLimiter } from "../middleware/rateLimiters.js";

const router = express.Router();
router.post("/registration", authLimiter, registration);
router.get("/stats", dashboardLimiter, getPublicStats);

export default router;