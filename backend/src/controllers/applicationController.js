import { db } from "../config/db.js";
import { sendSelectionEmail } from "../services/emailService.js";

export async function getApplications(req, res) {
  try {
    const { applicantId, applicantEmail, posterId, posterEmail, jobId, role, isAdmin } = req.query;
    const snapshot = await db.collection("applications").get();
    let applications = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    if (applicantId || applicantEmail) {
      applications = applications.filter((app) => {
        const matchId = applicantId && app.applicantId === applicantId;
        const matchEmail =
          applicantEmail &&
          app.applicantEmail?.toLowerCase() === applicantEmail.toLowerCase();
        return matchId || matchEmail;
      });
    }

    if (posterId || posterEmail) {
      // Find all jobs that this poster created so we include applications matching those jobs
      const posterJobIds = new Set();
      try {
        const jobsSnapshot = await db.collection("jobs").get();
        jobsSnapshot.docs.forEach((doc) => {
          const j = doc.data();
          if (
            (posterId && j.postedBy === posterId) ||
            (posterEmail && j.postedByEmail?.toLowerCase() === posterEmail.toLowerCase())
          ) {
            posterJobIds.add(doc.id);
            if (j.id) posterJobIds.add(j.id);
          }
        });
      } catch (e) {}

      applications = applications.filter((app) => {
        const matchId = posterId && app.posterId === posterId;
        const matchEmail =
          posterEmail &&
          app.posterEmail?.toLowerCase() === posterEmail.toLowerCase();
        const matchJob = app.jobId && posterJobIds.has(app.jobId);
        return matchId || matchEmail || matchJob;
      });
    }

    // Ensure resumeUrl is populated if resumeName is present
    const host = req.get("host") || "localhost:5000";
    const protocol = req.protocol || "http";
    applications = applications.map((app) => {
      if (!app.resumeUrl && app.resumeName) {
        return {
          ...app,
          resumeUrl: `${protocol}://${host}/uploads/${encodeURIComponent(app.resumeName)}`,
        };
      }
      return app;
    });

    if (jobId) {
      applications = applications.filter((app) => app.jobId === jobId);
    }

    res.json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch applications",
      error: error.message,
    });
  }
}

// POST /api/applications
export async function createApplication(req, res) {
  try {
    const {
      jobId,
      jobTitle,
      company,
      posterId,
      posterEmail,
      applicantId,
      applicantName,
      applicantEmail,
      applicantRole,
      resumeName,
      resumeUrl,
      coverLetter,
      appliedDate,
    } = req.body;

    if (!jobId || !applicantId || !resumeName) {
      return res.status(400).json({
        success: false,
        message: "Job ID, applicant information, and resume are required",
      });
    }

    // Administrators are strictly disallowed from applying for jobs
    if (
      applicantRole === "admin" ||
      ["admin@alumniportal.com", "admin@gmail.com"].includes(applicantEmail?.toLowerCase())
    ) {
      return res.status(403).json({
        success: false,
        message: "Administrators cannot apply for job openings.",
      });
    }

    // Auto-resolve poster info from job if missing
    let resolvedPosterId = posterId || "";
    let resolvedPosterEmail = posterEmail || "";
    if (!resolvedPosterId || !resolvedPosterEmail) {
      try {
        const jobDoc = await db.collection("jobs").doc(jobId).get();
        if (jobDoc.exists) {
          const jData = jobDoc.data();
          if (!resolvedPosterId && jData.postedBy) resolvedPosterId = jData.postedBy;
          if (!resolvedPosterEmail && jData.postedByEmail) resolvedPosterEmail = jData.postedByEmail;
        }
      } catch (e) {}
    }

    const appId = req.body.id || `app-${Date.now()}`;
    const newApp = {
      id: appId,
      jobId,
      jobTitle: jobTitle || "Role",
      company: company || "Company",
      posterId: resolvedPosterId,
      posterEmail: resolvedPosterEmail,
      applicantId,
      applicantName: applicantName || "Candidate",
      applicantEmail: applicantEmail || "",
      applicantRole: applicantRole || "student",
      resumeName,
      resumeUrl: resumeUrl || "",
      coverLetter: coverLetter || "",
      appliedDate: appliedDate || new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      status: req.body.status || "Under Review",
      createdAt: new Date().toISOString(),
    };

    await db.collection("applications").doc(appId).set(newApp);

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: newApp,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to submit application",
      error: error.message,
    });
  }
}

// PATCH /api/applications/:id/status
export async function updateApplicationStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["Under Review", "Selected", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be 'Under Review', 'Selected', or 'Rejected'",
      });
    }

    const appRef = db.collection("applications").doc(id);
    const doc = await appRef.get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const existingData = (typeof doc.data === "function" ? doc.data() : doc.data) || {};
    if (existingData.status === "Selected" || existingData.status === "Rejected") {
      return res.status(400).json({
        success: false,
        message: `This candidate application has already been ${existingData.status}. Review decisions are one-time and final.`,
      });
    }

    if (typeof appRef.update === "function") {
      await appRef.update({
        status,
        updatedAt: new Date().toISOString(),
      });
    } else {
      await appRef.set(
        {
          status,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    }

    // Automatically send Selection notification email to candidate
    let emailResult = null;
    if (status === "Selected" && existingData.applicantEmail) {
      try {
        emailResult = await sendSelectionEmail({
          candidateName: existingData.applicantName || "Candidate",
          candidateEmail: existingData.applicantEmail,
          jobTitle: existingData.jobTitle || "Job Role",
          company: existingData.company || "Company",
          posterName: req.body.posterName || existingData.posterName || "",
          posterEmail: req.body.posterEmail || existingData.posterEmail || "",
        });
      } catch (mailErr) {
        console.error("Notice: Candidate selection email dispatch notice:", mailErr.message);
      }
    }

    res.json({
      success: true,
      message: `Application marked as ${status}${emailResult ? " and selection email dispatched to candidate" : ""}`,
      data: { id, status },
      emailDispatched: !!emailResult,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update application status",
      error: error.message,
    });
  }
}

// DELETE /api/applications/:id
export async function deleteApplication(req, res) {
  try {
    const { id } = req.params;
    await db.collection("applications").doc(id).delete();

    res.json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete application",
      error: error.message,
    });
  }
}
