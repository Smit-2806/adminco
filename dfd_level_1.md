# Data Flow Diagram (DFD) Level 1 — Functional Decomposition
## VSITR Student–Alumni Engagement Portal

**Document Version:** 1.0.0  
**Specification Type:** Data Flow Diagram (DFD) — Level 1 (Decomposed System)  
**System Reference:** Decomposes Level 0 Process `0.0 (VSITR Student–Alumni Portal System)`  

---

## 1. Executive Summary & Architectural Decomposition

The **DFD Level 1 Diagram** decomposes the macroscopic system process (`0.0: Student–Alumni Portal System`) into seven discrete, numbered operational sub-processes. It accurately represents the hybrid architecture of **Firebase Authentication** (identity management) and **Google Cloud Firestore** (document data stores) paired with an Express/Next.js API layer.

### 1.1 Decomposition Inventory

| Process ID | Process Name | Primary Functionality |
| :---: | :--- | :--- |
| **`1.0`** | **User Registration & Validation** | Ingests student/alumni registration details, validates institutional/personal email domains, prevents duplicates, and enqueues requests. |
| **`2.0`** | **Email Verification & Token Dispatch** | Generates email verification tokens/OTPs and coordinates with the external email service to confirm user identity. |
| **`3.0`** | **Authentication & Session Control** | Validates credentials against Firebase Auth, verifies active account state, and returns JWT session tokens with role claims. |
| **`4.0`** | **Admin Review & Verification Queue** | Provides admins with pending verification queues, facilitates credential inspection, and logs review decisions. |
| **`5.0`** | **Account Activation & Provisioning** | Promotes approved requests into active user records, synchronizes alumni directory entries, and triggers notification alerts. |
| **`6.0`** | **Profile & Document Management** | Allows authenticated students and alumni to update biographical data, career history, skills, and portfolio/resume links. |
| **`7.0`** | **Opportunities, Mentorship & Event Operations** | Manages job/internship postings, application processing, mentorship inquiries, and event registrations. |

---

## 2. DFD Level 1 Diagram (Mermaid Source)

```mermaid
flowchart TB
    %% Styling Definitions
    classDef process fill:#1e293b,stroke:#38bdf8,stroke-width:2px,color:#ffffff,font-weight:bold;
    classDef entity fill:#0f172a,stroke:#a855f7,stroke-width:2px,color:#ffffff,font-weight:600;
    classDef datastore fill:#1e1b4b,stroke:#10b981,stroke-width:2px,color:#ffffff,font-weight:600;
    classDef extService fill:#0f172a,stroke:#f59e0b,stroke-width:2px,stroke-dasharray: 4 4,color:#ffffff,font-weight:600;

    %% External Entities (Terminators)
    STUDENT["Student (Entity)"]:::entity
    ALUMNI["Alumni (Entity)"]:::entity
    ADMIN["Portal Administrator (Entity)"]:::entity
    EMAIL_SERVICE["External Email Service (SMTP / Nodemailer)"]:::extService

    %% Data Stores (Firestore Collections & Auth)
    DS_AUTH[("D1: Firebase Authentication Engine")]:::datastore
    DS_REG_REQ[("D2: Firestore: registration_requests")]:::datastore
    DS_USERS[("D3: Firestore: users")]:::datastore
    DS_ALUMNI[("D4: Firestore: alumni")]:::datastore
    DS_JOBS[("D5: Firestore: jobs & applications")]:::datastore
    DS_EVENTS[("D6: Firestore: events")]:::datastore

    %% Sub-Processes
    P1(("1.0<br/>User Registration<br/>& Validation")):::process
    P2(("2.0<br/>Email Verification<br/>& Token Dispatch")):::process
    P3(("3.0<br/>Authentication<br/>& Session Control")):::process
    P4(("4.0<br/>Admin Review<br/>& Verification")):::process
    P5(("5.0<br/>Account Activation<br/>& Provisioning")):::process
    P6(("6.0<br/>Profile & Document<br/>Management")):::process
    P7(("7.0<br/>Opportunities,<br/>Mentorship & Events")):::process

    %% --- 1.0 Registration Flows ---
    STUDENT -- "Registration Data (@vsitr.ac.in)" --> P1
    ALUMNI -- "Registration Data (Degree, Year, Proof)" --> P1
    P1 -- "Store Pending Request" --> DS_REG_REQ
    P1 -- "Trigger Verification Event" --> P2
    P1 -- "Registration Ack / Status" --> STUDENT
    P1 -- "Registration Pending Ack" --> ALUMNI

    %% --- 2.0 Email Verification Flows ---
    P2 -- "Email Payload (Link / OTP)" --> EMAIL_SERVICE
    EMAIL_SERVICE -- "Delivery Status" --> P2
    STUDENT -. "Click Verification Link" .-> P2
    ALUMNI -. "Click Verification Link" .-> P2
    P2 -- "Update Email Verified State" --> DS_REG_REQ

    %% --- 4.0 Admin Review & Verification Flows ---
    ADMIN -- "Fetch Verification Queue" --> P4
    P4 -- "Query Pending Requests" --> DS_REG_REQ
    DS_REG_REQ -- "Pending Request List" --> P4
    P4 -- "Pending Approvals Display" --> ADMIN
    ADMIN -- "Approval / Rejection Decision" --> P4
    P4 -- "Trigger Provisioning (If Approved)" --> P5
    P4 -- "Purge / Mark Rejected" --> DS_REG_REQ

    %% --- 5.0 Account Activation & Provisioning Flows ---
    P5 -- "Create Auth User (UID)" --> DS_AUTH
    P5 -- "Write Active User Profile" --> DS_USERS
    P5 -- "Populate Alumni Directory (If Alumni)" --> DS_ALUMNI
    P5 -- "Purge Processed Request" --> DS_REG_REQ
    P5 -- "Approval Notification Payload" --> P2

    %% --- 3.0 Authentication & Session Control Flows ---
    STUDENT -- "Login Credentials (Email/Password)" --> P3
    ALUMNI -- "Login Credentials (Email/Password)" --> P3
    ADMIN -- "Admin Credentials" --> P3
    P3 -- "Validate Identity & Hash" --> DS_AUTH
    DS_AUTH -- "UID & Auth Status" --> P3
    P3 -- "Lookup Role & Account State" --> DS_USERS
    DS_USERS -- "User Claims & Role Data" --> P3
    P3 -- "JWT Session Token & Claims" --> STUDENT
    P3 -- "JWT Session Token & Claims" --> ALUMNI
    P3 -- "Admin Authorized Session" --> ADMIN

    %% --- 6.0 Profile & Document Management Flows ---
    STUDENT -- "Profile Updates & Resume" --> P6
    ALUMNI -- "Profile Updates & Bio" --> P6
    P6 -- "Read / Write Profile Data" --> DS_USERS
    P6 -- "Sync Directory Info" --> DS_ALUMNI
    P6 -- "Profile Data Response" --> STUDENT
    P6 -- "Profile Data Response" --> ALUMNI

    %% --- 7.0 Opportunities, Mentorship & Events Flows ---
    ALUMNI -- "Post Job / Internship" --> P7
    ALUMNI -- "Mentorship Availability" --> P7
    STUDENT -- "Job Application & Resume" --> P7
    STUDENT -- "Event Registration & Inquiries" --> P7
    ADMIN -- "Official Broadcasts & Events" --> P7
    P7 -- "Manage Jobs & Applications" --> DS_JOBS
    P7 -- "Manage Events & Attendance" --> DS_EVENTS
    P7 -- "Search Alumni Directory" --> DS_ALUMNI
    P7 -- "Job & Event Listings" --> STUDENT
    P7 -- "Candidate Applications" --> ALUMNI
    P7 -- "Analytics & Activity Summary" --> ADMIN
```

---

## 3. Detailed Process Specifications

### Process 1.0: User Registration & Validation
- **Inputs:** Student registration payload (`fullName`, `email`, `password`, `department`, `enrollmentNo`) or Alumni registration payload (`fullName`, `email`, `password`, `degree`, `classYear`, `company`, `jobRole`).
- **Processing Logic:** 
  1. Validates required fields, password complexity, and email domain format.
  2. Checks `D3: users` and `D2: registration_requests` to ensure no conflicting active or pending account exists.
  3. Writes pending record with `status: "pending"` into `D2: registration_requests`.
- **Outputs:** Ingestion acknowledgment to user; trigger event to Process 2.0.

### Process 2.0: Email Verification & Token Dispatch
- **Inputs:** Trigger event from Process 1.0 or Process 5.0; user verification link callback.
- **Processing Logic:**
  1. Constructs secure verification or approval payload with unique token / hash.
  2. Dispatches payload to `External Email Service` via SMTP / Nodemailer.
  3. Upon callback click, updates verification flag in data stores.
- **Outputs:** Outgoing email payloads to External Service; delivery confirmation receipts.

### Process 3.0: Authentication & Session Control
- **Inputs:** User credentials (`email`, `password`) from Student, Alumni, or Admin.
- **Processing Logic:**
  1. Queries `D1: Firebase Authentication` to authenticate email/password hash.
  2. Retrieves corresponding UID and queries `D3: users` for role claims (`student`, `alumni`, `admin`) and active status.
  3. Rejects authentication if account is unapproved or deactivated.
  4. Generates signed JWT session token with embedded role claims.
- **Outputs:** Session tokens and profile metadata returned to actors.

### Process 4.0: Admin Review & Verification Queue
- **Inputs:** Admin queue fetch request; Admin approval/rejection decisions.
- **Processing Logic:**
  1. Queries `D2: registration_requests` for records with `status == 'pending'`.
  2. Renders pending submissions for administrator inspection.
  3. Upon decision:
     - If **Approved**: Signals Process 5.0 to provision official records.
     - If **Rejected**: Updates/deletes request from `D2` and logs remarks.
- **Outputs:** Formatted pending review list to Admin; execution triggers to Process 5.0.

### Process 5.0: Account Activation & Provisioning
- **Inputs:** Approval payload from Process 4.0 containing verified user details.
- **Processing Logic:**
  1. Provisions identity in `D1: Firebase Authentication Engine` with assigned UID.
  2. Inserts active profile document into `D3: users` collection.
  3. If user is an alumnus, writes a public profile into `D4: alumni` directory collection (`isVerified: true`).
  4. Purges processed request document from `D2: registration_requests`.
  5. Triggers Process 2.0 to dispatch the official approval notification email.
- **Outputs:** Data records committed to `D1`, `D3`, `D4`; deletion command to `D2`; email trigger to Process 2.0.

### Process 6.0: Profile & Document Management
- **Inputs:** Profile updates, biography text, skill tags, LinkedIn URLs, resume documents.
- **Processing Logic:**
  1. Validates caller authorization token.
  2. Updates user document in `D3: users`.
  3. Synchronizes public-facing attributes into `D4: alumni` if user role is alumnus.
- **Outputs:** Updated profile response and confirmation feedback to user.

### Process 7.0: Opportunities, Mentorship & Event Operations
- **Inputs:** Job postings from Alumni; applications and event registrations from Students; institutional announcements from Admin.
- **Processing Logic:**
  1. Persists jobs and internships to `D5: jobs`.
  2. Records student applications with resume references into `D5: applications`.
  3. Manages event schedules and participant rosters in `D6: events`.
  4. Aggregates activity metrics for Admin reporting.
- **Outputs:** Filtered job/event feeds to Students; applicant resumes to Alumni; platform metrics to Admin.

---

## 4. Data Store Dictionary

| Data Store ID | Physical Store Name | Type / Technology | Description & Contained Entities |
| :---: | :--- | :--- | :--- |
| **`D1`** | `Firebase Authentication Engine` | Cloud Identity Service | Secure credential vault, hashed passwords, UIDs, and base email verification state. |
| **`D2`** | `registration_requests` | Firestore Collection | Staging table for pending student and alumni registrations awaiting admin validation. |
| **`D3`** | `users` | Firestore Collection | Authoritative active user accounts indexed by UID (role, full name, email, department, classYear). |
| **`D4`** | `alumni` | Firestore Collection | Publicly searchable directory of verified alumni profiles (company, role, mentorship flag, skills). |
| **`D5`** | `jobs & applications` | Firestore Collections | `jobs` collection (openings, requirements) and `applications` collection (student submissions). |
| **`D6`** | `events` | Firestore Collection | Campus schedules, alumni webinars, networking sessions, and attendance rosters. |

---

## 5. Balancing Verification (Level 0 vs Level 1)

All inputs and outputs defined in Level 0 are accounted for across Level 1 sub-processes:

| Level 0 Boundary Flow | Level 1 Mapped Process | Consistency Status |
| :--- | :---: | :---: |
| `1.1 Registration & Login Credentials (Student)` | Process 1.0 & Process 3.0 | **Balanced** |
| `1.2 Profile & Resume Submission (Student)` | Process 6.0 | **Balanced** |
| `1.3 Job & Internship Applications (Student)` | Process 7.0 | **Balanced** |
| `1.4 Mentorship & Event Registrations (Student)` | Process 7.0 | **Balanced** |
| `1.5 Auth Status & Access Tokens (Student)` | Process 3.0 | **Balanced** |
| `1.6 Job, Event & Alumni Directory Data (Student)` | Process 7.0 | **Balanced** |
| `1.7 Application Feedback & Updates (Student)` | Process 7.0 | **Balanced** |
| `2.1 Registration & Verification Details (Alumni)` | Process 1.0 | **Balanced** |
| `2.2 Login Credentials (Alumni)` | Process 3.0 | **Balanced** |
| `2.3 Job & Internship Postings (Alumni)` | Process 7.0 | **Balanced** |
| `2.4 Mentorship Availability & Guidance (Alumni)` | Process 7.0 | **Balanced** |
| `2.6 Account Verification & Auth Status (Alumni)` | Process 1.0, 3.0 & 5.0 | **Balanced** |
| `3.1 Admin Login Credentials (Admin)` | Process 3.0 | **Balanced** |
| `3.2 Alumni Verification Decisions (Admin)` | Process 4.0 | **Balanced** |
| `3.6 Pending Verifications Queue (Admin)` | Process 4.0 | **Balanced** |
| `3.7 System Analytics & Reports (Admin)` | Process 7.0 | **Balanced** |
| `4.1 Notification Payloads (Email Service)` | Process 2.0 | **Balanced** |
| `4.2 Dispatch Status (Email Service)` | Process 2.0 | **Balanced** |

---

## 6. Unresolved Implementation Questions & Technical Considerations

During architectural analysis of the codebase, the following technical and workflow nuances were identified for future hardening:

1. **Direct Firestore Access vs. Express API Gateway:**
   - *Current State:* Both client-side Firebase SDK calls (in `frontend/src/lib/firestore.ts`) and Node.js backend Express endpoints (in `backend/src/controllers/`) exist.
   - *Architecture Question:* Should all writes pass exclusively through the Express REST API for uniform server-side validation, or should client-side Firestore SDK writes be permitted under Firestore Security Rules?

2. **Firebase Auth Account Creation Timing:**
   - *Current State:* In `registrationController.js`, pending requests are stored in `registration_requests` without immediately creating a Firebase Auth user until Admin approval.
   - *Architecture Question:* Does the user authenticate via Firebase Auth client SDK upon approval, or does the backend provision the Firebase Auth account using `firebase-admin` auth service when the admin clicks "Approve"?

3. **Dual Document Synchronization (`users` vs. `alumni` collections):**
   - *Current State:* User records exist in `users`, while alumni-specific directory data exists in `alumni`.
   - *Architecture Question:* Should profile edits in Process 6.0 use Firestore batch writes/transactions to guarantee atomic consistency between `users/{uid}` and `alumni/{alumniId}`?

4. **Automated Student Instant-Approval vs. Manual Approval:**
   - *Current State:* In the current backend controller, student registrations also enter the `registration_requests` collection with `status: "pending"`.
   - *Architecture Question:* Should students with verified `@vsitr.ac.in` institutional email domains be auto-activated immediately upon email verification (bypassing manual admin review)?
