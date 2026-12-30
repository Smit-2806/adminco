"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LayoutWrapper from "@/components/LayoutWrapper";
import { Job, Application } from "@/data/mockData";
import {
  fetchJobs,
  createJobViaApi,
  submitJobApplicationViaApi,
  fetchApplicationsForApplicant,
  fetchAllApplicationsViaApi,
  uploadResumeFileViaApi,
  updateApplicationStatusViaApi,
  generateSelectionGmailWebLink,
  generateSelectionMailtoLink,
} from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { openResumePdf, downloadResumePdf } from "@/lib/pdfHelper";

export default function JobsPage() {
  const router = useRouter();
  const { userProfile, user, loading: authLoading } = useAuth();
  const isAdmin = userProfile?.role === "admin";
  const isAlumni = userProfile?.role === "alumni";
  const canPostJob = isAlumni || isAdmin;

  const [activeTab, setActiveTab] = useState<"browse" | "applied" | "received">("browse");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJobType, setSelectedJobType] = useState<string>("All");
  
  // Dynamic lists in state
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [receivedApplications, setReceivedApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshingApps, setIsRefreshingApps] = useState(false);
  const [candidateJobFilter, setCandidateJobFilter] = useState<string>("ALL");
  const [selectedCandidateSuccess, setSelectedCandidateSuccess] = useState<{
    application: Application;
    copied?: boolean;
  } | null>(null);
  const [candidateStatusFilter, setCandidateStatusFilter] = useState<string>("ALL");
  const [updatingCandidateId, setUpdatingCandidateId] = useState<string | null>(null);

  // Resume viewer modal state
  const [selectedResumeApp, setSelectedResumeApp] = useState<Application | null>(null);

  // One-time review decision confirmation modal state
  const [confirmDecisionData, setConfirmDecisionData] = useState<{
    application: Application;
    status: "Selected" | "Rejected";
  } | null>(null);

  const loadData = async () => {
    const uid = userProfile?.uid || user?.uid || "";
    const email = userProfile?.email || user?.email || "";
    setIsRefreshingApps(true);
    try {
      const [loadedJobs, userApps, allApps] = await Promise.all([
        fetchJobs(),
        (uid || email) ? fetchApplicationsForApplicant(uid, email) : Promise.resolve([]),
        canPostJob ? fetchAllApplicationsViaApi() : Promise.resolve([]),
      ]);
      setJobs(loadedJobs);
      setApplications(userApps);

      if (canPostJob) {
        const myJobIds = loadedJobs
          .filter(
            (j) =>
              (j.postedBy && j.postedBy === uid) ||
              (j.postedByEmail && j.postedByEmail.toLowerCase() === email.toLowerCase())
          )
          .map((j) => j.id);

        const received = allApps.filter((a) => {
          return (
            isAdmin ||
            (a.posterId && a.posterId === uid) ||
            (a.posterEmail && a.posterEmail.toLowerCase() === email.toLowerCase()) ||
            myJobIds.includes(a.jobId)
          );
        });
        setReceivedApplications(received);
      }
    } catch (e) {
      console.error("Failed to load jobs/applications data:", e);
    } finally {
      setIsLoading(false);
      setIsRefreshingApps(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [userProfile?.uid, user?.uid, userProfile?.email, user?.email, canPostJob, isAdmin]);

  // Apply modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeName, setResumeName] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Job Creation states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newType, setNewType] = useState("Full-time");
  const [newLevel, setNewLevel] = useState("Entry Level");

  // Dynamic filter list
  const jobTypes = ["All", "Full-time", "Internship", "Part-time"];

  // Filter jobs based on search & filter
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.location.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType =
        selectedJobType === "All" || job.type === selectedJobType;

      return matchesSearch && matchesType;
    });
  }, [jobs, searchQuery, selectedJobType]);

  // Filter received candidate applications
  const filteredReceivedApplications = useMemo(() => {
    return receivedApplications.filter((app) => {
      const matchesJob = candidateJobFilter === "ALL" || app.jobId === candidateJobFilter;
      const matchesStatus = candidateStatusFilter === "ALL" || app.status === candidateStatusFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        app.applicantName.toLowerCase().includes(q) ||
        app.applicantEmail.toLowerCase().includes(q) ||
        app.jobTitle.toLowerCase().includes(q) ||
        app.company.toLowerCase().includes(q);

      return matchesJob && matchesStatus && matchesSearch;
    });
  }, [receivedApplications, candidateJobFilter, candidateStatusFilter, searchQuery]);

  const openApplyModal = (job: Job) => {
    if (isAdmin) {
      alert("Administrators cannot apply for job listings.");
      return;
    }
    setSelectedJob(job);
    setIsModalOpen(true);
  };

  const closeApplyModal = () => {
    setIsModalOpen(false);
    setSelectedJob(null);
    setCoverLetter("");
    setResumeName("");
    setResumeUrl("");
    setIsUploadingResume(false);
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];

      // Validate format: only PDF and Word documents
      const isPdfOrDoc =
        file.type === "application/pdf" ||
        file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
        file.type === "application/msword" ||
        file.name.toLowerCase().endsWith(".pdf") ||
        file.name.toLowerCase().endsWith(".docx");

      if (!isPdfOrDoc) {
        alert("Invalid file type. Please upload a PDF or DOCX document.");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("File size exceeds the 5MB limit. Please choose a smaller document.");
        return;
      }

      setResumeName(file.name);
      setIsUploadingResume(true);
      try {
        const uploadResult = await uploadResumeFileViaApi(file);
        if (uploadResult.url) {
          setResumeUrl(uploadResult.url);
        } else {
          try {
            setResumeUrl(URL.createObjectURL(file));
          } catch (e) {}
        }
      } catch (err) {
        try {
          setResumeUrl(URL.createObjectURL(file));
        } catch (e) {}
      } finally {
        setIsUploadingResume(false);
      }
    }
  };

  const submitApplication = async () => {
    if (!selectedJob) return;
    if (isAdmin) {
      alert("Administrators cannot apply for job listings.");
      return;
    }
    setIsSubmitting(true);

    const appPayload: Omit<Application, "id"> = {
      jobId: selectedJob.id,
      jobTitle: selectedJob.title,
      company: selectedJob.company,
      posterId: selectedJob.postedBy || "",
      posterEmail: selectedJob.postedByEmail || "",
      applicantId: userProfile?.uid || "guest",
      applicantName: userProfile?.displayName || userProfile?.email?.split("@")[0] || "Applicant",
      applicantEmail: userProfile?.email || "",
      applicantRole: userProfile?.role || "student",
      resumeName: resumeName || "Resume.pdf",
      resumeUrl: resumeUrl || undefined,
      coverLetter: coverLetter.trim() || undefined,
      appliedDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      status: "Under Review",
    };

    try {
      const createdApp = await submitJobApplicationViaApi(appPayload);
      setApplications((prev) => [createdApp, ...prev.filter((a) => a.id !== createdApp.id)]);
      const isMyJob =
        (selectedJob.postedBy && selectedJob.postedBy === (userProfile?.uid || user?.uid)) ||
        (selectedJob.postedByEmail &&
          selectedJob.postedByEmail.toLowerCase() === (userProfile?.email || user?.email || "").toLowerCase());
      if (canPostJob && isMyJob) {
        setReceivedApplications((prev) => [createdApp, ...prev.filter((a) => a.id !== createdApp.id)]);
      }
    } catch (err) {
      console.error("Failed to submit application:", err);
      const fallbackApp: Application = {
        id: `app-${Date.now()}`,
        ...appPayload,
      };
      setApplications((prev) => [fallbackApp, ...prev]);
    } finally {
      setIsSubmitting(false);
      closeApplyModal();
      setActiveTab("applied");
    }
  };

  const handleCandidateDecision = async (
    applicationId: string,
    newStatus: "Selected" | "Rejected"
  ) => {
    const current = receivedApplications.find((a) => a.id === applicationId);
    if (current && (current.status === "Selected" || current.status === "Rejected")) {
      alert(`Decision locked: Candidate ${current.applicantName} has already been ${current.status}. Decisions are one-time and permanent.`);
      return;
    }

    setUpdatingCandidateId(applicationId);
    try {
      const posterName = userProfile?.displayName || user?.displayName || "Recruiter";
      const posterEmail = user?.email || "";
      await updateApplicationStatusViaApi(applicationId, newStatus, {
        posterName,
        posterEmail,
      });
      setReceivedApplications((prev) =>
        prev.map((a) => (a.id === applicationId ? { ...a, status: newStatus } : a))
      );
      if (newStatus === "Selected" && current) {
        setSelectedCandidateSuccess({
          application: { ...current, status: "Selected" },
        });
      }
    } catch (err: any) {
      alert(err?.message || "Failed to update candidate status.");
    } finally {
      setUpdatingCandidateId(null);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canPostJob) {
      alert("Permission restricted: Only verified alumni members and administrators can post job opportunities.");
      return;
    }
    if (!newTitle.trim() || newTitle.trim().length < 3) {
      alert("Job title must be at least 3 characters long.");
      return;
    }
    if (!newCompany.trim() || newCompany.trim().length < 2) {
      alert("Company name must be at least 2 characters long.");
      return;
    }

    const jobData: Omit<Job, "id"> = {
      title: newTitle,
      company: newCompany,
      location: newLocation || "Remote",
      description: newDescription.trim() || undefined,
      type: newType,
      level: newLevel,
      referral: false,
      featured: false,
      postedDate: "Just now",
      deadline: "Ends in 30 days",
      logoColorClass: "bg-tertiary-fixed text-on-tertiary-fixed",
      logoText: newCompany.substring(0, 2).toUpperCase(),
      postedBy: userProfile?.uid || "",
      postedByName: userProfile?.displayName || (isAdmin ? "Portal Administrator" : "Alumni Member"),
      postedByEmail: userProfile?.email || "",
      role: isAdmin ? "admin" : "alumni",
      userRole: isAdmin ? "admin" : "alumni",
    };

    try {
      const savedJob = await createJobViaApi(jobData);
      setJobs([savedJob, ...jobs]);
    } catch (err) {
      // Fallback local addition if network fails
      const fallbackJob: Job = { id: `job-${Date.now()}`, ...jobData };
      setJobs([fallbackJob, ...jobs]);
    }

    setIsCreateModalOpen(false);
    
    // Reset inputs
    setNewTitle("");
    setNewCompany("");
    setNewLocation("");
    setNewDescription("");
    setNewType("Full-time");
    setNewLevel("Entry Level");
  };

  return (
    <LayoutWrapper>
      <div className="flex flex-col w-full relative pb-10">
        
        {/* Header / Filters */}
        <div className="px-4 py-4 sticky top-[64px] z-40 bg-surface/95 backdrop-blur-md pb-2 border-b border-surface-container">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface">
                  Career Hub
                </h1>
                <p className="font-body-sm text-on-surface-variant text-xs mt-0.5">
                  {isAdmin
                    ? "As an administrator, you can post career opportunities and review applicants. Administrative accounts do not apply for jobs."
                    : isAlumni
                    ? "As an alumni member, you can post job openings, review applicants, and explore career opportunities."
                    : "Explore and apply for career opportunities posted by verified alumni and administration."}
                </p>
              </div>
              {canPostJob && (
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="self-start sm:self-auto bg-primary text-on-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm hover:bg-primary/90 transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  Post a Job
                </button>
              )}
            </div>
            
            {/* Tab switch wrapper */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex bg-surface-container rounded-full p-1 relative shadow-sm max-w-lg flex-1">
                {isAdmin ? (
                  <>
                    <div
                      className="absolute inset-y-1 left-1 bg-surface rounded-full shadow-sm transition-transform duration-300 ease-in-out"
                      style={{
                        width: "calc(50% - 4px)",
                        transform:
                          activeTab === "browse" ? "translateX(0)" : "translateX(100%)",
                      }}
                    ></div>
                    <button
                      onClick={() => setActiveTab("browse")}
                      className={`flex-1 relative z-10 py-2 text-center font-label-md text-label-md transition-colors font-bold cursor-pointer ${
                        activeTab === "browse" ? "text-on-surface" : "text-on-surface-variant"
                      }`}
                    >
                      Browse Jobs
                    </button>
                    <button
                      onClick={() => setActiveTab("received")}
                      className={`flex-1 relative z-10 py-2 text-center font-label-md text-label-md transition-colors font-bold cursor-pointer flex items-center justify-center gap-1.5 ${
                        activeTab === "received" ? "text-on-surface" : "text-on-surface-variant"
                      }`}
                    >
                      <span>Applicants</span>
                      {receivedApplications.length > 0 && (
                        <span className="bg-primary/20 text-primary text-[10px] px-1.5 py-0.2 rounded-full font-extrabold">
                          {receivedApplications.length}
                        </span>
                      )}
                    </button>
                  </>
                ) : isAlumni ? (
                  <>
                    <div
                      className="absolute inset-y-1 left-1 bg-surface rounded-full shadow-sm transition-transform duration-300 ease-in-out"
                      style={{
                        width: "calc(33.333% - 4px)",
                        transform:
                          activeTab === "browse"
                            ? "translateX(0)"
                            : activeTab === "applied"
                            ? "translateX(100%)"
                            : "translateX(200%)",
                      }}
                    ></div>
                    <button
                      onClick={() => setActiveTab("browse")}
                      className={`flex-1 relative z-10 py-2 text-center font-label-md text-label-md transition-colors font-bold cursor-pointer ${
                        activeTab === "browse" ? "text-on-surface" : "text-on-surface-variant"
                      }`}
                    >
                      Browse Jobs
                    </button>
                    <button
                      onClick={() => setActiveTab("applied")}
                      className={`flex-1 relative z-10 py-2 text-center font-label-md text-label-md transition-colors font-bold cursor-pointer ${
                        activeTab === "applied" ? "text-on-surface" : "text-on-surface-variant"
                      }`}
                    >
                      My Applications {applications.length > 0 && `(${applications.length})`}
                    </button>
                    <button
                      onClick={() => setActiveTab("received")}
                      className={`flex-1 relative z-10 py-2 text-center font-label-md text-label-md transition-colors font-bold cursor-pointer flex items-center justify-center gap-1.5 ${
                        activeTab === "received" ? "text-on-surface" : "text-on-surface-variant"
                      }`}
                    >
                      <span>Applicants</span>
                      {receivedApplications.length > 0 && (
                        <span className="bg-primary/20 text-primary text-[10px] px-1.5 py-0.2 rounded-full font-extrabold">
                          {receivedApplications.length}
                        </span>
                      )}
                    </button>
                  </>
                ) : (
                  <>
                    <div
                      className="absolute inset-y-1 left-1 bg-surface rounded-full shadow-sm transition-transform duration-300 ease-in-out"
                      style={{
                        width: "calc(50% - 4px)",
                        transform:
                          activeTab === "browse" ? "translateX(0)" : "translateX(100%)",
                      }}
                    ></div>
                    <button
                      onClick={() => setActiveTab("browse")}
                      className={`flex-1 relative z-10 py-2 text-center font-label-md text-label-md transition-colors font-bold cursor-pointer ${
                        activeTab === "browse" ? "text-on-surface" : "text-on-surface-variant"
                      }`}
                    >
                      Browse Jobs
                    </button>
                    <button
                      onClick={() => setActiveTab("applied")}
                      className={`flex-1 relative z-10 py-2 text-center font-label-md text-label-md transition-colors font-bold cursor-pointer ${
                        activeTab === "applied" ? "text-on-surface" : "text-on-surface-variant"
                      }`}
                    >
                      My Applications {applications.length > 0 && `(${applications.length})`}
                    </button>
                  </>
                )}
              </div>

              {canPostJob && (
                <Link
                  href="/alumni"
                  className="bg-primary/10 hover:bg-primary text-primary hover:text-on-primary transition-all px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border border-primary/20 shrink-0 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">group</span>
                  <span>Full Review Portal</span>
                </Link>
              )}
            </div>

            {/* Search & Filters */}
            {activeTab === "browse" && (
              <div className="flex items-center gap-2 mt-2 overflow-x-auto pb-2 scrollbar-hide snap-x" style={{ scrollbarWidth: "none" }}>
                <div className="flex-none snap-start relative group w-64">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                    search
                  </span>
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-surface-container-highest text-on-surface placeholder:text-on-surface-variant/70 font-body-sm rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-surface transition-all"
                    placeholder="Search roles, companies..."
                    type="text"
                  />
                </div>

                {/* Job type dropdown */}
                <div className="relative snap-start flex-none">
                  <select
                    value={selectedJobType}
                    onChange={(e) => setSelectedJobType(e.target.value)}
                    className="appearance-none bg-surface-container-highest text-on-surface font-label-sm pl-8 pr-8 py-2 rounded-lg hover:bg-surface-container-high transition-colors outline-none cursor-pointer"
                  >
                    {jobTypes.map((type) => (
                      <option key={type} value={type}>
                        {type === "All" ? "All Types" : type}
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined text-[18px] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none">
                    work_outline
                  </span>
                  <span className="material-symbols-outlined text-[14px] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                    keyboard_arrow_down
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tab content: Browse Jobs */}
        {activeTab === "browse" && (
          <div className="px-4 py-4 flex flex-col gap-4 relative z-0">
            {filteredJobs.map((job) => {
              return (
                <div
                  key={job.id}
                  className={`rounded-2xl p-6 flex flex-col gap-4 shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300 ${
                    job.featured
                      ? "bg-surface-container border-l-4 border-secondary shadow-[0_4px_12px_rgba(214,158,46,0.08)]"
                      : "bg-surface-container-lowest"
                  }`}
                >
                  {job.featured && (
                    <div className="absolute top-0 right-0 p-2.5 bg-secondary text-on-secondary rounded-bl-xl font-label-sm shadow-sm z-10 flex items-center gap-1 text-[11px] font-bold">
                      <span className="material-symbols-outlined text-[14px] font-fill">star</span>
                      Featured
                    </div>
                  )}

                  <div className="flex items-start gap-4 z-10 pr-16">
                    <div className={`w-12 h-12 rounded-lg ${job.logoColorClass} flex items-center justify-center shadow-sm shrink-0 overflow-hidden font-bold`}>
                      {job.logoUrl ? (
                        <img className="w-full h-full object-cover" src={job.logoUrl} alt={job.company} />
                      ) : (
                        <span>{job.logoText}</span>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-headline-md text-headline-md text-on-surface line-clamp-1 group-hover:text-primary transition-colors">
                        {job.title}
                      </h3>
                      <p className="font-body-sm text-on-surface-variant mt-0.5">
                        {job.company} • {job.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 z-10">
                    <span className="bg-primary-fixed text-on-primary-fixed px-2 py-0.5 rounded font-label-sm text-[11px]">
                      {job.type}
                    </span>
                    <span className="bg-surface-container-highest text-on-surface px-2 py-0.5 rounded font-label-sm text-[11px]">
                      {job.level}
                    </span>
                    {job.referral && (
                      <span className="bg-secondary-container/20 text-on-secondary-container px-2 py-0.5 rounded font-label-sm text-[11px] flex items-center gap-0.5 font-bold">
                        <span className="material-symbols-outlined text-[12px] font-fill">people</span>
                        Alumni Referral
                      </span>
                    )}
                  </div>

                  {job.description && (
                    <div className="z-10 bg-surface-container-low/70 rounded-xl p-3 border border-surface-container/60 text-xs leading-relaxed">
                      <p className="line-clamp-3 whitespace-pre-line text-on-surface-variant font-body-sm">
                        {job.description}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-2 z-10 pt-2 border-t border-surface-container-low">
                    <span className="font-body-sm text-error flex items-center gap-1 text-[12px] font-medium">
                      <span className="material-symbols-outlined text-[16px]">schedule</span>
                      {job.deadline}
                    </span>
                    <div className="flex items-center gap-2">
                      {canPostJob && (
                        (job.postedBy && job.postedBy === (userProfile?.uid || user?.uid)) ||
                        (job.postedByEmail && job.postedByEmail.toLowerCase() === (userProfile?.email || user?.email || "").toLowerCase())
                      ) && (
                        <button
                          type="button"
                          onClick={() => {
                            setCandidateJobFilter(job.id);
                            setActiveTab("received");
                          }}
                          className="bg-primary/10 hover:bg-primary text-primary hover:text-on-primary px-3 py-1.5 rounded-lg text-xs font-bold transition-all border border-primary/20 flex items-center gap-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">group</span>
                          <span>Applicants ({receivedApplications.filter((a) => a.jobId === job.id).length})</span>
                        </button>
                      )}
                      {isAdmin ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-outline-variant bg-surface-container border border-outline/10 select-none">
                          <span className="material-symbols-outlined text-[15px]">shield</span>
                          <span>Admin View</span>
                        </span>
                      ) : applications.some((a) => a.jobId === job.id) ? (
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 select-none">
                          <span className="material-symbols-outlined text-[16px]">check_circle</span>
                          <span>Applied</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => openApplyModal(job)}
                          className="bg-primary text-on-primary hover:bg-primary/95 px-5 py-2 rounded-lg font-label-md shadow-sm transition-all active:scale-95 font-bold cursor-pointer"
                        >
                          Apply
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredJobs.length === 0 && (
              <div className="text-center py-12 bg-surface-container-lowest rounded-2xl shadow-sm border border-dashed border-outline-variant/30 mt-4">
                <span className="material-symbols-outlined text-[48px] text-outline opacity-40">work_off</span>
                <p className="font-headline-md text-on-surface mt-2">No Jobs Found</p>
                <p className="font-body-sm text-on-surface-variant mt-1">
                  Try tweaking your search inputs or filters.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab content: My Applications */}
        {activeTab === "applied" && (
          <div className="px-4 py-4 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-surface-container">
              <div>
                <h2 className="text-base font-bold text-on-surface">Application Tracking</h2>
                <p className="text-xs text-on-surface-variant">Live review decisions from alumni job posters</p>
              </div>
              <button
                onClick={loadData}
                disabled={isRefreshingApps}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-bold text-on-surface transition-all cursor-pointer shadow-sm disabled:opacity-50"
                title="Check latest status"
              >
                <span className={`material-symbols-outlined text-[16px] text-primary ${isRefreshingApps ? "animate-spin" : ""}`}>
                  sync
                </span>
                <span>{isRefreshingApps ? "Checking..." : "Check Status"}</span>
              </button>
            </div>

            {applications.map((app) => {
              const isSelected = app.status === "Selected";
              const isRejected = app.status === "Rejected";

              return (
                <div
                  key={app.id}
                  className={`rounded-2xl p-6 flex flex-col gap-4 shadow-sm border transition-all ${
                    isSelected
                      ? "bg-emerald-500/5 border-emerald-500/30 shadow-emerald-500/5"
                      : isRejected
                      ? "bg-rose-500/5 border-rose-500/20"
                      : "bg-surface-container-lowest border-surface-container"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-headline-md text-headline-md text-on-surface font-bold">
                          {app.jobTitle}
                        </h3>
                        {isSelected && (
                          <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-0.5 shadow-sm">
                            <span className="material-symbols-outlined text-[12px]">verified</span>
                            Offer
                          </span>
                        )}
                      </div>
                      <p className="font-body-sm text-on-surface-variant mt-1">
                        {app.company} • Applied on {app.appliedDate}
                      </p>
                    </div>

                    {/* Status Badge */}
                    <div>
                      {isSelected ? (
                        <span className="bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full font-label-md flex items-center gap-1.5 text-xs font-bold">
                          <span className="material-symbols-outlined text-[16px] text-emerald-600">check_circle</span>
                          Selected
                        </span>
                      ) : isRejected ? (
                        <span className="bg-rose-600/10 text-rose-700 dark:text-rose-300 border border-rose-500/30 px-3 py-1 rounded-full font-label-md flex items-center gap-1.5 text-xs font-bold">
                          <span className="material-symbols-outlined text-[16px] text-rose-600">cancel</span>
                          Rejected
                        </span>
                      ) : (
                        <span className="bg-amber-600/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full font-label-md flex items-center gap-1.5 text-xs font-bold">
                          <span className="material-symbols-outlined text-[16px] text-amber-600">hourglass_top</span>
                          In Review
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Status Banner Message */}
                  <div
                    className={`p-3.5 rounded-xl text-xs flex items-center gap-2.5 font-medium ${
                      isSelected
                        ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border border-emerald-500/20"
                        : isRejected
                        ? "bg-rose-500/10 text-rose-800 dark:text-rose-200 border border-rose-500/20"
                        : "bg-surface-container text-on-surface-variant border border-surface-container-high"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px] shrink-0">
                      {isSelected ? "celebration" : isRejected ? "info" : "pending_actions"}
                    </span>
                    <div>
                      {isSelected && (
                        <span>
                          <strong>Congratulations!</strong> You have been selected by the alumnus who posted this job opportunity. Check your email ({app.applicantEmail}) for follow-up details.
                        </span>
                      )}
                      {isRejected && (
                        <span>
                          The alumnus has reviewed your application and decided not to move forward at this time. Keep exploring other job listings and alumni referrals!
                        </span>
                      )}
                      {!isSelected && !isRejected && (
                        <span>
                          Your application is currently <strong>Under Review</strong> by the alumnus who posted this job. You will see updates here as soon as a decision is made.
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Submission Details */}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-on-surface-variant pt-2 border-t border-surface-container">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px] text-primary">description</span>
                      Resume: <strong>{app.resumeName || "Uploaded Resume"}</strong>
                    </span>
                    {app.coverLetter && (
                      <details className="w-full text-xs cursor-pointer group">
                        <summary className="text-primary font-bold hover:underline list-none flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">comment</span>
                          View Cover Letter Submitted
                        </summary>
                        <p className="mt-2 p-3 bg-surface rounded-lg text-on-surface whitespace-pre-wrap border border-surface-container">
                          {app.coverLetter}
                        </p>
                      </details>
                    )}
                  </div>
                </div>
              );
            })}

            {applications.length === 0 && (
              <div className="text-center py-16 bg-surface-container-lowest rounded-2xl shadow-sm border border-dashed border-outline-variant/30 mt-4 flex flex-col items-center justify-center p-6">
                <span className="material-symbols-outlined text-[48px] text-outline opacity-40">assignment_turned_in</span>
                <p className="font-headline-md text-on-surface mt-2 font-bold">No Applications Yet</p>
                <p className="font-body-sm text-on-surface-variant mt-1 max-w-sm">
                  You haven&apos;t submitted any job applications yet. Browse the open job listings above to apply!
                </p>
                <button
                  onClick={() => setActiveTab("browse")}
                  className="mt-4 bg-primary text-on-primary px-5 py-2 rounded-xl text-xs font-bold hover:bg-primary/90 transition-all cursor-pointer"
                >
                  Browse Available Jobs
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab content: Candidate Applications (For Alumni / Admin who posted jobs) */}
        {activeTab === "received" && canPostJob && (
          <div className="px-4 py-4 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-surface-container">
              <div>
                <h2 className="text-base font-bold text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">how_to_reg</span>
                  Candidate Applicant Reviews
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Evaluate candidates for your posted opportunities. Decisions are one-time and permanent.
                </p>
              </div>

              {/* Filters for Candidate Applications */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={candidateJobFilter}
                  onChange={(e) => setCandidateJobFilter(e.target.value)}
                  className="bg-surface-container-highest text-on-surface text-xs font-semibold px-3 py-1.5 rounded-xl border border-surface-container outline-none cursor-pointer"
                >
                  <option value="ALL">All Jobs ({receivedApplications.length})</option>
                  {jobs
                    .filter(
                      (j) =>
                        (j.postedBy && j.postedBy === (userProfile?.uid || user?.uid)) ||
                        (j.postedByEmail &&
                          j.postedByEmail.toLowerCase() ===
                            (userProfile?.email || user?.email || "").toLowerCase())
                    )
                    .map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title} • {j.company}
                      </option>
                    ))}
                </select>

                <select
                  value={candidateStatusFilter}
                  onChange={(e) => setCandidateStatusFilter(e.target.value)}
                  className="bg-surface-container-highest text-on-surface text-xs font-semibold px-3 py-1.5 rounded-xl border border-surface-container outline-none cursor-pointer"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Selected">Selected</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>

            {/* Applicant Cards List */}
            {filteredReceivedApplications.map((app) => {
              const isSelected = app.status === "Selected";
              const isRejected = app.status === "Rejected";

              return (
                <div
                  key={app.id}
                  className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-surface-container flex flex-col lg:flex-row lg:items-center justify-between gap-5 transition-all hover:border-surface-container-high"
                >
                  <div className="flex flex-col gap-2 flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                        {app.applicantName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-on-surface text-base">
                          {app.applicantName}
                        </h3>
                        <p className="text-xs text-on-surface-variant font-mono">
                          {app.applicantEmail}
                        </p>
                      </div>
                      <span className="bg-surface-container text-on-surface-variant px-2.5 py-0.5 rounded-full text-[11px] font-semibold ml-auto sm:ml-0">
                        {app.appliedDate}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-on-surface-variant mt-1">
                      <span className="font-semibold text-primary">
                        Applied for: <strong>{app.jobTitle}</strong> ({app.company})
                      </span>
                    </div>

                    {/* Resume & Documents */}
                    <div className="mt-2 flex flex-wrap items-center gap-2.5">
                      <div className="inline-flex items-center gap-1.5 bg-surface-container px-3 py-1.5 rounded-lg text-xs font-semibold text-on-surface border border-surface-container-high">
                        <span className="material-symbols-outlined text-[16px] text-primary">description</span>
                        <span>{app.resumeName || "Resume.pdf"}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openResumePdf(app)}
                        className="inline-flex items-center gap-1.5 bg-primary text-on-primary hover:bg-primary/90 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm cursor-pointer active:scale-95"
                      >
                        <span className="material-symbols-outlined text-[16px]">picture_as_pdf</span>
                        <span>Open PDF Resume</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedResumeApp(app)}
                        className="inline-flex items-center gap-1.5 bg-primary/10 hover:bg-primary text-primary hover:text-on-primary px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm cursor-pointer border border-primary/20 active:scale-95"
                      >
                        <span className="material-symbols-outlined text-[16px]">visibility</span>
                        <span>View Details</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadResumePdf(app)}
                        className="inline-flex items-center gap-1 bg-surface-container-high hover:bg-surface-container-highest text-on-surface px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all border border-surface-container cursor-pointer"
                        title="Download PDF"
                      >
                        <span className="material-symbols-outlined text-[14px]">download</span>
                        <span>Download</span>
                      </button>
                    </div>

                    {/* Cover Letter */}
                    {app.coverLetter && (
                      <details className="mt-2 text-xs">
                        <summary className="text-primary font-bold hover:underline cursor-pointer list-none flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">comment</span>
                          Read Cover Letter
                        </summary>
                        <p className="mt-1.5 p-3 bg-surface-container-low rounded-xl text-on-surface whitespace-pre-wrap border border-surface-container">
                          {app.coverLetter}
                        </p>
                      </details>
                    )}
                  </div>

                  {/* Right: Decision Controls */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-surface-container">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-on-surface-variant">Status:</span>
                      {isSelected ? (
                        <span className="bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
                          <span className="material-symbols-outlined text-[16px] text-emerald-600">check_circle</span>
                          Selected • Decision Final
                        </span>
                      ) : isRejected ? (
                        <span className="bg-rose-600/15 text-rose-700 dark:text-rose-300 border border-rose-500/40 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
                          <span className="material-symbols-outlined text-[16px] text-rose-600">cancel</span>
                          Rejected • Decision Final
                        </span>
                      ) : (
                        <span className="bg-amber-600/15 text-amber-700 dark:text-amber-300 border border-amber-500/40 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
                          <span className="material-symbols-outlined text-[16px] text-amber-600">hourglass_top</span>
                          Under Review
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {isSelected ? (
                        <div className="text-right">
                          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-500/30">
                            <span className="material-symbols-outlined text-[15px]">lock</span>
                            One-time decision locked (Selected)
                          </span>
                        </div>
                      ) : isRejected ? (
                        <div className="text-right">
                          <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1 bg-rose-50 dark:bg-rose-950/40 px-3 py-1.5 rounded-xl border border-rose-500/30">
                            <span className="material-symbols-outlined text-[15px]">lock</span>
                            One-time decision locked (Rejected)
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={updatingCandidateId === app.id}
                            onClick={() => setConfirmDecisionData({ application: app, status: "Selected" })}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50 active:scale-95"
                          >
                            <span className="material-symbols-outlined text-[16px]">check</span>
                            <span>Select</span>
                          </button>
                          <button
                            type="button"
                            disabled={updatingCandidateId === app.id}
                            onClick={() => setConfirmDecisionData({ application: app, status: "Rejected" })}
                            className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50 active:scale-95"
                          >
                            <span className="material-symbols-outlined text-[16px]">close</span>
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredReceivedApplications.length === 0 && (
              <div className="text-center py-16 bg-surface-container-lowest rounded-2xl shadow-sm border border-dashed border-outline-variant/30 mt-4 flex flex-col items-center justify-center p-6">
                <span className="material-symbols-outlined text-[48px] text-outline opacity-40">group_off</span>
                <p className="font-headline-md text-on-surface mt-2 font-bold">No Candidate Applications Found</p>
                <p className="font-body-sm text-on-surface-variant mt-1 max-w-sm">
                  {receivedApplications.length === 0
                    ? "When candidates apply to your job postings, their profiles and resumes will appear right here for your one-time decision."
                    : "No applicants matched the selected filter."}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Floating Action Button (FAB) for posting a job - Alumni & Admin */}
        {canPostJob && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="fixed bottom-20 right-4 w-14 h-14 bg-tertiary hover:bg-tertiary/90 text-on-tertiary rounded-full shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-all z-40 group cursor-pointer"
            aria-label="Post a Job"
          >
            <span className="material-symbols-outlined text-[28px] group-hover:rotate-90 transition-transform duration-300">
              add
            </span>
          </button>
        )}

        {/* Apply Modal */}
        {isModalOpen && selectedJob && !isAdmin && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-on-surface/40 backdrop-blur-sm transition-opacity opacity-100"
              onClick={closeApplyModal}
            ></div>
            
            {/* Content Drawer */}
            <div className="relative w-full sm:w-[500px] bg-surface rounded-t-3xl sm:rounded-2xl shadow-xl flex flex-col z-10 max-h-[90vh] overflow-hidden animate-slide-up">
              <div className="p-4 flex items-center justify-between border-b border-surface-variant shrink-0">
                <h2 className="font-headline-md text-headline-md text-on-surface">Submit Application</h2>
                <button
                  className="w-10 h-10 flex items-center justify-center text-on-surface-variant rounded-full hover:bg-surface-container transition-colors"
                  onClick={closeApplyModal}
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="p-4 overflow-y-auto flex-1 flex flex-col gap-6">
                <div className="bg-surface-container rounded-xl p-4">
                  <p className="font-label-sm text-on-surface-variant uppercase tracking-wider text-[10px] font-bold">
                    Applying For
                  </p>
                  <p className="font-body-lg text-on-surface font-semibold mt-1">
                    {selectedJob.title}
                  </p>
                  <p className="font-body-sm text-on-surface-variant text-xs">{selectedJob.company} • {selectedJob.location}</p>
                  {selectedJob.description && (
                    <div className="mt-3 pt-2.5 border-t border-surface-variant/40 text-xs text-on-surface-variant max-h-24 overflow-y-auto whitespace-pre-line leading-relaxed">
                      {selectedJob.description}
                    </div>
                  )}
                </div>

                {/* File Upload UI */}
                <div className="flex flex-col gap-2">
                  <label className="font-label-md text-on-surface font-bold">Resume / CV *</label>
                  <label className="border-2 border-dashed border-outline-variant hover:border-primary rounded-xl p-8 flex flex-col items-center justify-center text-center bg-surface-container-lowest hover:bg-surface-container transition-colors cursor-pointer group">
                    <input
                      type="file"
                      accept=".pdf,.docx"
                      className="sr-only"
                      onChange={handleResumeUpload}
                    />
                    <span className="material-symbols-outlined text-primary text-[32px] mb-2 group-hover:-translate-y-1 transition-transform">
                      upload_file
                    </span>
                    <p className="font-body-md text-on-surface font-semibold">
                      {resumeName ? resumeName : "Tap to upload resume"}
                    </p>
                    <p className="font-body-sm text-on-surface-variant mt-1 text-[12px]">
                      PDF, DOCX up to 5MB
                    </p>
                  </label>
                </div>

                {/* Cover letter UI */}
                <div className="flex flex-col gap-2">
                  <label className="font-label-md text-on-surface font-bold">Cover Letter (Optional)</label>
                  <textarea
                    className="w-full h-32 bg-surface-container-lowest border border-surface-variant/40 rounded-xl p-3 font-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none transition-shadow"
                    placeholder="Introduce yourself and explain why you'd be a great fit..."
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                  ></textarea>
                </div>
              </div>

              {/* Action Submit */}
              <div className="p-4 border-t border-surface-variant shrink-0 bg-surface sm:rounded-b-2xl">
                <button
                  disabled={isSubmitting || !resumeName}
                  onClick={submitApplication}
                  className="w-full bg-primary text-on-primary py-3 rounded-xl font-label-md shadow-sm hover:bg-primary/90 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed font-bold"
                >
                  {isSubmitting ? (
                    <>
                      <span className="material-symbols-outlined animate-spin text-[20px]">
                        progress_activity
                      </span>
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Application</span>
                      <span className="material-symbols-outlined text-[20px]">send</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Create Job Modal - Accessible to alumni & admin */}
        {isCreateModalOpen && canPostJob && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
            <div
              className="absolute inset-0 bg-on-surface/40 backdrop-blur-sm"
              onClick={() => setIsCreateModalOpen(false)}
            ></div>
            <div className="relative w-full sm:w-[500px] bg-surface rounded-t-3xl sm:rounded-2xl shadow-xl flex flex-col z-10 max-h-[90vh] overflow-hidden animate-slide-up">
              <div className="p-4 flex items-center justify-between border-b border-surface-variant shrink-0">
                <h2 className="font-headline-md text-headline-md text-on-surface">Post a New Job</h2>
                <button
                  className="w-10 h-10 flex items-center justify-center text-on-surface-variant rounded-full hover:bg-surface-container transition-colors"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <form onSubmit={handleCreateJob} className="flex-1 overflow-y-auto">
                <div className="p-4 flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-label-md text-on-surface text-[12px] font-bold">Job Title *</label>
                    <input
                      required
                      className="bg-surface-container-lowest border border-surface-variant/40 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary"
                      placeholder="e.g. Software Engineer Intern"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-label-md text-on-surface text-[12px] font-bold">Company *</label>
                    <input
                      required
                      className="bg-surface-container-lowest border border-surface-variant/40 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary"
                      placeholder="e.g. Google"
                      value={newCompany}
                      onChange={(e) => setNewCompany(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-label-md text-on-surface text-[12px] font-bold">Location</label>
                    <input
                      className="bg-surface-container-lowest border border-surface-variant/40 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary"
                      placeholder="e.g. Ahmedabad, Gujarat (Hybrid)"
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="font-label-md text-on-surface text-[12px] font-bold">Job Type</label>
                      <select
                        className="bg-surface-container-lowest border border-surface-variant/40 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                        value={newType}
                        onChange={(e) => setNewType(e.target.value)}
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Internship">Internship</option>
                        <option value="Part-time">Part-time</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-label-md text-on-surface text-[12px] font-bold">Experience Level</label>
                      <select
                        className="bg-surface-container-lowest border border-surface-variant/40 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                        value={newLevel}
                        onChange={(e) => setNewLevel(e.target.value)}
                      >
                        <option value="Entry Level">Entry Level</option>
                        <option value="Mid-Senior">Mid-Senior</option>
                        <option value="Senior">Senior</option>
                        <option value="Director">Director</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-label-md text-on-surface text-[12px] font-bold">
                      Job Description &amp; Requirements
                    </label>
                    <textarea
                      rows={4}
                      className="bg-surface-container-lowest border border-surface-variant/40 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-primary resize-none font-body-sm text-on-surface placeholder:text-on-surface-variant/60 text-xs leading-relaxed"
                      placeholder="Detail key responsibilities, qualifications, tech stack, and referral guidelines..."
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                    />
                  </div>
                </div>

                <div className="p-4 border-t border-surface-variant bg-surface shrink-0 sm:rounded-b-2xl">
                  <button
                    type="submit"
                    className="w-full bg-primary text-on-primary py-3 rounded-xl font-label-md shadow-sm hover:bg-primary/90 transition-all font-bold cursor-pointer text-center"
                  >
                    Create Job Listing
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Candidate Resume Viewer Modal */}
        {selectedResumeApp && (
          <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-surface-container-lowest rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-surface-container max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95">
              
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b border-surface-container shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]">description</span>
                  </div>
                  <div>
                    <h3 className="font-headline-md text-on-surface font-bold text-lg">
                      Candidate Resume &amp; Portfolio
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      Review uploaded credentials for {selectedResumeApp.applicantName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedResumeApp(null)}
                  className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Close"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>

              {/* Modal Body (Scrollable) */}
              <div className="flex-1 overflow-y-auto py-5 flex flex-col gap-5">
                
                {/* Candidate Overview Card */}
                <div className="bg-surface-container-low p-4 rounded-2xl border border-surface-container grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-on-surface-variant font-medium">Applicant Name:</span>
                    <p className="font-bold text-on-surface text-sm">{selectedResumeApp.applicantName}</p>
                  </div>
                  <div>
                    <span className="text-on-surface-variant font-medium">Contact Email:</span>
                    <p className="font-mono text-on-surface font-semibold">{selectedResumeApp.applicantEmail}</p>
                  </div>
                  <div>
                    <span className="text-on-surface-variant font-medium">Position Applied:</span>
                    <p className="font-semibold text-primary">{selectedResumeApp.jobTitle} • {selectedResumeApp.company}</p>
                  </div>
                  <div>
                    <span className="text-on-surface-variant font-medium">Application Date:</span>
                    <p className="font-medium text-on-surface">{selectedResumeApp.appliedDate}</p>
                  </div>
                </div>

                {/* Uploaded File Banner */}
                <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[28px]">picture_as_pdf</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-on-surface text-sm break-all">
                        {selectedResumeApp.resumeName || "Resume.pdf"}
                      </h4>
                      <p className="text-[11px] text-on-surface-variant">
                        Candidate primary resume document
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => openResumePdf(selectedResumeApp)}
                      className="bg-primary text-on-primary hover:bg-primary/90 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
                    >
                      <span className="material-symbols-outlined text-[16px]">picture_as_pdf</span>
                      <span>Open PDF Resume</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadResumePdf(selectedResumeApp)}
                      className="bg-surface-container-high hover:bg-surface-container-highest text-on-surface px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                      title="Download PDF"
                    >
                      <span className="material-symbols-outlined text-[16px]">download</span>
                      <span>Download</span>
                    </button>
                  </div>
                </div>

                {/* Cover Letter Section */}
                <div className="bg-surface-container-lowest p-4 rounded-2xl border border-surface-container">
                  <h4 className="font-bold text-on-surface text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5 text-primary">
                    <span className="material-symbols-outlined text-[16px]">subject</span>
                    Statement of Interest &amp; Cover Letter
                  </h4>
                  {selectedResumeApp.coverLetter ? (
                    <div className="text-xs text-on-surface whitespace-pre-wrap leading-relaxed p-3 bg-surface-container-low rounded-xl border border-surface-container">
                      {selectedResumeApp.coverLetter}
                    </div>
                  ) : (
                    <p className="text-xs text-on-surface-variant italic">
                      No additional cover letter message was attached with this application.
                    </p>
                  )}
                </div>

                {/* Digital Profile Summary */}
                <div className="bg-surface-container-lowest p-4 rounded-2xl border border-surface-container flex flex-col gap-3">
                  <h4 className="font-bold text-on-surface text-xs uppercase tracking-wider flex items-center gap-1.5 text-tertiary">
                    <span className="material-symbols-outlined text-[16px]">badge</span>
                    Applicant Academic &amp; Profile Summary
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                    <div className="p-2.5 bg-surface-container-low rounded-xl">
                      <span className="text-[11px] text-on-surface-variant block">Academic Program</span>
                      <strong className="text-on-surface">Computer Engineering</strong>
                    </div>
                    <div className="p-2.5 bg-surface-container-low rounded-xl">
                      <span className="text-[11px] text-on-surface-variant block">Institution</span>
                      <strong className="text-on-surface">VSITR Campus</strong>
                    </div>
                    <div className="p-2.5 bg-surface-container-low rounded-xl">
                      <span className="text-[11px] text-on-surface-variant block">Review Status</span>
                      <strong className={
                        selectedResumeApp.status === "Selected" ? "text-emerald-600" :
                        selectedResumeApp.status === "Rejected" ? "text-rose-600" : "text-amber-600"
                      }>
                        {selectedResumeApp.status}
                      </strong>
                    </div>
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="pt-4 border-t border-surface-container flex items-center justify-between gap-3 shrink-0">
                <span className="text-xs text-on-surface-variant">
                  {selectedResumeApp.resumeUrl ? "Direct file verified and ready." : "Document recorded in portal database."}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedResumeApp(null)}
                  className="bg-primary text-on-primary hover:bg-primary/90 px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-sm cursor-pointer"
                >
                  Close Preview
                </button>
              </div>

            </div>
          </div>
        )}

        {/* One-time Review Decision Confirmation Modal */}
        {confirmDecisionData && (
          <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl border border-surface-container animate-in zoom-in-95">
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  confirmDecisionData.status === "Selected" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                }`}>
                  <span className="material-symbols-outlined text-[24px]">
                    {confirmDecisionData.status === "Selected" ? "check_circle" : "cancel"}
                  </span>
                </div>
                <div>
                  <h3 className="font-headline-md text-on-surface font-bold text-base">
                    {confirmDecisionData.status === "Selected" ? "Confirm Candidate Selection" : "Confirm Candidate Rejection"}
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    One-time decision verification
                  </p>
                </div>
              </div>

              {/* Warning Banner */}
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl mb-4 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] text-amber-600 shrink-0 mt-0.5">warning</span>
                <p>
                  <strong>Notice:</strong> This decision is <strong>one-time and final</strong>. Once you select or reject this applicant, the decision is locked and cannot be changed or reset.
                </p>
              </div>

              {/* Candidate Info Box */}
              <div className="p-3.5 bg-surface-container-low rounded-xl border border-surface-container text-xs flex flex-col gap-1.5 mb-5">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant font-medium">Candidate:</span>
                  <span className="font-bold text-on-surface">{confirmDecisionData.application.applicantName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant font-medium">Role applied for:</span>
                  <span className="font-semibold text-on-surface">{confirmDecisionData.application.jobTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant font-medium">Email:</span>
                  <span className="font-mono text-on-surface-variant text-[11px]">{confirmDecisionData.application.applicantEmail}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-surface-container">
                  <span className="text-on-surface-variant font-medium">Decision:</span>
                  <span className={`font-bold uppercase tracking-wider text-[11px] ${
                    confirmDecisionData.status === "Selected" ? "text-emerald-600" : "text-rose-600"
                  }`}>
                    {confirmDecisionData.status === "Selected" ? "Select / Accept" : "Reject"}
                  </span>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setConfirmDecisionData(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-on-surface-variant hover:bg-surface-container cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={updatingCandidateId === confirmDecisionData.application.id}
                  onClick={async () => {
                    const { application, status } = confirmDecisionData;
                    setConfirmDecisionData(null);
                    await handleCandidateDecision(application.id, status);
                  }}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm transition-all cursor-pointer disabled:opacity-50 active:scale-95 ${
                    confirmDecisionData.status === "Selected"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-rose-600 hover:bg-rose-700"
                  }`}
                >
                  {updatingCandidateId === confirmDecisionData.application.id
                    ? "Processing..."
                    : confirmDecisionData.status === "Selected"
                    ? "Confirm & Select Candidate"
                    : "Confirm & Reject Candidate"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Candidate Selection Success & Direct Mail Modal */}
        {selectedCandidateSuccess && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-surface-container animate-scale-up">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                    <span className="material-symbols-outlined text-[26px]">mark_email_read</span>
                  </div>
                  <div>
                    <h3 className="font-headline-md text-on-surface font-bold text-base">
                      Candidate Selected &amp; Notified!
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      {selectedCandidateSuccess.application.applicantName} for {selectedCandidateSuccess.application.jobTitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCandidateSuccess(null)}
                  className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>

              {/* Details card */}
              <div className="p-3.5 bg-surface-container-low rounded-xl border border-surface-container text-xs flex flex-col gap-1.5 mb-4">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant font-medium">Candidate:</span>
                  <span className="font-bold text-on-surface">{selectedCandidateSuccess.application.applicantName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant font-medium">Candidate Email:</span>
                  <span className="font-mono font-semibold text-primary">{selectedCandidateSuccess.application.applicantEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant font-medium">Job Role:</span>
                  <span className="font-semibold text-on-surface">{selectedCandidateSuccess.application.jobTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant font-medium">Company:</span>
                  <span className="font-semibold text-on-surface">{selectedCandidateSuccess.application.company}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant font-medium">Status:</span>
                  <span className="font-bold text-emerald-600">✓ Selected</span>
                </div>
                <div className="pt-2 border-t border-surface-container text-[11px] text-on-surface-variant">
                  An automated selection email has been dispatched by the server. You can also follow up directly with the candidate:
                </div>
              </div>

              {/* 1-Click Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2 pt-1 mb-4">
                <a
                  href={generateSelectionGmailWebLink(
                    selectedCandidateSuccess.application,
                    userProfile?.displayName || user?.displayName || "Recruiter"
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-label-md py-2.5 px-3 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">outgoing_mail</span>
                  <span>Open in Gmail (1-Click)</span>
                </a>

                <a
                  href={generateSelectionMailtoLink(
                    selectedCandidateSuccess.application,
                    userProfile?.displayName || user?.displayName || "Recruiter"
                  )}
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
                    const posterName = userProfile?.displayName || user?.displayName || "The Hiring Team";
                    const copyText = `Dear ${selectedCandidateSuccess.application.applicantName},\n\nCongratulations! We are delighted to inform you that your application for "${selectedCandidateSuccess.application.jobTitle}" at ${selectedCandidateSuccess.application.company} has been reviewed and you have been SELECTED!\n\nPlease check your portal dashboard at ${portalUrl}/jobs for next steps.\n\nBest regards,\n${posterName}\nVSITR Alumni Association`;
                    navigator.clipboard.writeText(copyText);
                    setSelectedCandidateSuccess((prev) => prev ? { ...prev, copied: true } : null);
                  }}
                  className="bg-surface-container hover:bg-surface-container-high text-on-surface px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 border border-surface-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {selectedCandidateSuccess.copied ? "check" : "content_copy"}
                  </span>
                  <span>{selectedCandidateSuccess.copied ? "Copied!" : "Copy Text"}</span>
                </button>
              </div>

              <div className="flex justify-end pt-2 border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setSelectedCandidateSuccess(null)}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-primary text-on-primary hover:bg-primary/90 transition-all cursor-pointer shadow-sm"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </LayoutWrapper>
  );
}
