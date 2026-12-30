"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LayoutWrapper from "@/components/LayoutWrapper";
import { useAuth } from "@/context/AuthContext";
import {
  fetchJobs,
  fetchEvents,
  fetchRegistrationRequests,
  fetchAlumni,
  fetchAllUsers,
  fetchApplicationsForPoster,
} from "@/lib/api";
import { Job, EventItem, Alumni, Application } from "@/data/mockData";
import { UserProfileData } from "@/lib/firestore";

export default function HomePage() {
  const router = useRouter();
  const { user, userProfile, loading: authLoading } = useAuth();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [events, setEvents] = useState<EventItem[]>([]);
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [alumniList, setAlumniList] = useState<Alumni[]>([]);
  const [allMembers, setAllMembers] = useState<UserProfileData[]>([]);
  const [myApplications, setMyApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  // Active portal view mode (defaults to user's registered role, but allows exploration of all 3 portals)
  const actualRole = userProfile?.role || "student";
  const [activePortalView, setActivePortalView] = useState<"student" | "alumni" | "admin">(actualRole);

  // Keep activePortalView in sync when userProfile loads
  useEffect(() => {
    if (userProfile?.role) {
      setActivePortalView(userProfile.role);
    }
  }, [userProfile?.role]);

  // Protected route check: if unauthenticated, redirect to sign in
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/");
    }
  }, [user, authLoading, router]);

  // Keep authenticated user on home page when browser Back is pressed
  useEffect(() => {
    window.history.pushState(null, "", window.location.href);

    const handlePopState = () => {
      window.history.pushState(null, "", window.location.href);
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  // Fetch all live data for home portal
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [jobsList, eventsList, alumniData, membersData] = await Promise.all([
          fetchJobs(),
          fetchEvents(),
          fetchAlumni(),
          fetchAllUsers(),
        ]);
        setRecentJobs(jobsList.slice(0, 4));
        setEvents(eventsList);
        setAlumniList(alumniData);
        setAllMembers(membersData);

        // Fetch pending requests for admin
        try {
          const reqs = await fetchRegistrationRequests();
          setPendingRequestsCount(reqs.filter((r) => r.status === "pending").length);
        } catch (e) {}

        // Fetch applications for alumni if user is alumni
        if (user && (userProfile?.role === "alumni" || userProfile?.role === "admin")) {
          try {
            const apps = await fetchApplicationsForPoster(user.uid, user.email || "");
            setMyApplications(apps);
          } catch (e) {}
        }
      } catch (err) {
        console.error("Failed to load home portal data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user, userProfile?.role]);

  // User details
  const displayName = userProfile?.displayName || user?.displayName || user?.email?.split("@")[0] || "User";
  const userPhoto = userProfile?.photoURL || user?.photoURL || "";
  const userInitial = displayName.charAt(0).toUpperCase();
  const classYear = userProfile?.classYear || (actualRole === "admin" ? "Administrative Staff" : actualRole === "alumni" ? "Alumni" : "Enrolled Student");
  const department = userProfile?.department || "Computer Science & Engineering";
  const enrollmentNo = userProfile?.enrollmentNo || "";
  const company = userProfile?.company || "";

  // Statistics calculation for Admin & Portals
  const studentMembersCount = useMemo(() => allMembers.filter((m) => m.role === "student").length, [allMembers]);
  const alumniMembersCount = useMemo(() => allMembers.filter((m) => m.role === "alumni").length, [allMembers]);
  const adminMembersCount = useMemo(() => allMembers.filter((m) => m.role === "admin").length, [allMembers]);

  // Department distribution
  const departmentBreakdown = useMemo(() => {
    const counts: Record<string, number> = {
      "Computer Engineering (CE)": 0,
      "Information Technology (IT)": 0,
      "Computer Science & Engg (CSE)": 0,
      "AI & Data Science (AI&DS)": 0,
      "Mechanical / Civil / Electrical": 0,
    };
    allMembers.forEach((m) => {
      const d = (m.department || "").toLowerCase();
      if (d.includes("information technology") || d.includes("it")) {
        counts["Information Technology (IT)"]++;
      } else if (d.includes("ai") || d.includes("data science")) {
        counts["AI & Data Science (AI&DS)"]++;
      } else if (d.includes("science") || d.includes("cse")) {
        counts["Computer Science & Engg (CSE)"]++;
      } else if (d.includes("mechanical") || d.includes("civil") || d.includes("electrical")) {
        counts["Mechanical / Civil / Electrical"]++;
      } else {
        counts["Computer Engineering (CE)"]++;
      }
    });
    return counts;
  }, [allMembers]);

  // Filtered lists by search
  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return events;
    const q = searchQuery.toLowerCase();
    return events.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.description?.toLowerCase().includes(q)
    );
  }, [events, searchQuery]);

  const filteredJobs = useMemo(() => {
    if (!searchQuery.trim()) return recentJobs;
    const q = searchQuery.toLowerCase();
    return recentJobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q)
    );
  }, [recentJobs, searchQuery]);

  // Department-aligned alumni mentors for student
  const relevantAlumniMentors = useMemo(() => {
    const deptAlumni = alumniList.filter((a) => {
      if (!department) return true;
      return a.department?.toLowerCase().includes(department.toLowerCase().slice(0, 4));
    });
    return deptAlumni.length > 0 ? deptAlumni.slice(0, 4) : alumniList.slice(0, 4);
  }, [alumniList, department]);

  return (
    <LayoutWrapper>
      <div className="flex flex-col w-full pb-16 gap-6">

        {/* ========================================================= */}
        {/* TOP INSTITUTIONAL HERO BANNER: VSITR BRANDING */}
        {/* ========================================================= */}
        <div className="mx-4 mt-2 p-5 md:p-6 bg-gradient-to-r from-primary/10 via-surface-container-low to-secondary/10 rounded-3xl border border-primary/20 shadow-xs relative overflow-hidden">
          <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
            <div className="flex items-center gap-3.5">
              <div className="w-13 h-13 rounded-2xl bg-surface-container-lowest shadow-sm flex items-center justify-center p-1.5 border border-primary/20 shrink-0">
                <img
                  src="/app_logo.png"
                  alt="VSITR Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-headline-sm font-bold text-on-surface text-base md:text-lg">
                    Vidush Somany Institute of Technology &amp; Research
                  </h1>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-primary/15 text-primary border border-primary/25">
                    VSITR • KSV
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Constituent Institute of <strong>Kadi Sarva Vishwavidyalaya (KSV)</strong> • Sarva Vidyalaya Campus, Kadi
                </p>
              </div>
            </div>

            {/* Role Portal Indicator & Interactive Perspective Switcher */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 bg-surface-container-lowest/80 backdrop-blur-sm p-1.5 rounded-2xl border border-surface-container shadow-xs">
              <span className="text-[11px] font-semibold text-on-surface-variant px-2 hidden lg:inline">
                Portal View:
              </span>
              <div className="flex items-center gap-1 w-full sm:w-auto">
                {(["student", "alumni", "admin"] as const).map((r) => {
                  const isActive = activePortalView === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setActivePortalView(r)}
                      className={`flex-1 sm:flex-none px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        isActive
                          ? r === "admin"
                            ? "bg-slate-900 text-white shadow-xs"
                            : r === "alumni"
                            ? "bg-amber-600 text-white shadow-xs"
                            : "bg-teal-600 text-white shadow-xs"
                          : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        {r === "student" ? "school" : r === "alumni" ? "workspace_premium" : "shield"}
                      </span>
                      <span>{r} Portal</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* WELCOME USER CARD & LIVE SEARCH */}
        {/* ========================================================= */}
        <div className="mx-4 p-5 md:p-6 bg-surface-container-lowest rounded-3xl border border-surface-container shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-2xl overflow-hidden shadow-sm flex-shrink-0 flex items-center justify-center text-xl font-bold border-2 ${
                activePortalView === "admin"
                  ? "bg-slate-900/10 border-slate-900/30 text-slate-900"
                  : activePortalView === "alumni"
                  ? "bg-amber-500/10 border-amber-500/40 text-amber-700"
                  : "bg-teal-500/10 border-teal-500/40 text-teal-700"
              }`}
            >
              {userPhoto ? (
                <img alt={displayName} className="w-full h-full object-cover" src={userPhoto} />
              ) : (
                <span>{userInitial}</span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-headline-md font-bold text-on-surface text-base md:text-lg">
                  Welcome back, {displayName}!
                </h2>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize flex items-center gap-1 ${
                    activePortalView === "admin"
                      ? "bg-slate-900/10 text-slate-900 dark:text-slate-100 border border-slate-900/25"
                      : activePortalView === "alumni"
                      ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                      : "bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/30"
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {activePortalView === "admin" ? "shield_person" : activePortalView === "alumni" ? "verified" : "school"}
                  </span>
                  {activePortalView === "admin" ? "Portal Administrator" : activePortalView === "alumni" ? "Verified Alumnus" : "Enrolled Student"}
                </span>
              </div>
              <p className="text-xs text-on-surface-variant mt-1">
                {classYear} • {department} {enrollmentNo ? `• Roll: ${enrollmentNo}` : ""}
              </p>
            </div>
          </div>

          {/* Quick Search across campus portal */}
          <div className="w-full md:w-80 relative">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">
              search
            </span>
            <input
              type="text"
              placeholder={
                activePortalView === "student"
                  ? "Search placement drives, events..."
                  : activePortalView === "alumni"
                  ? "Search batchmates, job postings..."
                  : "Search events, drives, members..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-surface-container-low border border-surface-container text-xs text-on-surface outline-none focus:ring-2 focus:ring-primary shadow-xs"
            />
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 1. STUDENT PORTAL SPECIFIC DETAILS & WIDGETS */}
        {/* ========================================================================= */}
        {activePortalView === "student" && (
          <div className="flex flex-col gap-6 px-4 animate-in fade-in duration-200">
            {/* Student Quick Action Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link
                href="/jobs"
                className="p-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white shadow-xs transition-all flex items-center gap-3 active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">work</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs">T&amp;P Job Board</h4>
                  <p className="text-[10px] text-teal-100">Internships &amp; Drives</p>
                </div>
              </Link>

              <Link
                href="/directory"
                className="p-3.5 rounded-2xl bg-surface-container-lowest hover:bg-surface-container border border-surface-container text-on-surface shadow-xs transition-all flex items-center gap-3 active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">person_search</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs">Alumni Mentors</h4>
                  <p className="text-[10px] text-on-surface-variant">Connect with Seniors</p>
                </div>
              </Link>

              <Link
                href="/events"
                className="p-3.5 rounded-2xl bg-surface-container-lowest hover:bg-surface-container border border-surface-container text-on-surface shadow-xs transition-all flex items-center gap-3 active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">celebration</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs">Campus Events</h4>
                  <p className="text-[10px] text-on-surface-variant">Techfest &amp; Meetups</p>
                </div>
              </Link>

              <Link
                href="/profile"
                className="p-3.5 rounded-2xl bg-surface-container-lowest hover:bg-surface-container border border-surface-container text-on-surface shadow-xs transition-all flex items-center gap-3 active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-tertiary/10 text-tertiary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">badge</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs">Student Profile</h4>
                  <p className="text-[10px] text-on-surface-variant">Roll No &amp; Details</p>
                </div>
              </Link>
            </div>

            {/* Student Two-Column Hub: Placement Desk & Examination Notices */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* T&P Training & Placement Desk (2 cols) */}
              <div className="lg:col-span-2 bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-xs flex flex-col gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-surface-container">
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-teal-600 text-[22px]">domain_verification</span>
                    <h3 className="font-headline-sm font-bold text-on-surface text-sm">
                      VSITR Training &amp; Placement (T&amp;P) Cell
                    </h3>
                  </div>
                  <Link href="/jobs" className="text-xs text-primary font-bold hover:underline flex items-center gap-0.5">
                    All Openings <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-2xl bg-surface-container-low border border-surface-container">
                    <span className="text-[10px] text-on-surface-variant font-semibold uppercase">Recruiting Partners</span>
                    <h4 className="text-lg font-extrabold text-on-surface mt-0.5">45+ Tech MNCs</h4>
                    <p className="text-[11px] text-on-surface-variant mt-0.5">TCS, Tech Mahindra, Infosys, Ishan</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-surface-container-low border border-surface-container">
                    <span className="text-[10px] text-on-surface-variant font-semibold uppercase">Campus Drives</span>
                    <h4 className="text-lg font-extrabold text-teal-600 mt-0.5">2026 Batch Open</h4>
                    <p className="text-[11px] text-on-surface-variant mt-0.5">CE, IT, CSE, AI&amp;DS specializations</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-surface-container-low border border-surface-container">
                    <span className="text-[10px] text-on-surface-variant font-semibold uppercase">Placement Support</span>
                    <h4 className="text-lg font-extrabold text-primary mt-0.5">100% Mentorship</h4>
                    <p className="text-[11px] text-on-surface-variant mt-0.5">Alumni mock interviews &amp; resume reviews</p>
                  </div>
                </div>

                {/* Live Campus Job / Internship Drives */}
                <div className="mt-1">
                  <h4 className="text-xs font-bold text-on-surface mb-2.5 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
                    Latest Opportunities for Students
                  </h4>
                  {recentJobs.length === 0 ? (
                    <p className="text-xs text-on-surface-variant italic">No new job openings posted at this moment.</p>
                  ) : (
                    <div className="space-y-2">
                      {recentJobs.slice(0, 3).map((job) => (
                        <Link
                          key={job.id}
                          href="/jobs"
                          className="p-3 rounded-2xl bg-surface-container-low hover:bg-surface-container flex items-center justify-between gap-3 border border-surface-container/60 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-teal-600/10 text-teal-700 font-bold flex items-center justify-center shrink-0 text-xs">
                              {job.company.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <h5 className="font-bold text-xs text-on-surface truncate">{job.title}</h5>
                              <p className="text-[11px] text-on-surface-variant truncate">{job.company} • {job.location}</p>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-teal-600 text-white font-bold text-[10px] shrink-0">
                            Apply Now
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* VSITR Academic & Examination Corner (1 col) */}
              <div className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-xs flex flex-col gap-4">
                <div className="flex items-center gap-2 pb-3 border-b border-surface-container">
                  <span className="material-symbols-outlined text-primary text-[22px]">menu_book</span>
                  <h3 className="font-headline-sm font-bold text-on-surface text-sm">
                    VSITR Academic Notice Board
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="p-3 rounded-2xl bg-surface-container-low border-l-4 border-l-primary">
                    <span className="text-[10px] font-bold text-primary uppercase">Internal Assessments</span>
                    <h5 className="font-bold text-xs text-on-surface mt-0.5">Mid-Semester Exam Timetable</h5>
                    <p className="text-[11px] text-on-surface-variant mt-0.5">All branches (CE, IT, CSE, AI&amp;DS) schedules released.</p>
                  </div>

                  <div className="p-3 rounded-2xl bg-surface-container-low border-l-4 border-l-teal-600">
                    <span className="text-[10px] font-bold text-teal-600 uppercase">University Examination</span>
                    <h5 className="font-bold text-xs text-on-surface mt-0.5">KSV University Exam Forms</h5>
                    <p className="text-[11px] text-on-surface-variant mt-0.5">Submit online examination registrations before deadline.</p>
                  </div>

                  <div className="p-3 rounded-2xl bg-surface-container-low border-l-4 border-l-amber-500">
                    <span className="text-[10px] font-bold text-amber-600 uppercase">Project Submissions</span>
                    <h5 className="font-bold text-xs text-on-surface mt-0.5">Final Year Capstone Review 1</h5>
                    <p className="text-[11px] text-on-surface-variant mt-0.5">Department synopsis presentation &amp; mentor assignment.</p>
                  </div>
                </div>

                <a
                  href="https://vsitr.ac.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto py-2 px-3 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold text-center transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Official College Portal</span>
                  <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                </a>
              </div>
            </div>

            {/* Department Alumni Mentors for Students */}
            <div className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">connect_without_contact</span>
                  <h3 className="font-headline-sm font-bold text-on-surface text-sm">
                    Alumni Mentorship Corner ({department})
                  </h3>
                </div>
                <Link href="/directory" className="text-xs text-primary font-bold hover:underline flex items-center gap-0.5">
                  View All Alumni <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {relevantAlumniMentors.map((alumnus) => (
                  <div
                    key={alumnus.id}
                    className="p-4 rounded-2xl bg-surface-container-low border border-surface-container flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-sm mb-2">
                        {alumnus.name.charAt(0)}
                      </div>
                      <h4 className="font-bold text-xs text-on-surface truncate">{alumnus.name}</h4>
                      <p className="text-[11px] text-on-surface-variant truncate">{alumnus.role} at {alumnus.company}</p>
                      <p className="text-[10px] text-primary font-mono mt-1">{alumnus.classYear} • {alumnus.department}</p>
                    </div>
                    {alumnus.email && (
                      <a
                        href={`mailto:${alumnus.email}?subject=${encodeURIComponent(`Mentorship Request from VSITR Student - ${displayName}`)}`}
                        className="mt-3 py-1.5 px-3 rounded-lg bg-primary text-on-primary hover:bg-primary/90 text-[11px] font-bold text-center block"
                      >
                        Request Mentorship
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Student Clubs & Campus Activities */}
            <div className="p-5 rounded-3xl bg-gradient-to-r from-teal-500/10 via-surface-container to-cyan-500/10 border border-teal-500/20">
              <h4 className="font-bold text-xs text-teal-800 dark:text-teal-200 mb-3 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]">sports_esports</span>
                VSITR Student Innovation Clubs &amp; Campus Life
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-surface-container-lowest rounded-xl shadow-xs">
                  <h5 className="font-bold text-xs text-on-surface">Coding Club</h5>
                  <p className="text-[10px] text-on-surface-variant mt-0.5">Weekly LeetCode &amp; Competitive Programming</p>
                </div>
                <div className="p-3 bg-surface-container-lowest rounded-xl shadow-xs">
                  <h5 className="font-bold text-xs text-on-surface">Hackathon Club</h5>
                  <p className="text-[10px] text-on-surface-variant mt-0.5">Smart India Hackathon (SIH) teams</p>
                </div>
                <div className="p-3 bg-surface-container-lowest rounded-xl shadow-xs">
                  <h5 className="font-bold text-xs text-on-surface">Xenesis Techfest</h5>
                  <p className="text-[10px] text-on-surface-variant mt-0.5">Annual Technical &amp; Cultural Symposium</p>
                </div>
                <div className="p-3 bg-surface-container-lowest rounded-xl shadow-xs">
                  <h5 className="font-bold text-xs text-on-surface">Project &amp; Research Club</h5>
                  <p className="text-[10px] text-on-surface-variant mt-0.5">IoT, Robotics &amp; AI Research Labs</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 2. ALUMNI PORTAL SPECIFIC DETAILS & WIDGETS */}
        {/* ========================================================================= */}
        {activePortalView === "alumni" && (
          <div className="flex flex-col gap-6 px-4 animate-in fade-in duration-200">
            {/* Alumni Quick Action Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link
                href="/alumni"
                className="p-3.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white shadow-xs transition-all flex items-center gap-3 active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">badge</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs">Review Applicants</h4>
                  <p className="text-[10px] text-amber-100">{myApplications.length} Submissions</p>
                </div>
              </Link>

              <Link
                href="/jobs"
                className="p-3.5 rounded-2xl bg-surface-container-lowest hover:bg-surface-container border border-surface-container text-on-surface shadow-xs transition-all flex items-center gap-3 active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">add_box</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs">Post a Job / Referral</h4>
                  <p className="text-[10px] text-on-surface-variant">Hire VSITR Juniors</p>
                </div>
              </Link>

              <Link
                href="/events"
                className="p-3.5 rounded-2xl bg-surface-container-lowest hover:bg-surface-container border border-surface-container text-on-surface shadow-xs transition-all flex items-center gap-3 active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">groups</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs">Alumni Reunions</h4>
                  <p className="text-[10px] text-on-surface-variant">Smruti Meet &amp; Events</p>
                </div>
              </Link>

              <Link
                href="/profile"
                className="p-3.5 rounded-2xl bg-surface-container-lowest hover:bg-surface-container border border-surface-container text-on-surface shadow-xs transition-all flex items-center gap-3 active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">account_circle</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs">Alumni Profile</h4>
                  <p className="text-[10px] text-on-surface-variant">{company || "Manage Profile"}</p>
                </div>
              </Link>
            </div>

            {/* Alumni Two-Column Hub: Giving Back & Recruitment Desk */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Alumni "Giving Back to VSITR" 3-Pillar Desk (2 cols) */}
              <div className="lg:col-span-2 bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-xs flex flex-col gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-surface-container">
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-amber-600 text-[22px]">volunteer_activism</span>
                    <h3 className="font-headline-sm font-bold text-on-surface text-sm">
                      Alumni Giving Back &amp; Campus Impact
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold text-amber-700 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                    VSITR Alumni Association
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-2xl bg-surface-container-low border border-surface-container flex flex-col justify-between">
                    <div>
                      <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-700 flex items-center justify-center mb-2 font-bold text-xs">
                        1
                      </div>
                      <h4 className="font-bold text-xs text-on-surface">Refer VSITR Juniors</h4>
                      <p className="text-[11px] text-on-surface-variant mt-1">Post openings in your organization and refer talented VSITR graduates.</p>
                    </div>
                    <Link href="/jobs" className="mt-3 text-xs font-bold text-amber-700 hover:underline">
                      Post an opening &rarr;
                    </Link>
                  </div>

                  <div className="p-4 rounded-2xl bg-surface-container-low border border-surface-container flex flex-col justify-between">
                    <div>
                      <div className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-700 flex items-center justify-center mb-2 font-bold text-xs">
                        2
                      </div>
                      <h4 className="font-bold text-xs text-on-surface">Expert Masterclass</h4>
                      <p className="text-[11px] text-on-surface-variant mt-1">Conduct guest lectures or webinars on industry trends for your department.</p>
                    </div>
                    <Link href="/events" className="mt-3 text-xs font-bold text-blue-700 hover:underline">
                      Schedule a talk &rarr;
                    </Link>
                  </div>

                  <div className="p-4 rounded-2xl bg-surface-container-low border border-surface-container flex flex-col justify-between">
                    <div>
                      <div className="w-8 h-8 rounded-lg bg-teal-500/15 text-teal-700 flex items-center justify-center mb-2 font-bold text-xs">
                        3
                      </div>
                      <h4 className="font-bold text-xs text-on-surface">Project Mentorship</h4>
                      <p className="text-[11px] text-on-surface-variant mt-1">Guide student capstone innovations in AI, Cloud Computing, and IoT.</p>
                    </div>
                    <Link href="/profile" className="mt-3 text-xs font-bold text-teal-700 hover:underline">
                      Become a mentor &rarr;
                    </Link>
                  </div>
                </div>

                {/* Candidate Applications Review Widget */}
                <div className="mt-2 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center font-bold shrink-0">
                      <span className="material-symbols-outlined text-[20px]">how_to_reg</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-on-surface">Hiring Dashboard for Alumni</h4>
                      <p className="text-[11px] text-on-surface-variant">
                        {myApplications.length > 0
                          ? `You have received ${myApplications.length} candidate applications for your posted jobs.`
                          : "Post an opportunity to receive resumes from pre-verified VSITR students."}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/alumni"
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shrink-0 text-center transition-colors shadow-xs"
                  >
                    Open Review Desk
                  </Link>
                </div>
              </div>

              {/* VSITR Alumni Association & Reunion Hub (1 col) */}
              <div className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-xs flex flex-col gap-4">
                <div className="flex items-center gap-2 pb-3 border-b border-surface-container">
                  <span className="material-symbols-outlined text-amber-600 text-[22px]">diversity_3</span>
                  <h3 className="font-headline-sm font-bold text-on-surface text-sm">
                    Reunion &amp; Batch Network
                  </h3>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-surface-container-low border border-surface-container">
                    <span className="text-[10px] font-bold text-amber-700 uppercase">Annual Gathering</span>
                    <h5 className="font-bold text-on-surface mt-0.5">VSITR Alumni Meet 2026</h5>
                    <p className="text-[11px] text-on-surface-variant mt-1">Sarva Vidyalaya Campus, Kadi. Reconnect with faculty and classmates.</p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-surface-container-low border border-surface-container">
                    <span className="text-[10px] font-bold text-blue-700 uppercase">Batch Directory</span>
                    <h5 className="font-bold text-on-surface mt-0.5">Batches from 2022 to Present</h5>
                    <p className="text-[11px] text-on-surface-variant mt-1">Connect with graduates from Computer Engineering, IT, and CSE.</p>
                  </div>
                </div>

                <div className="mt-auto p-3.5 rounded-2xl bg-surface-container-low border border-surface-container">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase">Community Strength</span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-sm font-extrabold text-on-surface">{alumniMembersCount} Verified Alumni</span>
                    <span className="text-[11px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-md">Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 3. ADMIN PORTAL SPECIFIC DETAILS & WIDGETS */}
        {/* ========================================================================= */}
        {activePortalView === "admin" && (
          <div className="flex flex-col gap-6 px-4 animate-in fade-in duration-200">
            {/* Admin Quick Action Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link
                href="/admin"
                className="p-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white shadow-xs transition-all flex items-center gap-3 active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">admin_panel_settings</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs">Admin Console</h4>
                  <p className="text-[10px] text-slate-300">Member Directory</p>
                </div>
              </Link>

              <Link
                href="/admin"
                className="p-3.5 rounded-2xl bg-surface-container-lowest hover:bg-surface-container border border-surface-container text-on-surface shadow-xs transition-all flex items-center gap-3 active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">pending_actions</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs">Approval Queue</h4>
                  <p className="text-[10px] text-amber-600 font-bold">{pendingRequestsCount} Pending</p>
                </div>
              </Link>

              <Link
                href="/jobs"
                className="p-3.5 rounded-2xl bg-surface-container-lowest hover:bg-surface-container border border-surface-container text-on-surface shadow-xs transition-all flex items-center gap-3 active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">add_box</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs">Post Campus Drive</h4>
                  <p className="text-[10px] text-on-surface-variant">T&amp;P Placement Desk</p>
                </div>
              </Link>

              <Link
                href="/alumni"
                className="p-3.5 rounded-2xl bg-surface-container-lowest hover:bg-surface-container border border-surface-container text-on-surface shadow-xs transition-all flex items-center gap-3 active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">fact_check</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs">Applicant Moderation</h4>
                  <p className="text-[10px] text-on-surface-variant">Job Candidates</p>
                </div>
              </Link>
            </div>

            {/* Admin Live Institutional Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-5 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-teal-600 mb-2">
                  <span className="material-symbols-outlined text-[24px]">school</span>
                  <span className="text-[10px] font-bold bg-teal-500/10 px-2 py-0.5 rounded-md">Enrolled</span>
                </div>
                <h3 className="text-2xl font-black text-on-surface">{studentMembersCount}</h3>
                <p className="text-xs text-on-surface-variant font-semibold mt-0.5">Enrolled Students</p>
              </div>

              <div className="p-5 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-amber-600 mb-2">
                  <span className="material-symbols-outlined text-[24px]">workspace_premium</span>
                  <span className="text-[10px] font-bold bg-amber-500/10 px-2 py-0.5 rounded-md">Verified</span>
                </div>
                <h3 className="text-2xl font-black text-on-surface">{alumniMembersCount}</h3>
                <p className="text-xs text-on-surface-variant font-semibold mt-0.5">Verified Alumni</p>
              </div>

              <div className="p-5 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-amber-700 mb-2">
                  <span className="material-symbols-outlined text-[24px]">pending_actions</span>
                  <span className="text-[10px] font-bold bg-amber-500/20 text-amber-800 px-2 py-0.5 rounded-md animate-pulse">Action Required</span>
                </div>
                <h3 className="text-2xl font-black text-amber-600">{pendingRequestsCount}</h3>
                <p className="text-xs text-on-surface-variant font-semibold mt-0.5">Pending Approvals</p>
              </div>

              <div className="p-5 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-primary mb-2">
                  <span className="material-symbols-outlined text-[24px]">work</span>
                  <span className="text-[10px] font-bold bg-primary/10 px-2 py-0.5 rounded-md">T&amp;P</span>
                </div>
                <h3 className="text-2xl font-black text-on-surface">{recentJobs.length}</h3>
                <p className="text-xs text-on-surface-variant font-semibold mt-0.5">Active Campus Drives</p>
              </div>
            </div>

            {/* Admin Two-Column Hub: Department Breakdown & Pending Queue Alert */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Departmental Strength Breakdown (2 cols) */}
              <div className="lg:col-span-2 bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-surface-container mb-4">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-900 text-[22px]">pie_chart</span>
                    <h3 className="font-headline-sm font-bold text-on-surface text-sm">
                      VSITR Departmental Enrollment Breakdown
                    </h3>
                  </div>
                  <span className="text-xs text-on-surface-variant font-bold">
                    {allMembers.length} Total Registered
                  </span>
                </div>

                <div className="space-y-3">
                  {Object.entries(departmentBreakdown).map(([deptName, count]) => {
                    const percentage = allMembers.length > 0 ? Math.round((count / allMembers.length) * 100) : 0;
                    return (
                      <div key={deptName} className="p-3 rounded-2xl bg-surface-container-low border border-surface-container">
                        <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                          <span className="text-on-surface">{deptName}</span>
                          <span className="text-on-surface-variant font-mono">{count} members ({percentage}%)</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                          <div
                            className="h-full bg-slate-900 rounded-full transition-all duration-500"
                            style={{ width: `${Math.max(percentage, 5)}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Administrative Quick Actions (1 col) */}
              <div className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 pb-3 border-b border-surface-container mb-4">
                    <span className="material-symbols-outlined text-slate-900 text-[22px]">gavel</span>
                    <h3 className="font-headline-sm font-bold text-on-surface text-sm">
                      Governance Operations
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    <Link
                      href="/admin"
                      className="p-3 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center gap-3 border border-surface-container transition-colors text-xs font-bold text-on-surface"
                    >
                      <span className="material-symbols-outlined text-primary text-[18px]">manage_accounts</span>
                      <span>Manage All Accounts &amp; Passwords</span>
                    </Link>

                    <Link
                      href="/admin"
                      className="p-3 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center gap-3 border border-surface-container transition-colors text-xs font-bold text-on-surface"
                    >
                      <span className="material-symbols-outlined text-amber-600 text-[18px]">verified_user</span>
                      <span>Review Alumni Verification Requests</span>
                    </Link>

                    <Link
                      href="/events"
                      className="p-3 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center gap-3 border border-surface-container transition-colors text-xs font-bold text-on-surface"
                    >
                      <span className="material-symbols-outlined text-secondary text-[18px]">campaign</span>
                      <span>Publish Official Campus Event</span>
                    </Link>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-surface-container">
                  <div className="p-3 rounded-xl bg-slate-900/5 text-slate-900 border border-slate-900/15 text-xs">
                    <p className="font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">security</span>
                      System Security Notice
                    </p>
                    <p className="text-[11px] text-on-surface-variant mt-1 leading-relaxed">
                      All review decisions are permanent. Approval dispatch emails are logged in the audit trail.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* COMMON SECTION: UPCOMING EVENTS & CAMPUS SYMPOSIA */}
        {/* ========================================================================= */}
        <div className="px-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-headline-sm font-bold text-on-surface text-base md:text-lg">
                Upcoming Events &amp; Symposia
              </h2>
              <p className="text-xs text-on-surface-variant">
                Hackathons, alumni meets, technical webinars, and college workshops
              </p>
            </div>
            <Link
              href="/events"
              className="font-label-sm text-xs font-bold text-primary flex items-center hover:underline"
            >
              See all <span className="material-symbols-outlined text-[16px] ml-1">arrow_forward</span>
            </Link>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="p-8 bg-surface-container-lowest rounded-3xl border border-surface-container text-center flex flex-col items-center justify-center">
              <span className="material-symbols-outlined text-[36px] text-on-surface-variant/40 mb-2">event_busy</span>
              <p className="font-bold text-sm text-on-surface">No upcoming events found</p>
              <p className="text-xs text-on-surface-variant mt-1">Check back later or view past symposium highlights.</p>
            </div>
          ) : (
            <div
              className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 snap-x scrollbar-hide"
              style={{ scrollbarWidth: "none" }}
            >
              {filteredEvents.map((event) => (
                <div
                  key={event.id}
                  className="snap-start flex-shrink-0 w-68 bg-surface-container-lowest rounded-3xl shadow-xs border border-surface-container overflow-hidden group hover:shadow-md transition-all duration-300 flex flex-col"
                >
                  <div className="h-32 w-full relative overflow-hidden bg-surface-container">
                    {event.imageUrl ? (
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        alt={event.title}
                        src={event.imageUrl}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-primary/40">
                        <span className="material-symbols-outlined text-[40px]">calendar_month</span>
                      </div>
                    )}
                    <div className="absolute top-3 left-3 bg-surface-container-lowest/95 backdrop-blur text-on-surface px-2.5 py-1 rounded-xl flex flex-col items-center justify-center min-w-[48px] shadow-sm">
                      <span className="uppercase text-error text-[10px] font-black">
                        {event.month}
                      </span>
                      <span className="font-extrabold text-base leading-none mt-0.5 text-primary">
                        {event.day}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-xs text-on-surface line-clamp-1 group-hover:text-primary transition-colors">
                        {event.title}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-2 text-on-surface-variant text-[11px]">
                        <span className="material-symbols-outlined text-[15px] text-primary">
                          {event.isVirtual ? "videocam" : "location_on"}
                        </span>
                        <span className="truncate">{event.location}</span>
                      </div>
                    </div>
                    <Link
                      href="/events"
                      className="mt-3 text-[11px] font-bold text-primary hover:underline flex items-center justify-between pt-2 border-t border-surface-container"
                    >
                      <span>View Details</span>
                      <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* COMMON SECTION: RECENT CAREER DRIVES (STUDENT & ALUMNI) */}
        {/* ========================================================================= */}
        <div className="px-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-headline-sm font-bold text-on-surface text-base md:text-lg">
                Recent Career &amp; Internship Opportunities
              </h2>
              <p className="text-xs text-on-surface-variant">
                Verified campus placements and alumni job referrals
              </p>
            </div>
            <Link
              href="/jobs"
              className="font-label-sm text-xs font-bold text-primary flex items-center hover:underline"
            >
              View Board <span className="material-symbols-outlined text-[16px] ml-1">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredJobs.slice(0, 4).map((job) => (
              <Link
                key={job.id}
                href="/jobs"
                className="bg-surface-container-lowest rounded-2xl p-4 shadow-xs border border-surface-container flex gap-3.5 items-center hover:shadow-md hover:bg-surface-container-low transition-all active:scale-[0.99]"
              >
                <div
                  className={`w-12 h-12 rounded-xl ${
                    job.logoColorClass || "bg-primary/10 text-primary"
                  } flex items-center justify-center flex-shrink-0 font-bold overflow-hidden text-sm shadow-inner`}
                >
                  {job.logoUrl ? (
                    <img className="w-full h-full object-cover" src={job.logoUrl} alt={job.company} />
                  ) : (
                    <span>{job.logoText || job.company?.slice(0, 2).toUpperCase()}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-xs text-on-surface truncate">
                      {job.title}
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-700 border border-teal-500/20 shrink-0">
                      {job.type || "Full Time"}
                    </span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant mt-0.5 truncate">
                    {job.company} • {job.location}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* INSTITUTIONAL OVERVIEW: VIDUSH SOMANY INSTITUTE OF TECHNOLOGY & RESEARCH */}
        {/* ========================================================================= */}
        <div className="mx-4 p-6 md:p-8 bg-surface-container-lowest rounded-3xl border border-surface-container shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-surface-container">
            <div>
              <span className="text-[11px] font-bold text-primary uppercase tracking-wider flex items-center gap-1.5 mb-1">
                <span className="material-symbols-outlined text-[16px]">account_balance</span>
                Institutional Profile
              </span>
              <h2 className="font-headline-md font-bold text-on-surface text-lg md:text-xl">
                About Vidush Somany Institute of Technology &amp; Research (VSITR)
              </h2>
              <p className="text-xs text-on-surface-variant mt-1 max-w-3xl leading-relaxed">
                Vidush Somany Institute of Technology &amp; Research (VSITR) is a premier engineering college approved by AICTE and a constituent institute of <strong>Kadi Sarva Vishwavidyalaya (KSV)</strong>, established under the aegis of Sarva Vidyalaya Kelavani Mandal (SVKM). We offer industry-aligned B.E. programs with an emphasis on research, ethics, and hands-on skill development under the National Education Policy (NEP) framework.
              </p>
            </div>

            <a
              href="https://vsitr.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary/95 text-xs font-bold shrink-0 transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <span>Visit Official Website</span>
              <span className="material-symbols-outlined text-[16px]">open_in_new</span>
            </a>
          </div>

          {/* Academic Engineering Departments Grid */}
          <div>
            <h3 className="font-bold text-xs text-on-surface uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-primary">engineering</span>
              Academic Engineering Departments
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-surface-container-low border border-surface-container">
                <h4 className="font-bold text-xs text-on-surface">Computer Engineering (CE)</h4>
                <p className="text-[11px] text-on-surface-variant mt-1 leading-relaxed">
                  Advanced Software Systems, Data Structures, Algorithms, Cloud Architecture &amp; Web Technologies.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-surface-container-low border border-surface-container">
                <h4 className="font-bold text-xs text-on-surface">Information Technology (IT)</h4>
                <p className="text-[11px] text-on-surface-variant mt-1 leading-relaxed">
                  Cybersecurity, Network Engineering, Database Administration &amp; Enterprise Software Engineering.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-surface-container-low border border-surface-container">
                <h4 className="font-bold text-xs text-on-surface">AI &amp; Data Science (AI&amp;DS)</h4>
                <p className="text-[11px] text-on-surface-variant mt-1 leading-relaxed">
                  Deep Learning, Predictive Modeling, Big Data Analytics, Computer Vision &amp; Neural Networks.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-surface-container-low border border-surface-container">
                <h4 className="font-bold text-xs text-on-surface">Computer Science &amp; Engg (CSE)</h4>
                <p className="text-[11px] text-on-surface-variant mt-1 leading-relaxed">
                  Theoretical Computing, Operating Systems, Compiler Design &amp; High-Performance Computing.
                </p>
              </div>
            </div>
          </div>

          {/* Top Recruiters & Placement Partners Banner */}
          <div className="p-4 rounded-2xl bg-surface-container-low border border-surface-container">
            <h4 className="font-bold text-xs text-on-surface mb-2.5 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-teal-600">handshake</span>
              Key Industry Recruiters &amp; Placement Partners
            </h4>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {[
                "Tata Consultancy Services (TCS)",
                "Tech Mahindra",
                "Infosys",
                "Ishan Technologies",
                "TatvaSoft",
                "Gateway Group",
                "L&T Infotech",
                "Adani Group",
                "Cybercom Creation",
                "eInfochips",
              ].map((recruiter) => (
                <span
                  key={recruiter}
                  className="px-3 py-1 rounded-xl bg-surface-container-lowest text-on-surface font-semibold text-[11px] border border-surface-container shadow-2xs"
                >
                  {recruiter}
                </span>
              ))}
            </div>
          </div>

          {/* College Quick Info & Campus Contact */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-on-surface-variant border-t border-surface-container">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-primary">pin_drop</span>
              <span>Sarva Vidyalaya Campus, Behind Railway Station, Kadi, Gujarat 382715</span>
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <a href="https://ksv.ac.in/" target="_blank" rel="noopener noreferrer" className="hover:text-primary underline">
                Kadi Sarva Vishwavidyalaya (KSV)
              </a>
              <span>•</span>
              <a href="https://vsitr.ac.in/" target="_blank" rel="noopener noreferrer" className="hover:text-primary underline">
                vsitr.ac.in
              </a>
              <span>•</span>
              <span>T&amp;P Desk: placement@vsitr.ac.in</span>
            </div>
          </div>
        </div>

      </div>
    </LayoutWrapper>
  );
}
