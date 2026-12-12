import nodemailer from "nodemailer";

function createTransporter(config, smtpEmail, appPass) {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    requireTLS: !config.secure,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 8000,
    auth: {
      user: smtpEmail,
      pass: appPass,
    },
  });
}

export default createTransporter;
