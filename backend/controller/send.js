import createTransport from "../service/mailService.js";
import Developer from "../model/devSchema.js";
import OTP from "../model/otpMtSchema.js";
import crypto from "crypto";

async function send(req, res) {
    try {
        const { userEmail, apiKey } = req.body || {};

        if (!userEmail || !apiKey) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const developer = await Developer.findOne({
            apiKey,
            isActive: true
        }).select("+appPass");

        if (!developer) {
            return res.status(401).json({
                message: "Invalid API key!"
            });
        }

        const {
            smtpHost,
            port,
            devEmail,
            appPass
        } = developer;

        const config = {
            host: smtpHost,
            port: Number(port),
            secure: Number(port) === 465
        };

        const transporter = createTransport(
            config,
            devEmail,
            appPass
        );

        const otp = crypto.randomInt(100000, 1000000).toString();
        const requestId = crypto.randomUUID();

        const otpData = await OTP.create({
            developerId: developer._id,
            requestId,
            userEmail,
            otp,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000)
        });

        try {
            await transporter.sendMail({
                from: devEmail,
                to: userEmail,
                subject: "OTP Verification",
                text: `Your verification code is ${otp}.\nValid for 5 minutes.`
            });
        } catch (err) {
            console.error("SMTP send error:", err.message);
            await OTP.deleteOne({ _id: otpData._id });

            return res.status(502).json({
                success: false,
                message: "OTP email sending failed"
            });
        }

        return res.status(200).json({
            success: true,
            message: "OTP email accepted by SMTP server",
            requestId,
            expiresIn: 300
        });

    } catch (err) {
        console.log(err.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

export default send;