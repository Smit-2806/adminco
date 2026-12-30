/**
 * Client-Side Validation Utilities for Alumni Portal
 * Enforces strict validation across Phone Number, Email, Name, Enrollment Number, Passwords, etc.
 */

// Phone Number Validation: strictly 10 digits, no letters, no symbols
export const PHONE_REGEX = /^[0-9]{10}$/;

// Standard Email Validation
export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Full Name: letters, spaces, dots, hyphens, apostrophes (at least 2 chars)
export const NAME_REGEX = /^[a-zA-Z\s.'-]{2,60}$/;

// Enrollment / Roll Number: alphanumeric only (4 to 20 chars), no special chars or spaces
export const ENROLLMENT_REGEX = /^[a-zA-Z0-9]{4,20}$/;

/**
 * Sanitizes phone input in real time:
 * - Strips any non-digit characters (letters, spaces, punctuation)
 * - Restricts length strictly to maximum 10 digits
 */
export function sanitizePhoneNumber(input: string): string {
  if (!input) return "";
  return input.replace(/\D/g, "").slice(0, 10);
}

/**
 * Prevents non-numeric keypresses in phone number input fields
 */
export function handlePhoneKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
  // Allow navigation, delete, backspace, tab, enter
  const allowedKeys = [
    "Backspace",
    "Delete",
    "Tab",
    "Enter",
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "Home",
    "End",
  ];

  if (allowedKeys.includes(e.key)) return;

  // Allow copy/paste/select all shortcuts
  if (e.ctrlKey || e.metaKey) return;

  // If key is not a digit 0-9, prevent default entry immediately
  if (!/^[0-9]$/.test(e.key)) {
    e.preventDefault();
  }
}

/**
 * Validates a 10-digit phone number
 */
export function validatePhoneNumber(phone: string, required = true): { isValid: boolean; error?: string } {
  const raw = (phone || "").trim();

  if (!raw) {
    if (required) {
      return { isValid: false, error: "Phone number is required." };
    }
    return { isValid: true };
  }

  if (/\D/.test(raw)) {
    return {
      isValid: false,
      error: "Phone number cannot contain letters or special characters. Only digits 0-9 are allowed.",
    };
  }

  if (raw.length > 10) {
    return {
      isValid: false,
      error: "Phone number cannot be more than 10 digits.",
    };
  }

  if (raw.length < 10) {
    return {
      isValid: false,
      error: `Phone number is too short (${raw.length}/10 digits). It must be exactly 10 digits.`,
    };
  }

  return { isValid: true };
}

/**
 * Validates email address format
 */
export function validateEmail(email: string, required = true): { isValid: boolean; error?: string } {
  const clean = (email || "").trim();

  if (!clean) {
    if (required) {
      return { isValid: false, error: "Email address is required." };
    }
    return { isValid: true };
  }

  if (!EMAIL_REGEX.test(clean)) {
    return {
      isValid: false,
      error: "Please enter a valid email address (e.g., student@college.edu or alumni@company.com).",
    };
  }

  return { isValid: true };
}

/**
 * Validates person's full name
 */
export function validateFullName(name: string, required = true): { isValid: boolean; error?: string } {
  const clean = (name || "").trim();

  if (!clean) {
    if (required) {
      return { isValid: false, error: "Full name is required." };
    }
    return { isValid: true };
  }

  if (clean.length < 2) {
    return { isValid: false, error: "Full name must be at least 2 characters long." };
  }

  if (clean.length > 60) {
    return { isValid: false, error: "Full name must not exceed 60 characters." };
  }

  if (!NAME_REGEX.test(clean)) {
    return {
      isValid: false,
      error: "Full name must contain only letters, spaces, and valid name punctuation (no numbers or symbols).",
    };
  }

  return { isValid: true };
}

/**
 * Sanitizes enrollment number in real time:
 * - Strips any non-alphanumeric characters
 * - Restricts length strictly to maximum 20 characters
 */
export function sanitizeEnrollmentNo(input: string): string {
  if (!input) return "";
  return input.replace(/[^a-zA-Z0-9]/g, "").slice(0, 20);
}

/**
 * Validates enrollment number
 */
export function validateEnrollmentNo(enrollment: string, required = true): { isValid: boolean; error?: string } {
  const clean = sanitizeEnrollmentNo(enrollment);

  if (!clean) {
    if (required) {
      return { isValid: false, error: "College enrollment number is required." };
    }
    return { isValid: true };
  }

  if (clean.length < 4) {
    return {
      isValid: false,
      error: "Enrollment number must be at least 4 alphanumeric characters (e.g., 21012011001).",
    };
  }

  if (!ENROLLMENT_REGEX.test(clean)) {
    return {
      isValid: false,
      error: "Enrollment number must be alphanumeric without spaces or special characters.",
    };
  }

  return { isValid: true };
}

/**
 * Validates password
 */
export function validatePassword(password: string, minLength = 6): { isValid: boolean; error?: string } {
  if (!password) {
    return { isValid: false, error: "Password is required." };
  }

  if (password.length < minLength) {
    return {
      isValid: false,
      error: `Password must be at least ${minLength} characters long.`,
    };
  }

  return { isValid: true };
}
