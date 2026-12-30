"use client";

import React, { useState } from "react";
import Link from "next/link";
import LayoutWrapper from "@/components/LayoutWrapper";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { uploadPhotoViaApi } from "@/lib/api";
import {
  sanitizePhoneNumber,
  handlePhoneKeyDown,
  validatePhoneNumber,
  validateFullName,
  sanitizeEnrollmentNo,
} from "@/lib/validation";

function compressImage(file: File, maxDimension = 400, quality = 0.85): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const dataUrl = readerEvent.target?.result as string;
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxDimension) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          }
        } else {
          if (height > maxDimension) {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, userProfile, updateUserProfilePhoto, updateUserProfileDetails, logout, loading } = useAuth();

  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [photoUrlInput, setPhotoUrlInput] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDept, setEditDept] = useState("");
  const [editClassYear, setEditClassYear] = useState("");
  const [editCompany, setEditCompany] = useState("");
  const [editEnrollmentNo, setEditEnrollmentNo] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editBio, setEditBio] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [copiedEnrollment, setCopiedEnrollment] = useState(false);

  // Protected route check
  React.useEffect(() => {
    if (!loading && !user) {
      router.replace("/");
    }
  }, [user, loading, router]);

  // When user clicks browser Back inside profile, smoothly redirect to home page
  React.useEffect(() => {
    window.history.pushState(null, "", window.location.href);
    const handlePopState = () => {
      router.replace(userProfile?.role === "admin" ? "/admin" : "/home");
    };
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [router, userProfile?.role]);

  const handleSignOut = async () => {
    try {
      await logout();
      window.location.replace("/");
    } catch (err) {
      console.error("Sign out error:", err);
      window.location.replace("/");
    }
  };

  const displayName = userProfile?.displayName || user?.displayName || user?.email?.split("@")[0] || "User";
  const displayEmail = user?.email || userProfile?.email || "";
  const userPhoto = userProfile?.photoURL || user?.photoURL || "";
  const userInitial = displayName.charAt(0).toUpperCase();
  const enrollmentNo = userProfile?.enrollmentNo || "";
  const phoneNumber = userProfile?.phoneNumber || "";
  const isStudent = userProfile?.role === "student" || (!userProfile?.role);
  const isAlumni = userProfile?.role === "alumni";
  const isAdmin = userProfile?.role === "admin";
  const userRole =
    userProfile?.role === "admin"
      ? "Portal Administrator"
      : userProfile?.role === "alumni"
      ? "Alumni Partner"
      : "Student Member";
  const classYear = userProfile?.role === "admin" ? "Administrative Staff" : (userProfile?.classYear || "Class of '27");
  const department = userProfile?.department || (userProfile?.role === "admin" ? "Administration" : "Computer Science");
  const company = userProfile?.company || (userProfile?.role === "admin" ? "VSITR Portal Admin" : "");
  const bio = userProfile?.bio || (userProfile?.role === "admin" ? "System Administrator with full access to user management and portal controls." : "Member of the VSITR Alumni Community.");

  const openPhotoModal = () => {
    setPhotoUrlInput(userPhoto);
    setPhotoPreview(userPhoto || null);
    setUploadStatus(null);
    setIsPhotoModalOpen(true);
  };

  const handleSavePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = photoUrlInput.trim();
    if (!url) return;
    setIsSaving(true);
    setUploadStatus("Saving photo...");
    try {
      await updateUserProfilePhoto(url);
      setUploadStatus("Photo updated!");
      setTimeout(() => {
        setIsPhotoModalOpen(false);
        setUploadStatus(null);
      }, 500);
    } catch (err: any) {
      alert("Failed to update profile photo: " + (err?.message || "Unknown error"));
      setUploadStatus(null);
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file (e.g. JPG, PNG, WebP).");
      return;
    }

    setIsSaving(true);
    setUploadStatus("Processing image...");

    try {
      // 1. Client-side downscaling and compression to avatar dimensions
      const compressedDataUrl = await compressImage(file, 400, 0.85);
      setPhotoPreview(compressedDataUrl);
      setUploadStatus("Uploading image...");

      // 2. Upload to backend for persistent hosted URL
      let finalUrl = compressedDataUrl;
      try {
        const hostedUrl = await uploadPhotoViaApi(compressedDataUrl);
        if (hostedUrl) finalUrl = hostedUrl;
      } catch (uploadErr) {
        console.warn("Backend upload notice, using compressed image:", uploadErr);
      }

      // 3. Persist to Firestore and Auth
      setUploadStatus("Saving to profile...");
      await updateUserProfilePhoto(finalUrl);

      setUploadStatus("Photo updated successfully!");
      setTimeout(() => {
        setIsPhotoModalOpen(false);
        setPhotoPreview(null);
        setUploadStatus(null);
      }, 600);
    } catch (err: any) {
      console.error("Failed to update photo:", err);
      alert("Failed to update photo: " + (err?.message || "Unknown error"));
      setUploadStatus(null);
    } finally {
      setIsSaving(false);
    }
  };

  const openEditModal = () => {
    setEditName(displayName);
    setEditDept(department);
    setEditClassYear(classYear);
    setEditCompany(company);
    setEditEnrollmentNo(enrollmentNo);
    setEditPhone(phoneNumber);
    setEditBio(bio);
    setIsEditModalOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    const nameCheck = validateFullName(editName, true);
    if (!nameCheck.isValid) {
      alert(nameCheck.error || "Please enter a valid full name.");
      return;
    }

    if (editPhone.trim()) {
      const phoneCheck = validatePhoneNumber(editPhone, false);
      if (!phoneCheck.isValid) {
        alert(phoneCheck.error || "Phone number must be exactly 10 digits without letters or special characters.");
        return;
      }
    }

    setIsSaving(true);
    try {
      await updateUserProfileDetails({
        displayName: editName.trim(),
        department: editDept.trim(),
        classYear: editClassYear.trim(),
        company: editCompany.trim(),
        enrollmentNo: sanitizeEnrollmentNo(editEnrollmentNo),
        phoneNumber: sanitizePhoneNumber(editPhone),
        bio: editBio.trim(),
      });
      setIsEditModalOpen(false);
    } catch (err: any) {
      alert(err?.message || "Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <LayoutWrapper>
      <div className="flex flex-col w-full px-4 gap-4 mt-2 pb-16 max-w-2xl mx-auto">
        {/* Top Quick Navigation Bar: Back to Home & Sign Out */}
        <div className="flex items-center justify-between w-full">
          <button
            type="button"
            onClick={() => router.replace(userProfile?.role === "admin" ? "/admin" : "/home")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-bold text-xs border border-surface-container transition-all cursor-pointer active:scale-95 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">arrow_back</span>
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-error/10 hover:bg-error text-error hover:text-white font-bold text-xs border border-error/20 transition-all cursor-pointer active:scale-95 shadow-xs"
            title="Sign Out of Portal"
          >
            <span className="material-symbols-outlined text-[16px]">logout</span>
            <span>Sign Out</span>
          </button>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-6 md:p-10 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
          {/* Accent Header */}
          <div
            className={`absolute top-0 inset-x-0 h-2.5 ${
              userProfile?.role === "admin"
                ? "bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-800 shadow-[0_0_12px_rgba(15,23,42,0.4)]"
                : userProfile?.role === "alumni"
                ? "bg-gradient-to-r from-blue-600 via-indigo-600 to-amber-500 shadow-[0_0_12px_rgba(217,119,6,0.5)]"
                : "bg-gradient-to-r from-teal-500 via-emerald-400 to-cyan-500 shadow-[0_0_12px_rgba(13,148,136,0.5)]"
            }`}
          ></div>

          {/* Profile Photo with Edit Badge */}
          <div className="relative group mb-4 mt-2">
            <div
              className={`w-28 h-28 rounded-full overflow-hidden border-4 shadow-md bg-surface-container flex items-center justify-center text-4xl font-bold ${
                userProfile?.role === "admin"
                  ? "border-slate-900/30 text-slate-900 ring-4 ring-slate-900/10"
                  : userProfile?.role === "alumni"
                  ? "border-amber-500/40 text-amber-700 ring-4 ring-amber-500/10"
                  : "border-teal-500/40 text-teal-700 ring-4 ring-teal-500/10"
              }`}
            >
              {userPhoto ? (
                <img
                  src={userPhoto}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{userInitial}</span>
              )}
            </div>
            <button
              onClick={openPhotoModal}
              className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md hover:bg-primary/90 transition-all cursor-pointer active:scale-95"
              title="Change profile photo"
            >
              <span className="material-symbols-outlined text-[18px]">photo_camera</span>
            </button>
          </div>

          <button
            onClick={openPhotoModal}
            className="text-xs text-primary font-semibold hover:underline mb-2 cursor-pointer flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[14px]">edit</span>
            {userPhoto ? "Change Photo" : "Upload Photo"}
          </button>

          <h1 className="font-headline-md text-headline-md text-on-surface font-bold">
            {displayName}
          </h1>

          {/* Role Badge */}
          <div className="mt-1 mb-1">
            {userProfile?.role === "admin" ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-slate-900/10 text-slate-900 dark:text-slate-100 border border-slate-900/25 shadow-xs">
                <span className="material-symbols-outlined text-[15px]">shield</span>
                Portal Administrator
              </span>
            ) : userProfile?.role === "alumni" ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-200 border border-amber-500/30 shadow-xs">
                <span className="material-symbols-outlined text-[15px]">workspace_premium</span>
                Verified Alumnus
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/30 shadow-xs">
                <span className="material-symbols-outlined text-[15px]">school</span>
                Enrolled Student
              </span>
            )}
          </div>

          <p className="font-body-md text-primary font-medium mt-0.5">
            {displayEmail}
          </p>
          <p className="font-body-sm text-body-sm text-on-surface-variant opacity-75 mt-1">
            {classYear} • {department}
          </p>

          <div className="w-full h-[1px] bg-surface-container-high my-6"></div>

          <div className="w-full flex flex-col gap-4 text-left">
            <div className="flex justify-between items-center">
              <h3 className="font-label-md text-on-surface font-bold uppercase text-[11px] tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px] text-primary">person</span>
                About &amp; Bio Summary
              </h3>
              <button
                onClick={openEditModal}
                className="text-xs text-primary font-bold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[14px]">edit_note</span>
                Edit All Details
              </button>
            </div>
            <p className="font-body-sm text-on-surface-variant leading-relaxed bg-surface-container-low/70 p-3.5 rounded-xl border border-surface-container">
              {bio}
            </p>

            {/* Academic & Student Credentials (all details taken at signup) */}
            <div className="bg-surface-container-low p-4 rounded-2xl border border-surface-container flex flex-col gap-3">
              <div className="flex items-center justify-between pb-2 border-b border-surface-container">
                <span className="font-label-md text-on-surface font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-primary">school</span>
                  {isStudent ? "Student Academic Credentials" : "Academic Credentials"}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                  {isStudent ? "Enrolled Student" : isAlumni ? "Alumni Member" : "Administrator"}
                </span>
              </div>

              {/* Enrollment Number */}
              <div className="flex justify-between items-center text-body-sm font-body-sm">
                <span className="text-on-surface-variant flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-outline">badge</span>
                  Enrollment Number:
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-primary font-mono font-extrabold text-xs bg-primary/10 px-2.5 py-1 rounded-md border border-primary/20">
                    {enrollmentNo || "Pending Assignment"}
                  </span>
                  {enrollmentNo && (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(enrollmentNo);
                        setCopiedEnrollment(true);
                        setTimeout(() => setCopiedEnrollment(false), 2000);
                      }}
                      className="text-outline hover:text-primary transition-colors cursor-pointer"
                      title="Copy Enrollment Number"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {copiedEnrollment ? "check" : "content_copy"}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Department / Branch */}
              <div className="flex justify-between items-center text-body-sm font-body-sm">
                <span className="text-on-surface-variant flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-outline">apartment</span>
                  Department / Branch:
                </span>
                <span className="text-on-surface font-semibold text-xs">
                  {department || "Computer Engineering"}
                </span>
              </div>

              {/* Class / Academic Year */}
              <div className="flex justify-between items-center text-body-sm font-body-sm">
                <span className="text-on-surface-variant flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-outline">calendar_today</span>
                  Class / Academic Year:
                </span>
                <span className="text-on-surface font-semibold text-xs">
                  {classYear || "Class of '27"}
                </span>
              </div>
            </div>

            {/* Contact & Sign-up Information */}
            <div className="bg-surface-container-low p-4 rounded-2xl border border-surface-container flex flex-col gap-3">
              <div className="flex items-center justify-between pb-2 border-b border-surface-container">
                <span className="font-label-md text-on-surface font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-primary">contact_page</span>
                  Contact &amp; Account Details
                </span>
              </div>

              {/* Full Name */}
              <div className="flex justify-between items-center text-body-sm font-body-sm">
                <span className="text-on-surface-variant flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-outline">person</span>
                  Registered Full Name:
                </span>
                <span className="text-on-surface font-semibold text-xs">
                  {displayName}
                </span>
              </div>

              {/* Email */}
              <div className="flex justify-between items-center text-body-sm font-body-sm">
                <span className="text-on-surface-variant flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-outline">mail</span>
                  Account Email:
                </span>
                <span className="text-on-surface font-semibold text-xs">
                  {displayEmail}
                </span>
              </div>

              {/* Contact Phone */}
              <div className="flex justify-between items-center text-body-sm font-body-sm">
                <span className="text-on-surface-variant flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-outline">call</span>
                  Contact Phone:
                </span>
                <span className="text-on-surface font-semibold text-xs font-mono">
                  {phoneNumber || "Not Provided"}
                </span>
              </div>

              {/* Company / Organization (if applicable) */}
              {company && (
                <div className="flex justify-between items-center text-body-sm font-body-sm">
                  <span className="text-on-surface-variant flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-outline">domain</span>
                    Organization / Company:
                  </span>
                  <span className="text-on-surface font-semibold text-xs">
                    {company}
                  </span>
                </div>
              )}

              {/* Account Status */}
              <div className="flex justify-between items-center text-body-sm font-body-sm">
                <span className="text-on-surface-variant flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-outline">verified_user</span>
                  Account Role:
                </span>
                <span
                  className={`font-bold px-2.5 py-0.5 rounded text-[11px] flex items-center gap-1 ${
                    userProfile?.role === "admin"
                      ? "bg-slate-900/10 text-slate-900 dark:text-slate-100 border border-slate-900/25"
                      : userProfile?.role === "alumni"
                      ? "bg-amber-600/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                      : "bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/30"
                  }`}
                >
                  <span className="material-symbols-outlined text-[13px]">
                    {userProfile?.role === "admin"
                      ? "shield_person"
                      : userProfile?.role === "alumni"
                      ? "history_edu"
                      : "school"}
                  </span>
                  {userRole}
                </span>
              </div>

              {/* Account Verified */}
              <div className="flex justify-between items-center text-body-sm font-body-sm">
                <span className="text-on-surface-variant flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-outline">verified</span>
                  Sign-up Approval:
                </span>
                <span className="text-tertiary font-bold bg-tertiary-container/10 px-2.5 py-0.5 rounded text-[11px] flex items-center gap-0.5 border border-tertiary/20">
                  <span className="material-symbols-outlined text-[12px] font-fill text-green-600">verified</span>
                  Verified &amp; Approved
                </span>
              </div>
            </div>

            {userProfile?.role === "admin" && (
              <Link
                href="/admin"
                className="w-full bg-primary/10 text-primary hover:bg-primary/20 py-3 rounded-xl mt-2 transition-all font-bold text-xs flex items-center justify-center gap-2 border border-primary/20 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
                Go to Admin Dashboard
              </Link>
            )}
          </div>

          <button
            onClick={handleSignOut}
            className="w-full bg-error text-on-error hover:bg-error/90 py-4 rounded-xl mt-4 shadow-sm transition-all font-bold active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            Sign Out
          </button>
        </div>
      </div>

      {/* Photo Update Modal */}
      {isPhotoModalOpen && (
        <div className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-xl border border-surface-container">
            <div className="flex items-center justify-between pb-3 border-b border-surface-container mb-4">
              <h2 className="font-headline-md text-on-surface font-bold">Update Profile Photo</h2>
              <button
                onClick={() => setIsPhotoModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container cursor-pointer text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSavePhoto} className="flex flex-col gap-4">
              {/* Photo Preview */}
              {photoPreview && (
                <div className="flex flex-col items-center justify-center p-3 bg-surface-container-low rounded-xl border border-surface-container">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-primary shadow-sm bg-surface-container">
                    <img
                      src={photoPreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[11px] text-on-surface-variant mt-2 font-medium">Selected Photo Preview</span>
                </div>
              )}

              {/* Status Message */}
              {uploadStatus && (
                <div className="flex items-center justify-center gap-2 py-2 px-3 bg-primary/10 text-primary rounded-xl text-xs font-semibold">
                  {isSaving && (
                    <span className="w-3.5 h-3.5 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>
                  )}
                  <span>{uploadStatus}</span>
                </div>
              )}

              <div>
                <label className="font-label-md text-on-surface block mb-1.5 text-xs font-semibold">
                  Upload image file from device
                </label>
                <input
                  type="file"
                  accept="image/*"
                  disabled={isSaving}
                  onChange={handleFileUpload}
                  className="w-full text-xs text-on-surface file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:font-semibold file:bg-primary file:text-on-primary hover:file:bg-primary/90 cursor-pointer disabled:opacity-50"
                />
              </div>

              <div className="flex items-center gap-3 my-1">
                <div className="flex-1 h-[1px] bg-surface-container"></div>
                <span className="text-[11px] text-on-surface-variant uppercase font-semibold">or paste URL</span>
                <div className="flex-1 h-[1px] bg-surface-container"></div>
              </div>

              <div>
                <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                  Image Web URL
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/photo.jpg"
                  value={photoUrlInput}
                  disabled={isSaving}
                  onChange={(e) => {
                    setPhotoUrlInput(e.target.value);
                    if (e.target.value.trim().startsWith("http")) {
                      setPhotoPreview(e.target.value.trim());
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-sm outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
                />
              </div>

              <div className="flex gap-3 justify-end mt-2 pt-2 border-t border-surface-container">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setIsPhotoModalOpen(false)}
                  className="px-4 py-2 rounded-lg font-label-md text-on-surface hover:bg-surface-container cursor-pointer text-xs disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !photoUrlInput.trim()}
                  className="px-5 py-2 rounded-lg font-label-md bg-primary text-on-primary hover:bg-primary/90 font-bold cursor-pointer text-xs disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isSaving ? "Saving..." : "Save Photo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-xl border border-surface-container max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-surface-container mb-4">
              <h2 className="font-headline-md text-on-surface font-bold">Edit Profile</h2>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container cursor-pointer text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="flex flex-col gap-3.5">
              <div>
                <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                  Student Enrollment Number
                </label>
                <input
                  type="text"
                  maxLength={20}
                  value={editEnrollmentNo}
                  onChange={(e) => setEditEnrollmentNo(sanitizeEnrollmentNo(e.target.value))}
                  placeholder="e.g. 24BEIT30012"
                  className="w-full px-3.5 py-2 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-sm font-mono uppercase outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-label-md text-on-surface block text-xs font-semibold">
                    Contact Phone Number (10 digits)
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
                  className={`w-full px-3.5 py-2 rounded-lg bg-surface-container-low border text-on-surface text-sm font-mono outline-none focus:ring-2 ${
                    editPhone.length === 10
                      ? "border-emerald-500/50 focus:ring-emerald-500"
                      : editPhone.length > 0
                      ? "border-amber-500/50 focus:ring-amber-500"
                      : "border-surface-container focus:ring-primary"
                  }`}
                />
                {editPhone.length > 0 && editPhone.length < 10 && (
                  <p className="text-[10px] text-amber-500 mt-1">
                    {10 - editPhone.length} more digit{10 - editPhone.length > 1 ? "s" : ""} required (no letters allowed)
                  </p>
                )}
              </div>

              <div>
                <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                  Department / Major
                </label>
                <input
                  type="text"
                  value={editDept}
                  onChange={(e) => setEditDept(e.target.value)}
                  placeholder="e.g. Computer Science"
                  className="w-full px-3.5 py-2 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                  Graduation Year / Class Year
                </label>
                {isAlumni ? (
                  <select
                    value={editClassYear}
                    onChange={(e) => setEditClassYear(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-sm outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                  >
                    <option value="">Select Graduation Year</option>
                    {Array.from(
                      { length: Math.max(1, new Date().getFullYear() - 2022 + 1) },
                      (_, i) => 2022 + i
                    ).map((yr) => (
                      <option key={yr} value={String(yr)}>
                        {yr}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={editClassYear}
                    onChange={(e) => setEditClassYear(e.target.value)}
                    placeholder="e.g. 2027 or Class of '27"
                    className="w-full px-3.5 py-2 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-sm outline-none focus:ring-2 focus:ring-primary"
                  />
                )}
              </div>

              <div>
                <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                  Company / Organization
                </label>
                <input
                  type="text"
                  value={editCompany}
                  onChange={(e) => setEditCompany(e.target.value)}
                  placeholder="e.g. Google, TCS, Student"
                  className="w-full px-3.5 py-2 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                  Profile Bio Summary
                </label>
                <textarea
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Share a short summary about yourself..."
                  className="w-full px-3.5 py-2 rounded-lg bg-surface-container-low border border-surface-container text-on-surface text-sm outline-none focus:ring-2 focus:ring-primary"
                ></textarea>
              </div>

              <div className="flex gap-3 justify-end mt-2 pt-2 border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-lg font-label-md text-on-surface hover:bg-surface-container cursor-pointer text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-lg font-label-md bg-primary text-on-primary hover:bg-primary/90 font-bold cursor-pointer text-xs disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </LayoutWrapper>
  );
}
