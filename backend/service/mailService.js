import nodemailer from "nodemailer";
function createTransporter(config, devEmail, appPass) {
    return nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.secure,
        requireTLS: !config.secure,
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 8000,
        auth: {
            user: devEmail,
            pass: appPass
        }
    });
}

export default createTransporter;