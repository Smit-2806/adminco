import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || "alunimi-947f0",
  serviceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH || null,
  smtpHost: process.env.SMTP_HOST || (process.env.GMAIL_USER ? "smtp.gmail.com" : null),
  smtpPort: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
  smtpSecure: process.env.SMTP_SECURE === "true" || process.env.SMTP_PORT === "465",
  smtpUser: process.env.SMTP_USER || process.env.GMAIL_USER || null,
  smtpPass: process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || null,
  emailFrom: process.env.EMAIL_FROM || process.env.SMTP_USER || process.env.GMAIL_USER || '"VSITR Alumni Portal" <no-reply@vsitr-alumni.edu>',
};
