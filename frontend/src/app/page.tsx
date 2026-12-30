"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  submitRegistrationRequestViaApi,
  requestForgotPasswordViaApi,
  resetPasswordViaApi,
} from "@/lib/api";
import { adminSendPasswordResetEmail } from "@/lib/firestore";
import {
  sanitizePhoneNumber,
  handlePhoneKeyDown,
  validatePhoneNumber,
  validateEmail,
  validateFullName,
  validateEnrollmentNo,
  sanitizeEnrollmentNo,
  validatePassword,
} from "@/lib/validation";

type PortalRole = "student" | "alumni" | "admin";
type AuthMode = "signin" | "signup";

// Dynamic graduation years for Alumni signup: 2022 up to current year (e.g. 2022, 2023, 2024, 2025, 2026...)
const CURRENT_YEAR = new Date().getFullYear();
const ALUMNI_GRADUATION_YEARS = Array.from(
  { length: Math.max(1, CURRENT_YEAR - 2022 + 1) },
  (_, idx) => 2022 + idx
);

export default function WelcomePage() {
  const router = useRouter();
  const { user, userProfile, loginWithEmail, error, clearError } = useAuth();

  // Role & Mode Selection
  const [selectedRole, setSelectedRole] = useState<PortalRole>("student");
  const [authMode, setAuthMode] = useState<AuthMode>("signin");

  // Common UI State
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Sign In inputs (empty by default - no automatic prefill)
  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");

  // Sign Up inputs (empty by default - require typing email & password)
  const [fullName, setFullName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [enrollmentNo, setEnrollmentNo] = useState("");
  const [department, setDepartment] = useState("Computer Science");
  const [classYear, setClassYear] = useState("");
  const [company, setCompany] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [bio, setBio] = useState("");

  // Forgot Password modal state
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [forgotRole, setForgotRole] = useState<PortalRole>("student");
  const [forgotDepartment, setForgotDepartment] = useState("Computer Science");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSecurityCode, setForgotSecurityCode] = useState("");
  const [forgotEnrollmentOrPhone, setForgotEnrollmentOrPhone] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [forgotNewPasswordVisible, setForgotNewPasswordVisible] = useState(false);
  const [forgotConfirmPasswordVisible, setForgotConfirmPasswordVisible] = useState(false);
  const [forgotStep, setForgotStep] = useState<"request" | "reset">("request");
  const [forgotStatus, setForgotStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [isForgotSubmitting, setIsForgotSubmitting] = useState(false);

  // When switching role, clear all credentials so they never show automatically
  const handleRoleChange = (role: PortalRole) => {
    setSelectedRole(role);
    setLocalError(null);
    setSuccessMessage(null);
    clearError();
    // Enforce empty inputs across all roles and departments
    setSignInEmail("");
    setSignInPassword("");
    setSignUpEmail("");
    setSignUpPassword("");
    setConfirmPassword("");
    if (role === "admin") {
      setAuthMode("signin");
    }
  };

  const handleModeChange = (mode: AuthMode) => {
    setAuthMode(mode);
    setLocalError(null);
    setSuccessMessage(null);
    clearError();
    // Enforce empty inputs when toggling between sign in and sign up
    setSignInEmail("");
    setSignInPassword("");
    setSignUpEmail("");
    setSignUpPassword("");
    setConfirmPassword("");
  };

  // Auto redirect if user is already logged in (replace root entry in history)
  useEffect(() => {
    if (user && !isSubmitting) {
      if (userProfile?.role === "admin") {
        router.replace("/admin");
      } else {
        router.replace("/home");
      }
    }
  }, [user, userProfile, router, isSubmitting]);

  // Handle Sign In submission
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMessage(null);
    clearError();

    // 1. Validate email
    const emailCheck = validateEmail(signInEmail.trim(), true);
    if (!emailCheck.isValid) {
      setLocalError(emailCheck.error || "Please enter a valid email address.");
      return;
    }

    // 2. Validate password
    const passCheck = validatePassword(signInPassword, 6);
    if (!passCheck.isValid) {
      setLocalError(passCheck.error || "Password is required (min 6 characters).");
      return;
    }

    setIsSubmitting(true);

    try {
      await loginWithEmail(signInEmail.trim(), signInPassword, selectedRole);
    } catch (err: any) {
      console.log("Login attempt notice:", err?.message);
      if (err?.message) {
        setLocalError(err.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Sign Up Request submission (Student or Alumni)
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMessage(null);
    clearError();

    // 1. Validate Full Name (letters and spaces only, min 2 chars)
    const nameCheck = validateFullName(fullName, true);
    if (!nameCheck.isValid) {
      setLocalError(nameCheck.error || "Please enter a valid full name.");
      return;
    }

    // 2. Validate Email
    const emailCheck = validateEmail(signUpEmail, true);
    if (!emailCheck.isValid) {
      setLocalError(emailCheck.error || "Please enter a valid email address.");
      return;
    }

    // 3. Validate College Enrollment Number (alphanumeric, 4-20 chars)
    const enrollmentCheck = validateEnrollmentNo(enrollmentNo, true);
    if (!enrollmentCheck.isValid) {
      setLocalError(enrollmentCheck.error || "Please enter a valid enrollment number.");
      return;
    }

    // 4. Validate Phone Number (must be strictly 10 digits, no letters)
    const phoneCheck = validatePhoneNumber(phoneNumber, true);
    if (!phoneCheck.isValid) {
      setLocalError(phoneCheck.error || "Phone number must be exactly 10 digits and cannot contain letters or special characters.");
      return;
    }

    // 5. Validate Password (min 6 characters)
    const passCheck = validatePassword(signUpPassword, 6);
    if (!passCheck.isValid) {
      setLocalError(passCheck.error || "Password must be at least 6 characters long.");
      return;
    }

    // 6. Confirm Password 2 times (Real-World Standard)
    if (!confirmPassword) {
      setLocalError("Please confirm your password.");
      return;
    }
    if (signUpPassword !== confirmPassword) {
      setLocalError("Passwords do not match. Please re-enter your password in both fields to confirm.");
      return;
    }

    if (selectedRole === "admin") {
      setLocalError("Administrator accounts cannot be registered publicly.");
      return;
    }

    if (selectedRole === "alumni" && !classYear.trim()) {
      setLocalError("Please select your graduation year from the dropdown list (2022 to present).");
      return;
    }

    if (selectedRole === "alumni" && !company.trim()) {
      setLocalError("Please specify your current company or employer.");
      return;
    }

    setIsSubmitting(true);

    try {
      await submitRegistrationRequestViaApi({
        role: selectedRole,
        fullName: fullName.trim(),
        email: signUpEmail.trim().toLowerCase(),
        password: signUpPassword,
        phoneNumber: sanitizePhoneNumber(phoneNumber),
        enrollmentNo: sanitizeEnrollmentNo(enrollmentNo),
        department: department.trim(),
        classYear: classYear.trim() || (selectedRole === "student" ? "Class of '27" : "Alumni"),
        company: selectedRole === "alumni" ? company.trim() : undefined,
        jobRole: selectedRole === "alumni" ? jobRole.trim() : undefined,
        bio: bio.trim(),
      });

      setSuccessMessage(
        selectedRole === "student"
          ? "Student Registration Request Submitted! Your request with Enrollment No. and Phone Number has been sent to the portal administrator. Once accepted, your student account will be activated and you will receive a notification email to sign in."
          : "Alumni Registration Request Submitted! Your profile with Enrollment No. and Phone Number has been sent to the administrator for verification. Once approved, you will receive an acceptance email and can sign in."
      );

      // Clear form inputs
      setFullName("");
      setSignUpEmail("");
      setSignUpPassword("");
      setConfirmPassword("");
      setPhoneNumber("");
      setEnrollmentNo("");
      setClassYear("");
      setCompany("");
      setJobRole("");
      setBio("");
    } catch (err: any) {
      setLocalError(err?.message || "Failed to submit registration request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Forgot Password Modal
  const openForgotPasswordModal = () => {
    setForgotRole(selectedRole);
    setForgotDepartment(department);
    setForgotEmail(signInEmail.trim());
    setForgotSecurityCode("");
    setForgotEnrollmentOrPhone("");
    setForgotNewPassword("");
    setForgotConfirmPassword("");
    setForgotStep("request");
    setForgotStatus(null);
    setIsForgotPasswordOpen(true);
  };

  // Submit Forgot Password request (Step 1)
  const handleRequestPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotStatus(null);

    const emailCheck = validateEmail(forgotEmail.trim(), true);
    if (!emailCheck.isValid) {
      setForgotStatus({
        type: "error",
        message: emailCheck.error || "Please enter a valid email address.",
      });
      return;
    }

    setIsForgotSubmitting(true);
    try {
      const res = await requestForgotPasswordViaApi({
        email: forgotEmail.trim().toLowerCase(),
        role: forgotRole,
        department: forgotDepartment,
      });

      try {
        await adminSendPasswordResetEmail(forgotEmail.trim().toLowerCase());
      } catch (fbErr) {}

      setForgotStatus({
        type: "success",
        message: res.message || `A verification security code has been sent to ${forgotEmail.trim().toLowerCase()}.`,
      });
      setForgotStep("reset");
    } catch (err: any) {
      setForgotStatus({
        type: "error",
        message: err?.message || "Failed to find account or send reset instructions.",
      });
    } finally {
      setIsForgotSubmitting(false);
    }
  };

  // Submit Password Reset with verification (Step 2)
  const handleConfirmPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotStatus(null);

    if (!forgotNewPassword || forgotNewPassword.length < 6) {
      setForgotStatus({
        type: "error",
        message: "New password must be at least 6 characters long.",
      });
      return;
    }

    if (forgotNewPassword !== forgotConfirmPassword) {
      setForgotStatus({
        type: "error",
        message: "Passwords do not match. Please ensure both new password fields match.",
      });
      return;
    }

    if (!forgotSecurityCode.trim() && !forgotEnrollmentOrPhone.trim()) {
      setForgotStatus({
        type: "error",
        message: "Please enter the 6-digit security PIN sent to your email, or your registered Enrollment No / Phone Number.",
      });
      return;
    }

    setIsForgotSubmitting(true);
    try {
      const cleanVerify = forgotEnrollmentOrPhone.trim();
      const isDigitsOnly = /^[0-9]+$/.test(cleanVerify);

      const res = await resetPasswordViaApi({
        email: forgotEmail.trim().toLowerCase(),
        resetCode: forgotSecurityCode.trim(),
        newPassword: forgotNewPassword,
        confirmPassword: forgotConfirmPassword,
        enrollmentNo: !isDigitsOnly ? cleanVerify : undefined,
        phoneNumber: isDigitsOnly ? cleanVerify : undefined,
      });

      setForgotStatus({
        type: "success",
        message: res.message || "Password updated successfully!",
      });

      setTimeout(() => {
        setSignInEmail(forgotEmail.trim().toLowerCase());
        setSignInPassword("");
        setIsForgotPasswordOpen(false);
        setSuccessMessage("Password reset successfully! Please enter your new password to sign in.");
      }, 1500);
    } catch (err: any) {
      setForgotStatus({
        type: "error",
        message: err?.message || "Failed to reset password. Please check your verification code.",
      });
    } finally {
      setIsForgotSubmitting(false);
    }
  };

  const activeError = error || localError;

  return (
    <main className="min-h-screen bg-background relative overflow-hidden flex flex-col justify-center items-center py-8">
      {/* Ambient Background Gradient */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-25 hidden md:block">
        <svg height="100%" preserveAspectRatio="none" width="100%">
          <defs>
            <radialGradient cx="15%" cy="15%" fx="15%" fy="15%" id="grad-top" r="50%">
              <stop className="text-primary-fixed-dim" offset="0%" stopColor="currentColor" stopOpacity="0.3"></stop>
              <stop className="text-surface" offset="100%" stopColor="currentColor" stopOpacity="0"></stop>
            </radialGradient>
            <radialGradient cx="85%" cy="85%" fx="85%" fy="85%" id="grad-bottom" r="50%">
              <stop className="text-secondary-fixed-dim" offset="0%" stopColor="currentColor" stopOpacity="0.25"></stop>
              <stop className="text-surface" offset="100%" stopColor="currentColor" stopOpacity="0"></stop>
            </radialGradient>
          </defs>
          <rect fill="url(#grad-top)" height="100%" width="100%"></rect>
          <rect fill="url(#grad-bottom)" height="100%" width="100%"></rect>
        </svg>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center px-4 md:px-8 py-6 z-10 w-full max-w-[540px] mx-auto transition-all duration-300">
        {/* Logo & Branding */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-18 h-18 mb-3 rounded-2xl bg-surface-container-lowest shadow-sm flex items-center justify-center p-2.5 relative overflow-hidden border border-surface-container">
            <img
              alt="VSITR Logo"
              className="w-full h-full object-contain relative z-10"
              src="/app_logo.png"
            />
          </div>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-on-surface font-bold tracking-tight">
            VSITR Alumni Portal
          </h1>
          <p className="font-body-sm text-on-surface-variant max-w-[380px] mt-1 text-xs">
            Connecting students, graduates, and faculty in one academic network.
          </p>
        </div>

        {/* Role Selector Tabs: Student | Alumni | Administrator */}
        <div className="w-full bg-surface-container-low p-1.5 rounded-2xl flex items-center gap-1.5 mb-5 border border-surface-container shadow-xs">
          <button
            type="button"
            onClick={() => handleRoleChange("student")}
            className={`flex-1 py-2.5 rounded-xl font-label-md text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              selectedRole === "student"
                ? "bg-surface-container-lowest text-primary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">school</span>
            Student
          </button>

          <button
            type="button"
            onClick={() => handleRoleChange("alumni")}
            className={`flex-1 py-2.5 rounded-xl font-label-md text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              selectedRole === "alumni"
                ? "bg-surface-container-lowest text-secondary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">history_edu</span>
            Alumni
          </button>

          <button
            type="button"
            onClick={() => handleRoleChange("admin")}
            className={`flex-1 py-2.5 rounded-xl font-label-md text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              selectedRole === "admin"
                ? "bg-surface-container-lowest text-purple-700 dark:text-purple-300 shadow-sm"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">shield</span>
            Admin
          </button>
        </div>

        {/* Error Alert Box */}
        {activeError && (
          <div className="w-full mb-4 p-4 bg-error/10 border border-error/30 rounded-xl text-error font-body-sm flex items-start gap-3 animate-fade-in shadow-xs">
            <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5">error</span>
            <div className="flex-1 text-xs leading-relaxed font-medium">{activeError}</div>
            <button
              onClick={() => {
                setLocalError(null);
                clearError();
              }}
              className="text-error/70 hover:text-error cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        )}

        {/* Success Alert Box */}
        {successMessage && (
          <div className="w-full mb-4 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-800 dark:text-emerald-200 font-body-sm flex items-start gap-3 animate-fade-in shadow-xs">
            <span className="material-symbols-outlined text-[20px] text-emerald-600 shrink-0 mt-0.5">
              check_circle
            </span>
            <div className="flex-1 text-xs leading-relaxed font-medium">{successMessage}</div>
            <button
              onClick={() => setSuccessMessage(null)}
              className="text-emerald-700/70 hover:text-emerald-700 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        )}

        {/* Main Authentication Card */}
        <div className="w-full bg-surface-container-lowest rounded-2xl p-6 md:p-8 shadow-[0_4px_24px_rgba(26,54,93,0.06)] relative overflow-hidden border border-surface-container">
          {/* Header & Sub-mode Switcher (Only Student & Alumni have Sign Up) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-5 border-b border-surface-container gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded flex items-center gap-1 ${
                    selectedRole === "admin"
                      ? "bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20"
                      : selectedRole === "alumni"
                      ? "bg-secondary-container/20 text-on-secondary-container border border-secondary-container/40"
                      : "bg-primary/10 text-primary border border-primary/20"
                  }`}
                >
                  <span className="material-symbols-outlined text-[13px]">
                    {selectedRole === "admin"
                      ? "shield"
                      : selectedRole === "alumni"
                      ? "history_edu"
                      : "school"}
                  </span>
                  {selectedRole === "admin"
                    ? "Administrator Portal"
                    : selectedRole === "alumni"
                    ? "Alumni Community"
                    : "Student Network"}
                </span>
              </div>
              <h2 className="font-headline-md text-on-surface font-bold text-lg mt-1">
                {selectedRole === "admin"
                  ? "Admin Sign In"
                  : authMode === "signin"
                  ? `${selectedRole === "student" ? "Student" : "Alumni"} Sign In`
                  : `Apply for ${selectedRole === "student" ? "Student" : "Alumni"} Account`}
              </h2>
            </div>

            {/* Sub-mode Toggle (Sign In / Sign Up) - Hidden for Admin */}
            {selectedRole !== "admin" && (
              <div className="bg-surface-container-low p-1 rounded-xl flex items-center gap-1 border border-surface-container shrink-0 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => handleModeChange("signin")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    authMode === "signin"
                      ? "bg-surface-container-lowest text-primary shadow-xs"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange("signup")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    authMode === "signup"
                      ? "bg-surface-container-lowest text-primary shadow-xs"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* ========================================================= */}
          {/* 1. SIGN IN FORM (Students, Alumni, and Admin) */}
          {/* ========================================================= */}
          {authMode === "signin" && (
            <form onSubmit={handleSignIn} autoComplete="off" className="flex flex-col gap-4">
              <div className="flex flex-col gap-3.5">
                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold" htmlFor="signInEmail">
                    {selectedRole === "admin"
                      ? "Administrator Email *"
                      : selectedRole === "alumni"
                      ? "Registered Alumni Email *"
                      : "Student College Email *"}
                  </label>
                  <input
                    required
                    id="signInEmail"
                    type="email"
                    autoComplete="off"
                    placeholder="name@example.com"
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    className="w-full bg-surface-container-low border border-surface-container text-on-surface font-body-md px-3.5 py-2.5 rounded-lg text-sm outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="font-label-md text-on-surface block text-xs font-semibold" htmlFor="signInPassword">
                      Password *
                    </label>
                    <button
                      type="button"
                      onClick={openForgotPasswordModal}
                      className="text-[11px] text-primary font-bold hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[13px]">lock_reset</span>
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      required
                      id="signInPassword"
                      type={passwordVisible ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={signInPassword}
                      onChange={(e) => setSignInPassword(e.target.value)}
                      className="w-full bg-surface-container-low border border-surface-container text-on-surface font-body-md px-3.5 py-2.5 rounded-lg text-sm outline-none focus:ring-2 focus:ring-primary pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setPasswordVisible(!passwordVisible)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {passwordVisible ? "visibility" : "visibility_off"}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center text-xs mt-0.5">
                  <label className="flex items-center gap-1.5 cursor-pointer text-on-surface-variant">
                    <input
                      type="checkbox"
                      className="w-3.5 h-3.5 rounded text-primary focus:ring-primary/20 accent-primary"
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={openForgotPasswordModal}
                    className="text-on-surface-variant hover:text-primary transition-colors text-[11px]"
                  >
                    Reset via Dept PIN
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-3 rounded-xl font-label-md font-bold text-xs shadow-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-1 ${
                  selectedRole === "admin"
                    ? "bg-purple-700 text-white hover:bg-purple-800"
                    : selectedRole === "alumni"
                    ? "bg-secondary text-on-secondary hover:bg-secondary/95"
                    : "bg-primary text-on-primary hover:bg-primary/95"
                }`}
              >
                {isSubmitting ? (
                  <span>Authenticating...</span>
                ) : (
                  <>
                    <span>
                      Sign In as {selectedRole === "admin" ? "Administrator" : selectedRole === "alumni" ? "Alumni" : "Student"}
                    </span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </>
                )}
              </button>

              {/* Informational Footer Note */}
              <div className="mt-3 pt-3 border-t border-surface-container text-xs text-on-surface-variant leading-relaxed">
                {selectedRole === "admin" ? (
                  <p className="flex items-center gap-1.5 text-purple-700 dark:text-purple-300 font-medium">
                    <span className="material-symbols-outlined text-[16px]">lock</span>
                    Restricted console. Admin accounts are pre-provisioned and cannot be self-registered.
                  </p>
                ) : (
                  <p className="flex items-center justify-between">
                    <span>Don't have an approved account yet?</span>
                    <button
                      type="button"
                      onClick={() => handleModeChange("signup")}
                      className="text-primary font-bold hover:underline cursor-pointer"
                    >
                      Apply / Sign Up →
                    </button>
                  </p>
                )}
              </div>
            </form>
          )}

          {/* ========================================================= */}
          {/* 2. SIGN UP FORM (Student Registration Request) */}
          {/* ========================================================= */}
          {authMode === "signup" && selectedRole === "student" && (
            <form onSubmit={handleSignUp} autoComplete="off" className="flex flex-col gap-3.5">
              <div className="p-3 bg-primary/5 border border-primary/20 rounded-xl text-xs text-on-surface-variant leading-relaxed mb-1 flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5">
                  approval
                </span>
                <p>
                  <strong>Approval Required:</strong> After submitting your details, your request will be reviewed by the administrator. Once approved, your student ID and credentials will be activated for sign in.
                </p>
              </div>

              <div>
                <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                  Full Student Name *
                </label>
                <input
                  required
                  type="text"
                  autoComplete="off"
                  placeholder="e.g. Priyanshu Patel"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                  College Email Address *
                </label>
                <input
                  required
                  type="email"
                  autoComplete="off"
                  placeholder="student@college.edu or name@gmail.com"
                  value={signUpEmail}
                  onChange={(e) => setSignUpEmail(e.target.value)}
                  className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Enrollment Number *
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={20}
                    autoComplete="off"
                    placeholder="e.g. 21012011001"
                    value={enrollmentNo}
                    onChange={(e) => setEnrollmentNo(sanitizeEnrollmentNo(e.target.value))}
                    className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-primary font-mono uppercase"
                  />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="font-label-md text-on-surface block text-xs font-semibold">
                      Phone Number *
                    </label>
                    <span
                      className={`text-[10px] font-mono ${
                        phoneNumber.length === 10
                          ? "text-emerald-500 font-bold"
                          : phoneNumber.length > 0
                          ? "text-amber-500 font-medium"
                          : "text-on-surface-variant"
                      }`}
                    >
                      {phoneNumber.length}/10 digits
                    </span>
                  </div>
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    autoComplete="off"
                    placeholder="10-digit number"
                    value={phoneNumber}
                    onKeyDown={handlePhoneKeyDown}
                    onChange={(e) => setPhoneNumber(sanitizePhoneNumber(e.target.value))}
                    className={`w-full bg-surface-container-low border text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 font-mono ${
                      phoneNumber.length === 10
                        ? "border-emerald-500/50 focus:ring-emerald-500"
                        : phoneNumber.length > 0
                        ? "border-amber-500/50 focus:ring-amber-500"
                        : "border-surface-container focus:ring-primary"
                    }`}
                  />
                  {phoneNumber.length > 0 && phoneNumber.length < 10 && (
                    <p className="text-[10px] text-amber-500 mt-1">
                      {10 - phoneNumber.length} more digit{10 - phoneNumber.length > 1 ? "s" : ""} required (no letters)
                    </p>
                  )}
                </div>
              </div>

              {/* 2-Time Password Confirmation (Real Standard) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Create Password * (min 6)
                  </label>
                  <div className="relative">
                    <input
                      required
                      type={passwordVisible ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="••••••••"
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-primary pr-9"
                    />
                    <button
                      type="button"
                      onClick={() => setPasswordVisible(!passwordVisible)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {passwordVisible ? "visibility" : "visibility_off"}
                      </span>
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="font-label-md text-on-surface block text-xs font-semibold">
                      Confirm Password *
                    </label>
                    {confirmPassword.length > 0 && (
                      <span
                        className={`text-[10px] font-bold flex items-center gap-0.5 ${
                          signUpPassword === confirmPassword
                            ? "text-emerald-500"
                            : "text-error"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[12px]">
                          {signUpPassword === confirmPassword ? "check_circle" : "cancel"}
                        </span>
                        {signUpPassword === confirmPassword ? "Matched" : "No match"}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      required
                      type={confirmPasswordVisible ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`w-full bg-surface-container-low border text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 pr-9 ${
                        confirmPassword.length > 0
                          ? signUpPassword === confirmPassword
                            ? "border-emerald-500/60 focus:ring-emerald-500"
                            : "border-error/60 focus:ring-error"
                          : "border-surface-container focus:ring-primary"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {confirmPasswordVisible ? "visibility" : "visibility_off"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Department *
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="AI & Data Science">AI & Data Science</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="Civil Engineering">Civil Engineering</option>
                    <option value="Electrical Engineering">Electrical Engineering</option>
                    <option value="Electronics & Communication">Electronics & Comm.</option>
                  </select>
                </div>

                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Expected Graduation Year *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 2027 or 2028"
                    value={classYear}
                    onChange={(e) => setClassYear(e.target.value)}
                    className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                  Student Note / Intro (optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. 3rd-year CS student interested in Cloud Computing and Web Development."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary text-on-primary hover:bg-primary/95 py-3 rounded-xl font-label-md font-bold text-xs shadow-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-1"
              >
                {isSubmitting ? (
                  <span>Submitting Request...</span>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[16px]">send</span>
                    Submit Student Registration Request
                  </>
                )}
              </button>

              <div className="mt-2 text-center text-xs text-on-surface-variant">
                <span>Already registered? </span>
                <button
                  type="button"
                  onClick={() => handleModeChange("signin")}
                  className="text-primary font-bold hover:underline cursor-pointer"
                >
                  Sign In instead
                </button>
              </div>
            </form>
          )}

          {/* ========================================================= */}
          {/* 3. SIGN UP FORM (Alumni Verification Request) */}
          {/* ========================================================= */}
          {authMode === "signup" && selectedRole === "alumni" && (
            <form onSubmit={handleSignUp} autoComplete="off" className="flex flex-col gap-3.5">
              <div className="p-3 bg-secondary/5 border border-secondary/20 rounded-xl text-xs text-on-surface-variant leading-relaxed mb-1 flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] text-secondary shrink-0 mt-0.5">
                  verified_user
                </span>
                <p>
                  <strong>Admin Verification:</strong> Please provide your company and graduation details. Once verified by the administrator, your alumni profile and ID will be generated for portal access.
                </p>
              </div>

              <div>
                <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  autoComplete="off"
                  placeholder="e.g. Suryaveersinh Bhati"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>

              <div>
                <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                  Alumni Email Address *
                </label>
                <input
                  required
                  type="email"
                  autoComplete="off"
                  placeholder="alumni@company.com or personal@gmail.com"
                  value={signUpEmail}
                  onChange={(e) => setSignUpEmail(e.target.value)}
                  className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    College Enrollment / Roll No *
                  </label>
                  <input
                    required
                    type="text"
                    autoComplete="off"
                    maxLength={20}
                    placeholder="e.g. 18012011001"
                    value={enrollmentNo}
                    onChange={(e) => setEnrollmentNo(sanitizeEnrollmentNo(e.target.value))}
                    className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-secondary font-mono uppercase"
                  />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="font-label-md text-on-surface block text-xs font-semibold">
                      Phone Number *
                    </label>
                    <span
                      className={`text-[10px] font-mono ${
                        phoneNumber.length === 10
                          ? "text-emerald-500 font-bold"
                          : phoneNumber.length > 0
                          ? "text-amber-500 font-medium"
                          : "text-on-surface-variant"
                      }`}
                    >
                      {phoneNumber.length}/10 digits
                    </span>
                  </div>
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    placeholder="10-digit number"
                    value={phoneNumber}
                    onKeyDown={handlePhoneKeyDown}
                    onChange={(e) => setPhoneNumber(sanitizePhoneNumber(e.target.value))}
                    className={`w-full bg-surface-container-low border text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 font-mono ${
                      phoneNumber.length === 10
                        ? "border-emerald-500/50 focus:ring-emerald-500"
                        : phoneNumber.length > 0
                        ? "border-amber-500/50 focus:ring-amber-500"
                        : "border-surface-container focus:ring-secondary"
                    }`}
                  />
                  {phoneNumber.length > 0 && phoneNumber.length < 10 && (
                    <p className="text-[10px] text-amber-500 mt-1">
                      {10 - phoneNumber.length} more digit{10 - phoneNumber.length > 1 ? "s" : ""} required (no letters)
                    </p>
                  )}
                </div>
              </div>

              {/* 2-Time Password Confirmation (Real Standard) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Create Password * (min 6)
                  </label>
                  <div className="relative">
                    <input
                      required
                      type={passwordVisible ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="••••••••"
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-secondary pr-9"
                    />
                    <button
                      type="button"
                      onClick={() => setPasswordVisible(!passwordVisible)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-secondary cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {passwordVisible ? "visibility" : "visibility_off"}
                      </span>
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="font-label-md text-on-surface block text-xs font-semibold">
                      Confirm Password *
                    </label>
                    {confirmPassword.length > 0 && (
                      <span
                        className={`text-[10px] font-bold flex items-center gap-0.5 ${
                          signUpPassword === confirmPassword
                            ? "text-emerald-500"
                            : "text-error"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[12px]">
                          {signUpPassword === confirmPassword ? "check_circle" : "cancel"}
                        </span>
                        {signUpPassword === confirmPassword ? "Matched" : "No match"}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      required
                      type={confirmPasswordVisible ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`w-full bg-surface-container-low border text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 pr-9 ${
                        confirmPassword.length > 0
                          ? signUpPassword === confirmPassword
                            ? "border-emerald-500/60 focus:ring-emerald-500"
                            : "border-error/60 focus:ring-error"
                          : "border-surface-container focus:ring-secondary"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-secondary cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {confirmPasswordVisible ? "visibility" : "visibility_off"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Graduation Batch / Year *
                  </label>
                  <select
                    required
                    value={classYear}
                    onChange={(e) => setClassYear(e.target.value)}
                    className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-secondary cursor-pointer"
                  >
                    <option value="">Select Year (2022 - {CURRENT_YEAR})</option>
                    {ALUMNI_GRADUATION_YEARS.map((yr) => (
                      <option key={yr} value={String(yr)}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Department *
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-secondary cursor-pointer"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="AI & Data Science">AI & Data Science</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="Civil Engineering">Civil Engineering</option>
                    <option value="Electrical Engineering">Electrical Engineering</option>
                    <option value="Electronics & Communication">Electronics & Comm.</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Current Company / Employer *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. TCS, Google, Infosys"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>

                <div>
                  <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                    Current Job Title / Role
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Software Engineer"
                    value={jobRole}
                    onChange={(e) => setJobRole(e.target.value)}
                    className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>
              </div>

              <div>
                <label className="font-label-md text-on-surface block mb-1 text-xs font-semibold">
                  Professional Bio / Experience (optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. 3 years working in backend development, open to mentoring students."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-lg text-xs outline-none focus:ring-2 focus:ring-secondary resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-secondary text-on-secondary hover:bg-secondary/95 py-3 rounded-xl font-label-md font-bold text-xs shadow-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-1"
              >
                {isSubmitting ? (
                  <span>Submitting Alumni Request...</span>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
                    Submit Alumni Verification Request
                  </>
                )}
              </button>

              <div className="mt-2 text-center text-xs text-on-surface-variant">
                <span>Already verified? </span>
                <button
                  type="button"
                  onClick={() => handleModeChange("signin")}
                  className="text-secondary font-bold hover:underline cursor-pointer"
                >
                  Sign In instead
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer links */}
      </div>

      {/* ========================================================= */}
      {/* 4. REAL-WORLD FORGOT PASSWORD RECOVERY MODAL */}
      {/* ========================================================= */}
      {isForgotPasswordOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsForgotPasswordOpen(false);
          }}
        >
          <div className="bg-surface border border-outline-variant/30 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-surface-container flex items-center justify-between bg-surface-container-lowest/50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-[20px]">lock_reset</span>
                </div>
                <div>
                  <h3 className="text-base font-headline-sm font-bold text-on-surface">
                    Account Password Recovery
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    {forgotStep === "request"
                      ? "Step 1: Select department & request verification"
                      : "Step 2: Enter security code and new password"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsForgotPasswordOpen(false)}
                className="w-8 h-8 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              {/* Status Message */}
              {forgotStatus && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-start gap-2.5 ${
                    forgotStatus.type === "success"
                      ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                      : "bg-error/10 border border-error/30 text-error"
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">
                    {forgotStatus.type === "success" ? "check_circle" : "error"}
                  </span>
                  <div className="leading-relaxed font-medium">
                    {forgotStatus.message}
                  </div>
                </div>
              )}

              {/* Step Progress Bar */}
              <div className="grid grid-cols-2 gap-2 text-center text-xs font-semibold pb-1">
                <button
                  type="button"
                  onClick={() => setForgotStep("request")}
                  className={`py-1.5 px-3 rounded-lg border transition-all cursor-pointer ${
                    forgotStep === "request"
                      ? "bg-primary/15 border-primary text-primary"
                      : "bg-surface-container-low border-surface-container text-on-surface-variant"
                  }`}
                >
                  1. Identification
                </button>
                <button
                  type="button"
                  onClick={() => setForgotStep("reset")}
                  className={`py-1.5 px-3 rounded-lg border transition-all cursor-pointer ${
                    forgotStep === "reset"
                      ? "bg-primary/15 border-primary text-primary"
                      : "bg-surface-container-low border-surface-container text-on-surface-variant"
                  }`}
                >
                  2. Verify & Reset
                </button>
              </div>

              {/* STEP 1: REQUEST VERIFICATION CODE */}
              {forgotStep === "request" && (
                <form onSubmit={handleRequestPasswordReset} autoComplete="off" className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-on-surface mb-1.5">
                      Account Role / Category *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(["student", "alumni", "admin"] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setForgotRole(r)}
                          className={`py-2 px-3 rounded-xl border text-xs font-semibold capitalize flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            forgotRole === r
                              ? "bg-primary text-on-primary border-primary shadow-sm"
                              : "bg-surface-container-low text-on-surface-variant border-surface-container hover:bg-surface-container"
                          }`}
                        >
                          <span className="material-symbols-outlined text-[15px]">
                            {r === "student" ? "school" : r === "alumni" ? "workspace_premium" : "shield_person"}
                          </span>
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-on-surface mb-1">
                      Academic Department *
                    </label>
                    <select
                      value={forgotDepartment}
                      onChange={(e) => setForgotDepartment(e.target.value)}
                      className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                    >
                      <option value="Computer Science">Computer Science</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="AI & Data Science">AI & Data Science</option>
                      <option value="Mechanical Engineering">Mechanical Engineering</option>
                      <option value="Civil Engineering">Civil Engineering</option>
                      <option value="Electrical Engineering">Electrical Engineering</option>
                      <option value="Electronics & Communication">Electronics & Comm.</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-on-surface mb-1">
                      Registered Email Address *
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[16px]">
                        mail
                      </span>
                      <input
                        required
                        type="email"
                        autoComplete="off"
                        placeholder="e.g. yourname@college.edu or gmail.com"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full bg-surface-container-low border border-surface-container text-on-surface pl-9 pr-3 py-2.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <p className="text-[11px] text-on-surface-variant mt-1">
                      We will verify your email against the department directory and send a 6-digit security code.
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setForgotStep("reset")}
                      className="text-xs text-primary font-semibold hover:underline cursor-pointer"
                    >
                      Already have a code? Skip &gt;
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsForgotPasswordOpen(false)}
                        className="px-4 py-2.5 rounded-xl border border-surface-container text-xs font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isForgotSubmitting}
                        className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/95 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        {isForgotSubmitting ? (
                          <span>Verifying...</span>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-[16px]">send</span>
                            <span>Send Security PIN</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* STEP 2: CONFIRM PIN AND SET NEW PASSWORD */}
              {forgotStep === "reset" && (
                <form onSubmit={handleConfirmPasswordReset} autoComplete="off" className="space-y-4">
                  <div className="p-3 rounded-xl bg-surface-container-low border border-surface-container flex items-center justify-between text-xs">
                    <div>
                      <span className="text-on-surface-variant">Account: </span>
                      <span className="font-semibold text-on-surface">{forgotEmail || "Not specified"}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary font-mono uppercase text-[10px] font-bold">
                      {forgotRole}
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-on-surface mb-1">
                      Email Address *
                    </label>
                    <input
                      required
                      type="email"
                      autoComplete="off"
                      placeholder="Confirm your registered email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        6-Digit Security PIN *
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        autoComplete="off"
                        placeholder="e.g. 849201"
                        value={forgotSecurityCode}
                        onChange={(e) => setForgotSecurityCode(e.target.value.replace(/\D/g, ""))}
                        className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary font-mono tracking-widest text-center text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Or Roll No / Phone (Backup)
                      </label>
                      <input
                        type="text"
                        maxLength={20}
                        autoComplete="off"
                        placeholder="Enrollment or 10-digit Phone"
                        value={forgotEnrollmentOrPhone}
                        onChange={(e) => setForgotEnrollmentOrPhone(e.target.value)}
                        className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary font-mono"
                      />
                    </div>
                  </div>

                  {/* 2-Time New Password Input */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        New Password * (min 6)
                      </label>
                      <div className="relative">
                        <input
                          required
                          type={forgotNewPasswordVisible ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder="••••••••"
                          value={forgotNewPassword}
                          onChange={(e) => setForgotNewPassword(e.target.value)}
                          className="w-full bg-surface-container-low border border-surface-container text-on-surface px-3 py-2 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary pr-9"
                        />
                        <button
                          type="button"
                          onClick={() => setForgotNewPasswordVisible(!forgotNewPasswordVisible)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            {forgotNewPasswordVisible ? "visibility" : "visibility_off"}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="block text-xs font-semibold text-on-surface">
                          Confirm New Password *
                        </label>
                        {forgotConfirmPassword.length > 0 && (
                          <span
                            className={`text-[10px] font-bold flex items-center gap-0.5 ${
                              forgotNewPassword === forgotConfirmPassword
                                ? "text-emerald-500"
                                : "text-error"
                            }`}
                          >
                            <span className="material-symbols-outlined text-[12px]">
                              {forgotNewPassword === forgotConfirmPassword ? "check_circle" : "cancel"}
                            </span>
                            {forgotNewPassword === forgotConfirmPassword ? "Matched" : "No match"}
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          required
                          type={forgotConfirmPasswordVisible ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder="Re-enter new password"
                          value={forgotConfirmPassword}
                          onChange={(e) => setForgotConfirmPassword(e.target.value)}
                          className={`w-full bg-surface-container-low border text-on-surface px-3 py-2 rounded-xl text-xs outline-none focus:ring-2 pr-9 ${
                            forgotConfirmPassword.length > 0
                              ? forgotNewPassword === forgotConfirmPassword
                                ? "border-emerald-500/60 focus:ring-emerald-500"
                                : "border-error/60 focus:ring-error"
                              : "border-surface-container focus:ring-primary"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setForgotConfirmPasswordVisible(!forgotConfirmPasswordVisible)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            {forgotConfirmPasswordVisible ? "visibility" : "visibility_off"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setForgotStep("request")}
                      className="text-xs text-on-surface-variant hover:text-on-surface font-semibold cursor-pointer"
                    >
                      &lt; Back to Request
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsForgotPasswordOpen(false)}
                        className="px-4 py-2.5 rounded-xl border border-surface-container text-xs font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isForgotSubmitting}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        {isForgotSubmitting ? (
                          <span>Updating...</span>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-[16px]">key</span>
                            <span>Set New Password</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
