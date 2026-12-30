import { sendApprovalEmail, getSentEmails } from "../services/emailService.js";

/**
 * POST /api/mail/send-approval
 * Send approval email to student or alumni upon acceptance of signup request
 */
export async function sendApprovalEmailController(req, res) {
  try {
    const { fullName, email, role, department, classYear, company, phoneNumber, phone, enrollmentNo, enrollmentNumber, loginUrl } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required to send approval notification",
      });
    }

    const mailRecord = await sendApprovalEmail({
      fullName: fullName || email.split("@")[0],
      email: email.trim().toLowerCase(),
      role: role === "alumni" ? "alumni" : "student",
      department,
      classYear,
      company,
      phoneNumber: phoneNumber || phone || "",
      enrollmentNo: enrollmentNo || enrollmentNumber || "",
      loginUrl,
    });

    res.status(200).json({
      success: true,
      message: `Approval email sent successfully to ${email}`,
      data: mailRecord,
    });
  } catch (error) {
    console.error("Failed to send approval email:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send approval email",
      error: error.message,
    });
  }
}

/**
 * GET /api/mail/sent
 * Retrieve history of sent emails
 */
export async function getSentEmailsController(req, res) {
  try {
    const emails = await getSentEmails();
    res.status(200).json({
      success: true,
      count: emails.length,
      data: emails,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve sent emails history",
      error: error.message,
    });
  }
}
