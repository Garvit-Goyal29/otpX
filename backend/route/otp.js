import express, { Router } from "express";
import verify from "../controller/verify.js";
import send from "../controller/send.js";
const router = express.Router();
router.post('/send', send)
router.post('/verify', verify)
export default router;