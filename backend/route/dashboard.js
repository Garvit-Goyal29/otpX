import express from "express";
import {
  addSender,
  checkGuestEmail,
  createKey,
  deleteKey,
  deleteSender,
  getOverview,
  rotateKey,
} from "../controller/dashboard.js";
import requireAuth from "../middleware/authMiddleware.js";
import { dashboardLimiter } from "../middleware/rateLimiters.js";

const router = express.Router();

router.use("/dashboard", requireAuth, dashboardLimiter);

router.get("/dashboard/overview", getOverview);
router.get("/dashboard/check-guest", checkGuestEmail);
router.post("/dashboard/senders", addSender);
router.delete("/dashboard/senders/:id", deleteSender);
router.post("/dashboard/keys", createKey);
router.post("/dashboard/keys/:id/rotate", rotateKey);
router.delete("/dashboard/keys/:id", deleteKey);

export default router;
