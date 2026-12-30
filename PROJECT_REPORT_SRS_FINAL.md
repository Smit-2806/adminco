# VIDUSH SOMANY INSTITUTE OF TECHNOLOGY AND RESEARCH, KADI
## KADI SARVA VISHWAVIDYALAYA, GANDHINAGAR

---

# PROJECT REPORT
### ON
# Student Alumni Portal
**Semester-7 (Academic Year 2026 – 2027)**

---

**Internal Guide:**  
**Prof. Hiral Shastri**  
Assistant Professor, Computer Engineering Department  
Vidush Somany Institute of Technology & Research, Kadi  

**Submitted by:**  
- **Patadiya Smit Dharmeshbhai** (Enrollment No: **23BECE54014**)  
- **Patel Harshil Sureshbhai** (Enrollment No: **23BECE54024**)  
- **Patel Henish Govindbhai** (Enrollment No: **23BECE54016**)  
- **Chauhan Dhruv Vishalkumar** (Enrollment No: **21BEIT54004**)  

---

\newpage

# Certificate (Candidate 1)

This is to certify that **Mr. Patadiya Smit Dharmeshbhai**, a student of **Vidush Somany Institute of Technology and Research, Kadi**, bearing Enrollment No. **23BECE54014**, has satisfactorily completed the Partial Project Report entitled **“Student Alumni Portal”** during the academic year **2026–2027** in partial fulfillment of the requirements for the Degree of Bachelor of Engineering in Computer Engineering.

**Date of Submission:** ____________________

<br><br>

----------------------------------- &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; -----------------------------------  
**Prof. Hiral Shastri** &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; **Dr. Hardik Patel**  
Internal Guide, Assistant Professor &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; Head of Department, Computer Engineering  
VSITR, Kadi &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; VSITR, Kadi  

\newpage

# Certificate (Candidate 2)

This is to certify that **Mr. Patel Harshil Sureshbhai**, a student of **Vidush Somany Institute of Technology and Research, Kadi**, bearing Enrollment No. **23BECE54024**, has satisfactorily completed the Partial Project Report entitled **“Student Alumni Portal”** during the academic year **2026–2027** in partial fulfillment of the requirements for the Degree of Bachelor of Engineering in Computer Engineering.

**Date of Submission:** ____________________

<br><br>

----------------------------------- &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; -----------------------------------  
**Prof. Hiral Shastri** &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; **Dr. Hardik Patel**  
Internal Guide, Assistant Professor &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; Head of Department, Computer Engineering  
VSITR, Kadi &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; VSITR, Kadi  

\newpage

# Certificate (Candidate 3)

This is to certify that **Mr. Patel Henish Govindbhai**, a student of **Vidush Somany Institute of Technology and Research, Kadi**, bearing Enrollment No. **23BECE54016**, has satisfactorily completed the Partial Project Report entitled **“Student Alumni Portal”** during the academic year **2026–2027** in partial fulfillment of the requirements for the Degree of Bachelor of Engineering in Computer Engineering.

**Date of Submission:** ____________________

<br><br>

----------------------------------- &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; -----------------------------------  
**Prof. Hiral Shastri** &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; **Dr. Hardik Patel**  
Internal Guide, Assistant Professor &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; Head of Department, Computer Engineering  
VSITR, Kadi &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; VSITR, Kadi  

\newpage

# Certificate (Candidate 4)

This is to certify that **Mr. Chauhan Dhruv Vishalkumar**, a student of **Vidush Somany Institute of Technology and Research, Kadi**, bearing Enrollment No. **21BEIT54004**, has satisfactorily completed the Partial Project Report entitled **“Student Alumni Portal”** during the academic year **2026–2027** in partial fulfillment of the requirements for the Degree of Bachelor of Engineering in Information Technology.

**Date of Submission:** ____________________

<br><br>

----------------------------------- &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; -----------------------------------  
**Prof. Hiral Shastri** &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; **Dr. Hardik Patel**  
Internal Guide, Assistant Professor &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; Head of Department, Computer Engineering  
VSITR, Kadi &emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp; VSITR, Kadi  

\newpage

# ABSTRACT

Educational institutions frequently experience a significant connectivity gap between their current students and graduated alumni due to the absence of a verified, centralized platform. Communication typically relies on informal social media groups, unstructured email chains, and word-of-mouth networking, making it exceptionally difficult to verify alumni credentials, aggregate authentic career opportunities, track mentorship engagements, and maintain institutional records.

The **Student Alumni Portal** is a unified, responsive web and mobile-accessible platform designed and implemented for Vidush Somany Institute of Technology and Research (VSITR), Kadi Sarva Vishwavidyalaya. Built using a modern, decoupled client-server architecture—powered by **Next.js 16**, **React 19**, **TypeScript**, and **Tailwind CSS** on the frontend, and a **Node.js/Express.js REST API** connected to **Google Cloud Firestore** on the backend—the portal seamlessly unites Students, Alumni, and Institutional Administrators within a role-governed environment.

Key functionalities include role-based authentication, an administrative approval workflow for alumni validation, a searchable and filterable alumni directory, a job and internship opportunity board supporting direct student applications and resume uploads, event organization, mentorship request management, and transactional notification services. All UML models, entity-relationship models, data flow diagrams, and data dictionary specifications have been synchronized to establish a robust and formal baseline for academic evaluation and production deployment.

---

\newpage

# INDEX (Table of Contents)

| Sr. No. | Chapter / Topic | Page No. |
| :---: | :--- | :---: |
| | **ABSTRACT** | **i** |
| **1.** | **Introduction** | **1** |
| | 1.1 Purpose | 1 |
| | 1.2 Scope | 1 |
| | 1.3 Definitions, Acronyms and Abbreviations | 1 |
| **2.** | **Overall Description** | **2** |
| | 2.1 Product Perspective | 2 |
| | 2.2 Product Functions (Summary) | 2 |
| | 2.3 User Classes and Characteristics | 2 |
| | 2.4 Operating Environment | 3 |
| | 2.5 Design and Implementation Constraints | 3 |
| | 2.6 Assumptions and Dependencies | 3 |
| **3.** | **System Architecture** | **4** |
| | 3.1 Entity-Relationship (ER) Diagram | 4 |
| | 3.2 Use Case Diagram | 5 |
| | 3.3 Sequence Diagram | 6 |
| | 3.4 Data Flow Diagram (DFD Level-0) | 7 |
| | 3.5 Data Flow Diagram (DFD Level-1) | 7 |
| | 3.6 Activity Diagram | 8 |
| **4.** | **Interface Design** | **9** |
| | 4.1 User Interfaces Overview | 9 |
| **5.** | **System Models** | **10** |
| | 5.1 Use Case Summary | 10 |
| | 5.2 Sequence Flows | 10 |
| | 5.3 Data Flow Summary | 11 |
| **6.** | **Data Dictionary** | **12** |
| | 6.1 Purpose and Scope | 12 |
| | 6.2 Summary of Data Collections | 12 |
| | 6.3 Collection: `users` | 13 |
| | 6.4 Collection: `registration_requests` | 14 |
| | 6.5 Collection: `jobs` | 15 |
| | 6.6 Collection: `applications` | 16 |
| | 6.7 Collection: `events` | 17 |
| | 6.8 Collection: `alumni` | 18 |
| | 6.9 Collection: `sent_emails` | 19 |
| | 6.10 File and Binary Storage Dictionary | 19 |
| | 6.11 Logical Relationships Between Collections | 20 |
| **7.** | **Functional Requirements** | **21** |
| **8.** | **Non-Functional Requirements** | **23** |
| **9.** | **Existing System Analysis** | **25** |
| | 9.1 Common Gaps Reported by the Team | 25 |
| | 9.2 Position of this Portal | 25 |
| | 9.3 Research Basis for the Module Set | 25 |
| | 9.4 Feature Comparison Snapshot | 25 |
| **10.** | **Conclusion & References** | **26** |
| | 10.1 Summary of Deliverables and Requirements | 26 |
| | 10.2 Academic and Practical Significance | 26 |
| | 10.3 Path Forward | 27 |
| | 10.4 References | 27 |

---

\newpage

# 1. Introduction

## 1.1 Purpose
This document specifies the software requirements of the **Student Alumni Portal**, a web and mobile-accessible platform that connects Students, Alumni, and Administrators for professional communication, career opportunities, structured mentorship, and campus event management. It serves as the authoritative blueprint for the development team, quality assurance testers, academic project guides/evaluators, and the administrative authorities of **Vidush Somany Institute of Technology and Research (VSITR)**.

## 1.2 Scope
The Portal provides nine core functional modules:
1. **Authentication & Access Control:** Multi-role registration, login, and admin verification.
2. **Profile Management:** Dynamic profile customization, academic badges, and skills tagging.
3. **Alumni Directory:** Search and filtering by company, department, batch year, and skills.
4. **Job & Internship Management:** Posting career listings, student applications, and resume uploads.
5. **Mentorship Management:** Inquiries, mentor directory cards, and contact workflows.
6. **Event Management:** Scheduling and publishing institutional webinars, workshops, and reunions.
7. **Application Tracking:** Status workflow (`Under Review`, `Selected`, `Rejected`).
8. **Notification Management:** Transactional email dispatches for approvals and status changes.
9. **Admin Governance & Analytics:** Verification queues, user role management, and statistics.

**Out of Scope for this Release:**  
- AI-based candidate matching and automated resume scoring (marked as future scope).  
- Real-time WebSockets multi-user chat room (asynchronous email contact is used as baseline).  
- Financial donation payment gateways and social community discussion forums (reserved for future phases).

## 1.3 Definitions, Acronyms and Abbreviations

| Term / Acronym | Definition & Meaning |
| :--- | :--- |
| **RBAC** | **Role-Based Access Control:** An approach to restricting system access to authorized users based on their assigned role (`Student`, `Alumni`, `Admin`). |
| **JWT** | **JSON Web Token:** An open, industry-standard (RFC 7519) method for representing claims securely between client and server. |
| **NoSQL** | **Non-Relational Document Database:** Data store organizing information into JSON-like collections and documents (Google Cloud Firestore). |
| **PK / FK** | **Primary Key / Foreign Key:** Unique document identifiers and cross-collection reference pointers. |
| **DFD / ER** | **Data Flow Diagram / Entity-Relationship Diagram:** Structured analysis and design representations of data processes and logical schemas. |
| **Verified Alumni** | An alumnus account whose graduation and enrollment credentials have been reviewed and validated by a campus Administrator. |
| **Soft Delete** | Flagging a record as inactive or archived (`deleted_at` or `status: inactive`) instead of permanently dropping it from disk. |

---

\newpage

# 2. Overall Description

## 2.1 Product Perspective
The Student Alumni Portal is a self-contained, web-accessible system tailored to institutional requirements. It follows a modern, decoupled client-server architecture:
- **Frontend Layer:** Built with **Next.js 16**, **React 19**, **TypeScript**, and **Tailwind CSS**, delivering responsive interfaces for desktop, tablet, and mobile browsers.
- **Backend API Gateway:** Implemented with **Node.js (v20+ LTS)** and **Express.js**, enforcing CORS security, schema validation, and RESTful routing.
- **Persistence Layer:** Uses **Google Cloud Firestore** with document-level security rules, accompanied by local fail-safe storage adapters for resilience.
- **Authentication & Storage Services:** Leverages Firebase Authentication alongside secure multi-part file handling (Multer) for resumes and avatars.

## 2.2 Product Functions (Summary)
- **User Account Management:** Register, log in, and manage multi-role accounts with mandatory admin review for alumni.
- **Professional Profiles:** Upload resumes and profile avatars; record graduation batch, current company, designation, and skills.
- **Searchable Alumni Network:** Search alumni by company, department, graduation year, or technology stack.
- **Opportunity Board:** Post jobs/internships (alumni/admin), apply directly with attached resumes, and review application statuses.
- **Campus Events & Webinars:** Publish institutional seminars, alumni reunions, and technical workshops.
- **Direct Contact & Mentorship:** Initiate mentorship inquiries and contact verified graduates via institutional email or LinkedIn.
- **System Governance:** Administrative verification queue, user activation/deactivation, and analytics dashboard.

## 2.3 User Classes and Characteristics

| Role | Core Purpose | Key Capabilities & Features | Technical Skill Level |
| :--- | :--- | :--- | :---: |
| **Student** | Learn, network, and explore career paths | Search alumni, browse/apply for jobs, submit resumes, view events, contact mentors | Basic web use |
| **Alumni** | Give back, mentor, and share opportunities | Post jobs/referrals, manage student applications, update work history, host events (requires verification) | Basic web use |
| **Admin** | Govern, verify, monitor, and configure | Approve/reject registrations, moderate jobs/events, monitor system metrics, manage user roles | Moderate |

---

\newpage

## 2.4 Operating Environment
- **Client Platforms:** Modern web browsers (Google Chrome 110+, Mozilla Firefox 115+, Apple Safari 16+, Microsoft Edge) on Windows, macOS, Android, and iOS.
- **Frontend Stack:** Next.js 16.3.0, React 19.2.8, Tailwind CSS v4, TypeScript 5.
- **Server Environment:** Node.js v20+ LTS runtime, Express.js 4.21, Multer 2.4, Nodemailer 10.0.
- **Database Service:** Google Cloud Firestore (NoSQL document store) with collection validation and Firestore Security Rules.
- **Network / Protocol:** HTTPS with TLS 1.3 encryption, CORS restriction policies, and JSON payload encoding.

## 2.5 Design and Implementation Constraints
- **Credential Storage:** User authentication is managed through tokenized identity services; plaintext passwords are never stored in application collections.
- **Session Management:** All protected endpoints require a valid authorization bearer token verified by backend middleware.
- **File Upload Restrictions:** Resumes are limited to `.pdf`, `.doc`, and `.docx` (max 10 MB); profile images to `.jpg`, `.png`, and `.webp` (max 5 MB).
- **Communication Protocol:** Asynchronous transactional email notifications are utilized as the reliable baseline delivery mechanism.

## 2.6 Assumptions and Dependencies
- **Alumni Verification:** Alumni accounts remain in a `Pending` state until verified by the college administrator against graduation records.
- **SMTP Availability:** Transactional mail delivery relies on network connectivity to SMTP servers (e.g., Ethereal/Gmail/institutional mail gateway).
- **Master Data:** Institutional branch lists (`Computer Engineering`, `Information Technology`) are pre-configured by administrators.

---

\newpage

# 3. System Architecture

## 3.1 Entity-Relationship (ER) Diagram
The Entity-Relationship model illustrates the logical database entities, document keys, attributes, and relationship cardinalities across the portal.

```mermaid
erDiagram
    USER {
        string uid PK "Firebase Auth UID"
        string email "Unique registered email"
        string displayName "Full name"
        string role "student | alumni | admin"
        string department "Academic branch"
        string classYear "Graduation batch"
        string company "Current employer"
        string jobRole "Designation"
        string phoneNumber "Contact number"
        string enrollmentNo "Roll number"
        string photoURL "Avatar image link"
        string bio "Biography"
        string createdAt "Account creation timestamp"
        string updatedAt "Last update timestamp"
    }

    REGISTRATION_REQUEST {
        string id PK "req-timestamp"
        string fullName "Applicant name"
        string email "Applicant email"
        string role "Requested role"
        string department "Engineering branch"
        string classYear "Graduation year"
        string phoneNumber "Mobile number"
        string enrollmentNo "College roll number"
        string company "Current employer"
        string jobRole "Designation"
        string bio "Self-introduction"
        string status "pending | approved | rejected"
        string createdAt "Submission timestamp"
        string reviewedAt "Review timestamp"
        string reviewedBy FK "Admin UID"
    }

    JOB {
        string id PK "job-timestamp"
        string title "Position title"
        string company "Hiring organization"
        string location "City or Remote"
        string description "Responsibilities & criteria"
        string type "Full-time | Internship"
        string level "Entry | Mid | Senior"
        boolean referral "Internal referral flag"
        boolean featured "Featured highlight"
        string deadline "Application deadline"
        string postedDate "Date posted"
        string postedBy FK "Author UID"
        string postedByName "Author display name"
        string postedByEmail "Author email"
        string userRole "alumni | admin"
        string createdAt "Creation timestamp"
    }

    APPLICATION {
        string id PK "app-timestamp"
        string jobId FK "Target job ID"
        string jobTitle "Position title"
        string company "Hiring company"
        string posterId FK "Job poster UID"
        string posterEmail "Recruiter email"
        string applicantId FK "Student UID"
        string applicantName "Applicant name"
        string applicantEmail "Applicant email"
        string applicantRole "student | alumni"
        string resumeName "Original file name"
        string resumeUrl "Download URL"
        string coverLetter "Cover note"
        string appliedDate "Application date"
        string status "Under Review | Selected | Rejected"
        string createdAt "Creation timestamp"
        string updatedAt "Update timestamp"
    }

    EVENT {
        string id PK "eve-timestamp"
        string title "Event title"
        string month "Month abbreviation"
        string day "Day number"
        string location "Venue or Virtual"
        string description "Agenda and speakers"
        boolean isVirtual "Online meetup flag"
        string imageUrl "Banner image URL"
        string time "Event timing"
        string createdBy FK "Admin / Alumni UID"
        string createdAt "Creation timestamp"
    }

    ALUMNI_PROFILE {
        string id PK "Alumni ID / UID"
        string name "Alumni full name"
        string email "Professional email"
        string department "Engineering branch"
        string classYear "Graduation batch"
        string company "Current organization"
        string role "Professional title"
        string phoneNumber "Contact number"
        string enrollmentNo "College roll number"
        string[] skills "Array of skills"
        string avatarUrl "Profile photo URL"
        boolean isVerified "Institutional verification"
        boolean isMentor "Mentorship availability"
        string createdAt "Profile timestamp"
    }

    USER ||--o{ JOB : "posts (postedBy)"
    USER ||--o{ APPLICATION : "submits (applicantId)"
    USER ||--o{ APPLICATION : "reviews (posterId)"
    JOB ||--o{ APPLICATION : "receives (jobId)"
    USER ||--o| ALUMNI_PROFILE : "mirrored as (id)"
    REGISTRATION_REQUEST }o--|| USER : "reviewed by (reviewedBy)"
    USER ||--o{ EVENT : "publishes (createdBy)"
```

---

\newpage

## 3.2 Use Case Diagram
The Use Case model maps system interactions across **Students**, **Alumni**, and **Administrators**.

```mermaid
flowchart LR
    subgraph SystemBoundary [" Student Alumni Portal "]
        direction TB
        UC_Auth["Login / Logout / Reset Password"]
        UC_Reg["Submit Registration Request"]
        UC_Approve["Verify & Approve Registrations"]
        UC_Profile["Manage Personal & Professional Profile"]
        UC_SearchAlumni["Search & Filter Alumni Directory"]
        UC_ContactAlumni["Contact Alumni / Request Mentorship"]
        UC_PostJobs["Post Jobs & Internships"]
        UC_BrowseJobs["Browse & Search Opportunities"]
        UC_ApplyJob["Apply for Job with Resume"]
        UC_ReviewApps["Review Applications & Update Status"]
        UC_ManageEvents["Create & Publish Campus Events"]
        UC_ViewEvents["View Events & Campus Meetups"]
        UC_AdminDash["View Analytics & System Health"]
    end

    Actor_Student(("Student"))
    Actor_Alumni(("Alumni"))
    Actor_Admin(("Admin"))

    Actor_Student --> UC_Auth
    Actor_Student --> UC_Reg
    Actor_Student --> UC_Profile
    Actor_Student --> UC_SearchAlumni
    Actor_Student --> UC_ContactAlumni
    Actor_Student --> UC_BrowseJobs
    Actor_Student --> UC_ApplyJob
    Actor_Student --> UC_ViewEvents

    Actor_Alumni --> UC_Auth
    Actor_Alumni --> UC_Reg
    Actor_Alumni --> UC_Profile
    Actor_Alumni --> UC_SearchAlumni
    Actor_Alumni --> UC_PostJobs
    Actor_Alumni --> UC_ReviewApps
    Actor_Alumni --> UC_ManageEvents
    Actor_Alumni --> UC_ViewEvents

    Actor_Admin --> UC_Auth
    Actor_Admin --> UC_Approve
    Actor_Admin --> UC_Profile
    Actor_Admin --> UC_PostJobs
    Actor_Admin --> UC_ManageEvents
    Actor_Admin --> UC_AdminDash
```

---

\newpage

## 3.3 Sequence Diagram
The Sequence Diagram models user lifecycle and interaction between the **Client**, **Backend API**, and **Firestore Database**.

```mermaid
sequenceDiagram
    autonumber
    actor User as Student / Alumni
    actor Admin as Administrator
    participant Web as Web Application (Next.js)
    participant API as Backend Server (Express.js)
    participant DB as Cloud Firestore (Database)

    rect rgb(240, 248, 255)
    Note over User, DB: 1. Registration & Admin Approval
    User->>Web: Fill registration form (Name, Email, Enrollment, Role)
    Web->>API: POST /api/auth/register (or /api/registration-requests)
    API->>DB: Check if email/enrollment exists
    DB-->>API: Result: Not exists
    API->>DB: Store record in registration_requests (status: pending)
    API-->>Web: 201 Created (Registration pending admin approval)
    Admin->>Web: Open Admin Approval Queue
    Web->>API: GET /api/registration-requests?status=pending
    API->>DB: Query pending registrations
    DB-->>API: Return pending list
    API-->>Web: Render approval list
    Admin->>Web: Approve Registration Request
    Web->>API: POST /api/registration-requests/{id}/approve
    API->>DB: Create User document in users / alumni collection
    API->>DB: Update request status to approved
    API-->>Web: 200 OK (Account activated & email dispatched)
    end

    rect rgb(245, 255, 250)
    Note over User, DB: 2. Authentication & Session Access
    User->>Web: Enter Email & Password
    Web->>API: POST /api/auth/login
    API->>DB: Validate credentials & check account status
    DB-->>API: Match confirmed (Role: Student/Alumni/Admin)
    API-->>Web: 200 OK (Return Auth Token & User Profile)
    Web-->>User: Redirect to Role Dashboard
    end

    rect rgb(255, 250, 240)
    Note over User, DB: 3. Profile Management & Directory Query
    User->>Web: Update Profile (Bio, Company, Skills)
    Web->>API: PUT /api/users/profile (with Bearer Token)
    API->>DB: Update document in users & alumni
    DB-->>API: Success response
    API-->>Web: 200 OK Profile Updated
    end

    rect rgb(255, 245, 245)
    Note over User, DB: 4. Job Opportunities & Application Submission
    User->>Web: Browse Jobs & Click "Apply Now" (Upload Resume)
    Web->>API: POST /api/applications (Multipart Form Data)
    API->>DB: Save application document (status: Under Review)
    DB-->>API: Stored successfully
    API-->>Web: 201 Created (Application Submitted)
    end

    rect rgb(248, 248, 255)
    Note over User, DB: 5. Session Logout
    User->>Web: Click "Sign Out"
    Web->>API: POST /api/auth/logout
    Web-->>User: Clear local session & redirect to login
    end
```

---

\newpage

## 3.4 Data Flow Diagram (DFD Level-0)
The Level-0 Context Diagram defines external entities interacting with the portal.

```mermaid
flowchart TD
    E1["Student (Entity)"] <--> |"1. Registration & Login Credentials<br>2. Job Applications & Resumes<br>3. Directory Searches & Event RSVPs"| P0(("Student Alumni Portal<br>(VSITR)"))
    E2["Alumni (Entity)"] <--> |"1. Alumni Registration Data<br>2. Job & Referral Postings<br>3. Application Review Actions"| P0
    E3["Administrator (Entity)"] <--> |"1. Approval & Rejection Decisions<br>2. System Master Data & Events<br>3. Analytics & Audit Inquiries"| P0
    P0 --> |"Notification Payloads (OTP, Approvals, Status Alerts)"| E4["External Notification Service<br>(SMTP / Email Gateway)"]
```

## 3.5 Data Flow Diagram (DFD Level-1)
The Level-1 DFD illustrates the seven core processes and their connected data stores.

```mermaid
flowchart TD
    subgraph Processes [" Major System Processes "]
        P1["1.0 User Registration & Validation"]
        P2["2.0 Email Verification & Token Dispatch"]
        P3["3.0 Authentication & Session Control"]
        P4["4.0 Admin Review & Verification"]
        P5["5.0 Account Activation & Provisioning"]
        P6["6.0 Profile & Document Management"]
        P7["7.0 Opportunities, Mentorship & Event Operations"]
    end

    subgraph DataStores [" Firestore Data Stores "]
        D1[("D1: Auth Engine")]
        D2[("D2: registration_requests")]
        D3[("D3: users")]
        D4[("D4: alumni")]
        D5[("D5: jobs & applications")]
        D6[("D6: events")]
    end

    Student["Student"] --> |Signup Data| P1
    Alumni["Alumni"] --> |Signup Data| P1
    P1 --> |Store Pending| D2
    P1 --> |Trigger Dispatch| P2
    P2 --> |Dispatch Link| EmailService["Email Service"]
    Admin["Administrator"] --> |Fetch Queue| P4
    D2 --> |Pending Records| P4
    P4 --> |Approval Action| P5
    P5 --> |Create Account| D3
    P5 --> |Populate Directory| D4
    Student --> |Credentials| P3
    Alumni --> |Credentials| P3
    P3 <--> |Validate| D1
    P3 <--> |Read Profile| D3
    Student & Alumni --> |Edit Profile| P6
    P6 --> |Update| D3 & D4
    Alumni --> |Post Jobs| P7
    Student --> |Apply / RSVP| P7
    P7 <--> |Manage Listings| D5 & D6
```

---

\newpage

## 3.6 Activity Diagram
The Activity Diagram details operational swimlanes for Students, the System, Alumni, and Administrators.

```mermaid
flowchart TD
    subgraph StudentLane [" Student "]
        S1([Start]) --> S2[Open Portal]
        S2 --> S3[Login or Register]
        S3 --> S4{Credentials Valid?}
        S4 -- No --> S5[Show Error Message] --> S3
        S4 -- Yes --> S6[Access Student Dashboard]
        S6 --> S7[Browse Alumni Directory]
        S6 --> S8[Apply for Jobs / Upload Resume]
        S6 --> S9[View Campus Events]
        S6 --> S10[Update Profile & Skills]
        S10 --> S11[Logout] --> S12([End])
    end

    subgraph AlumniLane [" Alumni "]
        A1([Start]) --> A2[Open Portal]
        A2 --> A3[Register Account]
        A3 --> A4[Await Admin Verification]
        A4 --> A5{Admin Approved?}
        A5 -- No --> A6[Display Pending State]
        A5 -- Yes --> A7[Login to Alumni Dashboard]
        A7 --> A8[Post Job / Referral]
        A7 --> A9[Review Student Applications]
        A7 --> A10[Update Employment Profile]
        A10 --> A11[Logout] --> A12([End])
    end

    subgraph AdminLane [" Administrator "]
        AD1([Start]) --> AD2[Access Admin Portal]
        AD2 --> AD3[Login with Admin Credentials]
        AD3 --> AD4[View Admin Dashboard]
        AD4 --> AD5[Review Pending Alumni Registrations]
        AD5 --> AD6{Approve or Reject?}
        AD6 -- Approve --> AD7[Activate Account & Notify User]
        AD6 -- Reject --> AD8[Record Rejection & Reason]
        AD4 --> AD9[Manage Job Postings & Events]
        AD4 --> AD10[Inspect System Health & Metrics]
        AD10 --> AD11[Logout] --> AD12([End])
    end
```

---

\newpage

# 4. Interface Design

## 4.1 User Interfaces Overview
The interface design of the Student Alumni Portal implements a clean, accessible layout using Tailwind CSS with dedicated themes: **Executive Navy** for Administrators, **Royal Indigo** for Alumni, and **Emerald Green** for Students.

| Figure Reference | Screen / View Name | Primary User Persona | Key Capabilities & Functional Elements |
| :---: | :--- | :--- | :--- |
| **Fig. 4.1** | **Student Sign In** | Student | Email and password authentication with validation and link to registration. |
| **Fig. 4.2** | **Student Registration** | Student | Account signup form collecting Enrollment Number, Department, Batch, and Name. |
| **Fig. 4.3** | **Alumni Sign In** | Alumni | Credential sign-in for verified graduates with password reset assistance. |
| **Fig. 4.4** | **Alumni Registration** | Alumni | Registration form with mandatory employer, job role, and graduation details. |
| **Fig. 4.5** | **Administrator Sign In** | Administrator | Restricted authentication gateway requiring administrative credentials. |
| **Fig. 4.6** | **Administrator Dashboard** | Administrator | High-level metrics (Total Students, Verified Alumni, Active Jobs, Pending Approvals). |
| **Fig. 4.7** | **Alumni Portal & Jobs** | Alumni | Opportunity creation form, applicant review panel, and active listings list. |
| **Fig. 4.8** | **Student Dashboard** | Student | Opportunity discovery stream, directory search card, and application status tracker. |

---

\newpage

# 5. System Models

## 5.1 Use Case Summary

| Actor | Primary Use Cases |
| :--- | :--- |
| **Student** | Register account, Log in/out, Manage profile, Browse alumni directory, Filter alumni by skills/batch, Apply for jobs with resume, Track application status, View campus events, Send mentorship inquiry. |
| **Alumni** | Submit registration for review, Log in/out, Update employment profile, Post job/internship listings, Review student applications, Update application status (`Selected`/`Rejected`), Publish events. |
| **Administrator** | Log in with admin privileges, View analytics dashboard, Review pending registration requests, Approve/reject alumni, Manage user roles, Moderate job listings, Schedule events, Check system health. |

## 5.2 Sequence Flows
The sequence model formalizes five end-to-end transaction flows:

1. **User Registration & Admin Approval Queue:**  
   The user submits registration metadata via `POST /api/auth/register`. The backend performs uniqueness validation on `email` and `enrollmentNo`. If the user is an alumnus, the record is placed in `registration_requests` with status `pending`. The administrator inspects the verification queue, validates credentials against institutional records, and approves the account (`POST /api/registration-requests/{id}/approve`), triggering account creation and email notification.

2. **Authentication & Session Access:**  
   The user enters email and password via the web client. The backend validates the credentials against Firebase Authentication. Upon role and status verification (`active`), an authenticated session token is issued, redirecting the user to their respective dashboard.

3. **Profile Management:**  
   Authenticated users update biographical data, contact numbers, skills, and avatar URLs via `PUT /api/users/profile`. Updates are committed to Firestore with timestamps.

4. **Opportunity Exploration & Application:**  
   Students browse active jobs via `GET /api/jobs`. Applying initiates a multipart upload (`POST /api/applications`) transmitting cover notes and resume documents (`.pdf`/`.docx`), generating an application record with default status `Under Review`.

5. **Session Termination (Logout):**  
   The client destroys local token storage and calls `POST /api/auth/logout`, returning the client to the landing page.

---

\newpage

## 5.3 Data Flow Summary
The data flow model decomposes the system into seven numbered processes:

| Process ID | Process Name | Primary Inputs | Primary Outputs | Connected Data Stores |
| :---: | :--- | :--- | :--- | :--- |
| **1.0** | **User Registration & Validation** | Signup form data (Name, Email, Enrollment, Role) | Validation status, queued registration | `D2: registration_requests` |
| **2.0** | **Email Verification & Token Dispatch** | Registration trigger, verification tokens | Verification link, transactional dispatch | `External Email Service` |
| **3.0** | **Authentication & Session Control** | User credentials (Email, Password) | Auth session token, user role state | `D1: Auth Engine`, `D3: users` |
| **4.0** | **Admin Review & Verification** | Pending requests, admin review action | Approval / rejection status | `D2: registration_requests` |
| **5.0** | **Account Activation & Provisioning** | Approved registration trigger | Provisioned user profile, directory entry | `D3: users`, `D4: alumni` |
| **6.0** | **Profile & Document Management** | Profile updates, resume/avatar uploads | Updated profile record, file URLs | `D3: users`, `D4: alumni` |
| **7.0** | **Opportunities, Mentorship & Events** | Job postings, applications, event submissions | Application status, event listings | `D5: jobs & applications`, `D6: events` |

---

\newpage

# 6. Data Dictionary

## 6.1 Purpose and Scope
The Data Dictionary provides the definitive structural specification for all entities, collections, attributes, constraints, default values, and relationships within the **VSITR Student Alumni Portal**.  
The underlying persistence architecture utilizes **Google Cloud Firestore (NoSQL Document Store)** organized into root collections with denormalized fields to support low-latency reads.

## 6.2 Summary of Data Collections

| No. | Collection Name | Document Path | Primary Key | Description |
| :---: | :--- | :--- | :---: | :--- |
| **1** | **`users`** | `/users/{uid}` | `uid` | Authenticated user accounts, authorization roles, and profiles. |
| **2** | **`registration_requests`** | `/registration_requests/{id}` | `id` | Queue of registration submissions awaiting admin approval. |
| **3** | **`jobs`** | `/jobs/{id}` | `id` | Employment opportunities and internships posted by alumni/admins. |
| **4** | **`applications`** | `/applications/{id}` | `id` | Job applications submitted by candidates, linking resumes to jobs. |
| **5** | **`events`** | `/events/{id}` | `id` | Institutional webinars, meetups, workshops, and alumni reunions. |
| **6** | **`alumni`** | `/alumni/{id}` | `id` | Publicly searchable directory index cards of verified alumni. |
| **7** | **`sent_emails`** | `/sent_emails/{id}` | `id` | Transactional email audit log for registration and application updates. |

---

\newpage

## 6.3 Collection: `users`
- **Document Path:** `/users/{uid}`
- **Purpose:** Stores authenticated user accounts, authorization roles, and extended profile metadata.

| Field Name | Data Type | Constraint | Nullable | Default | Description & Allowed Values |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **`uid`** | `String` | **PK** | No | None | Unique Firebase Authentication User Identifier. |
| **`email`** | `String` | Unique, Indexed | No | None | Canonical registered email address. |
| **`displayName`** | `String` | Required | No | None | Full legal or display name of the user. |
| **`role`** | `String` | Enumerated | No | `"student"` | Access control level: `"student"` \| `"alumni"` \| `"admin"`. |
| **`department`** | `String` | Optional | Yes | `""` | Engineering discipline (e.g., `"Computer Engineering"`). |
| **`classYear`** | `String` | Optional | Yes | `""` | Graduation batch year (e.g., `"2024"`, `"2025"`). |
| **`company`** | `String` | Optional | Yes | `""` | Current employer or organization (alumni). |
| **`jobRole`** | `String` | Optional | Yes | `""` | Professional designation (e.g., `"Software Engineer"`). |
| **`phoneNumber`** | `String` | Format Validated | Yes | `""` | 10-digit mobile contact number (`^[0-9]{10}$`). |
| **`enrollmentNo`** | `String` | Optional | Yes | `""` | College enrollment roll number (e.g., `23BECE54014`). |
| **`photoURL`** | `String` | URL | Yes | `""` | Link to user avatar image. |
| **`bio`** | `String` | Optional | Yes | `""` | Short personal or professional biographical summary. |
| **`status`** | `String` | Enumerated | No | `"active"` | Account state: `"active"` \| `"pending"` \| `"suspended"`. |
| **`isVerified`** | `Boolean` | Required | No | `false` | Institutional verification flag (true for verified alumni). |
| **`createdAt`** | `Timestamp / ISO` | Required | No | Current Date | Timestamp when the user account was created. |
| **`updatedAt`** | `Timestamp / ISO` | Required | No | Current Date | Timestamp of most recent profile modification. |

*Note on Security:* User authentication credentials are managed by Firebase Authentication; plaintext passwords are never stored in application collections.

---

\newpage

## 6.4 Collection: `registration_requests`
- **Document Path:** `/registration_requests/{id}`
- **Purpose:** Holds submitted registration requests requiring administrative verification before activation.

| Field Name | Data Type | Constraint | Nullable | Default | Description & Allowed Values |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **`id`** | `String` | **PK** | No | `req-{timestamp}` | Unique registration request identifier. |
| **`fullName`** | `String` | Required | No | None | Full name of the applicant. |
| **`email`** | `String` | Required | No | None | Contact email address for verification. |
| **`role`** | `String` | Enumerated | No | `"student"` | Requested role: `"student"` \| `"alumni"`. |
| **`department`** | `String` | Required | No | None | Academic department or branch. |
| **`classYear`** | `String` | Required | No | None | Current batch or graduation passing year. |
| **`phoneNumber`** | `String` | Format Validated | No | None | Applicant mobile contact number. |
| **`enrollmentNo`** | `String` | Required | No | None | College enrollment or roll number. |
| **`company`** | `String` | Optional | Yes | `""` | Current employer (required if role is `"alumni"`). |
| **`jobRole`** | `String` | Optional | Yes | `""` | Current designation (alumni only). |
| **`bio`** | `String` | Optional | Yes | `""` | Brief self-introduction. |
| **`status`** | `String` | Enumerated | No | `"pending"` | Verification state: `"pending"` \| `"approved"` \| `"rejected"`. |
| **`createdAt`** | `Timestamp / ISO` | Required | No | Current Date | Submission date and time. |
| **`reviewedAt`** | `Timestamp / ISO` | Optional | Yes | `null` | Administrator review date and time. |
| **`reviewedBy`** | `String` | Logical FK | Yes | `null` | UID of the administrator who reviewed the request. |

---

\newpage

## 6.5 Collection: `jobs`
- **Document Path:** `/jobs/{id}`
- **Purpose:** Stores career and internship opportunities posted by alumni or college administrators.

| Field Name | Data Type | Constraint | Nullable | Default | Description & Allowed Values |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **`id`** | `String` | **PK** | No | `job-{timestamp}` | Unique job opportunity identifier. |
| **`title`** | `String` | Required | No | None | Title of the position (e.g., `"Cloud DevOps Intern"`). |
| **`company`** | `String` | Required | No | None | Name of the hiring organization. |
| **`location`** | `String` | Required | No | None | Work location (e.g., `"Gandhinagar"`, `"Remote"`). |
| **`description`** | `String` | Optional | Yes | `""` | Job responsibilities, qualifications, and criteria. |
| **`type`** | `String` | Enumerated | No | `"Full-time"` | Position type: `"Full-time"` \| `"Internship"` \| `"Part-time"`. |
| **`level`** | `String` | Enumerated | No | `"Entry Level"` | Seniority tier: `"Entry Level"` \| `"Mid Level"` \| `"Senior"`. |
| **`referral`** | `Boolean` | Required | No | `false` | Indicates whether internal referral is offered. |
| **`featured`** | `Boolean` | Required | No | `false` | Highlight flag for featured placement. |
| **`deadline`** | `String` | Optional | Yes | `"Ends in 30 days"` | Application submission deadline. |
| **`postedDate`** | `String` | Optional | Yes | `"Just now"` | Human-readable relative posting date. |
| **`logoColorClass`** | `String` | Optional | Yes | `"bg-surface"` | Tailwind CSS background class for fallback initials. |
| **`logoText`** | `String` | Optional | Yes | `""` | 2-letter uppercase initials for fallback badge. |
| **`logoUrl`** | `String` | URL | Yes | `""` | Company logo web link. |
| **`alumniCount`** | `Number` | Optional | Yes | `0` | Number of college alumni employed at this company. |
| **`postedBy`** | `String` | Logical FK | Yes | `""` | UID of the author (`users.uid`). |
| **`postedByName`** | `String` | Denormalized | Yes | `""` | Display name of the job author. |
| **`postedByEmail`** | `String` | Denormalized | Yes | `""` | Email of the author for notifications. |
| **`userRole`** | `String` | Enumerated | Yes | `"alumni"` | Role of the author: `"alumni"` \| `"admin"`. |
| **`createdAt`** | `Timestamp / ISO` | Required | No | Current Date | Record creation timestamp. |

---

\newpage

## 6.6 Collection: `applications`
- **Document Path:** `/applications/{id}`
- **Purpose:** Stores job applications submitted by candidates, linking resumes to job listings.

| Field Name | Data Type | Constraint | Nullable | Default | Description & Allowed Values |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **`id`** | `String` | **PK** | No | `app-{timestamp}` | Unique application tracking identifier. |
| **`jobId`** | `String` | Logical FK | No | None | Identifier of the target job (`jobs.id`). |
| **`jobTitle`** | `String` | Denormalized | No | `"Role"` | Title of the position copied from job listing. |
| **`company`** | `String` | Denormalized | No | `"Company"` | Hiring company name. |
| **`posterId`** | `String` | Logical FK | Yes | `""` | UID of the job poster / recruiter. |
| **`posterEmail`** | `String` | Denormalized | Yes | `""` | Email of the recruiter to receive candidate alerts. |
| **`applicantId`** | `String` | Logical FK | No | None | UID of the applicant candidate (`users.uid`). |
| **`applicantName`** | `String` | Denormalized | No | `"Candidate"` | Full name of the candidate. |
| **`applicantEmail`**| `String` | Required | No | None | Contact email address of the candidate. |
| **`applicantRole`** | `String` | Enumerated | No | `"student"` | Role of the applicant: `"student"` \| `"alumni"`. |
| **`resumeName`** | `String` | Required | No | None | Original filename of uploaded resume (e.g., `resume.pdf`). |
| **`resumeUrl`** | `String / URL` | Required | No | None | Download URL link to uploaded resume document. |
| **`coverLetter`** | `String` | Optional | Yes | `""` | Candidate cover note or introductory remarks. |
| **`appliedDate`** | `String` | Required | No | Current Date | Formatted submission date (e.g., `"Oct 12, 2026"`). |
| **`status`** | `String` | Enumerated | No | `"Under Review"` | Workflow status: `"Under Review"` \| `"Selected"` \| `"Rejected"`. |
| **`createdAt`** | `Timestamp / ISO` | Required | No | Current Date | Application submission timestamp. |
| **`updatedAt`** | `Timestamp / ISO` | Optional | Yes | Current Date | Timestamp of most recent status evaluation. |

---

\newpage

## 6.7 Collection: `events`
- **Document Path:** `/events/{id}`
- **Purpose:** Stores institutional webinars, meetups, technical hackathons, and alumni reunions.

| Field Name | Data Type | Constraint | Nullable | Default | Description & Allowed Values |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **`id`** | `String` | **PK** | No | `eve-{timestamp}` | Unique event identifier. |
| **`title`** | `String` | Required | No | None | Event title (e.g., `"Alumni Tech Conclave 2026"`). |
| **`month`** | `String` | Required | No | None | 3-letter uppercase month abbreviation (e.g., `"Nov"`). |
| **`day`** | `String` | Required | No | None | Day number of event date (e.g., `"15"`). |
| **`location`** | `String` | Required | No | None | Campus venue or `"Virtual Event"`. |
| **`description`** | `String` | Optional | Yes | `""` | Agenda, keynote speaker details, and guidelines. |
| **`isVirtual`** | `Boolean` | Required | No | `false` | `true` if online webinar, `false` if physical campus event. |
| **`imageUrl`** | `String / URL` | Optional | Yes | `""` | Event banner image link. |
| **`time`** | `String` | Optional | Yes | `""` | Event timing (e.g., `"10:00 AM - 1:00 PM"`). |
| **`createdBy`** | `String` | Logical FK | Yes | `""` | UID of the administrator or alumnus author. |
| **`createdAt`** | `Timestamp / ISO` | Required | No | Current Date | Record creation timestamp. |

---

## 6.8 Collection: `alumni`
- **Document Path:** `/alumni/{id}`
- **Purpose:** Publicly accessible alumni directory index, enabling search, mentorship matching, and networking.

| Field Name | Data Type | Constraint | Nullable | Default | Description & Allowed Values |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **`id`** | `String` | **PK** | No | None | Alumni profile unique ID (maps 1:1 to `users.uid`). |
| **`name`** | `String` | Required | No | None | Full name of the alumnus. |
| **`email`** | `String` | Required | No | None | Registered or professional email address. |
| **`department`** | `String` | Required | No | None | Academic engineering discipline / stream. |
| **`classYear`** | `String` | Required | No | None | Graduation batch year (e.g., `"2023"`). |
| **`company`** | `String` | Required | No | None | Current employer or organization. |
| **`role`** | `String` | Required | No | None | Current professional designation. |
| **`phoneNumber`** | `String` | Optional | Yes | `""` | Mobile contact number. |
| **`enrollmentNo`** | `String` | Optional | Yes | `""` | College enrollment number. |
| **`skills`** | `Array<String>` | Required | No | `[]` | Technical and domain skill tags. |
| **`avatarUrl`** | `String / URL` | Optional | Yes | `""` | Profile photo URL. |
| **`isVerified`** | `Boolean` | Required | No | `true` | Institutional verification status. |
| **`isMentor`** | `Boolean` | Required | No | `true` | Openness to mentor current students. |
| **`createdAt`** | `Timestamp / ISO` | Required | No | Current Date | Profile creation or approval timestamp. |

---

\newpage

## 6.9 Collection: `sent_emails`
- **Document Path:** `/sent_emails/{id}`
- **Purpose:** Audit record of transactional emails dispatched for verification, approvals, and application status updates.

| Field Name | Data Type | Constraint | Nullable | Default | Description & Allowed Values |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **`id`** | `String` | **PK** | No | `mail-{timestamp}` | Unique email message identifier. |
| **`to`** | `String / Email` | Required | No | None | Recipient email address. |
| **`recipientName`** | `String` | Optional | Yes | `""` | Recipient full name. |
| **`role`** | `String` | Optional | Yes | `""` | Target role of the recipient (`"student"` \| `"alumni"`). |
| **`subject`** | `String` | Required | No | None | Email subject line. |
| **`bodyText`** | `String` | Required | No | None | Plain-text email body. |
| **`bodyHtml`** | `String` | Optional | Yes | `""` | HTML formatted rich email template. |
| **`previewUrl`** | `String / URL` | Optional | Yes | `""` | Ethereal test inbox sandbox URL. |
| **`messageId`** | `String` | Optional | Yes | `""` | SMTP transport message ID. |
| **`status`** | `String` | Enumerated | No | `"sent"` | Delivery status: `"sent"` \| `"failed"` \| `"queued"`. |
| **`sentAt`** | `ISO Timestamp` | Required | No | Current Date | Timestamp of email dispatch. |
| **`isRealSmtp`** | `Boolean` | Required | No | `false` | `true` if production SMTP, `false` if test sandbox. |

---

## 6.10 File and Binary Storage Dictionary
The system manages secure file uploads for resumes, user avatars, and event media.

| File Category | Storage Target | Supported Formats | Max File Size | File Naming Convention | Associated Field |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **Candidate Resumes** | `backend/uploads/` or Cloud Storage | `.pdf`, `.docx`, `.doc` | **10 MB** | `resume-{timestamp}-{rand}.pdf` | `applications.resumeUrl` |
| **Profile Photos** | `backend/uploads/` or Cloud Storage | `.jpg`, `.jpeg`, `.png`, `.webp` | **5 MB** | `avatar-{timestamp}-{rand}.jpg` | `users.photoURL` |
| **Event Banners** | Static CDN / External URL | `.jpg`, `.jpeg`, `.png`, `.webp` | **5 MB** | Direct URI or stored asset | `events.imageUrl` |

---

## 6.11 Logical Relationships Between Collections

| Source Collection | Reference Field | Target Collection | Target Key | Cardinality | Business Meaning |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **`jobs`** | `postedBy` | `users` | `uid` | **N : 1** | An alumnus or administrator may publish multiple jobs. |
| **`applications`** | `jobId` | `jobs` | `id` | **N : 1** | Multiple students may apply for a single job opportunity. |
| **`applications`** | `applicantId` | `users` | `uid` | **N : 1** | A student may submit multiple job applications. |
| **`applications`** | `posterId` | `users` | `uid` | **N : 1** | Associates job applications with the hiring alumnus/admin. |
| **`alumni`** | `id` | `users` | `uid` | **1 : 1** | Maps an alumni directory index card to an active user profile. |
| **`registration_requests`** | `reviewedBy` | `users` | `uid` | **N : 1** | An administrator reviews multiple pending registration requests. |
| **`events`** | `createdBy` | `users` | `uid` | **N : 1** | An authorized user or administrator publishes campus events. |

---

\newpage

# 7. Functional Requirements

| Requirement ID | Functional Requirement | Description |
| :---: | :--- | :--- |
| **FR-01** | **User Registration** | The system shall allow students and alumni to register by submitting name, email, role, department, batch year, and enrollment number. |
| **FR-02** | **User Login & Logout** | The system shall allow registered users to securely authenticate and terminate their sessions with token invalidation. |
| **FR-03** | **Admin Approval Workflow** | The system shall hold new alumni registrations in a pending verification queue until approved or rejected by an administrator. |
| **FR-04** | **Password Recovery** | The system shall allow users to reset their forgotten passwords via automated email recovery workflows. |
| **FR-05** | **User Profile Management** | The system shall allow users to update their bio, company, designation, department, contact number, and skills. |
| **FR-06** | **Profile Media Upload** | The system shall allow users to upload profile photos and configure links to professional profiles (e.g., LinkedIn, GitHub). |
| **FR-07** | **Alumni Directory Listing** | The system shall display verified alumni directory cards featuring professional designations and mentorship flags. |
| **FR-08** | **Multi-Attribute Search & Filtering**| The system shall allow users to search and filter alumni by name, employer, engineering branch, graduation year, and skills. |
| **FR-09** | **Alumni Contact & Mentorship** | The system shall enable students to initiate contact and mentorship inquiries with alumni via institutional email channels. |
| **FR-10** | **Job & Opportunity Board** | The system shall display verified full-time, part-time, and internship job opportunities and alumni employee referrals. |
| **FR-11** | **Job Opportunity Creation** | The system shall permit verified alumni and administrators to publish career opportunities and referral openings. |
| **FR-12** | **Job Application Submission** | The system shall allow students to submit job applications by attaching resume documents (`.pdf`/`.docx`) and cover notes. |
| **FR-13** | **Application Review & Evaluation** | The system shall allow job posters to review received applications and update candidate statuses (`Selected` or `Rejected`). |
| **FR-14** | **Application History & Tracking** | The system shall allow students to track their submitted applications and inspect real-time evaluation status updates. |
| **FR-15** | **Event Publishing** | The system shall allow administrators and alumni to create and publish campus seminars, webinars, and reunion events. |
| **FR-16** | **Event Listing & RSVP** | The system shall allow students and alumni to browse scheduled events, view dates and locations, and register their attendance. |
| **FR-17** | **Archived & Past Events** | The system shall preserve a chronological history of past institutional events and event summaries. |
| **FR-18** | **User Governance** | The system shall allow administrators to view all accounts, modify user roles, and activate or suspend accounts. |
| **FR-19** | **Admin Dashboard Metrics** | The system shall aggregate and display real-time statistics regarding total students, verified alumni, active jobs, and pending reviews. |
| **FR-20** | **Official Campus Announcements** | The system shall allow administrators to publish college announcements, placement notices, and guest lecture alerts. |
| **FR-21** | **Automated Email Notifications** | The system shall dispatch transactional emails for registration decisions, password resets, and candidate selection updates. |
| **FR-22** | **System Diagnostics & Health Check** | The system shall provide diagnostic endpoints for administrators to verify database connectivity and evaluate API operational latency. |

---

\newpage

# 8. Non-Functional Requirements

| Requirement ID | Non-Functional Area | Specification & Metric Description |
| :---: | :--- | :--- |
| **NFR-01** | **Performance** | The system shall achieve initial page load times within 1.8 seconds under standard 4G/broadband network conditions. |
| **NFR-02** | **Response Time** | The backend REST API shall respond to indexed database queries within 300 milliseconds under normal load. |
| **NFR-03** | **Scalability** | The system architecture shall support a minimum of 500 concurrent active user sessions without service degradation. |
| **NFR-04** | **Security & Access Control** | The system shall enforce strict Role-Based Access Control (RBAC) to restrict protected resources according to user role. |
| **NFR-05** | **Data Protection** | The system shall mandate HTTPS encryption (TLS 1.3) for all client-server communications and prohibit storing plaintext passwords. |
| **NFR-06** | **Input Validation** | The backend shall sanitize and validate all incoming inputs using standard schemas to prevent injection attacks and malformed payloads. |
| **NFR-07** | **File Upload Security** | The system shall restrict uploads to permitted MIME types, enforcing size caps of 10 MB for resumes and 5 MB for images. |
| **NFR-08** | **Cross-Device Responsiveness** | The user interface shall be fully responsive across mobile phones (360px+), tablets, laptops, and desktop displays. |
| **NFR-09** | **Accessibility Standards** | The frontend shall adhere to WCAG 2.1 Level AA accessibility guidelines, providing proper color contrast and keyboard navigation. |
| **NFR-10** | **User Feedback & States** | The UI shall provide immediate visual feedback (loading spinners, toast alerts, error banners) for all interactive operations. |
| **NFR-11** | **System Availability** | The system shall maintain an uptime target of 99.9% availability during active university academic semesters. |
| **NFR-12** | **Error Handling & Logging** | The backend shall intercept unhandled exceptions gracefully, logging audit details while preventing server stack trace leakage. |
| **NFR-13** | **Architectural Decoupling** | The frontend web client and backend API services shall remain strictly decoupled to facilitate independent deployment and scaling. |
| **NFR-14** | **Code Quality & Type Safety** | The frontend codebase shall adhere to strict TypeScript typings and pass ESLint checks without uncaught type errors. |
| **NFR-15** | **Secret & Configuration Security**| All database credentials, tokens, and environment parameters shall be loaded via `.env` and kept strictly excluded from git. |
| **NFR-16** | **Standard API Design** | The REST API shall follow consistent HTTP conventions, using standard verbs (`GET`, `POST`, `PUT`, `DELETE`) and standard status codes. |
| **NFR-17** | **Browser Compatibility** | The web application shall be compatible with modern evergreen browsers: Google Chrome, Mozilla Firefox, Apple Safari, and Edge. |
| **NFR-18** | **Deployment Flexibility** | The solution shall support deployment on modern cloud platforms including Vercel, Firebase App Hosting, AWS, or Render. |
| **NFR-19** | **Asset Optimization** | Images and static assets shall be compressed and served using modern formats (`WebP`, SVG) to minimize network bandwidth consumption. |
| **NFR-20** | **Database Resilience & Fallback** | The backend shall implement graceful fallback handling and connection retry logic when external cloud databases experience downtime. |

---

\newpage

# 9. Existing System Analysis

The project team evaluated six benchmark platforms: three commercial SaaS alumni solutions (**AlmaConnect**, **Vaave**, **Graduway**) and three institutional university alumni portals (**IIT Delhi**, **Delhi University**, **IIIT Delhi**).

## 9.1 Common Gaps Reported by the Team
- **Absence of Integrated Opportunity Boards:** Many university portals provide directory lookup but lack integrated job application tracking or referral management.
- **Unstructured Mentorship Channels:** Mentorship interactions in existing portals often redirect to external platforms without structured status tracking.
- **Limited Customization for Institutional Workflows:** Commercial SaaS platforms enforce rigid data models that do not align with department-level verification requirements.

## 9.2 Position of this Portal
The VSITR Student Alumni Portal combines user registration, administrative verification queues, an alumni directory, career postings, resume uploads, event publishing, and automated email notifications within a lightweight, cost-effective platform built specifically for the institution.

## 9.3 Research Basis for the Module Set
- **The Strength of Weak Ties (Granovetter):** Sociological research demonstrates that career opportunities frequently arise from acquaintance networks ("weak ties"). An institutionally verified alumni directory and referral board directly facilitate these valuable connections.
- **Developmental Relationships in Mentoring (Kram):** Academic literature emphasizes both career guidance and psychosocial support in mentor-mentee relationships, supporting the portal's integrated mentorship and email workflows.

## 9.4 Feature Comparison Snapshot

| Feature / Capability | AlmaConnect | Vaave | Graduway | IIT Delhi Portal | DU Portal | IIIT Delhi Portal | VSITR Portal (This Release) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Multi-Role Authentication** | Supported | Supported | Supported | Supported | Supported | Supported | **Supported** |
| **Admin Verification Queue** | Supported | Supported | Supported | Supported | Supported | Supported | **Supported** |
| **Alumni Directory & Search** | Supported | Supported | Supported | Supported | Supported | Supported | **Supported** |
| **Job & Internship Board** | Supported | Supported | Supported | Limited | Limited | Limited | **Supported** |
| **Resume Upload & Tracking** | Supported | Supported | Limited | Limited | Limited | Limited | **Supported** |
| **Mentorship Request Workflow**| Supported | Supported | Supported | Limited | Limited | Limited | **Supported** |
| **Campus Event Management** | Supported | Supported | Supported | Supported | Supported | Supported | **Supported** |
| **Direct Email Notifications**| Supported | Limited | Supported | Limited | Limited | Limited | **Supported** |
| **AI Matching & Resume Parsing**| Limited | Limited | Limited | Limited | Limited | Limited | **Future Scope** |

---

\newpage

# 10. Conclusion & References

## 10.1 Summary of Deliverables and Requirements
This Software Requirements Specification establishes a complete, validated architectural blueprint for the **Student Alumni Portal** at **Vidush Somany Institute of Technology and Research (VSITR)**.  
The core outcomes formalized in this document include:
1. **Role-Based Collaboration:** Demarcation of privileges across Students, Alumni, and Administrators.
2. **Robust Functional Modules:** Detailed specifications for authentication, directory search, job management, event scheduling, and administrative governance.
3. **Modern Technical Architecture:** A decoupled Next.js 16 + Express.js architecture backed by Cloud Firestore.
4. **Data Integrity & Quality Assurance:** Comprehensive data dictionary definitions, cross-collection relationships, and twenty verifiable non-functional requirements.

## 10.2 Academic and Practical Significance
By replacing scattered social media groups and informal email threads with an authenticated, institution-controlled portal, the project safeguards students against unverified listings while providing alumni with a reliable platform to contribute back to their alma mater.

## 10.3 Path Forward
All design discrepancies across UML diagrams, data flows, and database schemas have been resolved. Complex secondary features—such as real-time WebSockets multi-user chat rooms and AI-driven automated resume ranking—have been scheduled for subsequent releases to ensure timely completion within the academic Semester-7 timeline.

## 10.4 References
- **[1] ISO/IEC/IEEE Standard 29148:2018:** Systems and Software Engineering — Life Cycle Processes — Requirements Engineering.  
  *Available:* `https://www.iso.org/standard/72089.html`
- **[2] Gujarat Technological University (GTU):** GTU Alumni Association Guidelines and Directory Structure.  
  *Available:* `https://www.gtu.ac.in/AlumniAssociation/`
- **[3] Indian Institute of Management Ahmedabad (IIMA):** Official Alumni Engagement Architecture.  
  *Available:* `https://alumni.iima.ac.in/`
- **[4] OWASP Foundation:** Application Security Verification Standard (ASVS) v4.0.  
  *Available:* `https://owasp.org/www-project-application-security-verification-standard/`
- **[5] Google Firebase Documentation:** Firebase Authentication and Cloud Firestore Security Rules.  
  *Available:* `https://firebase.google.com/docs/auth/`
- **[6] Meta Open Source:** React 19 and Next.js Official Architecture Documentation.  
  *Available:* `https://react.dev/`
- **[7] OpenJS Foundation:** Node.js Runtime and Express.js REST Framework Documentation.  
  *Available:* `https://nodejs.org/docs/latest/api/`
