"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "./Header";
import BottomNav from "./BottomNav";
import { useAuth } from "@/context/AuthContext";

interface LayoutWrapperProps {
  children: React.ReactNode;
}

export default function LayoutWrapper({ children }: LayoutWrapperProps) {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, userProfile, loading, logout } = useAuth();
  const currentRole = userProfile?.role || "student";

  // Global auth route protection: logged-out users are bounced to login
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/");
    }
  }, [user, loading, router]);

  const handleSignOut = async () => {
    setIsSidebarOpen(false);
    try {
      await logout();
      window.location.replace("/");
    } catch (err) {
      window.location.replace("/");
    }
  };

  return (
    <div
      className={`min-h-screen bg-surface flex flex-col theme-${currentRole}`}
      data-role={currentRole}
    >
      {/* Top Navigation */}
      <Header onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      {/* Sidebar Simulation for Desktop / Drawer for Mobile */}
      {isSidebarOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-on-surface/40 backdrop-blur-sm z-[60] cursor-pointer"
            onClick={() => setIsSidebarOpen(false)}
          ></div>
          {/* Sidebar Drawer */}
          <div className="fixed inset-y-0 left-0 w-64 max-w-xs bg-surface-container-lowest shadow-lg flex flex-col p-6 pt-[calc(env(safe-area-inset-top)+24px)] z-[70] animate-slide-in">
            <div className="flex items-center justify-between mb-4 border-b border-surface-variant pb-3 shrink-0">
              <div className="flex flex-col">
                <h2 className="font-display text-md font-bold text-primary">Navigation</h2>
                <div className="mt-1">
                  {currentRole === "admin" && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-900/10 text-slate-900 dark:text-slate-100 border border-slate-900/25">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-800 animate-pulse"></span>
                      Admin Mode
                    </span>
                  )}
                  {currentRole === "alumni" && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                      Alumni Mode
                    </span>
                  )}
                  {currentRole === "student" && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse"></span>
                      Student Mode
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container cursor-pointer text-on-surface-variant hover:text-on-surface active:scale-95 transition-all"
                aria-label="Close menu"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-2 overflow-y-auto">
              {userProfile?.role === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-4 p-3.5 rounded-xl bg-primary/10 text-primary font-bold font-label-md text-left cursor-pointer w-full transition-colors active:scale-[0.98] border border-primary/20 mb-1"
                >
                  <span className="material-symbols-outlined text-primary">admin_panel_settings</span> Admin Dashboard
                </Link>
              )}
              {userProfile?.role === "alumni" && (
                <Link
                  href="/alumni"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-4 p-3.5 rounded-xl bg-primary/10 text-primary font-bold font-label-md text-left cursor-pointer w-full transition-colors active:scale-[0.98] border border-primary/20 mb-1"
                >
                  <span className="material-symbols-outlined text-primary">badge</span> Alumni Dashboard
                </Link>
              )}
              <Link
                href="/home"
                onClick={() => setIsSidebarOpen(false)}
                className="flex items-center gap-4 p-3.5 rounded-xl hover:bg-surface-container font-label-md text-on-surface text-left cursor-pointer w-full transition-colors active:scale-[0.98]"
              >
                <span className="material-symbols-outlined text-primary">home</span> Home
              </Link>
              {currentRole === "student" && (
                <Link
                  href="/directory"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-4 p-3.5 rounded-xl hover:bg-surface-container font-label-md text-on-surface text-left cursor-pointer w-full transition-colors active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined text-primary">person_search</span> Alumni Directory
                </Link>
              )}
              {currentRole !== "admin" && (
                <Link
                  href="/jobs"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-4 p-3.5 rounded-xl hover:bg-surface-container font-label-md text-on-surface text-left cursor-pointer w-full transition-colors active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined text-primary">work</span> Job Board
                </Link>
              )}
              <Link
                href="/events"
                onClick={() => setIsSidebarOpen(false)}
                className="flex items-center gap-4 p-3.5 rounded-xl hover:bg-surface-container font-label-md text-on-surface text-left cursor-pointer w-full transition-colors active:scale-[0.98]"
              >
                <span className="material-symbols-outlined text-primary">calendar_month</span> Events
              </Link>
              <Link
                href="/profile"
                onClick={() => setIsSidebarOpen(false)}
                className="flex items-center gap-4 p-3.5 rounded-xl hover:bg-surface-container font-label-md text-on-surface text-left cursor-pointer w-full transition-colors active:scale-[0.98]"
              >
                <span className="material-symbols-outlined text-primary">account_circle</span> My Profile
              </Link>

              <div className="pt-2 mt-2 border-t border-surface-container">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex items-center gap-4 p-3.5 rounded-xl bg-error/10 hover:bg-error text-error hover:text-white font-label-md font-bold text-left cursor-pointer w-full transition-all active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined text-[20px]">logout</span> Sign Out
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Main Content Area */}
      <main className="flex-1 pt-16 pb-20 max-w-[1280px] w-full mx-auto">
        {children}
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
