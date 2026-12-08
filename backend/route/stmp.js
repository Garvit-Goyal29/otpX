import express, { Router } from "express";
import registration from "../controller/registration.js";
const router = express.Router();
router.post('/registration', registration)
export default router;