"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LayoutWrapper from "@/components/LayoutWrapper";
import { useAuth } from "@/context/AuthContext";
import { UserProfileData } from "@/lib/firestore";
import { RegistrationRequest, Job } from "@/data/mockData";
import {
  fetchAllUsers,
  fetchRegistrationRequests,
  reviewRegistrationRequestViaApi,
  updateUserViaApi,
  deleteUserViaApi,
  adminChangePassword,
  generateApprovalMailtoLink,
  generateApprovalGmailWebLink,
  fetchSentEmailsViaApi,
  createJobViaApi,
  fetchJobs,
  deleteJobViaApi,
} from "@/lib/api";
import {
  sanitizePhoneNumber,
  handlePhoneKeyDown,
  validatePhoneNumber,
  validateFullName,
  sanitizeEnrollmentNo,
} from "@/lib/validation";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, userProfile, loading: authLoading } = useAuth();

  // Post Job Modal state (Admin Direct Job Posting)
  const [isPostJobModalOpen, setIsPostJobModalOpen] = useState(false);
  const [jobTitle, setJobTitle] = useState("");
  const [jobCompany, setJobCompany] = useState("");
  const [jobLocation, setJobLocation] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobType, setJobType] = useState("Full-time");
  const [jobLevel, setJobLevel] = useState("Entry Level");
  const [isPostingJob, setIsPostingJob] = useState(false);

  // Admin Posted Jobs list
  const [adminJobs, setAdminJobs] = useState<Job[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);

  const [members, setMembers] = useState<UserProfileData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<"all" | "student" | "alumni">("all");

  // Notifications / Feedback
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Registration Requests state (Approval Queue Workflow)
  const [requests, setRequests] = useState<RegistrationRequest[]>([]);
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);
  const [processingReqId, setProcessingReqId] = useState<string | null>(null);

  // Email Preview Modal
  const [previewEmailReq, setPreviewEmailReq] = useState<RegistrationRequest | null>(null);

  // Approved Success & Mail Dispatch Modal
  const [approvedSuccessData, setApprovedSuccessData] = useState<{
    request: RegistrationRequest;
    user?: UserProfileData;
    copied?: boolean;
  } | null>(null);

  // Sent Emails Log Modal
  const [sentEmailsList, setSentEmailsList] = useState<any[]>([]);
  const [isSentEmailsModalOpen, setIsSentEmailsModalOpen] = useState(false);
  const [isLoadingSentEmails, setIsLoadingSentEmails] = useState(false);

  const loadSentEmails = async () => {
    setIsLoadingSentEmails(true);
    try {
      const list = await fetchSentEmailsViaApi();
      setSentEmailsList(list);
    } catch (e) {
      console.warn("Failed to load sent emails:", e);
    } finally {
      setIsLoadingSentEmails(false);
    }
  };

  // Edit Modal state (Update)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<UserProfileData | null>(null);
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState<"student" | "alumni">("student");
  const [editDepartment, setEditDepartment] = useState("");
  const [editClassYear, setEditClassYear] = useState("");
  const [editCompany, setEditCompany] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEnrollmentNo, setEditEnrollmentNo] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editNewPassword, setEditNewPassword] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // Password Modal state (Reset/Update password)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordTargetMember, setPasswordTargetMember] = useState<UserProfileData | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [showStoredPassword, setShowStoredPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Delete Confirmation state (Delete)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingMember, setDeletingMember] = useState<UserProfileData | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // One-time review confirmation modal state
  const [confirmModalData, setConfirmModalData] = useState<{
    request: RegistrationRequest;
    action: "approved" | "rejected";
  } | null>(null);

  // Load all members, registration requests, and admin jobs
  const loadData = async () => {
    setIsLoading(true);
    setIsLoadingRequests(true);
    setIsLoadingJobs(true);
    try {
      const [membersData, requestsData, allJobsData] = await Promise.all([
        fetchAllUsers(),
        fetchRegistrationRequests(),
        fetchJobs(),
      ]);
      setMembers(membersData);
      setRequests(requestsData);

      const uid = userProfile?.uid || user?.uid || "";
      const email = (userProfile?.email || user?.email || "").toLowerCase().trim();
      const myAdminJobs = allJobsData.filter(
        (j) =>
          (j.postedBy && j.postedBy === uid) ||
          (j.postedByEmail && j.postedByEmail.toLowerCase().trim() === email) ||
          (j.postedByName && j.postedByName.toLowerCase().includes("admin")) ||
          j.role === "admin" ||
          j.userRole === "admin"
      );
      setAdminJobs(myAdminJobs);
    } catch (err: any) {
      console.error("Failed to load admin data:", err);
      setFeedback({ type: "error", message: "Failed to load records from database." });
    } finally {
      setIsLoading(false);
      setIsLoadingRequests(false);
      setIsLoadingJobs(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user || userProfile?.role !== "admin") {
        router.replace("/");
        return;
      }
      loadData();
    }

    // Keep admin anchored on admin page if browser back is clicked
    window.history.pushState(null, "", window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, "", window.location.href);
    };
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };

    // Real-time auto-polling every 3.5s to ensure new student/alumni review requests appear automatically
    const interval = setInterval(() => {
      if (user && userProfile?.role === "admin") {
        fetchRegistrationRequests().then((reqs) => {
          setRequests(reqs);
        }).catch(() => {});
      }
    }, 3500);

    const handleStorage = () => {
      fetchRegistrationRequests().then((reqs) => {
        setRequests(reqs);
      }).catch(() => {});
    };

    window.addEventListener("storage", handleStorage);
    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", handleStorage);
    };
  }, [authLoading, user, userProfile, router]);

  // Derived statistics
  const stats = useMemo(() => {
    const total = members.length;
    const students = members.filter((m) => m.role === "student").length;
    const alumni = members.filter((m) => m.role === "alumni").length;
    const admins = members.filter((m) => m.role === "admin").length;
    return { total, students, alumni, admins };
  }, [members]);

  const pendingRequests = useMemo(() => {
    return requests.filter((r) => r.status === "pending");
  }, [requests]);

  const pendingRequestsCount = pendingRequests.length;

  // Filtered members
  const filteredMembers = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return members.filter((m) => {
      const matchesSearch =
        !searchQuery ||
        m.displayName?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        m.department?.toLowerCase().includes(q) ||
        m.classYear?.toLowerCase().includes(q) ||
        m.company?.toLowerCase().includes(q);

      const matchesRole =
        selectedRoleFilter === "all" || m.role === selectedRoleFilter;

      return matchesSearch && matchesRole;
    });
  }, [members, searchQuery, selectedRoleFilter]);

  // Accept / Approve Request (Generates real user ID & account, adds to common list below)
  const handleApproveRequest = async (request: RegistrationRequest) => {
    setProcessingReqId(request.id);
    setFeedback(null);
    try {
      const result = await reviewRegistrationRequestViaApi(request, "approved");
      // Remove from pending queue since candidate is now added to common member list below (purge any duplicates with same email)
      const cleanEmail = (request.email || "").toLowerCase().trim();
      setRequests((prev) =>
        prev.filter((r) => r.id !== request.id && (r.email || "").toLowerCase().trim() !== cleanEmail)
      );
      if (result.user) {
        setMembers((prev) => [result.user!, ...prev.filter((m) => m.uid !== result.user!.uid)]);
      } else {
        const refreshed = await fetchAllUsers();
        setMembers(refreshed);
      }
      setApprovedSuccessData({ request, user: result.user });
      setFeedback({
        type: "success",
        message: `Accepted! ${request.fullName} has been enrolled with generated ID and added to the common member list below. An approval notification email has been dispatched to ${request.email}.`,
      });
    } catch (err: any) {
      console.error("Failed to approve request:", err);
      setFeedback({
        type: "error",
        message: err?.message || "Failed to approve registration request.",
      });
    } finally {
      setProcessingReqId(null);
    }
  };

  // Reject Request (Does NOT generate user account or ID, removes completely)
  const handleRejectRequest = async (request: RegistrationRequest) => {
    setProcessingReqId(request.id);
    setFeedback(null);
    try {
      await reviewRegistrationRequestViaApi(request, "rejected");
      // Remove from pending queue, not added to member list (purge any duplicates with same email)
      const cleanEmail = (request.email || "").toLowerCase().trim();
      setRequests((prev) =>
        prev.filter((r) => r.id !== request.id && (r.email || "").toLowerCase().trim() !== cleanEmail)
      );
      setFeedback({
        type: "success",
        message: `Request for ${request.fullName} was rejected and removed. No account was created.`,
      });
    } catch (err: any) {
      console.error("Failed to reject request:", err);
      setFeedback({
        type: "error",
        message: err?.message || "Failed to reject registration request.",
      });
    } finally {
      setProcessingReqId(null);
    }
  };

  // Handle Create Job directly from Admin
  const handleCreateJobFromAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim() || !jobCompany.trim()) return;
    setIsPostingJob(true);
    setFeedback(null);
    try {
      const jobData: Omit<Job, "id"> = {
        title: jobTitle.trim(),
        company: jobCompany.trim(),
        location: jobLocation.trim() || "Remote",
        description: jobDescription.trim() || undefined,
        type: jobType,
        level: jobLevel,
        referral: false,
        featured: false,
        postedDate: "Just now",
        deadline: "Ends in 30 days",
        logoColorClass: "bg-slate-900/10 text-slate-900",
        logoText: jobCompany.substring(0, 2).toUpperCase(),
        postedBy: userProfile?.uid || user?.uid || "admin",
        postedByName: userProfile?.displayName || "Portal Administrator",
        postedByEmail: userProfile?.email || user?.email || "admin@alumniportal.com",
        role: "admin",
        userRole: "admin",
      };

      const createdJob = await createJobViaApi(jobData);
      setAdminJobs((prev) => [createdJob, ...prev]);
      setFeedback({
        type: "success",
        message: `Success! Career opportunity "${jobTitle}" at ${jobCompany} has been posted.`,
      });
      setIsPostJobModalOpen(false);

      // Reset inputs
      setJobTitle("");
      setJobCompany("");
      setJobLocation("");
      setJobDescription("");
      setJobType("Full-time");
      setJobLevel("Entry Level");
    } catch (err: any) {
      console.error("Failed to post job from admin:", err);
      setFeedback({
        type: "error",
        message: err?.message || "Failed to post job listing.",
      });
    } finally {
      setIsPostingJob(false);
    }
  };

  // Handle Delete Job
  const handleDeleteJob = async (jobId: string, title: string) => {
    if (!confirm(`Are you sure you want to remove the job listing "${title}"?`)) return;
    try {
      await deleteJobViaApi(jobId);
      setAdminJobs((prev) => prev.filter((j) => j.id !== jobId));
      setFeedback({
        type: "success",
        message: `Job listing "${title}" was successfully removed.`,
      });
    } catch (e: any) {
      setFeedback({
        type: "error",
        message: e?.message || "Failed to delete job listing.",
      });
    }
  };

  // Open Edit Modal (Update)
  const openEditModal = (member: UserProfileData) => {
    setEditingMember(member);
    setEditName(member.displayName || "");
    setEditRole((member.role as "student" | "alumni") || "student");
    setEditDepartment(member.department || "");
    setEditClassYear(member.classYear || "");
    setEditCompany(member.company || "");
    setEditPhone(member.phoneNumber || "");
    setEditEnrollmentNo(member.enrollmentNo || "");
    setEditBio(member.bio || "");
    setEditNewPassword("");
    setIsEditModalOpen(true);
  };

  // Handle Edit Submit (Update)
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    const nameCheck = validateFullName(editName, true);
    if (!nameCheck.isValid) {
      setFeedback({ type: "error", message: nameCheck.error || "Please provide a valid full name." });
      return;
    }

    if (editPhone.trim()) {
      const phoneCheck = validatePhoneNumber(editPhone, false);
      if (!phoneCheck.isValid) {
        setFeedback({
          type: "error",
          message: phoneCheck.error || "Phone number must be exactly 10 digits without letters or special characters.",
        });
        return;
      }
    }

    if (editNewPassword && editNewPassword.trim().length > 0 && editNewPassword.trim().length < 6) {
      setFeedback({
        type: "error",
        message: "New password must be at least 6 characters long.",
      });
      return;
    }

    setIsUpdating(true);
    setFeedback(null);
    try {
      const updatedFields: Partial<UserProfileData> = {
        displayName: editName.trim(),
        role: editRole,
        department: editDepartment.trim(),
        classYear: editClassYear.trim(),
        company: editCompany.trim(),
        phoneNumber: sanitizePhoneNumber(editPhone),
        enrollmentNo: sanitizeEnrollmentNo(editEnrollmentNo),
        bio: editBio.trim(),
      };

      if (editNewPassword && editNewPassword.trim().length >= 6) {
        await adminChangePassword({
          email: editingMember.email,
          uid: editingMember.uid,
          newPassword: editNewPassword.trim(),
          currentPassword: editingMember.currentPassword,
        });
        updatedFields.currentPassword = editNewPassword.trim();
      }

      await updateUserViaApi(editingMember.uid, updatedFields);

      setMembers((prev) =>
        prev.map((m) =>
          m.uid === editingMember.uid ? { ...m, ...updatedFields } : m
        )
      );

      setFeedback({
        type: "success",
        message: `Updated profile details for ${editName} successfully${editNewPassword ? " (including new password)" : ""}.`,
      });
      setIsEditModalOpen(false);
      setEditingMember(null);
      setEditNewPassword("");
    } catch (err: any) {
      console.error("Update error:", err);
      setFeedback({
        type: "error",
        message: err.message || "Failed to update member profile.",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  // Open Password Modal
  const openPasswordModal = (member: UserProfileData) => {
    setPasswordTargetMember(member);
    setNewPasswordInput("");
    setShowStoredPassword(false);
    setIsPasswordModalOpen(true);
  };

  // Handle direct password update
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordTargetMember || !newPasswordInput) return;
    if (newPasswordInput.length < 6) {
      setFeedback({ type: "error", message: "Password must be at least 6 characters long." });
      return;
    }

    setIsUpdatingPassword(true);
    setFeedback(null);
    try {
      await adminChangePassword({
        email: passwordTargetMember.email,
        uid: passwordTargetMember.uid,
        newPassword: newPasswordInput.trim(),
        currentPassword: passwordTargetMember.currentPassword,
      });

      setMembers((prev) =>
        prev.map((m) =>
          m.uid === passwordTargetMember.uid
            ? { ...m, currentPassword: newPasswordInput.trim() }
            : m
        )
      );

      setFeedback({
        type: "success",
        message: `Password for ${passwordTargetMember.displayName || passwordTargetMember.email} has been updated to "${newPasswordInput.trim()}".`,
      });
      setIsPasswordModalOpen(false);
      setPasswordTargetMember(null);
    } catch (err: any) {
      console.error("Password update error:", err);
      setFeedback({
        type: "error",
        message: err.message || "Failed to update password.",
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // Open Delete Confirmation (Delete)
  const openDeleteModal = (member: UserProfileData) => {
    setDeletingMember(member);
    setIsDeleteModalOpen(true);
  };

  // Handle Delete Confirmation (Delete)
  const handleDeleteSubmit = async () => {
    if (!deletingMember) return;

    setIsDeleting(true);
    setFeedback(null);
    try {
      await deleteUserViaApi(deletingMember.uid);
      setMembers((prev) => prev.filter((m) => m.uid !== deletingMember.uid));
      setFeedback({
        type: "success",
        message: `Account for ${deletingMember.displayName || deletingMember.email} has been removed.`,
      });
      setIsDeleteModalOpen(false);
      setDeletingMember(null);
    } catch (err: any) {
      console.error("Delete error:", err);
      setFeedback({
        type: "error",
        message: err.message || "Failed to remove member account.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Loading state
  if (authLoading) {
    return (
      <LayoutWrapper>
        <div className="flex items-center justify-center min-h-[60vh]">
          <span className="material-symbols-outlined animate-spin text-[36px] text-primary">
            progress_activity
          </span>
        </div>
      </LayoutWrapper>
    );
  }

  // Access check
  const isAdmin = userProfile?.role === "admin";
  if (!user || !isAdmin) {
    return (
      <LayoutWrapper>
        <div className="max-w-md mx-auto my-16 p-8 bg-surface-container-lowest rounded-2xl shadow-sm border border-surface-container text-center">
          <span className="material-symbols-outlined text-[48px] text-error mb-3">
            lock
          </span>
          <h1 className="font-headline-md text-on-surface font-bold text-xl mb-2">
            Administrator Access Restricted
          </h1>
          <p className="font-body-sm text-on-surface-variant text-xs mb-6 leading-relaxed">
            This dashboard is reserved for portal administrators. Please sign in with an authorized administrator account to manage student and alumni credentials.
          </p>
          <div className="flex gap-3 justify-center">
            <Link
              href="/"
              className="bg-primary text-on-primary font-label-md px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-primary/90 transition-all"
            >
              Go to Sign In
            </Link>
            <Link
              href="/home"
              className="bg-surface-container text-on-surface font-label-md px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-surface-container-high transition-all"
            >
              Portal Home
            </Link>
          </div>
        </div>
      </LayoutWrapper>
    );
  }

  return (
    <LayoutWrapper>
      <div className="w-full px-4 md:px-8 py-6 max-w-7xl mx-auto flex flex-col gap-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-surface-container">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-primary/10 text-primary px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">shield</span>
                Administrator Console
              </span>
            </div>
            <h1 className="font-headline-lg-mobile md:font-headline-lg text-on-surface font-bold mt-1.5">
              Registration Approval &amp; Member Management
            </h1>
            <p className="font-body-sm text-on-surface-variant text-xs mt-1">
              Review and approve incoming student and alumni registration requests, and manage portal accounts.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Link
              href="/home"
              className="bg-surface-container hover:bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl font-label-md font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all active:scale-95 border border-surface-container-high"
            >
              <span className="material-symbols-outlined text-[18px]">home</span>
              Portal Home
            </Link>
            <button
              onClick={() => {
                loadSentEmails();
                setIsSentEmailsModalOpen(true);
              }}
              className="bg-surface-container hover:bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl font-label-md font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer border border-surface-container-high"
              title="View audit log of dispatched approval emails"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">mark_email_read</span>
              Sent Emails Log
            </button>
            <Link
              href="/alumni"
              className="bg-primary/10 hover:bg-primary text-primary hover:text-on-primary px-4 py-2.5 rounded-xl font-label-md font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all border border-primary/20 active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">group</span>
              Review Job Applicants
            </Link>
            <button
              type="button"
              onClick={() => setIsPostJobModalOpen(true)}
              className="bg-primary text-on-primary hover:bg-primary/90 px-4 py-2.5 rounded-xl font-label-md font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add_business</span>
              Post a Job
            </button>
            <button
              onClick={loadData}
              disabled={isLoading || isLoadingRequests}
              className="bg-surface-container hover:bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl font-label-md font-bold text-xs shadow-sm flex items-center gap-2 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
            >
              <span className={`material-symbols-outlined text-[18px] ${isLoading || isLoadingRequests ? "animate-spin" : ""}`}>
                refresh
              </span>
              Refresh Records
            </button>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`p-4 rounded-xl border flex items-start justify-between gap-3 animate-fade-in ${
              feedback.type === "success"
                ? "bg-secondary-container/20 border-secondary-container/40 text-on-secondary-container"
                : "bg-error/10 border-error/30 text-error"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-medium">
              <span className="material-symbols-outlined text-[18px]">
                {feedback.type === "success" ? "check_circle" : "error"}
              </span>
              <span>{feedback.message}</span>
            </div>
            <button
              onClick={() => setFeedback(null)}
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-amber-500/5 p-5 rounded-2xl border border-amber-500/20 shadow-sm flex flex-col justify-between">
            <span className="font-label-sm text-amber-600 text-xs font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">pending_actions</span> Pending Requests
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="font-display text-3xl font-bold text-amber-600">{pendingRequestsCount}</span>
              <span className="text-[11px] text-on-surface-variant">awaiting</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container shadow-sm flex flex-col justify-between">
            <span className="font-label-sm text-on-surface-variant text-xs font-semibold">Total Accounts</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="font-display text-3xl font-bold text-on-surface">{stats.total}</span>
              <span className="text-[11px] text-on-surface-variant">registered</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container shadow-sm flex flex-col justify-between">
            <span className="font-label-sm text-primary text-xs font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">school</span> Students
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="font-display text-3xl font-bold text-primary">{stats.students}</span>
              <span className="text-[11px] text-on-surface-variant">active</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container shadow-sm flex flex-col justify-between">
            <span className="font-label-sm text-secondary text-xs font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">history_edu</span> Alumni
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="font-display text-3xl font-bold text-secondary">{stats.alumni}</span>
              <span className="text-[11px] text-on-surface-variant">graduates</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container shadow-sm flex flex-col justify-between">
            <span className="font-label-sm text-on-surface-variant text-xs font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">admin_panel_settings</span> Admins
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="font-display text-3xl font-bold text-on-surface">{stats.admins}</span>
              <span className="text-[11px] text-on-surface-variant">staff</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container shadow-sm flex flex-col justify-between">
            <span className="font-label-sm text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">work</span> Jobs Posted
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100">{adminJobs.length}</span>
              <span className="text-[11px] text-on-surface-variant">by admin</span>
            </div>
          </div>
        </div>

        {/* Registration Approval Queue (Pending Only) */}
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-container shadow-sm p-6 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-surface-container">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-headline-md text-on-surface font-bold text-base md:text-lg flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">how_to_reg</span>
                  Registration Approval Queue
                </h2>
                {pendingRequests.length > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20 animate-pulse">
                    {pendingRequests.length} awaiting review
                  </span>
                )}
              </div>
              <p className="text-xs text-on-surface-variant mt-0.5">
                New student &amp; alumni registration requests. When accepted, the candidate is enrolled with an official ID and added to the common member list below. If rejected, the request is dismissed.
              </p>
            </div>
          </div>

          {/* Requests Content: Pending requests only */}
          {isLoadingRequests ? (
            <div className="py-8 flex flex-col items-center justify-center text-on-surface-variant gap-2 text-xs">
              <span className="material-symbols-outlined animate-spin text-[24px]">progress_activity</span>
              <span>Loading registration requests...</span>
            </div>
          ) : pendingRequests.length === 0 ? (
            <div className="py-8 text-center bg-surface-container-low/30 rounded-xl border border-dashed border-surface-container">
              <span className="material-symbols-outlined text-[32px] text-green-600/70 block mb-1">
                check_circle
              </span>
              <p className="text-xs font-bold text-on-surface">
                No Pending Registration Requests
              </p>
              <p className="text-[11px] text-on-surface-variant mt-0.5">
                All applicant requests have been processed. New student and alumni sign-ups will appear here for review.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-xl border border-surface-container bg-surface-container-low/30 hover:bg-surface-container-low/60 transition-colors flex flex-col justify-between gap-3 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-on-surface">{req.fullName}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                            req.role === "student"
                              ? "bg-primary/10 text-primary border border-primary/20"
                              : "bg-secondary/10 text-secondary border border-secondary/20"
                          }`}
                        >
                          {req.role}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize bg-amber-500/10 text-amber-600 border border-amber-500/20">
                          Pending
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant mt-1 flex items-center gap-1 font-mono">
                        <span className="material-symbols-outlined text-[13px]">mail</span>
                        {req.email}
                      </p>
                    </div>
                    <span className="text-[11px] text-on-surface-variant whitespace-nowrap">
                      {new Date(req.createdAt || req.submittedAt || Date.now()).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-surface-container-lowest p-2.5 rounded-lg border border-surface-container/60">
                    {req.enrollmentNo && (
                      <div>
                        <span className="text-[10px] text-on-surface-variant block uppercase font-semibold">Enrollment No</span>
                        <span className="text-primary font-mono font-bold truncate block">{req.enrollmentNo}</span>
                      </div>
                    )}
                    {req.phoneNumber && (
                      <div>
                        <span className="text-[10px] text-on-surface-variant block uppercase font-semibold">Phone Number</span>
                        <span className="text-on-surface font-medium truncate block">{req.phoneNumber}</span>
                      </div>
                    )}
                    {req.department && (
                      <div>
                        <span className="text-[10px] text-on-surface-variant block uppercase font-semibold">Department</span>
                        <span className="text-on-surface font-medium truncate block">{req.department}</span>
                      </div>
                    )}
                    {req.classYear && (
                      <div>
                        <span className="text-[10px] text-on-surface-variant block uppercase font-semibold">Class / Batch</span>
                        <span className="text-on-surface font-medium truncate block">{req.classYear}</span>
                      </div>
                    )}
                    {req.company && (
                      <div className="col-span-2">
                        <span className="text-[10px] text-on-surface-variant block uppercase font-semibold">Company</span>
                        <span className="text-on-surface font-medium truncate block">{req.company}</span>
                      </div>
                    )}
                    {(req.bio || req.notes) && (
                      <div className="col-span-2">
                        <span className="text-[10px] text-on-surface-variant block uppercase font-semibold">Notes / Bio</span>
                        <span className="text-on-surface-variant text-[11px] line-clamp-2">{req.bio || req.notes}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions: Accept (adds to common list below & sends approval email) or Reject (dismisses and removes) */}
                  <div className="flex items-center gap-2 pt-2 border-t border-surface-container">
                    <button
                      type="button"
                      disabled={processingReqId === req.id}
                      onClick={() => setConfirmModalData({ request: req, action: "approved" })}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-label-md py-2 px-3 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 active:scale-98"
                    >
                      {processingReqId === req.id ? (
                        <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
                      ) : (
                        <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
                      )}
                      <span>Accept &amp; Send Mail</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewEmailReq(req)}
                      className="bg-surface-container hover:bg-surface-container-high text-on-surface px-2.5 py-2 rounded-lg text-xs font-bold transition-all border border-surface-container flex items-center justify-center gap-1 cursor-pointer"
                      title="Preview acceptance email"
                    >
                      <span className="material-symbols-outlined text-[16px] text-primary">mail</span>
                      <span>Preview Mail</span>
                    </button>
                    <button
                      type="button"
                      disabled={processingReqId === req.id}
                      onClick={() => setConfirmModalData({ request: req, action: "rejected" })}
                      className="bg-red-500/10 hover:bg-red-500/20 text-red-600 border border-red-500/30 font-label-md py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 active:scale-98"
                    >
                      <span className="material-symbols-outlined text-[16px]">cancel</span>
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Career Opportunities Posted by Admin */}
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-container shadow-sm p-6 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-surface-container">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-headline-md text-on-surface font-bold text-base md:text-lg flex items-center gap-2">
                  <span className="material-symbols-outlined text-slate-800 text-[20px]">business_center</span>
                  Career Opportunities Posted by Admin
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-900/10 text-slate-900 border border-slate-900/20">
                  {adminJobs.length} {adminJobs.length === 1 ? "job" : "jobs"}
                </span>
              </div>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Jobs and internships announced directly by administrators. You can manage them below and review applicant submissions.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/alumni"
                className="bg-primary/10 hover:bg-primary text-primary hover:text-on-primary px-3.5 py-2 rounded-xl font-label-md font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all border border-primary/20 active:scale-95"
              >
                <span className="material-symbols-outlined text-[16px]">group</span>
                <span>Review Applicants</span>
              </Link>
              <button
                type="button"
                onClick={() => setIsPostJobModalOpen(true)}
                className="bg-primary text-on-primary hover:bg-primary/90 px-3.5 py-2 rounded-xl font-label-md font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">add_circle</span>
                <span>Post a Job</span>
              </button>
            </div>
          </div>

          {isLoadingJobs ? (
            <div className="py-8 flex flex-col items-center justify-center text-on-surface-variant gap-2 text-xs">
              <span className="material-symbols-outlined animate-spin text-[24px]">progress_activity</span>
              <span>Loading posted jobs...</span>
            </div>
          ) : adminJobs.length === 0 ? (
            <div className="py-8 text-center bg-surface-container-low/30 rounded-xl border border-dashed border-surface-container flex flex-col items-center justify-center gap-2">
              <span className="material-symbols-outlined text-[36px] text-on-surface-variant/50">
                work_outline
              </span>
              <p className="text-xs font-bold text-on-surface">No Jobs Posted by Admin Yet</p>
              <p className="text-[11px] text-on-surface-variant max-w-md">
                You have not created any job or internship listings yet. Click below to announce an opportunity to students and alumni.
              </p>
              <button
                type="button"
                onClick={() => setIsPostJobModalOpen(true)}
                className="mt-2 bg-primary text-on-primary hover:bg-primary/90 px-4 py-2 rounded-xl font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">add_business</span>
                <span>Post Your First Job</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {adminJobs.map((job) => (
                <div
                  key={job.id}
                  className="p-4 rounded-xl border border-surface-container bg-surface-container-low/30 hover:bg-surface-container-low/60 transition-all flex flex-col justify-between gap-3 shadow-sm group hover:border-surface-container-high"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-slate-900/10 text-slate-900 font-bold flex items-center justify-center text-xs border border-slate-900/20 shrink-0">
                          {job.logoText || job.company.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-sm text-on-surface truncate" title={job.title}>
                            {job.title}
                          </h3>
                          <p className="text-xs text-on-surface-variant truncate font-medium">
                            {job.company}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize bg-slate-900/10 text-slate-900 border border-slate-900/20 whitespace-nowrap">
                        Admin Post
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-on-surface-variant mt-1">
                      <span className="flex items-center gap-0.5 bg-surface-container-lowest px-2 py-0.5 rounded-md border border-surface-container">
                        <span className="material-symbols-outlined text-[12px]">location_on</span>
                        <span className="truncate max-w-[120px]">{job.location}</span>
                      </span>
                      <span className="bg-surface-container-lowest px-2 py-0.5 rounded-md border border-surface-container font-medium">
                        {job.type}
                      </span>
                      {job.level && (
                        <span className="bg-surface-container-lowest px-2 py-0.5 rounded-md border border-surface-container">
                          {job.level}
                        </span>
                      )}
                      {job.postedDate && (
                        <span className="text-[10px] text-on-surface-variant/70 ml-auto">
                          {job.postedDate}
                        </span>
                      )}
                    </div>

                    {job.description && (
                      <p className="text-xs text-on-surface-variant line-clamp-3 bg-surface-container-lowest p-2.5 rounded-lg border border-surface-container/60 mt-1 leading-relaxed">
                        {job.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-2.5 border-t border-surface-container flex items-center justify-between gap-2 mt-1">
                    <Link
                      href="/alumni"
                      className="text-xs font-bold text-primary hover:text-primary/80 flex items-center gap-1 transition-colors group-hover:underline"
                    >
                      <span className="material-symbols-outlined text-[15px]">group</span>
                      <span>Review Applicants</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteJob(job.id, job.title)}
                      className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors px-2 py-1 rounded-md hover:bg-red-500/10 cursor-pointer"
                      title="Delete this job listing"
                    >
                      <span className="material-symbols-outlined text-[15px]">delete</span>
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-surface-container-lowest p-4 rounded-2xl border border-surface-container shadow-sm">
          {/* Role Tabs */}
          <div className="flex p-1 bg-surface-container-low rounded-xl">
            <button
              onClick={() => setSelectedRoleFilter("all")}
              className={`px-4 py-2 rounded-lg font-label-md text-xs font-bold transition-all cursor-pointer ${
                selectedRoleFilter === "all"
                  ? "bg-surface text-on-surface shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              All ({members.length})
            </button>
            <button
              onClick={() => setSelectedRoleFilter("student")}
              className={`px-4 py-2 rounded-lg font-label-md text-xs font-bold transition-all cursor-pointer ${
                selectedRoleFilter === "student"
                  ? "bg-surface text-primary shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              Students ({stats.students})
            </button>
            <button
              onClick={() => setSelectedRoleFilter("alumni")}
              className={`px-4 py-2 rounded-lg font-label-md text-xs font-bold transition-all cursor-pointer ${
                selectedRoleFilter === "alumni"
                  ? "bg-surface text-secondary shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              Alumni ({stats.alumni})
            </button>
          </div>

          {/* Search box */}
          <div className="relative flex-1 max-w-md">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">
              search
            </span>
            <input
              type="text"
              placeholder="Search by name, email, department, company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-surface-container-low border border-surface-container text-on-surface text-xs outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Members Table */}
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-container shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="py-16 text-center text-on-surface-variant flex flex-col items-center justify-center gap-2">
              <span className="material-symbols-outlined animate-spin text-[32px] text-primary">
                progress_activity
              </span>
              <span className="text-xs">Loading member accounts...</span>
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="py-16 text-center text-on-surface-variant flex flex-col items-center justify-center p-6">
              <span className="material-symbols-outlined text-[48px] text-outline opacity-40 mb-2">
                group_off
              </span>
              <p className="font-headline-md text-on-surface font-bold text-sm">No Members Found</p>
              <p className="font-body-sm text-xs mt-1 max-w-xs">
                {searchQuery
                  ? "No accounts matched your search terms."
                  : "No students or alumni enrolled yet. Use the buttons above to sign up new members."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/60 border-b border-surface-container text-on-surface-variant text-[11px] uppercase tracking-wider font-bold">
                    <th className="py-3 px-4">Member</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Batch / Class</th>
                    <th className="py-3 px-4">Company / Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container text-xs">
                  {filteredMembers.map((member) => {
                    const isMemberAdmin = member.role === "admin";
                    const initial = member.displayName?.charAt(0).toUpperCase() || member.email?.charAt(0).toUpperCase() || "U";
                    return (
                      <tr key={member.uid} className="hover:bg-surface-container-low/30 transition-colors">
                        {/* Member Identity */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden border border-primary/20">
                              {member.photoURL ? (
                                <img src={member.photoURL} alt={member.displayName} className="w-full h-full object-cover" />
                              ) : (
                                <span>{initial}</span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-on-surface truncate">{member.displayName || "Unnamed Member"}</p>
                              <p className="text-[11px] text-on-surface-variant truncate">{member.email}</p>
                              {(member.enrollmentNo || member.phoneNumber) && (
                                <p className="text-[10px] text-on-surface-variant font-mono truncate">
                                  {member.enrollmentNo ? `ID: ${member.enrollmentNo}` : ""}
                                  {member.enrollmentNo && member.phoneNumber ? " • " : ""}
                                  {member.phoneNumber ? `Ph: ${member.phoneNumber}` : ""}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Role Badge */}
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 ${
                              member.role === "admin"
                                ? "bg-on-surface/10 text-on-surface"
                                : member.role === "alumni"
                                ? "bg-secondary-container/20 text-secondary"
                                : "bg-primary/10 text-primary"
                            }`}
                          >
                            <span className="material-symbols-outlined text-[12px]">
                              {member.role === "admin" ? "shield" : member.role === "alumni" ? "history_edu" : "school"}
                            </span>
                            {member.role || "student"}
                          </span>
                        </td>

                        {/* Department */}
                        <td className="py-3.5 px-4 text-on-surface-variant">
                          {member.department || "—"}
                        </td>

                        {/* Class Year */}
                        <td className="py-3.5 px-4 text-on-surface-variant">
                          {member.classYear || "—"}
                        </td>

                        {/* Company / Career */}
                        <td className="py-3.5 px-4">
                          {member.company ? (
                            <span className="font-semibold text-on-surface">{member.company}</span>
                          ) : member.role === "student" ? (
                            <span className="text-[11px] text-primary font-medium">Undergraduate</span>
                          ) : (
                            <span className="text-on-surface-variant">—</span>
                          )}
                        </td>

                        {/* Actions (CRUD: Edit, Password, Delete) */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => openPasswordModal(member)}
                              title="Update / Reset Password"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-secondary hover:bg-secondary/10 transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[18px]">key</span>
                            </button>

                            <button
                              onClick={() => openEditModal(member)}
                              title="Edit Member Data"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[18px]">edit</span>
                            </button>

                            {!isMemberAdmin && (
                              <button
                                onClick={() => openDeleteModal(member)}
                                title="Remove Account"
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-error hover:bg-error/10 transition-colors cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-[18px]">delete</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>



        {/* Modal: Edit Member Data (Update) */}
        {isEditModalOpen && editingMember && (
          <div className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-6 shadow-xl border border-surface-container max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container mb-4">
                <div>
                  <h2 className="font-headline-md text-on-surface font-bold text-lg">
                    Edit Member Profile
                  </h2>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    Update student or alumni records, department, or promote graduation status
                  </p>
                </div>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container cursor-pointer text-on-surface-variant"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-xs outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                      Account Role (Promotion)
                    </label>
                    <select
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value as "student" | "alumni")}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-xs outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                    >
                      <option value="student">Student</option>
                      <option value="alumni">Alumnus (Graduated)</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                      Batch / Class Year
                    </label>
                    <input
                      type="text"
                      value={editClassYear}
                      onChange={(e) => setEditClassYear(e.target.value)}
                      placeholder="e.g. 2027 or Class of '24"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-xs outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                      Department
                    </label>
                    <input
                      type="text"
                      value={editDepartment}
                      onChange={(e) => setEditDepartment(e.target.value)}
                      placeholder="e.g. Information Technology"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-xs outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                      Company / Organization
                    </label>
                    <input
                      type="text"
                      value={editCompany}
                      onChange={(e) => setEditCompany(e.target.value)}
                      placeholder="e.g. Microsoft"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-xs outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                      College Enrollment No
                    </label>
                    <input
                      type="text"
                      maxLength={20}
                      value={editEnrollmentNo}
                      onChange={(e) => setEditEnrollmentNo(sanitizeEnrollmentNo(e.target.value))}
                      placeholder="e.g. 21012011001"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-xs outline-none focus:ring-2 focus:ring-primary font-mono uppercase"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="font-label-md text-on-surface block text-xs font-semibold">
                        Contact Phone Number
                      </label>
                      <span
                        className={`text-[10px] font-mono ${
                          editPhone.length === 10
                            ? "text-emerald-500 font-bold"
                            : editPhone.length > 0
                            ? "text-amber-500 font-medium"
                            : "text-on-surface-variant"
                        }`}
                      >
                        {editPhone.length}/10 digits
                      </span>
                    </div>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      pattern="[0-9]{10}"
                      value={editPhone}
                      onKeyDown={handlePhoneKeyDown}
                      onChange={(e) => setEditPhone(sanitizePhoneNumber(e.target.value))}
                      placeholder="10-digit mobile number"
                      className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border text-on-surface text-xs outline-none focus:ring-2 font-mono ${
                        editPhone.length === 10
                          ? "border-emerald-500/50 focus:ring-emerald-500"
                          : editPhone.length > 0
                          ? "border-amber-500/50 focus:ring-amber-500"
                          : "border-surface-container focus:ring-primary"
                      }`}
                    />
                    {editPhone.length > 0 && editPhone.length < 10 && (
                      <p className="text-[10px] text-amber-500 mt-1">
                        {10 - editPhone.length} more digit{10 - editPhone.length > 1 ? "s" : ""} required (no letters)
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Bio / Future Notes
                  </label>
                  <textarea
                    rows={3}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder="Bio or future career aspirations..."
                    className="w-full px-3.5 py-2 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-xs outline-none focus:ring-2 focus:ring-primary resize-none"
                  ></textarea>
                </div>

                <div className="p-3 bg-surface-container-low rounded-xl border border-surface-container flex flex-col gap-1.5">
                  <label className="font-label-md text-on-surface block text-xs font-semibold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-secondary">lock_reset</span>
                    Update Member Password (Optional)
                  </label>
                  <input
                    type="text"
                    value={editNewPassword}
                    onChange={(e) => setEditNewPassword(e.target.value)}
                    placeholder="Enter new password (min 6 characters) or leave blank to keep current"
                    className="w-full px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-surface-container text-on-surface text-xs outline-none focus:ring-2 focus:ring-secondary font-mono"
                  />
                  <p className="text-[11px] text-on-surface-variant">Leave empty if you do not want to change this member&apos;s password.</p>
                </div>

                <div className="flex gap-3 justify-end mt-2 pt-3 border-t border-surface-container">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-4 py-2 rounded-lg font-label-md text-on-surface hover:bg-surface-container cursor-pointer text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="px-5 py-2 rounded-lg font-label-md bg-primary text-on-primary hover:bg-primary/90 font-bold cursor-pointer text-xs disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {isUpdating ? "Saving Changes..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Delete Confirmation (Delete) */}
        {isDeleteModalOpen && deletingMember && (
          <div className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest rounded-2xl max-w-sm w-full p-6 shadow-xl border border-surface-container text-center">
              <span className="material-symbols-outlined text-[48px] text-error mb-2">
                warning
              </span>
              <h2 className="font-headline-md text-on-surface font-bold text-base mb-1">
                Remove Member Account?
              </h2>
              <p className="text-xs text-on-surface-variant mb-5 leading-relaxed">
                Are you sure you want to delete the account for{" "}
                <span className="font-bold text-on-surface">{deletingMember.displayName || deletingMember.email}</span>?
                This action will delete their profile from the database.
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="px-4 py-2 rounded-lg font-label-md bg-surface-container text-on-surface hover:bg-surface-container-high cursor-pointer text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleDeleteSubmit}
                  className="px-5 py-2 rounded-lg font-label-md bg-error text-on-error hover:bg-error/90 cursor-pointer text-xs font-bold disabled:opacity-50 flex items-center gap-1"
                >
                  {isDeleting ? "Deleting..." : "Confirm Delete"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Update / Reset Password */}
        {isPasswordModalOpen && passwordTargetMember && (
          <div className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-xl border border-surface-container">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-secondary/10 text-secondary flex items-center justify-center font-bold">
                    <span className="material-symbols-outlined text-[20px]">key</span>
                  </div>
                  <div>
                    <h2 className="font-headline-md text-on-surface font-bold text-base">
                      Password Management
                    </h2>
                    <p className="text-xs text-on-surface-variant truncate max-w-[240px]">
                      {passwordTargetMember.displayName || passwordTargetMember.email}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container cursor-pointer text-on-surface-variant"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <div className="flex flex-col gap-4">
                {/* Current/Stored Password display if known */}
                {passwordTargetMember.currentPassword && (
                  <div className="p-3 bg-surface-container-low rounded-xl border border-surface-container flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold block">Current Stored Password</span>
                      <span className="font-mono text-xs font-bold text-on-surface tracking-wider">
                        {showStoredPassword ? passwordTargetMember.currentPassword : "••••••••••••"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowStoredPassword(!showStoredPassword)}
                      className="text-on-surface-variant hover:text-on-surface text-xs flex items-center gap-1 cursor-pointer bg-surface-container px-2 py-1 rounded-md"
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {showStoredPassword ? "visibility_off" : "visibility"}
                      </span>
                      <span>{showStoredPassword ? "Hide" : "Show"}</span>
                    </button>
                  </div>
                )}

                {/* Form to set new password directly */}
                <form onSubmit={handleUpdatePassword} className="flex flex-col gap-3">
                  <div>
                    <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                      Set New Password *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter new password (min 6 characters)"
                      value={newPasswordInput}
                      onChange={(e) => setNewPasswordInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-xs outline-none focus:ring-2 focus:ring-secondary font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isUpdatingPassword || !newPasswordInput}
                    className="w-full py-2.5 rounded-xl font-label-md bg-secondary text-on-secondary hover:bg-secondary/90 font-bold cursor-pointer text-xs disabled:opacity-50 flex items-center justify-center gap-1.5 transition-all shadow-sm"
                  >
                    {isUpdatingPassword ? (
                      <>
                        <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">lock_reset</span>
                        <span>Save &amp; Update Password</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Confirm One-Time Review Decision (Accept or Reject) */}
        {confirmModalData && (
          <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl border border-surface-container flex flex-col gap-4 animate-scale-up">
              <div className="flex items-center gap-3 pb-3 border-b border-surface-container">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                    confirmModalData.action === "approved"
                      ? "bg-green-500/10 text-green-600"
                      : "bg-red-500/10 text-red-600"
                  }`}
                >
                  <span className="material-symbols-outlined text-[24px]">
                    {confirmModalData.action === "approved" ? "how_to_reg" : "person_off"}
                  </span>
                </div>
                <div>
                  <h3 className="font-headline-md text-on-surface font-bold text-base">
                    {confirmModalData.action === "approved"
                      ? "Accept Registration Request"
                      : "Reject Registration Request"}
                  </h3>
                  <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">
                    One-Time Final Decision
                  </span>
                </div>
              </div>

              <div className="text-xs text-on-surface space-y-2 leading-relaxed">
                <p>
                  Applicant: <strong className="font-bold">{confirmModalData.request.fullName}</strong> (
                  <span className="font-mono">{confirmModalData.request.email}</span>)
                </p>
                {confirmModalData.request.enrollmentNo && (
                  <p>
                    Enrollment No: <strong className="font-mono text-primary font-bold">{confirmModalData.request.enrollmentNo}</strong>
                    {confirmModalData.request.phoneNumber ? ` • Phone: ${confirmModalData.request.phoneNumber}` : ""}
                  </p>
                )}
                <p>
                  Role: <strong className="font-bold uppercase">{confirmModalData.request.role}</strong>
                </p>
                {confirmModalData.action === "approved" ? (
                  <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-800 dark:text-green-200 text-xs">
                    <strong>What happens next:</strong>
                    <ul className="list-disc list-inside mt-1 space-y-0.5 text-[11px]">
                      <li>Official Portal ID will be generated.</li>
                      <li>Verified user account will be created.</li>
                      <li className="font-semibold text-green-900 dark:text-green-100 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px]">mail</span>
                        Approval email with login instructions will be sent to{" "}
                        <strong className="font-mono">{confirmModalData.request.email}</strong>.
                      </li>
                      <li>Candidate will be added directly to the common member list below.</li>
                      <li className="font-bold text-green-900 dark:text-green-100">
                        This decision is one-time and final.
                      </li>
                    </ul>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-800 dark:text-red-200 text-xs">
                    <strong>What happens next:</strong>
                    <ul className="list-disc list-inside mt-1 space-y-0.5 text-[11px]">
                      <li>No user ID or account will be generated.</li>
                      <li>The application will be dismissed and removed.</li>
                      <li className="font-bold text-red-900 dark:text-red-100">
                        Candidate will not be added to the member list.
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-surface-container">
                <button
                  type="button"
                  disabled={processingReqId === confirmModalData.request.id}
                  onClick={() => setConfirmModalData(null)}
                  className="px-4 py-2 rounded-xl text-xs font-label-md text-on-surface hover:bg-surface-container transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={processingReqId === confirmModalData.request.id}
                  onClick={async () => {
                    const { request, action } = confirmModalData;
                    if (action === "approved") {
                      await handleApproveRequest(request);
                    } else {
                      await handleRejectRequest(request);
                    }
                    setConfirmModalData(null);
                  }}
                  className={`px-5 py-2 rounded-xl text-xs font-bold font-label-md shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                    confirmModalData.action === "approved"
                      ? "bg-green-600 hover:bg-green-700 text-white"
                      : "bg-red-600 hover:bg-red-700 text-white"
                  }`}
                >
                  {processingReqId === confirmModalData.request.id ? (
                    <>
                      <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[16px]">
                        {confirmModalData.action === "approved" ? "how_to_reg" : "cancel"}
                      </span>
                      <span>
                        {confirmModalData.action === "approved"
                          ? "Confirm, Enroll & Send Mail"
                          : "Confirm & Dismiss"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Email Preview Modal */}
        {previewEmailReq && (
          <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-surface-container flex flex-col gap-4 animate-scale-up max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                    <span className="material-symbols-outlined text-[24px]">mark_email_read</span>
                  </div>
                  <div>
                    <h3 className="font-headline-md text-on-surface font-bold text-base">
                      Approval Email Preview
                    </h3>
                    <p className="text-xs text-on-surface-variant font-mono">
                      To: {previewEmailReq.fullName} &lt;{previewEmailReq.email}&gt;
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setPreviewEmailReq(null)}
                  className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>

              {/* Email Content Box */}
              <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container text-xs text-on-surface space-y-3 leading-relaxed">
                <div className="flex justify-between border-b border-surface-container pb-2">
                  <span className="text-on-surface-variant font-medium">Subject:</span>
                  <strong className="text-on-surface">
                    Registration Request Approved: Welcome to VSITR Alumni Portal ({previewEmailReq.role === "alumni" ? "Alumni" : "Student"})
                  </strong>
                </div>

                <div className="bg-white text-slate-800 p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                  <div className="bg-slate-900 text-white p-3 rounded-lg text-center">
                    <span className="text-[10px] tracking-widest uppercase font-bold text-blue-300">VSITR Alumni Association</span>
                    <h4 className="text-sm font-bold mt-0.5">Registration Request Approved!</h4>
                  </div>

                  <p>Dear <strong>{previewEmailReq.fullName}</strong>,</p>

                  <p>
                    We are pleased to inform you that your registration request to join the <strong>VSITR Alumni Portal</strong> as a <strong>{previewEmailReq.role === "alumni" ? "Alumni Member" : "Student"}</strong> has been reviewed and <strong>ACCEPTED</strong> by the portal administrator.
                  </p>

                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5 font-sans text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Applicant:</span>
                      <span className="font-bold">{previewEmailReq.fullName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Registered Email:</span>
                      <span className="font-mono font-semibold">{previewEmailReq.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Approved Role:</span>
                      <span className="font-bold text-emerald-600 capitalize">{previewEmailReq.role}</span>
                    </div>
                    {previewEmailReq.enrollmentNo && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Enrollment No:</span>
                        <span className="font-mono font-bold text-slate-800">{previewEmailReq.enrollmentNo}</span>
                      </div>
                    )}
                    {previewEmailReq.phoneNumber && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Contact Phone:</span>
                        <span className="font-semibold text-slate-800">{previewEmailReq.phoneNumber}</span>
                      </div>
                    )}
                    {previewEmailReq.department && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Department:</span>
                        <span>{previewEmailReq.department}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-1 border-t border-slate-200">
                      <span className="text-slate-500">Account Status:</span>
                      <span className="font-bold text-emerald-600">✓ Active &amp; Ready for Login</span>
                    </div>
                  </div>

                  <p>
                    Your portal account and access ID have been generated. You can now log in directly using your registered email address and password.
                  </p>

                  <div className="bg-emerald-50 border-l-4 border-emerald-500 p-2.5 rounded text-[11px] text-emerald-800">
                    <strong>How to log in:</strong>
                    <ol className="list-decimal list-inside mt-1 space-y-0.5">
                      <li>Visit the portal sign-in page.</li>
                      <li>Select the <strong>{previewEmailReq.role === "alumni" ? "Alumni" : "Student"}</strong> tab.</li>
                      <li>Enter your registered email (<code>{previewEmailReq.email}</code>) and your password to log in.</li>
                    </ol>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-surface-container">
                <div className="flex items-center gap-2">
                  <a
                    href={generateApprovalGmailWebLink(previewEmailReq)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl text-xs font-label-md font-bold bg-red-600 hover:bg-red-700 text-white transition-all flex items-center gap-1.5 shadow-xs"
                  >
                    <span className="material-symbols-outlined text-[16px]">outgoing_mail</span>
                    <span>Send via Gmail</span>
                  </a>
                  <a
                    href={generateApprovalMailtoLink(previewEmailReq)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl text-xs font-label-md font-bold text-on-surface hover:bg-surface-container transition-all flex items-center gap-1.5 border border-surface-container"
                  >
                    <span className="material-symbols-outlined text-[16px] text-primary">mail</span>
                    <span>Mail App</span>
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewEmailReq(null)}
                  className="px-5 py-2 rounded-xl text-xs font-bold font-label-md bg-primary text-on-primary hover:bg-primary/90 transition-all cursor-pointer shadow-sm"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Approval Success & Instant Mail Dispatch Assistant */}
        {approvedSuccessData && (
          <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-surface-container flex flex-col gap-4 animate-scale-up">
              <div className="flex items-center gap-3 pb-3 border-b border-surface-container">
                <div className="w-11 h-11 rounded-xl bg-green-500/10 text-green-600 flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-[26px]">mark_email_read</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-headline-md text-on-surface font-bold text-base">
                    Candidate Accepted &amp; Account Created!
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    {approvedSuccessData.request.fullName} has been granted access as {approvedSuccessData.request.role}.
                  </p>
                </div>
                <button
                  onClick={() => setApprovedSuccessData(null)}
                  className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-container-low border border-surface-container text-xs text-on-surface space-y-2 leading-relaxed">
                <div className="flex items-center justify-between">
                  <span className="text-on-surface-variant font-medium">Recipient Email:</span>
                  <span className="font-mono font-semibold text-primary">{approvedSuccessData.request.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-on-surface-variant font-medium">Role:</span>
                  <span className="font-bold uppercase text-green-700 dark:text-green-300">{approvedSuccessData.request.role}</span>
                </div>
                <div className="pt-2 border-t border-surface-container text-[11px] text-on-surface-variant">
                  Automated acceptance notification was dispatched by the portal. You can also send directly from your personal or administrative Gmail with 1 click:
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <a
                  href={generateApprovalGmailWebLink(approvedSuccessData.request)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-label-md py-2.5 px-3 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">outgoing_mail</span>
                  <span>Send via Gmail (1-Click)</span>
                </a>

                <a
                  href={generateApprovalMailtoLink(approvedSuccessData.request)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-surface-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px] text-primary">mail</span>
                  <span>Mail App</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    const portalUrl = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
                    const roleTitle = approvedSuccessData.request.role === "alumni" ? "Alumni" : "Student";
                    const copyText = `Dear ${approvedSuccessData.request.fullName},\n\nCongratulations! Your registration request to join the VSITR Alumni Portal as a ${roleTitle} has been accepted by the administrator.\n\nYou can now log in at ${portalUrl} using your registered email: ${approvedSuccessData.request.email}\n\nBest regards,\nVSITR Alumni Association`;
                    navigator.clipboard.writeText(copyText);
                    setApprovedSuccessData((prev) => prev ? { ...prev, copied: true } : null);
                  }}
                  className="bg-surface-container hover:bg-surface-container-high text-on-surface px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 border border-surface-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {approvedSuccessData.copied ? "check" : "content_copy"}
                  </span>
                  <span>{approvedSuccessData.copied ? "Copied!" : "Copy Text"}</span>
                </button>
              </div>

              <div className="flex justify-end pt-2 border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setApprovedSuccessData(null)}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-primary text-on-primary hover:bg-primary/90 transition-all cursor-pointer shadow-sm"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Sent Emails Log Modal */}
        {isSentEmailsModalOpen && (
          <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-surface-container flex flex-col gap-4 animate-scale-up max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                    <span className="material-symbols-outlined text-[24px]">history_edu</span>
                  </div>
                  <div>
                    <h3 className="font-headline-md text-on-surface font-bold text-base">
                      Sent Acceptance Emails Log
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      Audit history of automated approval notification emails dispatched by the portal
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsSentEmailsModalOpen(false)}
                  className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>

              {isLoadingSentEmails ? (
                <div className="py-12 flex flex-col items-center justify-center text-on-surface-variant gap-2">
                  <span className="material-symbols-outlined text-[32px] animate-spin text-primary">progress_activity</span>
                  <span className="text-xs">Loading sent emails history...</span>
                </div>
              ) : sentEmailsList.length === 0 ? (
                <div className="py-12 text-center text-on-surface-variant flex flex-col items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-[40px] opacity-40">mark_email_unread</span>
                  <p className="text-sm font-bold text-on-surface">No sent emails recorded yet</p>
                  <p className="text-xs max-w-sm">
                    When you accept incoming student or alumni registration requests, notification emails with login instructions are dispatched and logged here.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {sentEmailsList.map((mail: any) => (
                    <div
                      key={mail.id}
                      className="p-3.5 rounded-xl bg-surface-container-low border border-surface-container flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                          <span className="material-symbols-outlined text-[18px]">outgoing_mail</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-on-surface">{mail.recipientName || mail.to}</span>
                            <span className="bg-surface-container px-2 py-0.2 rounded text-[10px] uppercase font-bold text-on-surface-variant">
                              {mail.role || "member"}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] text-on-surface-variant block">{mail.to}</span>
                          <span className="text-[11px] text-on-surface-variant/80 line-clamp-1 mt-0.5 font-medium">
                            {mail.subject}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col sm:items-end gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-surface-container">
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase flex items-center gap-0.5">
                          <span className="material-symbols-outlined text-[12px]">check</span>
                          {mail.status || "sent"}
                        </span>
                        <span className="text-[10px] text-on-surface-variant">
                          {mail.sentAt ? new Date(mail.sentAt).toLocaleString() : "Just now"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-surface-container flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsSentEmailsModalOpen(false)}
                  className="px-5 py-2 rounded-xl text-xs font-bold font-label-md bg-surface-container hover:bg-surface-container-high text-on-surface transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Post a Job Modal directly in Admin Dashboard */}
        {isPostJobModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
            <div className="relative w-full max-w-lg bg-surface-container-lowest rounded-3xl shadow-2xl border border-surface-container flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95">
              <div className="p-5 flex items-center justify-between border-b border-surface-container shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                    <span className="material-symbols-outlined text-[20px]">add_business</span>
                  </div>
                  <div>
                    <h2 className="font-headline-md text-on-surface font-bold text-base">
                      Post Career Opportunity
                    </h2>
                    <p className="text-[11px] text-on-surface-variant">
                      Publish a job opening or referral opportunity across the portal
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="w-8 h-8 flex items-center justify-center text-on-surface-variant hover:text-on-surface rounded-full hover:bg-surface-container transition-colors cursor-pointer"
                  onClick={() => setIsPostJobModalOpen(false)}
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>

              <form onSubmit={handleCreateJobFromAdmin} className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-on-surface text-xs font-bold">Job Title *</label>
                  <input
                    required
                    className="bg-surface-container-lowest border border-surface-container rounded-xl p-2.5 text-xs text-on-surface outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant/60"
                    placeholder="e.g. Associate Software Engineer"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-on-surface text-xs font-bold">Company / Organization *</label>
                  <input
                    required
                    className="bg-surface-container-lowest border border-surface-container rounded-xl p-2.5 text-xs text-on-surface outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant/60"
                    placeholder="e.g. Google, Microsoft, TCS"
                    value={jobCompany}
                    onChange={(e) => setJobCompany(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-on-surface text-xs font-bold">Location</label>
                  <input
                    className="bg-surface-container-lowest border border-surface-container rounded-xl p-2.5 text-xs text-on-surface outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant/60"
                    placeholder="e.g. Ahmedabad, Gujarat (Hybrid) or Remote"
                    value={jobLocation}
                    onChange={(e) => setJobLocation(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="font-label-md text-on-surface text-xs font-bold">Job Type</label>
                    <select
                      className="bg-surface-container-lowest border border-surface-container rounded-xl p-2.5 text-xs text-on-surface outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                      value={jobType}
                      onChange={(e) => setJobType(e.target.value)}
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Internship">Internship</option>
                      <option value="Part-time">Part-time</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-label-md text-on-surface text-xs font-bold">Experience Level</label>
                    <select
                      className="bg-surface-container-lowest border border-surface-container rounded-xl p-2.5 text-xs text-on-surface outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                      value={jobLevel}
                      onChange={(e) => setJobLevel(e.target.value)}
                    >
                      <option value="Entry Level">Entry Level</option>
                      <option value="Mid-Senior">Mid-Senior</option>
                      <option value="Senior">Senior</option>
                      <option value="Director">Director</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-on-surface text-xs font-bold">
                    Job Description &amp; Requirements
                  </label>
                  <textarea
                    rows={4}
                    className="bg-surface-container-lowest border border-surface-container rounded-xl p-2.5 text-xs text-on-surface outline-none focus:ring-2 focus:ring-primary resize-none placeholder:text-on-surface-variant/60 leading-relaxed"
                    placeholder="Detail the role, key responsibilities, qualifications, and benefits..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />
                </div>

                <div className="pt-3 border-t border-surface-container flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsPostJobModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold text-on-surface-variant hover:bg-surface-container transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPostingJob || !jobTitle.trim() || !jobCompany.trim()}
                    className="bg-primary text-on-primary hover:bg-primary/90 px-5 py-2.5 rounded-xl font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isPostingJob ? (
                      <>
                        <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                        <span>Posting Job...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">send</span>
                        <span>Publish Opportunity</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </LayoutWrapper>
  );
}
