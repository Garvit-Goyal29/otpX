import nodemailer from "nodemailer";
function createTransporter(config, devEmail, appPass) {
    return nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.secure,
        requireTLS: !config.secure,
        auth: {
            user: devEmail,
            pass: appPass
        }
    });
}

export default createTransporter;