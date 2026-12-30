import nodemailer from "nodemailer";
import { config } from "../config/env.js";
import { db } from "../config/db.js";

let transporter = null;
let isRealSmtp = false;

/**
 * Initialize or get nodemailer transporter
 */
async function getTransporter() {
  if (transporter) return transporter;

  // Check if real SMTP credentials are provided
  if (config.smtpHost && config.smtpUser && config.smtpPass) {
    try {
      transporter = nodemailer.createTransport({
        host: config.smtpHost,
        port: config.smtpPort,
        secure: config.smtpSecure,
        auth: {
          user: config.smtpUser,
          pass: config.smtpPass,
        },
      });
      isRealSmtp = true;
      console.log(`[Email Service] Initialized live SMTP transport using ${config.smtpHost}:${config.smtpPort}`);
      return transporter;
    } catch (err) {
      console.warn("[Email Service] Failed to initialize SMTP transporter:", err.message);
    }
  }

  // Fallback 1: Try creating an automatic Ethereal test account for web preview
  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    isRealSmtp = false;
    console.log(`[Email Service] Initialized Ethereal test transport (${testAccount.user}). Webmail preview URLs enabled.`);
    return transporter;
  } catch (etherealErr) {
    // Fallback 2: Local JSON transport
    transporter = nodemailer.createTransport({
      jsonTransport: true,
    });
    isRealSmtp = false;
    console.log("[Email Service] Initialized automated local transport for development logging");
    return transporter;
  }
}

/**
 * Generate responsive HTML email template for student/alumni approval notification
 */
function generateApprovalEmailHtml({ fullName, email, role, department, classYear, company, phoneNumber, enrollmentNo, loginUrl }) {
  const roleTitle = role === "alumni" ? "Alumni Member" : "Student";
  const roleBadgeColor = role === "alumni" ? "#0284c7" : "#16a34a"; // Sky blue vs emerald green
  const portalUrl = loginUrl || config.clientOrigin || "http://localhost:3000";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Registration Approved - VSITR Alumni Portal</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px 12px; color: #1e293b; }
    .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
    .header { background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); color: #ffffff; padding: 32px 24px; text-align: center; }
    .badge-pill { display: inline-block; background-color: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.25); color: #93c5fd; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; padding: 4px 12px; border-radius: 20px; margin-bottom: 12px; }
    .title { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
    .content { padding: 32px 28px; }
    .greeting { font-size: 16px; font-weight: 700; margin-top: 0; margin-bottom: 12px; color: #0f172a; }
    .body-p { font-size: 14px; line-height: 1.6; color: #334155; margin-bottom: 20px; }
    .status-card { background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; margin: 24px 0; }
    .status-badge { display: inline-block; background-color: ${roleBadgeColor}; color: #ffffff; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 6px; text-transform: uppercase; }
    .detail-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px dashed #cbd5e1; font-size: 13px; }
    .detail-row:last-child { border-bottom: none; }
    .detail-label { color: #64748b; font-weight: 500; }
    .detail-value { color: #0f172a; font-weight: 600; }
    .btn-container { text-align: center; margin: 32px 0 16px; }
    .btn { display: inline-block; background: #2563eb; color: #ffffff !important; font-size: 14px; font-weight: 700; text-decoration: none; padding: 14px 32px; border-radius: 10px; box-shadow: 0 4px 12px rgba(37,99,235,0.25); transition: background 0.2s; }
    .btn:hover { background: #1d4ed8; }
    .instructions { background-color: #ecfdf5; border-left: 4px solid #10b981; padding: 14px; border-radius: 6px; font-size: 13px; color: #065f46; margin-top: 24px; line-height: 1.5; }
    .footer { background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px; text-align: center; font-size: 12px; color: #64748b; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="badge-pill">VSITR Alumni Association</div>
      <h1 class="title">Registration Request Approved!</h1>
    </div>

    <div class="content">
      <p class="greeting">Dear ${fullName},</p>
      
      <p class="body-p">
        We are pleased to inform you that your registration request to join the <strong>VSITR Alumni Portal</strong> as a <strong>${roleTitle}</strong> has been reviewed and <strong>ACCEPTED</strong> by the portal administrator.
      </p>

      <div class="status-card">
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Applicant Name:</td>
            <td style="padding: 6px 0; color: #0f172a; font-weight: 600; text-align: right;">${fullName}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Registered Email:</td>
            <td style="padding: 6px 0; color: #0f172a; font-weight: 600; text-align: right; font-family: monospace;">${email}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Approved Role:</td>
            <td style="padding: 6px 0; text-align: right;">
              <span class="status-badge">${roleTitle}</span>
            </td>
          </tr>
          ${department ? `
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Department:</td>
            <td style="padding: 6px 0; color: #0f172a; font-weight: 600; text-align: right;">${department}</td>
          </tr>` : ""}
          ${enrollmentNo ? `
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Enrollment Number:</td>
            <td style="padding: 6px 0; color: #0f172a; font-weight: 600; font-family: monospace; text-align: right;">${enrollmentNo}</td>
          </tr>` : ""}
          ${phoneNumber ? `
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Contact Phone:</td>
            <td style="padding: 6px 0; color: #0f172a; font-weight: 600; text-align: right;">${phoneNumber}</td>
          </tr>` : ""}
          ${classYear ? `
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Graduation / Class Year:</td>
            <td style="padding: 6px 0; color: #0f172a; font-weight: 600; text-align: right;">${classYear}</td>
          </tr>` : ""}
          ${company ? `
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Company / Organization:</td>
            <td style="padding: 6px 0; color: #0f172a; font-weight: 600; text-align: right;">${company}</td>
          </tr>` : ""}
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Account Status:</td>
            <td style="padding: 6px 0; color: #16a34a; font-weight: 700; text-align: right;">✓ Active &amp; Ready for Login</td>
          </tr>
        </table>
      </div>

      <p class="body-p">
        Your portal account and access ID have been generated. You can now log in directly using your registered email address and password.
      </p>

      <div class="btn-container">
        <a href="${portalUrl}" class="btn">Log In to Portal Now</a>
      </div>

      <div class="instructions">
        <strong>How to log in:</strong>
        <ol style="margin: 6px 0 0 18px; padding: 0;">
          <li>Visit the portal at <a href="${portalUrl}" style="color: #065f46; font-weight: 600;">${portalUrl}</a></li>
          <li>Select the <strong>${role === "alumni" ? "Alumni" : "Student"}</strong> tab on the sign-in page.</li>
          <li>Enter your registered email (<code>${email}</code>) and your password to access your dashboard.</li>
        </ol>
      </div>
    </div>

    <div class="footer">
      <p style="margin: 0 0 4px;">VSITR Alumni Relations &amp; Career Placement Cell</p>
      <p style="margin: 0; font-size: 11px;">This is an automated system notification. If you did not make this request, please contact portal administration.</p>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Dispatch an official approval notification email to student or alumni
 */
export async function sendApprovalEmail({
  fullName,
  email,
  role,
  department = "Computer Science",
  classYear = "",
  company = "",
  phoneNumber = "",
  enrollmentNo = "",
  loginUrl = "",
}) {
  if (!email) {
    throw new Error("Recipient email address is required to dispatch approval email");
  }

  const roleTitle = role === "alumni" ? "Alumni" : "Student";
  const subject = `Registration Request Approved: Welcome to VSITR Alumni Portal (${roleTitle})`;
  const portalUrl = loginUrl || config.clientOrigin || "http://localhost:3000";

  const plainText = `Dear ${fullName},

Congratulations! Your registration request to join the VSITR Alumni Portal as a ${roleTitle} has been accepted by the administrator.

Your account ID has been created and your access is now active.
You can now log in to the portal using your registered credentials:

- Role: ${roleTitle}
- Email: ${email}${enrollmentNo ? `\n- Enrollment No: ${enrollmentNo}` : ""}${phoneNumber ? `\n- Phone: ${phoneNumber}` : ""}
- Department: ${department}
- Portal URL: ${portalUrl}

How to log in:
1. Navigate to ${portalUrl}
2. Choose the ${roleTitle} sign-in tab
3. Enter your email and password to access your dashboard.

Best regards,
VSITR Alumni Association & Career Placement Cell`;

  const html = generateApprovalEmailHtml({
    fullName,
    email,
    role,
    department,
    classYear,
    company,
    phoneNumber,
    enrollmentNo,
    loginUrl: portalUrl,
  });

  const mailOptions = {
    from: config.emailFrom,
    to: email,
    subject,
    text: plainText,
    html,
  };

  const currentTransporter = await getTransporter();
  let info = null;
  let deliveryStatus = "sent";
  let previewUrl = null;

  try {
    info = await currentTransporter.sendMail(mailOptions);
    if (nodemailer.getTestMessageUrl && info) {
      previewUrl = nodemailer.getTestMessageUrl(info) || null;
    }
  } catch (err) {
    console.error("[Email Service] Delivery notice:", err.message);
    deliveryStatus = "logged";
  }

  // Record dispatched email into sent_emails collection for audit & persistence
  const mailRecord = {
    id: `mail-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    to: email,
    recipientName: fullName,
    role,
    subject,
    bodyText: plainText,
    bodyHtml: html,
    previewUrl,
    messageId: info?.messageId || `msg-${Date.now()}`,
    status: deliveryStatus,
    sentAt: new Date().toISOString(),
    isRealSmtp,
  };

  try {
    await db.collection("sent_emails").doc(mailRecord.id).set(mailRecord);
  } catch (err) {
    console.warn("[Email Service] Failed to record sent email in database:", err.message);
  }

  // Visual terminal output for live testing & logging
  console.log("\n========================================================================");
  console.log(`✉️ [APPROVAL EMAIL DISPATCHED]`);
  console.log(`To:            ${fullName} <${email}>`);
  console.log(`Role:          ${roleTitle}`);
  console.log(`Subject:       ${subject}`);
  console.log(`Transport:     ${isRealSmtp ? "Live SMTP" : "Local Development Transporter"}`);
  console.log(`Status:        ${deliveryStatus.toUpperCase()}`);
  console.log(`Sent At:       ${mailRecord.sentAt}`);
  if (previewUrl) console.log(`Preview:       ${previewUrl}`);
  console.log("========================================================================\n");

  return mailRecord;
}

/**
 * Retrieve all sent emails from database
 */
export async function getSentEmails() {
  try {
    const snapshot = await db.collection("sent_emails").get();
    let emails = [];
    if (snapshot && typeof snapshot.forEach === "function") {
      snapshot.forEach((doc) => {
        emails.push({ id: doc.id, ...doc.data() });
      });
    } else if (snapshot && Array.isArray(snapshot.docs)) {
      snapshot.docs.forEach((doc) => {
        emails.push({ id: doc.id, ...doc.data() });
      });
    } else if (Array.isArray(snapshot)) {
      emails = snapshot;
    }

    emails.sort((a, b) => new Date(b.sentAt || 0).getTime() - new Date(a.sentAt || 0).getTime());
    return emails;
  } catch (err) {
    console.warn("Failed to retrieve sent emails:", err);
    return [];
  }
}

/**
 * Dispatch an official job selection notification email to the candidate
 */
export async function sendSelectionEmail({
  candidateName,
  candidateEmail,
  jobTitle,
  company,
  posterName = "Recruiter",
  posterEmail = "",
  portalUrl = "",
}) {
  if (!candidateEmail) {
    throw new Error("Candidate email address is required to dispatch selection email");
  }

  const subject = `Congratulations! You have been Selected for ${jobTitle} at ${company}`;
  const origin = portalUrl || config.clientOrigin || "http://localhost:3000";

  const plainText = `Dear ${candidateName},

Congratulations! We are delighted to inform you that your application for the position of "${jobTitle}" at ${company} has been reviewed and you have been officially SELECTED!

Position Details:
- Role / Title: ${jobTitle}
- Company: ${company}
${posterName ? `- Reviewed By: ${posterName}\n` : ""}${posterEmail ? `- Poster Contact Email: ${posterEmail}\n` : ""}- Application Status: Selected

Next Steps:
Please log in to your portal dashboard at ${origin}/jobs or reach out directly to the job poster/alumni contact regarding the upcoming interview, onboarding, or documentation steps.

Best regards,
${posterName || "The Hiring Team"}
VSITR Alumni Association & Career Placement Cell`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Application Selected - ${jobTitle}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px 12px; color: #1e293b; }
    .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
    .header { background: linear-gradient(135deg, #065f46 0%, #059669 100%); color: #ffffff; padding: 32px 24px; text-align: center; }
    .badge-pill { display: inline-block; background-color: rgba(255,255,255,0.2); border: 1px solid rgba(255,255,255,0.3); color: #ffffff; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; padding: 4px 12px; border-radius: 20px; margin-bottom: 12px; }
    .title { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
    .content { padding: 32px 28px; }
    .greeting { font-size: 16px; font-weight: 700; margin-top: 0; margin-bottom: 12px; color: #0f172a; }
    .body-p { font-size: 14px; line-height: 1.6; color: #334155; margin-bottom: 20px; }
    .status-card { background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; margin: 24px 0; }
    .status-badge { display: inline-block; background-color: #10b981; color: #ffffff; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 6px; text-transform: uppercase; }
    .btn-container { text-align: center; margin: 32px 0 16px; }
    .btn { display: inline-block; background: #059669; color: #ffffff !important; font-size: 14px; font-weight: 700; text-decoration: none; padding: 14px 32px; border-radius: 10px; box-shadow: 0 4px 12px rgba(5,150,105,0.25); }
    .footer { background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px; text-align: center; font-size: 12px; color: #64748b; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="badge-pill">Job Application Selection</div>
      <h1 class="title">Congratulations! You&apos;re Selected</h1>
    </div>

    <div class="content">
      <p class="greeting">Dear ${candidateName},</p>
      
      <p class="body-p">
        We are thrilled to inform you that your application for the position of <strong>${jobTitle}</strong> at <strong>${company}</strong> has been reviewed and you have been officially <strong>SELECTED</strong>!
      </p>

      <div class="status-card">
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Candidate Name:</td>
            <td style="padding: 6px 0; color: #0f172a; font-weight: 600; text-align: right;">${candidateName}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Position / Role:</td>
            <td style="padding: 6px 0; color: #0f172a; font-weight: 600; text-align: right;">${jobTitle}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Company / Organization:</td>
            <td style="padding: 6px 0; color: #0f172a; font-weight: 600; text-align: right;">${company}</td>
          </tr>
          ${posterName ? `
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Reviewed By:</td>
            <td style="padding: 6px 0; color: #0f172a; font-weight: 600; text-align: right;">${posterName}</td>
          </tr>` : ""}
          ${posterEmail ? `
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Poster Contact Email:</td>
            <td style="padding: 6px 0; color: #0f172a; font-weight: 600; text-align: right; font-family: monospace;">${posterEmail}</td>
          </tr>` : ""}
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Application Status:</td>
            <td style="padding: 6px 0; text-align: right;">
              <span class="status-badge">✓ Selected</span>
            </td>
          </tr>
        </table>
      </div>

      <p class="body-p">
        The hiring team / alumni mentor has marked your application as selected. Please keep an eye on your inbox or portal messages for further instructions regarding interviews, onboarding, or next steps.
      </p>

      <div class="btn-container">
        <a href="${origin}/jobs" class="btn">View Application on Portal</a>
      </div>
    </div>

    <div class="footer">
      <p style="margin: 0 0 4px;">VSITR Alumni Association &amp; Career Placement Cell</p>
      <p style="margin: 0; font-size: 11px;">You received this email because you submitted an application on the VSITR Alumni Portal.</p>
    </div>
  </div>
</body>
</html>`;

  const mailOptions = {
    from: config.emailFrom,
    to: candidateEmail,
    subject,
    text: plainText,
    html,
  };

  const currentTransporter = await getTransporter();
  let info = null;
  let deliveryStatus = "sent";
  let previewUrl = null;

  try {
    info = await currentTransporter.sendMail(mailOptions);
    if (nodemailer.getTestMessageUrl && info) {
      previewUrl = nodemailer.getTestMessageUrl(info) || null;
    }
  } catch (err) {
    console.error("[Email Service] Candidate selection email delivery notice:", err.message);
    deliveryStatus = "logged";
  }

  const mailRecord = {
    id: `mail-sel-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    to: candidateEmail,
    recipientName: candidateName,
    role: "candidate",
    subject,
    bodyText: plainText,
    bodyHtml: html,
    previewUrl,
    messageId: info?.messageId || `msg-${Date.now()}`,
    status: deliveryStatus,
    sentAt: new Date().toISOString(),
    isRealSmtp,
  };

  try {
    await db.collection("sent_emails").doc(mailRecord.id).set(mailRecord);
  } catch (err) {
    console.warn("[Email Service] Failed to record selection email:", err.message);
  }

  console.log("\n========================================================================");
  console.log(`✉️ [CANDIDATE SELECTION EMAIL DISPATCHED]`);
  console.log(`To:            ${candidateName} <${candidateEmail}>`);
  console.log(`Job:           ${jobTitle} at ${company}`);
  console.log(`Subject:       ${subject}`);
  console.log(`Transport:     ${isRealSmtp ? "Live SMTP" : "Ethereal / Simulated"}`);
  console.log(`Status:        ${deliveryStatus.toUpperCase()}`);
  if (previewUrl) console.log(`Preview:       ${previewUrl}`);
  console.log("========================================================================\n");

  return mailRecord;
}

/**
 * Dispatch Password Reset Notification Email
 */
export async function sendPasswordResetNotificationEmail({
  email,
  displayName,
  role,
  department = "General",
  resetCode = "",
}) {
  if (!email) {
    throw new Error("Recipient email address is required for password reset");
  }

  const roleTitle = role === "admin" ? "Administrator" : role === "alumni" ? "Alumni" : "Student";
  const subject = `Password Reset Request - VSITR Alumni Portal (${roleTitle})`;
  const portalUrl = config.clientOrigin || "http://localhost:3000";

  const plainText = `Dear ${displayName || "Member"},

We received a request to reset your password for your VSITR Alumni Portal account (${roleTitle} - ${department}).

Your temporary verification code: ${resetCode}

To complete your password reset:
1. Return to the portal at ${portalUrl}
2. Use the password reset verification with your registered details
3. Create your new secure password.

If you did not request a password reset, please ignore this email or notify the portal administrator.

Best regards,
VSITR Alumni Portal Security Team`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; margin: 0; padding: 24px; color: #1e293b; }
    .card { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); overflow: hidden; }
    .header { background: #0f172a; padding: 28px 24px; color: #ffffff; text-align: center; }
    .content { padding: 32px 24px; }
    .code-box { background: #f1f5f9; border: 1px dashed #cbd5e1; border-radius: 12px; padding: 16px; text-align: center; margin: 20px 0; font-family: monospace; font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #0284c7; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; background: #e0f2fe; color: #0369a1; margin-bottom: 8px; }
    .footer { padding: 20px 24px; background: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; text-align: center; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1 style="margin: 0; font-size: 20px; font-weight: 700;">VSITR Alumni Portal</h1>
      <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.85;">Password Reset Request</p>
    </div>
    <div class="content">
      <span class="badge">${roleTitle} • ${department}</span>
      <h2 style="margin: 0 0 12px; font-size: 18px; color: #0f172a;">Hello, ${displayName || "Member"}</h2>
      <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #475569;">
        We received a request to reset the password for your account associated with <strong>${email}</strong>.
      </p>
      
      <p style="margin: 0 0 8px; font-size: 13px; font-weight: 600; color: #334155;">Your verification security PIN:</p>
      <div class="code-box">${resetCode}</div>

      <p style="margin: 16px 0 0; font-size: 13px; line-height: 1.5; color: #64748b;">
        Please return to the login screen and enter this PIN along with your new password to finish updating your credentials.
      </p>
    </div>
    <div class="footer">
      <p style="margin: 0 0 4px;">VSITR Information Technology Services</p>
      <p style="margin: 0;">If you did not request this change, you can safely ignore this email.</p>
    </div>
  </div>
</body>
</html>`;

  const currentTransporter = await getTransporter();
  let info = null;
  let deliveryStatus = "sent";
  let previewUrl = null;

  try {
    info = await currentTransporter.sendMail({
      from: config.emailFrom,
      to: email,
      subject,
      text: plainText,
      html,
    });
    if (nodemailer.getTestMessageUrl && info) {
      previewUrl = nodemailer.getTestMessageUrl(info) || null;
    }
  } catch (err) {
    console.error("[Email Service] Password reset email notice:", err.message);
    deliveryStatus = "logged";
  }

  const mailRecord = {
    id: `mail-reset-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    to: email,
    recipientName: displayName || "Member",
    role,
    subject,
    bodyText: plainText,
    bodyHtml: html,
    previewUrl,
    messageId: info?.messageId || `msg-${Date.now()}`,
    status: deliveryStatus,
    sentAt: new Date().toISOString(),
    isRealSmtp,
  };

  try {
    await db.collection("sent_emails").doc(mailRecord.id).set(mailRecord);
  } catch (err) {}

  console.log("\n========================================================================");
  console.log(`🔑 [PASSWORD RESET EMAIL DISPATCHED]`);
  console.log(`To:            ${displayName} <${email}>`);
  console.log(`Role:          ${roleTitle} (${department})`);
  console.log(`Security Code: ${resetCode}`);
  console.log(`Status:        ${deliveryStatus.toUpperCase()}`);
  if (previewUrl) console.log(`Preview:       ${previewUrl}`);
  console.log("========================================================================\n");

  return mailRecord;
}
