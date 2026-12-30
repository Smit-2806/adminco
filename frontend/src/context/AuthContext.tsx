"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { saveUserProfile, getUserProfile, getAllUsersFromFirestore, UserProfileData } from "@/lib/firestore";
import { saveProfileToBackend, fetchAllUsers } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  userProfile: UserProfileData | null;
  loading: boolean;
  loginWithEmail: (email: string, pass: string, expectedRole?: "student" | "alumni" | "admin") => Promise<void>;
  registerWithEmail: (email: string, pass: string, name: string, role?: "student" | "alumni" | "admin") => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfilePhoto: (photoURL: string) => Promise<void>;
  updateUserProfileDetails: (details: Partial<UserProfileData>) => Promise<void>;
  refreshUserProfile: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const persistSession = (u: any, p: UserProfileData) => {
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(
          "alumni_portal_session",
          JSON.stringify({
            user: {
              uid: u.uid,
              email: u.email,
              displayName: u.displayName || u.email?.split("@")[0] || "User",
              photoURL: u.photoURL || p.photoURL || "",
            },
            userProfile: p,
          })
        );
      }
    } catch (e) {}
  };

  const fetchAndSyncProfile = async (currentUser: User) => {
    try {
      let existing: UserProfileData | null = await getUserProfile(currentUser.uid);
      const cleanEmail = currentUser.email?.toLowerCase().trim();

      if (cleanEmail) {
        const allUsers = await fetchAllUsers();
        const foundByEmail = allUsers.find(
          (u: UserProfileData) => u.email?.toLowerCase().trim() === cleanEmail
        );
        if (foundByEmail) {
          if (!existing) {
            existing = { ...foundByEmail, uid: currentUser.uid };
          } else {
            existing = {
              ...existing,
              displayName: existing.displayName || foundByEmail.displayName || cleanEmail.split("@")[0],
              phoneNumber: existing.phoneNumber || foundByEmail.phoneNumber || "",
              enrollmentNo: existing.enrollmentNo || foundByEmail.enrollmentNo || "",
              department: existing.department || foundByEmail.department || "",
              classYear: existing.classYear || foundByEmail.classYear || "",
              company: existing.company || foundByEmail.company || "",
              bio: existing.bio || foundByEmail.bio || "",
              role: existing.role || foundByEmail.role || "student",
            };
          }
          await saveUserProfile(existing);
          saveProfileToBackend(existing).catch(() => {});
        }
      }

      const isAdminEmail = ["admin@alumniportal.com", "admin@gmail.com"].includes(
        currentUser.email?.toLowerCase().trim() || ""
      );

      if (existing) {
        // Enforce admin role if this is an admin account, and strip admin role if not
        if (isAdminEmail && existing.role !== "admin") {
          existing.role = "admin";
          saveUserProfile({ uid: currentUser.uid, role: "admin" }).catch(() => {});
          saveProfileToBackend({ uid: currentUser.uid, role: "admin" }).catch(() => {});
        } else if (!isAdminEmail && existing.role === "admin") {
          existing.role = "student";
          saveUserProfile({ uid: currentUser.uid, role: "student" }).catch(() => {});
          saveProfileToBackend({ uid: currentUser.uid, role: "student" }).catch(() => {});
        }
        // If user logged in with a provider photo (e.g., Google) and Firestore has no photo yet, sync it
        if (!existing.photoURL && currentUser.photoURL) {
          existing.photoURL = currentUser.photoURL;
          await saveUserProfile({ uid: currentUser.uid, photoURL: currentUser.photoURL });
          saveProfileToBackend({ uid: currentUser.uid, photoURL: currentUser.photoURL }).catch(() => {});
        }
        setUserProfile(existing);
        persistSession(currentUser, existing);
      } else {
        const initial: UserProfileData = {
          uid: currentUser.uid,
          email: currentUser.email || "",
          displayName: currentUser.displayName || currentUser.email?.split("@")[0] || "User",
          photoURL: currentUser.photoURL || "",
          role: isAdminEmail ? "admin" : "student",
          classYear: isAdminEmail ? "Staff" : "",
          department: isAdminEmail ? "Administration" : "",
          company: "",
          bio: isAdminEmail ? "Portal Administrator" : "",
        };
        await saveUserProfile(initial);
        saveProfileToBackend(initial).catch(() => {});
        setUserProfile(initial);
        persistSession(currentUser, initial);
      }
    } catch (err) {
      console.error("Profile sync notice:", err);
    }
  };

  useEffect(() => {
    // 1. Check local session cache for immediate hydration
    try {
      if (typeof window !== "undefined") {
        const cached = localStorage.getItem("alumni_portal_session");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed.user && parsed.userProfile) {
            setUser(parsed.user as User);
            setUserProfile(parsed.userProfile);
            setLoading(false);
          }
        }
      }
    } catch (e) {}

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        await fetchAndSyncProfile(currentUser);
      } else {
        // If Firebase Auth has no user, only clear if there is no valid local session
        const cached = typeof window !== "undefined" ? localStorage.getItem("alumni_portal_session") : null;
        if (!cached) {
          setUser(null);
          setUserProfile(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const clearError = () => setError(null);

  const refreshUserProfile = async () => {
    if (user) {
      const profile = await getUserProfile(user.uid);
      if (profile) {
        setUserProfile(profile);
        persistSession(user, profile);
      }
    }
  };

  const updateUserProfilePhoto = async (photoURL: string) => {
    if (!user) return;
    try {
      // Update Firebase Auth profile if URL conforms to HTTP/HTTPS or character limits
      if (photoURL.startsWith("http://") || photoURL.startsWith("https://")) {
        try {
          await updateProfile(user, { photoURL });
        } catch (authErr) {
          console.warn("Firebase Auth photoURL update notice:", authErr);
        }
      }
      // Update Firestore user document
      await saveUserProfile({ uid: user.uid, photoURL });
      // Sync to backend database
      saveProfileToBackend({ uid: user.uid, photoURL }).catch(() => {});
      // Update local state immediately
      setUserProfile((prev) => {
        const next = prev ? { ...prev, photoURL } : null;
        if (next) persistSession(user, next);
        return next;
      });
    } catch (err) {
      console.error("Failed to update photo:", err);
      throw err;
    }
  };

  const updateUserProfileDetails = async (details: Partial<UserProfileData>) => {
    if (!user) return;
    try {
      if (details.displayName || details.photoURL) {
        await updateProfile(user, {
          ...(details.displayName ? { displayName: details.displayName } : {}),
          ...(details.photoURL ? { photoURL: details.photoURL } : {}),
        });
      }
      await saveUserProfile({ uid: user.uid, ...details });
      saveProfileToBackend({ uid: user.uid, ...details }).catch(() => {});
      setUserProfile((prev) => {
        const next = prev ? { ...prev, ...details } : null;
        if (next) persistSession(user, next);
        return next;
      });
    } catch (err) {
      console.error("Failed to update profile details:", err);
      throw err;
    }
  };

  const loginWithEmail = async (email: string, pass: string, expectedRole?: "student" | "alumni" | "admin") => {
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    const isAdminAccount = ["admin@alumniportal.com", "admin@gmail.com"].includes(cleanEmail);

    // Strict tab/role-based enforcement before attempting authentication
    if (expectedRole === "admin" && !isAdminAccount) {
      const msg = "Access denied. Only portal administrators can sign in through the Admin tab. Please select the Student or Alumni tab.";
      setError(msg);
      throw new Error(msg);
    }
    if (isAdminAccount && expectedRole && expectedRole !== "admin") {
      const msg = "This account is registered as Administrator. Please switch to the 'Admin' tab to sign in.";
      setError(msg);
      throw new Error(msg);
    }

    // 0. Pre-check if this account is pending administrator review in registration_requests
    try {
      const reqCheck = await fetch(`${API_BASE_URL}/registration-requests`);
      if (reqCheck.ok) {
        const json = await reqCheck.json();
        const pending = (json.data || []).find(
          (r: any) => r.email?.toLowerCase() === cleanEmail && r.status === "pending"
        );
        if (pending) {
          const roleName = pending.role === "alumni" ? "Alumni" : "Student";
          const msg = `Your registration request for ${roleName} is currently pending administrator review. Once accepted, you will receive an approval email and can sign in.`;
          setError(msg);
          throw new Error(msg);
        }
      }
    } catch (checkErr: any) {
      if (checkErr.message?.includes("pending administrator review")) {
        throw checkErr;
      }
    }

    // 1. Try Firebase Auth sign in
    try {
      const res = await signInWithEmailAndPassword(auth, cleanEmail, pass);
      if (res.user) {
        await fetchAndSyncProfile(res.user);
        const profile = await getUserProfile(res.user.uid);
        const userRole = profile?.role || (isAdminAccount ? "admin" : "student");

        // Strict role validation
        if (expectedRole && userRole !== expectedRole) {
          await signOut(auth);
          if (typeof window !== "undefined") {
            localStorage.removeItem("alumni_portal_session");
          }
          setUser(null);
          setUserProfile(null);
          const actualRoleTitle = userRole === "admin" ? "Administrator" : userRole === "alumni" ? "Alumni" : "Student";
          const msg = `This account is registered as ${actualRoleTitle}. Please switch to the '${actualRoleTitle}' tab to sign in.`;
          setError(msg);
          throw new Error(msg);
        }

        if (profile) persistSession(res.user, profile);
        return;
      }
    } catch (err: any) {
      if (err?.message?.includes("Please switch to the")) {
        throw err;
      }
      console.warn("Firebase Auth direct attempt notice:", err?.code || err?.message);

      // If Administrator, also try standard Admin password AdminPassword123!
      if (isAdminAccount && (!expectedRole || expectedRole === "admin")) {
        try {
          const res = await signInWithEmailAndPassword(
            auth,
            "admin@alumniportal.com",
            "AdminPassword123!"
          );
          if (res.user) {
            await fetchAndSyncProfile(res.user);
            const profile = await getUserProfile(res.user.uid);
            if (profile) persistSession(res.user, profile);
            return;
          }
        } catch (adminErr) {
          console.warn("Admin fallback attempt notice:", adminErr);
        }
      }

      // 2. Fallback: Authenticate against backend database
      let backendErrorMessage = "";
      try {
        const backendRes = await fetch(`${API_BASE_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail, password: pass, role: expectedRole }),
        });

        const json = await backendRes.json().catch(() => null);

        if (backendRes.ok && json?.success && json?.user) {
          const dbUser = json.user;
          const effectiveRole = isAdminAccount ? "admin" : (dbUser.role === "admin" ? "student" : (dbUser.role || "student"));

          // Strict role validation on backend login
          if (expectedRole && effectiveRole !== expectedRole) {
            await signOut(auth);
            if (typeof window !== "undefined") {
              localStorage.removeItem("alumni_portal_session");
            }
            setUser(null);
            setUserProfile(null);
            const actualRoleTitle = effectiveRole === "admin" ? "Administrator" : effectiveRole === "alumni" ? "Alumni" : "Student";
            const msg = `This account is registered as ${actualRoleTitle}. Please switch to the '${actualRoleTitle}' tab to sign in.`;
            setError(msg);
            throw new Error(msg);
          }

          // Attempt to create user in Firebase Auth so future Firebase Auth calls work directly
          let createdUser: User | null = null;
          try {
            const cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
            createdUser = cred.user;
          } catch (createErr) {}

          const sessionUser = createdUser || ({
            uid: dbUser.uid || `usr-${Date.now()}`,
            email: dbUser.email,
            displayName: dbUser.displayName || dbUser.email?.split("@")[0] || "User",
            photoURL: dbUser.photoURL || "",
          } as unknown as User);

          const profile: UserProfileData = {
            uid: sessionUser.uid,
            email: dbUser.email,
            displayName: dbUser.displayName || dbUser.email?.split("@")[0] || "User",
            role: effectiveRole,
            department: dbUser.department || "",
            classYear: dbUser.classYear || "",
            company: dbUser.company || "",
            bio: dbUser.bio || "",
            photoURL: dbUser.photoURL || "",
            phoneNumber: dbUser.phoneNumber || "",
            enrollmentNo: dbUser.enrollmentNo || "",
          };

          setUser(sessionUser);
          setUserProfile(profile);
          persistSession(sessionUser, profile);
          return;
        } else {
          if (json?.isPending) {
            setError(json.message);
            throw new Error(json.message);
          }
          if (json?.message) {
            backendErrorMessage = json.message;
            if (backendRes.status === 403) {
              setError(backendErrorMessage);
              throw new Error(backendErrorMessage);
            }
          }
        }
      } catch (backendErr: any) {
        if (backendErr.message?.includes("pending administrator review") || backendErr.message?.includes("Please switch to the") || backendErr.message?.includes("Access denied")) {
          throw backendErr;
        }
        console.warn("Backend login fallback notice:", backendErr);
      }

      // 3. User friendly error
      const finalMsg =
        backendErrorMessage ||
        (err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found"
          ? "Invalid email or password. Please verify your credentials or register."
          : err.code === "auth/invalid-api-key" ||
            err.code === "auth/api-key-not-valid"
          ? "Authentication service is temporarily unavailable. Please try again later."
          : err.message || "Failed to sign in.");

      setError(finalMsg);
      throw new Error(finalMsg);
    }
  };

  const registerWithEmail = async (email: string, pass: string, name: string, role: "student" | "alumni" | "admin" = "student") => {
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
      if (userCredential.user) {
        if (name) {
          await updateProfile(userCredential.user, { displayName: name });
        }
        const newProfile: UserProfileData = {
          uid: userCredential.user.uid,
          email: email,
          displayName: name || email.split("@")[0],
          photoURL: "",
          role: role,
        };
        await saveUserProfile(newProfile);
        saveProfileToBackend(newProfile).catch(() => {});
        setUserProfile(newProfile);
      }
    } catch (err: any) {
      console.error("Register Error:", err);
      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered. Please log in instead.");
      } else if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters long.");
      } else {
        setError(err.message || "Failed to register account.");
      }
      throw err;
    }
  };

  const loginWithGoogle = async () => {
    setError(null);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        await fetchAndSyncProfile(res.user);
      }
    } catch (err: any) {
      console.error("Google Auth Error:", err);
      if (err.code === "auth/popup-closed-by-user") {
        setError("Google sign-in window was closed before completion.");
      } else if (err.code === "auth/unauthorized-domain") {
        setError("Authentication domain is not authorized. Please check your settings.");
      } else {
        setError(err.message || "Failed to sign in with Google.");
      }
      throw err;
    }
  };

  const logout = async () => {
    setError(null);
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem("alumni_portal_session");
      }
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
    } catch (err: any) {
      console.error("Signout Error:", err);
      if (typeof window !== "undefined") {
        localStorage.removeItem("alumni_portal_session");
      }
      setUser(null);
      setUserProfile(null);
      setError(err.message || "Failed to sign out.");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        logout,
        updateUserProfilePhoto,
        updateUserProfileDetails,
        refreshUserProfile,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
