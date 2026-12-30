# Software Requirements Specification (SRS)
## VSITR Alumni Portal

**Document Version:** 1.0.0  
**Project:** VSITR Alumni & Student Engagement Portal  
**Platform Architecture:** Next.js (Frontend) + Express.js & Firebase (Backend)  

---

## 📑 Table of Contents
1. [Executive Summary & System Overview](#1-executive-summary--system-overview)
2. [User Roles & Access Levels](#2-user-roles--access-levels)
3. [Functional Requirements Specification (FRS)](#3-functional-requirements-specification-frs)
   - [3.1 Module 1: Authentication & Access Control](#31-module-1-authentication--access-control)
   - [3.2 Module 2: User Profile Management](#32-module-2-user-profile-management)
   - [3.3 Module 3: Alumni Directory & Networking](#33-module-3-alumni-directory--networking)
   - [3.4 Module 4: Job & Career Opportunities](#34-module-4-job--career-opportunities)
   - [3.5 Module 5: Event & Webinar Management](#35-module-5-event--webinar-management)
   - [3.6 Module 6: Administrator Console & Governance](#36-module-6-administrator-console--governance)
   - [3.7 Module 7: Backend Core Services](#37-module-7-backend-core-services)
4. [Non-Functional Requirements Specification (NFRS)](#4-non-functional-requirements-specification-nfrs)
   - [4.1 Performance & Scalability](#41-performance--scalability)
   - [4.2 Security & Data Protection](#42-security--data-protection)
   - [4.3 Usability & User Experience (UX/UI)](#43-usability--user-experience-uxui)
   - [4.4 Reliability & Availability](#44-reliability--availability)
   - [4.5 Maintainability & Architecture](#45-maintainability--architecture)
   - [4.6 Compatibility & Portability](#46-compatibility--portability)
5. [Traceability & Acceptance Matrix](#5-traceability--acceptance-matrix)

---

## 1. Executive Summary & System Overview
The **VSITR Alumni Portal** is a centralized digital ecosystem designed to connect current students, graduated alumni, faculty, and institutional administrators. The platform bridges the academia-to-industry gap by facilitating mentorship, career referrals, job postings, official campus events, and alumni engagement tracking.

---

## 2. User Roles & Access Levels

| Role | Access Level & Description |
| :--- | :--- |
| **Guest / Public** | Unauthenticated visitors; can explore landing pages, public news, and initiate registration. |
| **Student** | Enrolled undergraduate/postgraduate students; can search alumni, apply for jobs/internships, RSVP to events, and request mentorship. |
| **Alumni** | Verified graduates; can post job openings and referrals, review student resumes, host webinars, and participate in alumni networks. |
| **Administrator** | Institutional officers/staff; controls user registration approvals, manages role permissions, posts institutional jobs/events, and monitors platform analytics. |

---

## 3. Functional Requirements Specification (FRS)

### 3.1 Module 1: Authentication & Access Control
| Requirement ID | Requirement Name | Description | Priority |
| :--- | :--- | :--- | :--- |
| `FR-AUTH-01` | **Multi-Role Registration** | Users can register by selecting their role (`Student` or `Alumni`) and supplying required metadata (Full Name, Email, Enrollment ID, Department/Branch, Passing Year). | **High** |
| `FR-AUTH-02` | **Admin Approval Queue** | Newly registered accounts default to a `Pending` state and cannot access protected features until approved by an Administrator. | **High** |
| `FR-AUTH-03` | **Secure Sign-In / Sign-Out** | Secure email and password authentication backed by Firebase Authentication with automated session token handling. | **High** |
| `FR-AUTH-04` | **Password Reset** | Self-service password recovery flow that sends secure reset links to the user's registered email address. | **Medium** |
| `FR-AUTH-05` | **Dynamic Role Theming** | System automatically switches theme accents and navigation controls according to the user's role (`Executive Navy` for Admin, `Royal Indigo` for Alumni, `Emerald` for Students). | **Medium** |

---

### 3.2 Module 2: User Profile Management
| Requirement ID | Requirement Name | Description | Priority |
| :--- | :--- | :--- | :--- |
| `FR-PROF-01` | **Profile Customization** | Users can view and edit their biographical summary, contact email, branch, degree, passout year, current company, and designation. | **High** |
| `FR-PROF-02` | **External Portfolio Links** | Support for linking external professional profiles, including LinkedIn, GitHub, and personal portfolio URLs. | **Medium** |
| `FR-PROF-03` | **Profile Photo Management** | Users can upload, preview, and update profile avatars with local/cloud image processing and validation. | **Medium** |
| `FR-PROF-04` | **User Application History** | Students can view a consolidated history of all job applications they have submitted, including timestamps and current status. | **High** |

---

### 3.3 Module 3: Alumni Directory & Networking
| Requirement ID | Requirement Name | Description | Priority |
| :--- | :--- | :--- | :--- |
| `FR-DIR-01` | **Alumni Directory Listing** | Searchable directory rendering verified alumni with company name, job title, batch year, and branch. | **High** |
| `FR-DIR-02` | **Multi-Criteria Search & Filter** | Real-time filtering by keyword, company name, graduation batch year, branch/department, and skills. | **High** |
| `FR-DIR-03` | **Detailed Profile Modal** | Interactive modal displaying an alumnus's complete educational background, current workplace, and contact options. | **Medium** |
| `FR-DIR-04` | **Professional Outreach** | Direct action buttons allowing students to contact alumni via email or connect through LinkedIn. | **Medium** |

---

### 3.4 Module 4: Job & Career Opportunities
| Requirement ID | Requirement Name | Description | Priority |
| :--- | :--- | :--- | :--- |
| `FR-JOB-01` | **Career Opportunities Feed** | Interactive job board displaying available full-time, part-time, internship, and referral listings with search and category filters. | **High** |
| `FR-JOB-02` | **Job Posting (Alumni & Admin)** | Authorized Alumni and Admins can publish job/internship listings with job title, company, location, employment type, description, and application deadline. | **High** |
| `FR-JOB-03` | **Direct Application Submission** | Students can apply for listed positions by uploading their resume file (`PDF` / `DOCX`) and adding a customized cover note. | **High** |
| `FR-JOB-04` | **Applicant Review Console** | Job posters can inspect submitted applications, view/download candidate resumes, and update applicant statuses (`Under Review`, `Selected`, `Rejected`). | **High** |
| `FR-JOB-05` | **Live Status Tracking** | Instant visual status indicators for applicants reflecting real-time updates made by recruiters. | **High** |

---

### 3.5 Module 5: Event & Webinar Management
| Requirement ID | Requirement Name | Description | Priority |
| :--- | :--- | :--- | :--- |
| `FR-EVT-01` | **Event Discovery Feed** | Feed showcasing upcoming college events, reunions, industry workshops, and webinars with dates, times, and venue/link info. | **High** |
| `FR-EVT-02` | **Event Hosting & Publishing** | Alumni and Admins can create and publish events with banner images, event title, category, date, venue, and attendee limits. | **High** |
| `FR-EVT-03` | **Event RSVP & Registration** | Students and alumni can register/RSVP for events and view attendee lists. | **Medium** |
| `FR-EVT-04` | **Past Events Archive** | Historical record of past college and alumni meetups with event summaries. | **Low** |

---

### 3.6 Module 6: Administrator Console & Governance
| Requirement ID | Requirement Name | Description | Priority |
| :--- | :--- | :--- | :--- |
| `FR-ADM-01` | **Registration Queue Management** | Admin dashboard displaying all pending registration requests with one-click **Approve** and **Reject** capabilities. | **High** |
| `FR-ADM-02` | **User Role Governance** | Ability to view all registered users, filter by role, and modify roles (`student` ↔ `alumni` ↔ `admin`) or toggle account active status. | **High** |
| `FR-ADM-03` | **Platform Metrics & KPIs** | Live counter widgets showing total registered alumni, enrolled students, posted jobs, active events, and pending reviews. | **Medium** |
| `FR-ADM-04` | **Official Opportunities** | Special admin privilege to post institutional jobs, campus placement drives, and college-wide announcements. | **High** |

---

### 3.7 Module 7: Backend Core Services
| Requirement ID | Requirement Name | Description | Priority |
| :--- | :--- | :--- | :--- |
| `FR-SYS-01` | **File Storage Service** | Express multer-based upload pipeline with secure file-type validation for resumes, avatars, and event media. | **High** |
| `FR-SYS-02` | **Transactional Email Service** | Automated email dispatch for user registration status updates, password resets, and application decisions. | **Medium** |
| `FR-SYS-03` | **Database Seeding & Health Check** | Admin utility endpoints for database connectivity status checks and mock data population. | **Low** |

---

## 4. Non-Functional Requirements Specification (NFRS)

### 4.1 Performance & Scalability
* **`NFR-PERF-01` (Page Load Speed):** Initial load time of any page must be **< 1.8 seconds** over standard 4G/broadband connections.
* **`NFR-PERF-02` (API Response Latency):** Standard database read/write queries must respond in **< 300 ms** under normal load conditions.
* **`NFR-PERF-03` (Concurrency):** The system must support at least **500 concurrent active sessions** without performance degradation or request timeouts.
* **`NFR-PERF-04` (Asset Optimization):** Static media, avatars, and bundled assets must be compressed and served with caching headers to minimize bandwidth usage.

### 4.2 Security & Data Protection
* **`NFR-SEC-01` (Role-Based Access Control):** Enforce strict server-side authorization middleware on all protected API endpoints to prevent privilege escalation.
* **`NFR-SEC-02` (Token Encryption & Transmission):** All client-server communications must occur over HTTPS / TLS 1.3 using encrypted session tokens.
* **`NFR-SEC-03` (Input Sanitization):** All user input fields must be sanitized to prevent Cross-Site Scripting (XSS), SQL/NoSQL Injection, and payload spoofing.
* **`NFR-SEC-04` (File Upload Validation):** Uploaded files must be validated for MIME type, file extension whitelist (`.pdf`, `.docx`, `.jpg`, `.png`), and a strict size ceiling (**Max 5MB**).
* **`NFR-SEC-05` (Credential Safety):** Passwords must never be stored in plain text and must be securely managed via Firebase Authentication identity services.

### 4.3 Usability & User Experience (UX/UI)
* **`NFR-USE-01` (Responsive Design):** The UI must adapt seamlessly across screen widths from **360px (mobile)** to **2560px (4K desktop)**.
* **`NFR-USE-02` (Accessibility - a11y):** The platform must adhere to **WCAG 2.1 Level AA** standards with accessible color contrast ratios and keyboard navigability.
* **`NFR-USE-03` (Visual Feedback):** Every user action (saving, applying, approving) must provide immediate visual feedback through toast notifications or loading skeletons.
* **`NFR-USE-04` (Role Aesthetics):** Cohesive design system with distinct visual branding reflecting user roles without cluttered UI elements.

### 4.4 Reliability & Availability
* **`NFR-REL-01` (System Uptime):** The application must target a minimum of **99.9% availability** during academic semesters.
* **`NFR-REL-02` (Fault Tolerance & Fallback):** Backend services must utilize resilient database adapters with mock fallback capabilities during Firestore outages.
* **`NFR-REL-03` (Centralized Error Logging):** All server runtime errors must be intercepted by global error handlers and logged with timestamp and trace context.

### 4.5 Maintainability & Architecture
* **`NFR-MNT-01` (Decoupled Micro-Layer Architecture):** Strict separation between presentation layer (Next.js React frontend) and business logic layer (Express REST API).
* **`NFR-MNT-02` (Type Safety):** Frontend code must maintain strict TypeScript compliance (`tsc --noEmit` clean).
* **`NFR-MNT-03` (Configuration Isolation):** Environment configurations and secrets must reside strictly in `.env` files and never committed to version control.
* **`NFR-MNT-04` (RESTful Conventions):** Predictable API routing structures adhering to REST standards (`GET`, `POST`, `PUT`, `DELETE`) with standard HTTP status codes.

### 4.6 Compatibility & Portability
* **`NFR-CMP-01` (Cross-Browser Support):** Full feature parity across modern evergreen browsers including Google Chrome, Mozilla Firefox, Microsoft Edge, and Apple Safari.
* **`NFR-CMP-02` (Deployment Flexibility):** Clean containerization and cloud-ready structure allowing deployment across platforms like Vercel, Firebase App Hosting, AWS, and Render.

---

## 5. Traceability & Acceptance Matrix

| Module | Functional Requirements | Key NFR Dependencies | Verification Method |
| :--- | :--- | :--- | :--- |
| **Auth** | `FR-AUTH-01` – `FR-AUTH-05` | `NFR-SEC-01`, `NFR-SEC-02` | Automated unit tests & role matrix login tests |
| **Profile** | `FR-PROF-01` – `FR-PROF-04` | `NFR-USE-01`, `NFR-SEC-04` | Profile edit verification & upload size validation |
| **Directory** | `FR-DIR-01` – `FR-DIR-04` | `NFR-PERF-02`, `NFR-CMP-01` | Live keyword query speed & cross-browser audit |
| **Jobs** | `FR-JOB-01` – `FR-JOB-05` | `NFR-SEC-04`, `NFR-REL-01` | Resume upload pipeline & application status change test |
| **Events** | `FR-EVT-01` – `FR-EVT-04` | `NFR-USE-03`, `NFR-PERF-01` | RSVP flow & banner image load performance |
| **Admin** | `FR-ADM-01` – `FR-ADM-04` | `NFR-SEC-01`, `NFR-REL-03` | Registration approval and role modification checks |
