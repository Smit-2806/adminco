import { Job, EventItem, Alumni, Application, RegistrationRequest } from "@/data/mockData";
import {
  getJobsFromFirestore,
  addJobToFirestore,
  deleteJobFromFirestore,
  getEventsFromFirestore,
  addEventToFirestore,
  getAlumniFromFirestore,
  addAlumniToFirestore,
  saveUserProfile,
  getUserProfile,
  getAllUsersFromFirestore,
  deleteUserFromFirestore,
  adminRegisterMember,
  adminUpdateMemberPassword,
  adminSendPasswordResetEmail,
  addApplicationToFirestore,
  getApplicationsFromFirestore,
  getApplicationsForApplicantFromFirestore,
  getApplicationsForPosterFromFirestore,
  updateApplicationStatusInFirestore,
  createRegistrationRequestInFirestore,
  getRegistrationRequestsFromFirestore,
  updateRegistrationRequestInFirestore,
  UserProfileData,
} from "./firestore";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/**
 * Fetch jobs: queries Cloud Firestore directly, with backend API fallback
 */
export async function fetchJobs(): Promise<Job[]> {
  try {
    const firestoreJobs = await getJobsFromFirestore();
    if (firestoreJobs && firestoreJobs.length > 0) {
      return firestoreJobs;
    }
    // Fallback to backend REST API if Firestore is empty or loading
    const res = await fetch(`${API_BASE_URL}/jobs`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json.data && json.data.length > 0) return json.data;
    }
    return firestoreJobs;
  } catch (err) {
    try {
      const res = await fetch(`${API_BASE_URL}/jobs`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        return json.data || [];
      }
    } catch (e) {}
    return [];
  }
}

/**
 * Create a job: persists DIRECTLY to Cloud Firestore and syncs to backend API
 */
export async function createJobViaApi(jobData: Omit<Job, "id">): Promise<Job> {
  let createdJob: Job | null = null;
  try {
    // 1. Direct write to Cloud Firestore
    createdJob = await addJobToFirestore(jobData);
  } catch (firestoreErr) {
    console.warn("Direct Firestore job write notice:", firestoreErr);
  }

  // 2. Sync to Backend REST API in background
  try {
    const res = await fetch(`${API_BASE_URL}/jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(jobData),
    });
    if (res.ok) {
      const json = await res.json();
      if (!createdJob) createdJob = json.data;
    }
  } catch (backendErr) {
    // Backend sync is secondary
  }

  if (createdJob) return createdJob;
  return { id: `job-${Date.now()}`, ...jobData };
}

/**
 * Delete a job listing from Cloud Firestore and Backend REST API
 */
export async function deleteJobViaApi(jobId: string): Promise<void> {
  try {
    await deleteJobFromFirestore(jobId);
  } catch (err) {
    console.warn("Direct Firestore job delete notice:", err);
  }

  try {
    await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
      method: "DELETE",
    });
  } catch (backendErr) {
    // Backend sync is secondary
  }
}

/**
 * Fetch events: queries Cloud Firestore directly, with backend API fallback
 */
export async function fetchEvents(): Promise<EventItem[]> {
  try {
    const firestoreEvents = await getEventsFromFirestore();
    if (firestoreEvents && firestoreEvents.length > 0) {
      return firestoreEvents;
    }
    const res = await fetch(`${API_BASE_URL}/events`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json.data && json.data.length > 0) return json.data;
    }
    return firestoreEvents;
  } catch (err) {
    try {
      const res = await fetch(`${API_BASE_URL}/events`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        return json.data || [];
      }
    } catch (e) {}
    return [];
  }
}

/**
 * Create an event: persists DIRECTLY to Cloud Firestore and syncs to backend API
 */
export async function createEventViaApi(eventData: Omit<EventItem, "id">): Promise<EventItem> {
  let createdEvent: EventItem | null = null;
  try {
    // 1. Direct write to Cloud Firestore
    createdEvent = await addEventToFirestore(eventData);
  } catch (firestoreErr) {
    console.warn("Direct Firestore event write notice:", firestoreErr);
  }

  // 2. Sync to Backend REST API
  try {
    const res = await fetch(`${API_BASE_URL}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventData),
    });
    if (res.ok) {
      const json = await res.json();
      if (!createdEvent) createdEvent = json.data;
    }
  } catch (backendErr) {
    // Backend sync is secondary
  }

  if (createdEvent) return createdEvent;
  return { id: `event-${Date.now()}`, ...eventData };
}

/**
 * Fetch alumni: queries Cloud Firestore and backend REST API, merging registered alumni members
 */
export async function fetchAlumni(): Promise<Alumni[]> {
  const alumniByEmail = new Map<string, Alumni>();

  const addAlumnus = (a: Alumni) => {
    if (!a) return;
    const key = (a.email || a.id).toLowerCase().trim();
    if (!alumniByEmail.has(key)) {
      alumniByEmail.set(key, a);
    } else {
      const existing = alumniByEmail.get(key)!;
      alumniByEmail.set(key, { ...existing, ...a, id: existing.id });
    }
  };

  // 1. Fetch from Firestore (queries alumni collection + registered alumni users)
  try {
    const firestoreAlumni = await getAlumniFromFirestore();
    firestoreAlumni.forEach(addAlumnus);
  } catch (err) {}

  // 2. Fetch from Backend /api/alumni
  try {
    const res = await fetch(`${API_BASE_URL}/alumni`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.data)) {
        json.data.forEach(addAlumnus);
      }
    }
  } catch (e) {}

  // 3. Fallback: also ensure any user with role === "alumni" from /api/users is included
  try {
    const usersRes = await fetch(`${API_BASE_URL}/users`, { cache: "no-store" });
    if (usersRes.ok) {
      const json = await usersRes.json();
      if (Array.isArray(json.data)) {
        json.data
          .filter((u: any) => u.role === "alumni")
          .forEach((u: any) => {
            const uid = u.uid || u.id;
            const key = (u.email || uid).toLowerCase().trim();
            if (!alumniByEmail.has(key)) {
              addAlumnus({
                id: uid,
                name: u.displayName || u.email?.split("@")[0] || "Alumni Member",
                email: u.email,
                classYear: u.classYear || "Alumni",
                department: u.department || "General",
                company: u.company || "Alumni Community",
                role: u.jobRole || (u.company ? "Member" : "Alumni Member"),
                skills: ["Alumni Community", "Networking"],
                avatarUrl: u.photoURL || "",
                isVerified: true,
                isMentor: true,
                createdAt: u.createdAt,
              });
            }
          });
      }
    }
  } catch (e) {}

  return Array.from(alumniByEmail.values());
}

/**
 * Create alumni: persists DIRECTLY to Cloud Firestore and syncs to backend API
 */
export async function createAlumniViaApi(alumniData: Omit<Alumni, "id">): Promise<Alumni> {
  let createdAlumnus: Alumni | null = null;
  try {
    // 1. Direct write to Cloud Firestore
    createdAlumnus = await addAlumniToFirestore(alumniData);
  } catch (firestoreErr) {
    console.warn("Direct Firestore alumni write notice:", firestoreErr);
  }

  // 2. Sync to Backend REST API
  try {
    const res = await fetch(`${API_BASE_URL}/alumni`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(alumniData),
    });
    if (res.ok) {
      const json = await res.json();
      if (!createdAlumnus) createdAlumnus = json.data;
    }
  } catch (backendErr) {
    // Backend sync is secondary
  }

  if (createdAlumnus) return createdAlumnus;
  return { id: `alumni-${Date.now()}`, ...alumniData };
}

/**
 * Save user profile: persists DIRECTLY to Cloud Firestore and syncs to backend
 */
export async function saveProfileToBackend(userProfile: Partial<UserProfileData> & { uid: string }) {
  try {
    await saveUserProfile(userProfile);
  } catch (e) {
    console.warn("Direct Firestore profile save notice:", e);
  }
  try {
    const res = await fetch(`${API_BASE_URL}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userProfile),
    });
    if (res.ok) return await res.json();
  } catch (err) {
    // Non-fatal
  }
}

/**
 * Fetch user profile: queries Cloud Firestore directly, with backend API fallback
 */
export async function fetchProfileFromBackend(uid: string): Promise<UserProfileData | null> {
  try {
    const firestoreProfile = await getUserProfile(uid);
    if (firestoreProfile) return firestoreProfile;
  } catch (e) {}
  try {
    const res = await fetch(`${API_BASE_URL}/users/${uid}`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      return json.data;
    }
  } catch (err) {}
  return null;
}

/**
 * Backend Auth: Register user via REST API
 */
export async function apiRegister(payload: {
  email: string;
  password: string;
  displayName: string;
  role?: string;
  department?: string;
  classYear?: string;
}) {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return await res.json();
}

/**
 * Backend Auth: Login user via REST API
 */
export async function apiLogin(payload: { email: string; password: string }) {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return await res.json();
}

/**
 * Backend Auth: Verify token via REST API
 */
export async function apiVerifyToken(token: string) {
  const res = await fetch(`${API_BASE_URL}/auth/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  return await res.json();
}

/**
 * Fetch all enrolled students and alumni
 */
export async function fetchAllUsers(): Promise<UserProfileData[]> {
  const usersMap = new Map<string, UserProfileData>();

  const addUser = (u: UserProfileData) => {
    if (!u) return;
    const key = (u.email || u.uid).toLowerCase().trim();
    if (!usersMap.has(key)) {
      usersMap.set(key, u);
    } else {
      const existing = usersMap.get(key)!;
      usersMap.set(key, {
        ...existing,
        ...u,
        displayName: u.displayName || existing.displayName || "",
        phoneNumber: u.phoneNumber || existing.phoneNumber || "",
        enrollmentNo: u.enrollmentNo || existing.enrollmentNo || "",
        department: u.department || existing.department || "",
        classYear: u.classYear || existing.classYear || "",
        company: u.company || existing.company || "",
        bio: u.bio || existing.bio || "",
        photoURL: u.photoURL || existing.photoURL || "",
        role: existing.role || u.role || "student",
        uid: existing.uid,
      });
    }
  };

  try {
    const firestoreUsers = await getAllUsersFromFirestore();
    firestoreUsers.forEach(addUser);
  } catch (err) {}

  try {
    const res = await fetch(`${API_BASE_URL}/users`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.data)) {
        json.data.forEach(addUser);
      }
    }
  } catch (e) {}

  return Array.from(usersMap.values());
}

/**
 * Admin: Enroll/Sign up student or alumnus
 */
export async function adminEnrollMember(params: {
  email: string;
  password: string;
  displayName: string;
  role: "student" | "alumni";
  department?: string;
  classYear?: string;
  company?: string;
  phoneNumber?: string;
  enrollmentNo?: string;
  bio?: string;
}): Promise<UserProfileData> {
  const profile = await adminRegisterMember(params);
  // Replicate to backend
  try {
    await fetch(`${API_BASE_URL}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
  } catch (e) {}
  return profile;
}

/**
 * Admin: Update student or alumnus profile
 */
export async function updateUserViaApi(
  uid: string,
  updatedData: Partial<UserProfileData>
): Promise<void> {
  await saveUserProfile({ uid, ...updatedData });
  try {
    await fetch(`${API_BASE_URL}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid, ...updatedData }),
    });
  } catch (e) {}
}

/**
 * Admin: Delete a student or alumnus account
 */
export async function deleteUserViaApi(uid: string): Promise<void> {
  await deleteUserFromFirestore(uid);
  try {
    await fetch(`${API_BASE_URL}/users/${uid}`, {
      method: "DELETE",
    });
  } catch (e) {}
}

/**
 * Admin: Update/Reset a member's password
 */
export async function adminChangePassword(params: {
  email: string;
  uid: string;
  newPassword: string;
  currentPassword?: string;
}): Promise<void> {
  await adminUpdateMemberPassword(params);
  try {
    await fetch(`${API_BASE_URL}/users/${params.uid}/password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPassword: params.newPassword }),
    });
  } catch (e) {}
}

/**
 * Admin: Send password reset link to member's email
 */
export async function adminSendResetEmail(email: string): Promise<void> {
  await adminSendPasswordResetEmail(email);
}

// ==========================================
// JOB APPLICATIONS API
// ==========================================

/**
 * Submit a Job Application: saves directly to Firestore and syncs with backend
 */
export async function submitJobApplicationViaApi(
  appData: Omit<Application, "id">
): Promise<Application> {
  const appId = `app-${Date.now()}`;
  const fullApp: Application = {
    id: appId,
    ...appData,
  };

  // 1. Direct write to Firestore
  try {
    await addApplicationToFirestore(fullApp);
  } catch (err) {
    console.warn("Direct Firestore application write notice:", err);
  }

  // 2. Sync with Backend REST API
  try {
    const res = await fetch(`${API_BASE_URL}/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fullApp),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.data?.id) fullApp.id = json.data.id;
    }
  } catch (e) {}

  return fullApp;
}

/**
 * Fetch all applications submitted by a specific applicant
 */
export async function fetchApplicationsForApplicant(
  applicantId: string,
  applicantEmail?: string
): Promise<Application[]> {
  const appsMap = new Map<string, Application>();

  // 1. Fetch from Backend REST API
  try {
    const params = new URLSearchParams();
    if (applicantId) params.append("applicantId", applicantId);
    if (applicantEmail) params.append("applicantEmail", applicantEmail);

    const res = await fetch(`${API_BASE_URL}/applications?${params.toString()}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.data)) {
        json.data.forEach((app: Application) => appsMap.set(app.id, app));
      }
    }
  } catch (e) {}

  // 2. Fetch from Firestore
  try {
    const firestoreApps = await getApplicationsForApplicantFromFirestore(
      applicantId,
      applicantEmail
    );
    firestoreApps.forEach((app) => {
      const existing = appsMap.get(app.id);
      // Prioritize decisive status (Selected / Rejected) if there's any lag
      if (!existing || (app.status !== "Under Review" && existing.status === "Under Review")) {
        appsMap.set(app.id, app);
      }
    });
  } catch (err) {}

  return Array.from(appsMap.values());
}

/**
 * Fetch all applications across the portal
 */
export async function fetchAllApplicationsViaApi(): Promise<Application[]> {
  const appsMap = new Map<string, Application>();

  // 1. Fetch from Backend REST API
  try {
    const res = await fetch(`${API_BASE_URL}/applications`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.data)) {
        json.data.forEach((app: Application) => appsMap.set(app.id, app));
      }
    }
  } catch (e) {}

  // 2. Fetch from Firestore
  try {
    const firestoreApps = await getApplicationsFromFirestore();
    firestoreApps.forEach((app) => {
      const existing = appsMap.get(app.id);
      if (!existing || (app.status !== "Under Review" && existing.status === "Under Review")) {
        appsMap.set(app.id, { ...existing, ...app });
      }
    });
  } catch (err) {}

  return Array.from(appsMap.values()).sort(
    (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );
}

/**
 * Fetch all applications received for jobs posted by a specific alumnus or admin
 */
export async function fetchApplicationsForPoster(
  posterId: string,
  posterEmail?: string
): Promise<Application[]> {
  const allApps = await fetchAllApplicationsViaApi();

  const pEmail = (posterEmail || "").toLowerCase();
  return allApps.filter((app) => {
    const matchId = Boolean(posterId && app.posterId === posterId);
    const matchEmail = Boolean(pEmail && app.posterEmail && app.posterEmail.toLowerCase() === pEmail);
    return matchId || matchEmail;
  });
}

/**
 * Upload resume document to backend media storage
 */
export async function uploadResumeFileViaApi(file: File): Promise<{ url: string; name: string }> {
  try {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      body: formData,
    });
    if (res.ok) {
      const json = await res.json();
      if (json.url) {
        return { url: json.url, name: json.originalName || file.name };
      }
    }
  } catch (err) {
    console.warn("Resume upload notice:", err);
  }
  return { url: "", name: file.name };
}

/**
 * Update candidate application review status (Selected, Rejected, Under Review)
 * Automatically dispatches official selection notification email when status is 'Selected'
 */
export async function updateApplicationStatusViaApi(
  applicationId: string,
  status: "Under Review" | "Selected" | "Rejected",
  posterInfo?: { posterName?: string; posterEmail?: string }
): Promise<{ success: boolean; emailDispatched?: boolean }> {
  let emailDispatched = false;

  // 1. Update in Backend REST API (dispatches selection notification email)
  try {
    const res = await fetch(`${API_BASE_URL}/applications/${applicationId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        posterName: posterInfo?.posterName,
        posterEmail: posterInfo?.posterEmail,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      emailDispatched = !!json.emailDispatched;
    }
  } catch (e) {
    console.warn("Backend status update notice:", e);
  }

  // 2. Update in Firestore
  try {
    await updateApplicationStatusInFirestore(applicationId, status);
  } catch (err) {
    console.warn("Firestore application status update notice:", err);
  }

  return { success: true, emailDispatched };
}

/**
 * Upload an image/photo to the backend storage
 * Supports File object (FormData) or base64 dataUrl string
 */
export async function uploadPhotoViaApi(fileOrDataUrl: File | string): Promise<string> {
  try {
    if (typeof fileOrDataUrl === "string") {
      const res = await fetch(`${API_BASE_URL}/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUrl: fileOrDataUrl }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.url) return json.url;
      }
    } else {
      const formData = new FormData();
      formData.append("file", fileOrDataUrl);
      const res = await fetch(`${API_BASE_URL}/upload`, {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        const json = await res.json();
        if (json.url) return json.url;
      }
    }
  } catch (err) {
    console.warn("Upload API notice:", err);
  }

  // Fallback: if string, return as dataUrl
  if (typeof fileOrDataUrl === "string") {
    return fileOrDataUrl;
  }
  return "";
}

// ==========================================
// REGISTRATION REQUESTS API
// ==========================================

const REGISTRATION_REQUESTS_STORAGE_KEY = "alumni_portal_registration_requests";

function getStoredLocalRequests(): RegistrationRequest[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(REGISTRATION_REQUESTS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveStoredLocalRequests(requests: RegistrationRequest[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(REGISTRATION_REQUESTS_STORAGE_KEY, JSON.stringify(requests));
  } catch (e) {}
}

/**
 * Submit student or alumni sign-up request for admin approval
 */
export async function submitRegistrationRequestViaApi(
  data: Omit<RegistrationRequest, "id" | "status" | "createdAt">
): Promise<RegistrationRequest> {
  const id = `req-${Date.now()}`;
  let requestItem: RegistrationRequest = {
    id,
    ...data,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  // 1. Submit to Backend REST API (primary backend store)
  try {
    const res = await fetch(`${API_BASE_URL}/registration-requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestItem),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.data) {
        requestItem = json.data;
      }
    } else {
      const errJson = await res.json().catch(() => null);
      if (errJson?.message) {
        throw new Error(errJson.message);
      }
      throw new Error(`Failed to submit request (HTTP ${res.status})`);
    }
  } catch (backendErr: any) {
    if (backendErr.message && !backendErr.message.includes("Failed to fetch")) {
      throw backendErr;
    }
    console.warn("Backend registration request network notice:", backendErr);
  }

  // 2. Persist single canonical item to local storage cache (deduplicating by email and role)
  try {
    const prev = getStoredLocalRequests();
    const cleanEmail = (requestItem.email || "").toLowerCase().trim();
    const updated = [
      requestItem,
      ...prev.filter(
        (r) =>
          r.id !== requestItem.id &&
          !(
            (r.email || "").toLowerCase().trim() === cleanEmail &&
            r.role === requestItem.role
          )
      ),
    ];
    saveStoredLocalRequests(updated);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("storage"));
    }
  } catch (e) {}

  // 3. Write to Cloud Firestore using the canonical ID
  try {
    await createRegistrationRequestInFirestore(requestItem);
  } catch (err) {
    console.warn("Direct Firestore request write notice:", err);
  }

  return requestItem;
}

/**
 * Fetch all pending and processed registration requests for the admin
 */
export async function fetchRegistrationRequests(): Promise<RegistrationRequest[]> {
  const reqMap = new Map<string, RegistrationRequest>();

  // 1. Immediate local storage cache for instant rendering
  try {
    const local = getStoredLocalRequests();
    local.forEach((r) => {
      if (r && r.id) reqMap.set(r.id, r);
    });
  } catch (e) {}

  // 2. Fetch from Backend REST API
  try {
    const res = await fetch(`${API_BASE_URL}/registration-requests`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.data)) {
        json.data.forEach((r: RegistrationRequest) => {
          if (r && r.id) reqMap.set(r.id, r);
        });
      }
    }
  } catch (err) {
    console.warn("Backend request fetch notice:", err);
  }

  // 3. Fetch from Firestore with timeout so it never hangs
  try {
    const timeoutPromise = new Promise<RegistrationRequest[]>((resolve) =>
      setTimeout(() => resolve([]), 2500)
    );
    const firestoreRequests = await Promise.race([
      getRegistrationRequestsFromFirestore(),
      timeoutPromise,
    ]);
    firestoreRequests.forEach((r) => {
      if (r && r.id) reqMap.set(r.id, r);
    });
  } catch (err) {}

  // Deduplicate by email and role to ensure NO duplicate cards appear
  const uniqueByEmail = new Map<string, RegistrationRequest>();
  reqMap.forEach((r) => {
    if (r.status === "pending") {
      const key = `${(r.email || "").toLowerCase().trim()}_${r.role || "student"}`;
      if (!uniqueByEmail.has(key)) {
        uniqueByEmail.set(key, r);
      } else {
        const existing = uniqueByEmail.get(key)!;
        if (new Date(r.createdAt || 0).getTime() > new Date(existing.createdAt || 0).getTime()) {
          uniqueByEmail.set(key, r);
        }
      }
    }
  });

  const list = Array.from(uniqueByEmail.values());
  list.sort(
    (a, b) =>
      new Date(b.createdAt || b.submittedAt || 0).getTime() -
      new Date(a.createdAt || a.submittedAt || 0).getTime()
  );

  // Synchronize local cache with pending requests only
  saveStoredLocalRequests(list);

  return list;
}

/**
 * Admin review: Accept / Approve (generates real ID/account) or Reject request.
 * Enforces one-time decision rule: once a request is approved or rejected, it is removed from the queue.
 */
export async function reviewRegistrationRequestViaApi(
  request: RegistrationRequest,
  action: "approved" | "rejected"
): Promise<{ user?: UserProfileData; success: boolean }> {
  // One-time decision check
  if (request.status === "approved" || request.status === "rejected") {
    throw new Error(
      `This registration request has already been ${request.status}. Review decisions are one-time and final.`
    );
  }

  let createdUser: UserProfileData | undefined;

  // If approved, generate the official account with ID in Firebase Auth, Firestore, and backend!
  if (action === "approved") {
    createdUser = await adminEnrollMember({
      email: request.email,
      password: request.password || "Member@12345",
      displayName: request.fullName,
      role: request.role,
      department: request.department,
      classYear: request.classYear,
      company: request.company,
      phoneNumber: request.phoneNumber,
      enrollmentNo: request.enrollmentNo,
      bio: request.bio,
    });
  }

  // Remove / update status in Backend API (Backend automatically dispatches the approval email ONCE)
  try {
    await fetch(`${API_BASE_URL}/registration-requests/${request.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: action }),
    });
  } catch (err) {
    console.warn("Backend request status update notice:", err);
  }

  // Update status in Firestore
  try {
    await updateRegistrationRequestInFirestore(request.id, action);
  } catch (err) {
    console.warn("Firestore request status update notice:", err);
  }

  // Immediately remove from local storage cache (and purge any duplicate copies with same email)
  try {
    const list = getStoredLocalRequests();
    const cleanEmail = (request.email || "").toLowerCase().trim();
    const updated = list.filter(
      (r) => r.id !== request.id && (r.email || "").toLowerCase().trim() !== cleanEmail
    );
    saveStoredLocalRequests(updated);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("storage"));
    }
  } catch (e) {}

  return { user: createdUser, success: true };
}

/**
 * Dispatch acceptance notification email to student or alumni via API
 */
export async function sendApprovalNotificationEmailViaApi(payload: {
  fullName: string;
  email: string;
  role: string;
  department?: string;
  classYear?: string;
  company?: string;
  loginUrl?: string;
}): Promise<{ success: boolean; data?: any }> {
  try {
    const res = await fetch(`${API_BASE_URL}/mail/send-approval`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      return { success: true, data };
    }
  } catch (err) {
    console.warn("Mail dispatch notice:", err);
  }
  return { success: false };
}

/**
 * Fetch list of dispatched emails from backend audit log
 */
export async function fetchSentEmailsViaApi(): Promise<any[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/mail/sent`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      return json.data || [];
    }
  } catch (err) {
    console.warn("Failed to fetch sent emails:", err);
  }
  return [];
}

/**
 * Generate a mailto link so admin can also preview or send the approval email directly
 */
export function generateApprovalMailtoLink(request: RegistrationRequest): string {
  const roleTitle = request.role === "alumni" ? "Alumni" : "Student";
  const subject = encodeURIComponent(`Registration Approved - Welcome to VSITR Alumni Portal (${roleTitle})`);
  const portalUrl = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const body = encodeURIComponent(
`Dear ${request.fullName},

Congratulations! Your registration request to join the VSITR Alumni Portal as a ${roleTitle} has been accepted by the administrator.

Your official account ID has been created and you can now log in to the portal using your registered credentials:

- Role: ${roleTitle}
- Registered Email: ${request.email}
- Department: ${request.department || "Computer Science"}
- Login Portal Link: ${portalUrl}

Instructions:
1. Open the portal at ${portalUrl}
2. Select the ${roleTitle} sign-in tab
3. Enter your email and password to log in.

Welcome to our community!

Best regards,
VSITR Alumni Association & Career Placement Cell`
  );

  return `mailto:${encodeURIComponent(request.email)}?subject=${subject}&body=${body}`;
}

/**
 * Generate a direct Gmail web compose link (pre-filled with recipient, subject, and welcome body)
 */
export function generateApprovalGmailWebLink(request: RegistrationRequest): string {
  const roleTitle = request.role === "alumni" ? "Alumni" : "Student";
  const subject = encodeURIComponent(`Registration Approved - Welcome to VSITR Alumni Portal (${roleTitle})`);
  const portalUrl = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const body = encodeURIComponent(
`Dear ${request.fullName},

Congratulations! Your registration request to join the VSITR Alumni Portal as a ${roleTitle} has been accepted by the administrator.

Your official account ID has been created and you can now log in to the portal using your registered credentials:

- Role: ${roleTitle}
- Registered Email: ${request.email}
- Department: ${request.department || "Computer Science"}
- Login Portal Link: ${portalUrl}

Instructions:
1. Open the portal at ${portalUrl}
2. Select the ${roleTitle} sign-in tab
3. Enter your email and password to log in.

Welcome to our community!

Best regards,
VSITR Alumni Association & Career Placement Cell`
  );

  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(request.email)}&su=${subject}&body=${body}`;
}

/**
 * Generate 1-Click Gmail web compose link for job candidate selection
 */
export function generateSelectionGmailWebLink(
  application: Application,
  posterName?: string
): string {
  const subject = encodeURIComponent(
    `Congratulations! You have been Selected for ${application.jobTitle} at ${application.company}`
  );
  const portalUrl = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const body = encodeURIComponent(
`Dear ${application.applicantName},

Congratulations! We are delighted to inform you that your application for the position of "${application.jobTitle}" at ${application.company} has been reviewed and you have been officially SELECTED!

Position Details:
- Role / Title: ${application.jobTitle}
- Company: ${application.company}
${posterName ? `- Reviewed By: ${posterName}\n` : ""}- Application Status: Selected

Next Steps:
Please log in to your portal dashboard at ${portalUrl}/jobs or reply directly to this email regarding upcoming interview, onboarding, or documentation steps.

Best regards,
${posterName || "The Hiring Team"}
VSITR Alumni Association & Career Placement Cell`
  );

  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(application.applicantEmail)}&su=${subject}&body=${body}`;
}

/**
 * Generate mailto link for job candidate selection
 */
export function generateSelectionMailtoLink(
  application: Application,
  posterName?: string
): string {
  const subject = encodeURIComponent(
    `Congratulations! You have been Selected for ${application.jobTitle} at ${application.company}`
  );
  const portalUrl = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const body = encodeURIComponent(
`Dear ${application.applicantName},

Congratulations! We are delighted to inform you that your application for the position of "${application.jobTitle}" at ${application.company} has been reviewed and you have been officially SELECTED!

Position Details:
- Role / Title: ${application.jobTitle}
- Company: ${application.company}
${posterName ? `- Reviewed By: ${posterName}\n` : ""}- Application Status: Selected

Next Steps:
Please log in to your portal dashboard at ${portalUrl}/jobs or reply directly to this email regarding upcoming interview, onboarding, or documentation steps.

Best regards,
${posterName || "The Hiring Team"}
VSITR Alumni Association & Career Placement Cell`
  );

  return `mailto:${encodeURIComponent(application.applicantEmail)}?subject=${subject}&body=${body}`;
}

/**
 * Request password reset instructions via API
 */
export async function requestForgotPasswordViaApi(payload: {
  email: string;
  role?: string;
  department?: string;
}): Promise<{ success: boolean; message: string; resetCode?: string }> {
  const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || `Failed to submit request (HTTP ${res.status})`);
  }
  return data;
}

/**
 * Reset password with verification code or account details via API
 */
export async function resetPasswordViaApi(payload: {
  email: string;
  resetCode?: string;
  newPassword: string;
  confirmPassword: string;
  enrollmentNo?: string;
  phoneNumber?: string;
}): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || `Failed to reset password (HTTP ${res.status})`);
  }
  return data;
}


