"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { fetchRegistrationRequests } from "@/lib/api";

interface HeaderProps {
  onToggleSidebar?: () => void;
}

export default function Header({ onToggleSidebar }: HeaderProps) {
  const { user, userProfile, logout } = useAuth();
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  // Poll for pending registration requests for admin
  useEffect(() => {
    if (userProfile?.role !== "admin") return;

    const checkPending = async () => {
      try {
        const reqs = await fetchRegistrationRequests();
        const pending = reqs.filter((r) => r.status === "pending").length;
        setPendingRequestsCount(pending);
      } catch (e) {}
    };

    checkPending();
    const interval = setInterval(checkPending, 4000);
    window.addEventListener("storage", checkPending);

    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", checkPending);
    };
  }, [userProfile?.role]);

  const displayName = userProfile?.displayName || user?.displayName || user?.email?.split("@")[0] || "User";
  const userPhoto = userProfile?.photoURL || user?.photoURL || "";
  const userInitial = displayName.charAt(0).toUpperCase();

  const userRole = userProfile?.role || "student";

  return (
    <header className="fixed top-0 w-full z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,32,69,0.05)] pt-safe">
      {/* Top glowing role accent line */}
      <div
        className={`h-[3px] w-full transition-all duration-300 ${
          userRole === "admin"
            ? "bg-gradient-to-r from-slate-900 via-blue-900 to-slate-700 shadow-[0_0_10px_rgba(15,23,42,0.4)]"
            : userRole === "alumni"
            ? "bg-gradient-to-r from-blue-600 via-indigo-600 to-amber-500 shadow-[0_0_10px_rgba(217,119,6,0.5)]"
            : "bg-gradient-to-r from-teal-500 via-emerald-400 to-cyan-500 shadow-[0_0_10px_rgba(13,148,136,0.5)]"
        }`}
      />
      <div className="max-w-[1280px] mx-auto h-16 px-4 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onToggleSidebar}
            className="w-11 h-11 flex items-center justify-center text-primary rounded-full hover:bg-surface-container transition-colors active:scale-95 cursor-pointer"
            aria-label="Menu"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
          
          <Link href="/home" className="flex items-center gap-2">
            <div className="h-8 w-auto flex items-center gap-2 font-display text-lg font-bold text-primary animate-fade-in">
              <div className="w-7 h-7 rounded bg-surface-container-lowest shadow-sm flex items-center justify-center p-0.5 overflow-hidden border border-surface-variant/30">
                <img
                  alt="VSITR Logo"
                  className="w-full h-full object-contain"
                  src="/app_logo.png"
                />
              </div>
              <span>VSITR</span>
            </div>
          </Link>

          {/* Role Indicator Chip */}
          <div className="hidden sm:block">
            {userRole === "admin" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-900/10 text-slate-900 dark:text-slate-100 border border-slate-900/25 shadow-xs">
                <span className="material-symbols-outlined text-[14px]">shield</span>
                <span>Admin Console</span>
              </span>
            )}
            {userRole === "alumni" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 shadow-xs">
                <span className="material-symbols-outlined text-[14px]">workspace_premium</span>
                <span>Alumni Network</span>
              </span>
            )}
            {userRole === "student" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/30 shadow-xs">
                <span className="material-symbols-outlined text-[14px]">school</span>
                <span>Student Hub</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {userProfile?.role === "admin" && (
            <Link
              href="/admin"
              className="bg-slate-900/10 text-slate-900 hover:bg-slate-900 hover:text-white transition-all px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border border-slate-900/25 relative"
            >
              <span className="material-symbols-outlined text-[16px]">admin_panel_settings</span>
              <span className="hidden sm:inline">Admin Panel</span>
              {pendingRequestsCount > 0 && (
                <span
                  title={`${pendingRequestsCount} registration request(s) awaiting review`}
                  className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-900 text-white font-extrabold shadow-sm animate-pulse ml-0.5"
                >
                  {pendingRequestsCount} review{pendingRequestsCount > 1 ? "s" : ""}
                </span>
              )}
            </Link>
          )}
          {(userProfile?.role === "alumni" || userProfile?.role === "admin") && (
            <Link
              href="/alumni"
              className="bg-primary/10 text-primary hover:bg-primary hover:text-on-primary transition-all px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border border-primary/20"
            >
              <span className="material-symbols-outlined text-[16px]">badge</span>
              <span className="hidden sm:inline">
                {userProfile?.role === "admin" ? "Applicant Reviews" : "Alumni Dashboard"}
              </span>
            </Link>
          )}
          <Link href="/profile" title={`${displayName} - View Profile`}>
            <div
              className={`w-9 h-9 rounded-full bg-primary flex items-center justify-center hover:opacity-90 transition-all cursor-pointer text-on-primary font-bold text-sm shadow-sm overflow-hidden ring-2 ring-offset-2 ring-offset-surface ${
                userRole === "admin"
                  ? "ring-slate-900"
                  : userRole === "alumni"
                  ? "ring-amber-500"
                  : "ring-teal-500"
              }`}
            >
              {userPhoto ? (
                <img src={userPhoto} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                <span>{userInitial}</span>
              )}
            </div>
          </Link>

          {/* Quick Header Sign Out */}
          <button
            type="button"
            onClick={async () => {
              try {
                await logout();
                window.location.replace("/");
              } catch (e) {
                window.location.replace("/");
              }
            }}
            title="Sign Out of Portal"
            className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-error hover:bg-error/10 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
