export const SMTP_PROVIDERS = {
  gmail: { host: "smtp.gmail.com", port: "587", secure: false },
  outlook: { host: "smtp-mail.outlook.com", port: "587", secure: false },
  yahoo: { host: "smtp.mail.yahoo.com", port: "465", secure: true },
  zoho: { host: "smtp.zoho.com", port: "465", secure: true },
  brevo: { host: "smtp-relay.brevo.com", port: "587", secure: false },
};

export function getSmtpConfig(provider) {
  return SMTP_PROVIDERS[provider] || null;
}
