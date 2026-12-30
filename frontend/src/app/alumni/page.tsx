"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import LayoutWrapper from "@/components/LayoutWrapper";
import { useAuth } from "@/context/AuthContext";
import { Job, Application } from "@/data/mockData";
import {
  fetchJobs,
  fetchApplicationsForPoster,
  fetchAllApplicationsViaApi,
  updateApplicationStatusViaApi,
  generateSelectionGmailWebLink,
  generateSelectionMailtoLink,
} from "@/lib/api";
import { openResumePdf, downloadResumePdf } from "@/lib/pdfHelper";

export default function AlumniDashboardPage() {
  const { userProfile, user } = useAuth();
  const isAlumni = userProfile?.role === "alumni" || userProfile?.role === "admin";

  const [postedJobs, setPostedJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingAppId, setUpdatingAppId] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Resume viewer modal state
  const [selectedResumeApp, setSelectedResumeApp] = useState<Application | null>(null);

  // Candidate Selection Success & Mail Modal state
  const [selectedCandidateSuccess, setSelectedCandidateSuccess] = useState<{
    application: Application;
    copied?: boolean;
  } | null>(null);

  // One-time review decision confirmation modal state
  const [confirmDecisionData, setConfirmDecisionData] = useState<{
    application: Application;
    status: "Selected" | "Rejected";
  } | null>(null);

  // Filters
  const [selectedJobFilter, setSelectedJobFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const userUid = userProfile?.uid || user?.uid || "";
  const userEmail = userProfile?.email || user?.email || "";

  useEffect(() => {
    async function loadAlumniData() {
      try {
        setLoading(true);
        const isAdmin = userProfile?.role === "admin";
        const allJobs = await fetchJobs();
        const myJobs = isAdmin
          ? allJobs
          : allJobs.filter(
              (j) =>
                (j.postedBy && j.postedBy === userUid) ||
                (j.postedByEmail && j.postedByEmail.toLowerCase() === userEmail.toLowerCase())
            );

        setPostedJobs(myJobs);

        if (isAdmin) {
          const allApps = await fetchAllApplicationsViaApi();
          setApplications(allApps);
        } else {
          const myJobIds = myJobs.map((j) => j.id);
          const apps = await fetchApplicationsForPoster(userUid, userEmail);
          const finalApps = apps.filter(
            (a) =>
              (a.posterId && a.posterId === userUid) ||
              (a.posterEmail && a.posterEmail.toLowerCase() === userEmail.toLowerCase()) ||
              myJobIds.includes(a.jobId)
          );
          setApplications(finalApps);
        }
      } catch (err) {
        console.error("Failed to load applicant review data:", err);
      } finally {
        setLoading(false);
      }
    }

    if (userUid || userEmail) {
      loadAlumniData();
    } else {
      setLoading(false);
    }
  }, [userUid, userEmail, userProfile?.role]);

  // Handle Candidate Status Change (One-time locked decision: Selected or Rejected)
  const handleStatusChange = async (
    applicationId: string,
    newStatus: "Selected" | "Rejected"
  ) => {
    // Check if candidate status is already finalized
    const currentApp = applications.find((a) => a.id === applicationId);
    if (currentApp && (currentApp.status === "Selected" || currentApp.status === "Rejected")) {
      alert(`Decision locked: Candidate ${currentApp.applicantName} has already been ${currentApp.status}. Decisions are one-time and permanent.`);
      return;
    }

    setUpdatingAppId(applicationId);
    try {
      const posterName = userProfile?.displayName || user?.displayName || "Recruiter";
      const posterEmail = userProfile?.email || user?.email || "";
      await updateApplicationStatusViaApi(applicationId, newStatus, {
        posterName,
        posterEmail,
      });

      // Update state locally
      setApplications((prev) =>
        prev.map((app) =>
          app.id === applicationId ? { ...app, status: newStatus } : app
        )
      );

      if (newStatus === "Selected" && currentApp) {
        setSelectedCandidateSuccess({
          application: { ...currentApp, status: "Selected" },
        });
      }

      const statusMsg =
        newStatus === "Selected"
          ? `Decision Final: Candidate ${currentApp?.applicantName || ""} has been Selected! A selection email notification has been dispatched to ${currentApp?.applicantEmail || "the candidate"}.`
          : `Decision Final: Candidate ${currentApp?.applicantName || ""} has been Rejected. One-time decision is permanently locked.`;
      
      setNotification(statusMsg);
      setTimeout(() => setNotification(null), 6000);
    } catch (err: any) {
      console.error("Failed to update candidate status:", err);
      alert(err?.message || "Failed to update candidate status. Please try again.");
    } finally {
      setUpdatingAppId(null);
    }
  };

  // Filtered applicants
  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesJob =
        selectedJobFilter === "ALL" || app.jobId === selectedJobFilter;
      const matchesStatus =
        statusFilter === "ALL" || app.status === statusFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        app.applicantName.toLowerCase().includes(q) ||
        app.applicantEmail.toLowerCase().includes(q) ||
        app.jobTitle.toLowerCase().includes(q) ||
        (app.coverLetter && app.coverLetter.toLowerCase().includes(q));

      return matchesJob && matchesStatus && matchesSearch;
    });
  }, [applications, selectedJobFilter, statusFilter, searchQuery]);

  // Metric counts
  const totalApplicants = applications.length;
  const selectedCount = applications.filter((a) => a.status === "Selected").length;
  const rejectedCount = applications.filter((a) => a.status === "Rejected").length;
  const reviewCount = applications.filter((a) => a.status === "Under Review").length;

  if (!isAlumni && !loading) {
    return (
      <LayoutWrapper>
        <div className="max-w-xl mx-auto px-4 py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-error/10 text-error flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-[32px]">lock</span>
          </div>
          <h1 className="font-headline-md text-headline-md text-on-surface font-bold">
            Alumni Access Only
          </h1>
          <p className="font-body-md text-on-surface-variant mt-2">
            The Alumni Career & Applicants Dashboard is reserved for verified alumni members who post job listings and evaluate student applications.
          </p>
          <Link
            href="/jobs"
            className="mt-6 inline-block bg-primary text-on-primary px-6 py-2.5 rounded-xl font-label-md font-bold hover:bg-primary/90 transition-all shadow-sm"
          >
            Explore Job Opportunities
          </Link>
        </div>
      </LayoutWrapper>
    );
  }

  return (
    <LayoutWrapper>
      <div className="flex flex-col w-full px-4 gap-6 mt-4 pb-20 max-w-6xl mx-auto">
        
        {/* Toast Notification */}
        {notification && (
          <div className="fixed top-20 right-4 z-[100] max-w-md bg-on-surface text-surface px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 animate-slide-down border border-outline-variant/20">
            <span className="material-symbols-outlined text-tertiary text-[22px]">
              check_circle
            </span>
            <p className="text-xs font-semibold flex-1">{notification}</p>
            <button
              onClick={() => setNotification(null)}
              className="text-surface/70 hover:text-surface"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        )}

        {/* Header Banner */}
        <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 shadow-sm border border-surface-container flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold mb-3 border border-primary/20">
              <span className="material-symbols-outlined text-[16px]">school</span>
              Alumni Hiring & Applicant Portal
            </div>
            <h1 className="font-headline-lg-mobile md:font-display text-headline-lg-mobile md:text-2xl text-on-surface font-bold">
              Review Job Applicants & Manage Postings
            </h1>
            <p className="font-body-md text-on-surface-variant mt-2 text-sm leading-relaxed">
              Review candidates who applied for your posted opportunities. Inspect their uploaded resume, cover letters, and select or reject applicants with instant feedback on their application tracking view.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap sm:flex-nowrap gap-3">
            <Link
              href="/home"
              className="bg-surface-container-low hover:bg-surface-container text-on-surface border border-surface-container px-4 py-2.5 rounded-xl font-label-md font-bold shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              Back to Home
            </Link>
            <Link
              href="/jobs"
              className="bg-primary text-on-primary hover:bg-primary/90 px-5 py-2.5 rounded-xl font-label-md font-bold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer text-xs"
            >
              <span className="material-symbols-outlined text-[18px]">add_box</span>
              Post Another Job
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-surface-container flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">group</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-on-surface">{totalApplicants}</p>
              <p className="text-xs text-on-surface-variant font-medium">Total Applicants</p>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-surface-container flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">hourglass_top</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600">{reviewCount}</p>
              <p className="text-xs text-on-surface-variant font-medium">Under Review</p>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-surface-container flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">check_circle</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-600">{selectedCount}</p>
              <p className="text-xs text-on-surface-variant font-medium">Selected Candidates</p>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-surface-container flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">cancel</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-rose-600">{rejectedCount}</p>
              <p className="text-xs text-on-surface-variant font-medium">Rejected Candidates</p>
            </div>
          </div>
        </div>

        {/* Filter Controls & Search */}
        <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-surface-container flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="flex-1 relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
              search
            </span>
            <input
              type="text"
              placeholder="Search by candidate name, email, or cover letter..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-surface-container-low rounded-xl text-xs text-on-surface placeholder:text-on-surface-variant outline-none focus:ring-2 focus:ring-primary border border-surface-container"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-3">
            {/* Filter by Job */}
            <select
              value={selectedJobFilter}
              onChange={(e) => setSelectedJobFilter(e.target.value)}
              className="bg-surface-container-low border border-surface-container text-on-surface text-xs font-semibold px-3 py-2 rounded-xl outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="ALL">All Posted Jobs ({postedJobs.length})</option>
              {postedJobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} ({j.company})
                </option>
              ))}
            </select>

            {/* Filter by Status */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-surface-container-low border border-surface-container text-on-surface text-xs font-semibold px-3 py-2 rounded-xl outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="Under Review">Under Review</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Applicants List */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[22px]">badge</span>
              Candidate Applicants ({filteredApplications.length})
            </h2>
          </div>

          {loading ? (
            <div className="p-16 text-center bg-surface-container-lowest rounded-2xl border border-surface-container flex flex-col items-center justify-center">
              <span className="material-symbols-outlined animate-spin text-[36px] text-primary mb-2">
                progress_activity
              </span>
              <p className="text-xs text-on-surface-variant font-medium">Loading applicant records...</p>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="p-16 text-center bg-surface-container-lowest rounded-2xl border border-dashed border-outline-variant/30 flex flex-col items-center justify-center">
              <span className="material-symbols-outlined text-[48px] text-outline opacity-40 mb-2">
                group_off
              </span>
              <h3 className="font-headline-md text-on-surface font-bold">No Applicants Found</h3>
              <p className="font-body-sm text-on-surface-variant text-xs mt-1 max-w-sm">
                {applications.length === 0
                  ? "When students or fellow members apply to your job listings, their submitted profiles and resumes will appear here for your review."
                  : "No applicants matched your current search filters. Try clearing the filter."}
              </p>
              {applications.length === 0 && (
                <Link
                  href="/jobs"
                  className="mt-4 bg-primary text-on-primary px-5 py-2 rounded-xl text-xs font-bold hover:bg-primary/90 transition-all shadow-sm"
                >
                  View Job Board
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredApplications.map((app) => {
                const isSelected = app.status === "Selected";
                const isRejected = app.status === "Rejected";
                const isBusy = updatingAppId === app.id;

                return (
                  <div
                    key={app.id}
                    className={`bg-surface-container-lowest rounded-2xl p-6 shadow-sm border transition-all ${
                      isSelected
                        ? "border-emerald-500/40 bg-emerald-500/[0.02]"
                        : isRejected
                        ? "border-rose-500/30 bg-rose-500/[0.02]"
                        : "border-surface-container hover:border-outline-variant/40"
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      
                      {/* Left: Applicant Information */}
                      <div className="flex-1 flex flex-col sm:flex-row sm:items-start gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 text-primary font-bold text-lg flex items-center justify-center shrink-0 border border-primary/20">
                          {app.applicantName?.charAt(0).toUpperCase() || "A"}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-headline-md text-base text-on-surface font-bold truncate">
                              {app.applicantName}
                            </h3>
                            <span className="bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                              {app.applicantRole || "student"}
                            </span>
                            <span className="text-xs text-on-surface-variant font-medium">
                              Applied on {app.appliedDate}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-on-surface-variant">
                            <a
                              href={`mailto:${app.applicantEmail}`}
                              className="text-primary hover:underline flex items-center gap-1 font-semibold"
                            >
                              <span className="material-symbols-outlined text-[14px]">mail</span>
                              {app.applicantEmail}
                            </a>
                            <span>•</span>
                            <span className="flex items-center gap-1 font-medium text-on-surface">
                              <span className="material-symbols-outlined text-[14px] text-tertiary">work</span>
                              Role: <strong>{app.jobTitle}</strong> ({app.company})
                            </span>
                          </div>

                          {/* Resume & Documents */}
                          <div className="mt-3 flex flex-wrap items-center gap-2.5">
                            <div className="inline-flex items-center gap-1.5 bg-surface-container px-3 py-1.5 rounded-lg text-xs font-semibold text-on-surface border border-surface-container-high">
                              <span className="material-symbols-outlined text-[16px] text-primary">
                                description
                              </span>
                              <span>{app.resumeName || "Resume.pdf"}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => openResumePdf(app)}
                              className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-on-primary px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm cursor-pointer active:scale-95"
                              title="Open candidate PDF resume in new tab"
                            >
                              <span className="material-symbols-outlined text-[16px]">picture_as_pdf</span>
                              <span>Open PDF Resume</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedResumeApp(app)}
                              className="inline-flex items-center gap-1.5 bg-surface-container hover:bg-surface-container-high text-on-surface px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm cursor-pointer border border-surface-container active:scale-95"
                            >
                              <span className="material-symbols-outlined text-[16px]">visibility</span>
                              <span>Preview Portfolio</span>
                            </button>
                          </div>

                          {/* Cover letter expandable */}
                          {app.coverLetter && (
                            <details className="mt-3 group">
                              <summary className="text-xs font-bold text-primary hover:underline cursor-pointer list-none flex items-center gap-1">
                                <span className="material-symbols-outlined text-[14px]">notes</span>
                                Read Candidate Cover Letter
                              </summary>
                              <div className="mt-2 p-3 bg-surface rounded-xl border border-surface-container text-xs text-on-surface whitespace-pre-wrap leading-relaxed">
                                {app.coverLetter}
                              </div>
                            </details>
                          )}
                        </div>
                      </div>

                      {/* Right: Decision Controls & Status */}
                      <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-surface-container">
                        {/* Current Status Badge */}
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-on-surface-variant">Status:</span>
                          {isSelected ? (
                            <span className="bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
                              <span className="material-symbols-outlined text-[16px] text-emerald-600">
                                check_circle
                              </span>
                              Selected • Decision Final
                            </span>
                          ) : isRejected ? (
                            <span className="bg-rose-600/15 text-rose-700 dark:text-rose-300 border border-rose-500/40 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
                              <span className="material-symbols-outlined text-[16px] text-rose-600">
                                cancel
                              </span>
                              Rejected • Decision Final
                            </span>
                          ) : (
                            <span className="bg-amber-600/15 text-amber-700 dark:text-amber-300 border border-amber-500/40 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
                              <span className="material-symbols-outlined text-[16px] text-amber-600">
                                hourglass_top
                              </span>
                              Under Review (Pending Decision)
                            </span>
                          )}
                        </div>

                        {/* Action Buttons: One-time decision controls */}
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          {isSelected ? (
                            <span className="text-xs text-emerald-700 dark:text-emerald-300 font-bold px-3 py-1.5 bg-emerald-500/10 rounded-xl border border-emerald-500/30 flex items-center gap-1 shadow-sm">
                              <span className="material-symbols-outlined text-[16px] text-emerald-600">lock</span>
                              One-time decision locked (Selected)
                            </span>
                          ) : isRejected ? (
                            <span className="text-xs text-rose-700 dark:text-rose-300 font-bold px-3 py-1.5 bg-rose-500/10 rounded-xl border border-rose-500/30 flex items-center gap-1 shadow-sm">
                              <span className="material-symbols-outlined text-[16px] text-rose-600">lock</span>
                              One-time decision locked (Rejected)
                            </span>
                          ) : (
                            <>
                              <button
                                disabled={isBusy}
                                onClick={() => setConfirmDecisionData({ application: app, status: "Selected" })}
                                className="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95 bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
                                title="Accept / Select candidate (One-time decision)"
                              >
                                <span className="material-symbols-outlined text-[16px]">check</span>
                                <span>Select</span>
                              </button>

                              <button
                                disabled={isBusy}
                                onClick={() => setConfirmDecisionData({ application: app, status: "Rejected" })}
                                className="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95 bg-rose-600/10 text-rose-700 hover:bg-rose-600 hover:text-white border border-rose-600/20 disabled:opacity-50"
                                title="Reject candidate (One-time decision)"
                              >
                                <span className="material-symbols-outlined text-[16px]">close</span>
                                <span>Reject</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Candidate Resume Viewer Modal */}
        {selectedResumeApp && (
          <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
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

                {/* Simulated Digital Resume Summary */}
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
          <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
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
                  disabled={updatingAppId === confirmDecisionData.application.id}
                  onClick={async () => {
                    const { application, status } = confirmDecisionData;
                    setConfirmDecisionData(null);
                    await handleStatusChange(application.id, status);
                  }}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm transition-all cursor-pointer disabled:opacity-50 active:scale-95 ${
                    confirmDecisionData.status === "Selected"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-rose-600 hover:bg-rose-700"
                  }`}
                >
                  {updatingAppId === confirmDecisionData.application.id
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
                  <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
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
                  <span className="text-on-surface-variant font-medium">Role:</span>
                  <span className="font-semibold text-on-surface">{selectedCandidateSuccess.application.jobTitle}</span>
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
