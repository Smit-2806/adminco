import { db } from "../config/db.js";
import { sendApprovalEmail } from "../services/emailService.js";
import {
  validatePhoneNumber,
  validateEmail,
  validateFullName,
  validateEnrollmentNo,
  validatePassword,
} from "../utils/validation.js";

// GET /api/registration-requests
export async function getRegistrationRequests(req, res) {
  try {
    const snapshot = await db.collection("registration_requests").get();
    let requests = [];

    if (snapshot && typeof snapshot.forEach === "function") {
      snapshot.forEach((doc) => {
        requests.push({ id: doc.id, ...doc.data() });
      });
    } else if (snapshot && Array.isArray(snapshot.docs)) {
      snapshot.docs.forEach((doc) => {
        requests.push({ id: doc.id, ...doc.data() });
      });
    } else if (Array.isArray(snapshot)) {
      requests = snapshot;
    }

    // Only return pending requests awaiting admin review
    requests = requests.filter((r) => r.status === "pending");

    // Deduplicate by email and role to ensure no duplicate cards appear
    const uniqueMap = new Map();
    requests.forEach((r) => {
      const emailKey = (r.email || "").toLowerCase().trim();
      const roleKey = r.role || "student";
      const key = `${emailKey}_${roleKey}`;
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, r);
      } else {
        // Keep the one with newer createdAt
        const existing = uniqueMap.get(key);
        if (new Date(r.createdAt || 0).getTime() > new Date(existing.createdAt || 0).getTime()) {
          uniqueMap.set(key, r);
        }
      }
    });
    requests = Array.from(uniqueMap.values());

    // Sort newest first
    requests.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

    res.json({
      success: true,
      data: requests,
      count: requests.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch registration requests",
      error: error.message,
    });
  }
}

// POST /api/registration-requests
export async function createRegistrationRequest(req, res) {
  try {
    const {
      role,
      fullName,
      email,
      password,
      department,
      classYear,
      company,
      jobRole,
      bio,
      phoneNumber,
      phone,
      enrollmentNo,
      enrollmentNumber,
      id: incomingId,
    } = req.body;

    // Strict Validations
    const nameCheck = validateFullName(fullName, true);
    if (!nameCheck.isValid) {
      return res.status(400).json({ success: false, message: nameCheck.message });
    }

    const emailCheck = validateEmail(email, true);
    if (!emailCheck.isValid) {
      return res.status(400).json({ success: false, message: emailCheck.message });
    }

    const phoneRaw = phoneNumber || phone || "";
    const phoneCheck = validatePhoneNumber(phoneRaw, true);
    if (!phoneCheck.isValid) {
      return res.status(400).json({ success: false, message: phoneCheck.message });
    }

    const enrollmentRaw = enrollmentNo || enrollmentNumber || "";
    const enrollmentCheck = validateEnrollmentNo(enrollmentRaw, true);
    if (!enrollmentCheck.isValid) {
      return res.status(400).json({ success: false, message: enrollmentCheck.message });
    }

    if (password) {
      const passCheck = validatePassword(password, 6);
      if (!passCheck.isValid) {
        return res.status(400).json({ success: false, message: passCheck.message });
      }
    }

    if (role !== "student" && role !== "alumni") {
      return res.status(400).json({
        success: false,
        message: "Role must be either 'student' or 'alumni'. Administrator accounts cannot register here.",
      });
    }

    if (role === "alumni" && (!company || !company.trim())) {
      return res.status(400).json({
        success: false,
        message: "Current company or organization is required for alumni verification.",
      });
    }

    const cleanEmail = emailCheck.clean;
    const cleanPhone = phoneCheck.clean;
    const cleanEnrollment = enrollmentCheck.clean;

    // Check if user is already registered in users collection
    const usersSnapshot = await db.collection("users").get();
    let existingUser = false;
    if (usersSnapshot && typeof usersSnapshot.forEach === "function") {
      usersSnapshot.forEach((doc) => {
        const u = doc.data();
        if (u.email && u.email.toLowerCase() === cleanEmail) {
          existingUser = true;
        }
      });
    }

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An active account with this email address already exists. Please sign in.",
      });
    }

    // Check if there is already a pending request for this email
    const reqSnapshot = await db.collection("registration_requests").get();
    let existingPendingDocId = null;
    if (reqSnapshot && typeof reqSnapshot.forEach === "function") {
      reqSnapshot.forEach((doc) => {
        const r = doc.data();
        if (r.email && r.email.toLowerCase() === cleanEmail && r.status === "pending") {
          existingPendingDocId = doc.id;
        }
      });
    }

    const id = existingPendingDocId || incomingId || `req-${Date.now()}`;
    const newRequest = {
      id,
      role: role === "alumni" ? "alumni" : "student",
      fullName: fullName.trim(),
      email: cleanEmail,
      password: password || "",
      department: department?.trim() || "Computer Science",
      classYear: classYear?.trim() || "",
      company: company?.trim() || "",
      jobRole: jobRole?.trim() || "",
      phoneNumber: cleanPhone,
      enrollmentNo: cleanEnrollment,
      bio: bio?.trim() || "",
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    await db.collection("registration_requests").doc(id).set(newRequest);

    res.status(201).json({
      success: true,
      message: "Registration request submitted successfully and is pending administrator review",
      data: newRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to submit registration request",
      error: error.message,
    });
  }
}

// PATCH /api/registration-requests/:id/status
export async function updateRegistrationRequestStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be 'pending', 'approved', or 'rejected'",
      });
    }

    const docRef = db.collection("registration_requests").doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: "Registration request not found",
      });
    }

    const existing = doc.data() || {};
    if (existing.status === "approved" || existing.status === "rejected") {
      return res.status(400).json({
        success: false,
        message: `This registration request was already ${existing.status}. Review decisions are one-time and final.`,
      });
    }

    // Remove request from pending queue immediately
    await docRef.delete();

    // Also purge ANY other duplicate pending requests with the same email
    if (existing.email) {
      const cleanEmail = existing.email.toLowerCase();
      try {
        const allPendingSnap = await db.collection("registration_requests").get();
        if (allPendingSnap && typeof allPendingSnap.forEach === "function") {
          allPendingSnap.forEach(async (d) => {
            const data = d.data();
            if (data && data.email && data.email.toLowerCase() === cleanEmail && d.id !== id) {
              await db.collection("registration_requests").doc(d.id).delete();
            }
          });
        }
      } catch (cleanErr) {}
    }

    // If approved, create official user in database and send acceptance email
    let emailResult = null;
    if (status === "approved" && existing.email) {
      const cleanEmail = existing.email.toLowerCase();

      // Check if user already exists with this email in users collection to avoid creating duplicates
      const usersSnap = await db.collection("users").get();
      let targetUid = null;
      if (usersSnap && typeof usersSnap.forEach === "function") {
        usersSnap.forEach((d) => {
          const u = d.data();
          if (u && u.email && u.email.toLowerCase() === cleanEmail) {
            targetUid = d.id;
          }
        });
      }
      const newUid = targetUid || `usr-${Date.now()}`;

      const newUser = {
        uid: newUid,
        email: cleanEmail,
        displayName: existing.fullName || cleanEmail.split("@")[0],
        role: existing.role || "student",
        department: existing.department || "",
        classYear: existing.classYear || "",
        company: existing.company || "",
        jobRole: existing.jobRole || "",
        phoneNumber: existing.phoneNumber || "",
        enrollmentNo: existing.enrollmentNo || "",
        bio: existing.bio || (existing.role === "student" ? "Enrolled Student" : "Proud Alumnus"),
        photoURL: "",
        password: existing.password || "123456",
        currentPassword: existing.password || "123456",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await db.collection("users").doc(newUid).set(newUser);

      if (existing.role === "alumni") {
        try {
          // Check if an entry with this email already exists in alumni collection
          const alumniSnap = await db.collection("alumni").get();
          let existingAlumniId = null;
          if (alumniSnap && typeof alumniSnap.forEach === "function") {
            alumniSnap.forEach((d) => {
              const a = d.data();
              if (a && a.email && a.email.toLowerCase() === cleanEmail) {
                existingAlumniId = d.id;
              }
            });
          }
          const targetAlumniId = existingAlumniId || newUid;

          await db.collection("alumni").doc(targetAlumniId).set({
            id: targetAlumniId,
            name: existing.fullName,
            email: cleanEmail,
            classYear: existing.classYear || "Alumni",
            department: existing.department || "General",
            company: existing.company || "Alumni Community",
            role: existing.jobRole || (existing.company ? "Member" : "Alumni Member"),
            phoneNumber: existing.phoneNumber || "",
            enrollmentNo: existing.enrollmentNo || "",
            skills: ["Alumni Community", "Networking"],
            avatarUrl: "",
            isVerified: true,
            isMentor: true,
            createdAt: new Date().toISOString(),
          });
        } catch (alumniErr) {}
      }

      try {
        emailResult = await sendApprovalEmail({
          fullName: existing.fullName,
          email: existing.email,
          role: existing.role,
          department: existing.department,
          classYear: existing.classYear,
          company: existing.company,
          phoneNumber: existing.phoneNumber,
          enrollmentNo: existing.enrollmentNo,
        });
      } catch (mailErr) {
        console.warn("[Registration Controller] Approval email delivery notice:", mailErr.message);
      }
    }

    res.json({
      success: true,
      message: `Registration request ${status} and removed from queue`,
      data: {
        id,
        ...existing,
        status,
        emailDispatched: !!emailResult,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update registration request status",
      error: error.message,
    });
  }
}

// DELETE /api/registration-requests/:id
export async function deleteRegistrationRequest(req, res) {
  try {
    const { id } = req.params;
    await db.collection("registration_requests").doc(id).delete();
    res.json({
      success: true,
      message: "Registration request deleted successfully",
      id,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete registration request",
      error: error.message,
    });
  }
}
