import crypto from "crypto";
import Developer from "../model/devSchema.js";
import createTransporter from "../service/mailService.js";
const smtpProvidersHost = {
    gmail: {
        host: "smtp.gmail.com",
        port: 587,
        secure: false
    },
    outlook: {
        host: "smtp-mail.outlook.com",
        port: 587,
        secure: false
    },
    yahoo: {
        host: "smtp.mail.yahoo.com",
        port: 465,
        secure: true
    },
    zoho: {
        host: "smtp.zoho.com",
        port: 465,
        secure: true
    },
    brevo: {
        host: "smtp-relay.brevo.com",
        port: 587,
        secure: false
    }
};

function generateApiKey() {
    return "optx_" + crypto.randomBytes(32).toString("hex");
}

async function registration(req, res) {
    try {
        const { smtpProvider, devEmail, appPass } = req.body || {};
        const user = await Developer.findOne({ devEmail: devEmail })
        if (user !== null) {
            return res.json({
                message: "user already exist"
            })
        }
        if (!smtpProvider || !devEmail || !appPass) {
            return res.status(400).json({
                success: false,
                message: "smtpProvider, devEmail, and appPass are required"
            });
        }
        let smtpHost, port;
        switch (smtpProvider) {
            case "gmail":
                smtpHost = smtpProvidersHost.gmail.host
                port = smtpProvidersHost.gmail.port
                break;
            case "outlook":
                smtpHost = smtpProvidersHost.outlook.host
                port = smtpProvidersHost.outlook.port
                break;
            case "yahoo":
                smtpHost = smtpProvidersHost.yahoo.host
                port = smtpProvidersHost.yahoo.port
                break;
            case "zoho":
                smtpHost = smtpProvidersHost.zoho.host
                port = smtpProvidersHost.zoho.port
                break;
            case "brevo":
                smtpHost = smtpProvidersHost.brevo.host
                port = smtpProvidersHost.brevo.port
                break;
            default:
                return res.status(400).json({
                    success: false,
                    message: "Unsupported SMTP provider"
                });
        }

        const transporter = createTransporter(smtpProvidersHost[smtpProvider], devEmail, appPass);
        try {
            await transporter.verify();
        } catch (smtpErr) {
            console.error("SMTP verification failed:", smtpErr.message);
            return res.status(400).json({
                success: false,
                message: "SMTP verification failed. Check your email or app password."
            });
        }

        const apiKey = generateApiKey();
        const developer = await Developer.create({
            smtpProvider,
            smtpHost,
            port,
            devEmail,
            appPass,
            apiKey
        });
        return res.status(201).json({
            success: true,
            message: "SMTP registered successfully",
            developerId: developer._id,
            apiKey
        });

    } catch (err) {
        console.error("Registration error:", err);
        if (err.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }
        return res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
}
export default registration;