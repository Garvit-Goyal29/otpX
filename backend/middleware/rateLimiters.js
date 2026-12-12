import { rateLimit } from "express-rate-limit";

function createLimiter(windowMs, max, message) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message,
    },
  });
}
export const authLimiter = createLimiter(
  15 * 60 * 1000,
  15,
  "Too many attempts. Please wait 15 minutes and try again."
);

export const sendOtpLimiter = createLimiter(
  60 * 1000,
  10,
  "Too many OTP requests. Please wait a minute before sending again."
);

export const verifyOtpLimiter = createLimiter(
  15 * 60 * 1000,
  20,
  "Too many verification attempts. Please wait and try again."
);

export const dashboardLimiter = createLimiter(
  15 * 60 * 1000,
  60,
  "Too many dashboard requests. Please slow down."
);
