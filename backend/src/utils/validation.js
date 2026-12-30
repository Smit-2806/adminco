/**
 * Server-Side Validation Utilities for Alumni Portal
 * Ensures all incoming requests pass rigorous validation before database writes.
 */

export const PHONE_REGEX = /^[0-9]{10}$/;
export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
export const NAME_REGEX = /^[a-zA-Z\s.'-]{2,60}$/;
export const ENROLLMENT_REGEX = /^[a-zA-Z0-9]{4,20}$/;

export function sanitizePhoneNumber(input) {
  if (!input) return "";
  return String(input).replace(/\D/g, "").slice(0, 10);
}

export function validatePhoneNumber(phone, required = true) {
  const raw = String(phone || "").trim();
  if (!raw) {
    if (required) {
      return { isValid: false, message: "Phone number is required." };
    }
    return { isValid: true };
  }

  if (/\D/.test(raw)) {
    return {
      isValid: false,
      message: "Phone number cannot contain letters or special characters. Only numbers 0-9 are allowed.",
    };
  }

  if (raw.length > 10) {
    return {
      isValid: false,
      message: "Phone number cannot be more than 10 digits.",
    };
  }

  if (raw.length < 10) {
    return {
      isValid: false,
      message: `Phone number must be exactly 10 digits (${raw.length}/10 entered).`,
    };
  }

  return { isValid: true, clean: raw };
}

export function validateEmail(email, required = true) {
  const clean = String(email || "").trim().toLowerCase();
  if (!clean) {
    if (required) {
      return { isValid: false, message: "Email address is required." };
    }
    return { isValid: true };
  }

  if (!EMAIL_REGEX.test(clean)) {
    return {
      isValid: false,
      message: "Please provide a valid email address.",
    };
  }

  return { isValid: true, clean };
}

export function validateFullName(name, required = true) {
  const clean = String(name || "").trim();
  if (!clean) {
    if (required) {
      return { isValid: false, message: "Full name is required." };
    }
    return { isValid: true };
  }

  if (clean.length < 2) {
    return { isValid: false, message: "Full name must be at least 2 characters long." };
  }

  if (!NAME_REGEX.test(clean)) {
    return {
      isValid: false,
      message: "Full name must contain only letters and spaces (no numbers or special symbols).",
    };
  }

  return { isValid: true, clean };
}

export function validateEnrollmentNo(enrollment, required = true) {
  const clean = String(enrollment || "").trim();
  if (!clean) {
    if (required) {
      return { isValid: false, message: "Enrollment number is required." };
    }
    return { isValid: true };
  }

  if (clean.length < 4 || clean.length > 20 || !ENROLLMENT_REGEX.test(clean)) {
    return {
      isValid: false,
      message: "Enrollment number must be alphanumeric between 4 and 20 characters.",
    };
  }

  return { isValid: true, clean };
}

export function validatePassword(password, minLength = 6) {
  if (!password) {
    return { isValid: false, message: "Password is required." };
  }
  if (String(password).length < minLength) {
    return {
      isValid: false,
      message: `Password must be at least ${minLength} characters long.`,
    };
  }
  return { isValid: true };
}
