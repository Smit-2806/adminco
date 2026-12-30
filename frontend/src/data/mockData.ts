export interface User {
  name: string;
  classYear: string;
  role: string;
  avatarUrl: string;
}

export interface EventItem {
  id: string;
  title: string;
  month: string;
  day: string;
  location: string;
  isVirtual: boolean;
  imageUrl: string;
  description?: string;
  time?: string;
  createdAt?: any;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description?: string;
  type: string;          // e.g., Full-time, Internship
  level: string;         // e.g., Mid-Senior, Entry Level
  referral: boolean;     // True if Alumni Referral is available
  featured: boolean;
  postedDate: string;    // e.g., "3 days ago"
  deadline: string;      // e.g., "Ends Nov 15"
  logoColorClass: string; // Tailwind background color class for logo placeholder
  logoText: string;      // Text to show if no image
  logoUrl?: string;
  alumniCount?: number;  // Number of alumni working there
  postedBy?: string;     // UID of the alumni who created the job
  postedByName?: string; // Display name of the alumnus
  postedByEmail?: string;// Contact email of the alumnus
  role?: string;
  userRole?: string;
  createdAt?: any;
}

export interface Alumni {
  id: string;
  name: string;
  classYear: string;
  department: string;
  company: string;
  role: string;
  skills: string[];
  avatarUrl: string;
  isVerified: boolean;
  isMentor: boolean;
  email?: string;
  phoneNumber?: string;
  enrollmentNo?: string;
  createdAt?: any;
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  posterId?: string;       // UID of the alumni who posted the job
  posterEmail?: string;    // Email of the alumni
  applicantId: string;     // UID of applicant
  applicantName: string;   // Name of applicant
  applicantEmail: string;  // Email of applicant
  applicantRole?: string;  // "student" | "alumni"
  resumeName: string;      // Filename of uploaded resume
  resumeUrl?: string;       // URL or dataUrl of the uploaded resume document
  coverLetter?: string;    // Cover letter message
  appliedDate: string;     // Formatted application date
  status: "Under Review" | "Selected" | "Rejected";
  updatedAt?: any;
  createdAt?: any;
}

export interface RegistrationRequest {
  id: string;
  role: "student" | "alumni";
  fullName: string;
  email: string;
  password?: string;
  department: string;
  classYear: string;
  company?: string;
  jobRole?: string;
  phoneNumber?: string;
  enrollmentNo?: string;
  bio?: string;
  notes?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  submittedAt?: string;
  reviewedAt?: string;
}

// Clean initial empty datasets (no static demo data)
export const mockUser: User = {
  name: "Alumni Member",
  classYear: "",
  role: "Member",
  avatarUrl: "",
};

export const mockEvents: EventItem[] = [];
export const mockJobs: Job[] = [];
export const mockAlumni: Alumni[] = [];
export const mockApplications: Application[] = [];
