# Data Flow Diagram (DFD) Level 0 — Context Diagram
## VSITR Student–Alumni Engagement Portal

**Document Version:** 1.0.0  
**Specification Type:** Data Flow Diagram (DFD) — Level 0 (Context Level)  
**System Boundary:** VSITR Student–Alumni Portal System  

---

## 1. Overview & Purpose

The **DFD Level 0 Context Diagram** establishes the highest-level architectural perspective and operational boundary of the **VSITR Student–Alumni Portal System**. 

In strict adherence to standard structured analysis and DFD design principles:
1. **Single Central Process (Process 0.0):** The entire application system is modeled as a single macroscopic process (`0.0: Student–Alumni Portal System`).
2. **External Entities Only:** All primary interactors (**Student**, **Alumni**, **Admin**) and external services (**Email & Notification Dispatcher**) are represented as sources and sinks of data crossing the system boundary.
3. **Encapsulation:** Internal sub-processes, microservices, and internal databases/data stores (e.g., MongoDB, PostgreSQL, Firebase collections) are completely encapsulated within Process `0.0` and are **not** exposed at Level 0.
4. **Data Flows:** Explicitly defined and labeled directional vectors represent all inbound requests/payloads and outbound responses/alerts.

---

## 2. DFD Level 0 Context Diagram (Mermaid)

```mermaid
flowchart TD
    %% Styling definitions
    classDef process fill:#1e293b,stroke:#38bdf8,stroke-width:2.5px,color:#ffffff,font-weight:bold;
    classDef entity fill:#0f172a,stroke:#a855f7,stroke-width:2px,color:#ffffff,font-weight:600;
    classDef extService fill:#0f172a,stroke:#f59e0b,stroke-width:2px,stroke-dasharray: 4 4,color:#ffffff,font-weight:600;

    %% External Entities (Terminators)
    STUDENT["Student (Entity)"]:::entity
    ALUMNI["Alumni (Entity)"]:::entity
    ADMIN["Portal Administrator (Entity)"]:::entity
    EMAIL_SERVICE["External Email / Notification Service"]:::extService

    %% Single Context Process
    PORTAL(("0.0<br/>VSITR Student–Alumni<br/>Portal System")):::process

    %% Data Flows: Student <---> System
    STUDENT -- "1.1 Registration & Login Credentials" --> PORTAL
    STUDENT -- "1.2 Profile & Resume Submission" --> PORTAL
    STUDENT -- "1.3 Job & Internship Applications" --> PORTAL
    STUDENT -- "1.4 Mentorship & Event Registrations" --> PORTAL

    PORTAL -- "1.5 Auth Status & Access Tokens" --> STUDENT
    PORTAL -- "1.6 Job, Event & Alumni Directory Data" --> STUDENT
    PORTAL -- "1.7 Application Feedback & Mentorship Updates" --> STUDENT

    %% Data Flows: Alumni <---> System
    ALUMNI -- "2.1 Registration & Verification Details (Degree, Year, ID)" --> PORTAL
    ALUMNI -- "2.2 Login Credentials" --> PORTAL
    ALUMNI -- "2.3 Job & Internship Postings" --> PORTAL
    ALUMNI -- "2.4 Mentorship Availability & Guidance" --> PORTAL
    ALUMNI -- "2.5 Event & Donation Submissions" --> PORTAL

    PORTAL -- "2.6 Account Verification & Auth Status" --> ALUMNI
    PORTAL -- "2.7 Student Applications & Mentorship Requests" --> ALUMNI
    PORTAL -- "2.8 Event Details & Contribution Receipts" --> ALUMNI

    %% Data Flows: Admin <---> System
    ADMIN -- "3.1 Admin Login Credentials" --> PORTAL
    ADMIN -- "3.2 Alumni Verification & Approval Decisions" --> PORTAL
    ADMIN -- "3.3 System Configuration & User Moderation" --> PORTAL
    ADMIN -- "3.4 Official Announcements, Events & Job Broadcasts" --> PORTAL

    PORTAL -- "3.5 Admin Session & Auth Confirmation" --> ADMIN
    PORTAL -- "3.6 Pending Verifications Queue" --> ADMIN
    PORTAL -- "3.7 System Analytics, Audit Logs & Reports" --> ADMIN

    %% Data Flows: External Services <---> System
    PORTAL -- "4.1 Notification Payloads (OTP, Approvals, Alerts)" --> EMAIL_SERVICE
    EMAIL_SERVICE -- "4.2 Dispatch Status & Delivery Receipts" --> PORTAL
```

---

## 3. External Entities & Actors Dictionary

| Entity Name | Category | Description & System Interaction Scope |
| :--- | :--- | :--- |
| **`Student`** | External Entity (User) | Current enrolled students accessing the portal using institutional credentials (`@vsitr.ac.in`) to apply for jobs/internships, register for events, search alumni, and request mentorship. |
| **`Alumni`** | External Entity (User) | Graduated students registering with degree and graduation proof, posting job opportunities, guiding students via mentorship, participating in events, and giving back. |
| **`Portal Administrator`** | External Entity (User) | Administrative authorities tasked with verifying alumni registration requests, moderating platform content, configuring global system parameters, and inspecting analytics. |
| **`External Email / Notification Service`** | External Service (System Actor) | Third-party messaging provider (e.g., SMTP / Nodemailer / SendGrid) handling transactional email dispatch, account confirmation links, password resets, and broadcast notices. |

---

## 4. Data Flow Dictionary

### 4.1 Inbound Data Flows (Entity $\rightarrow$ System)

| Flow ID | Flow Name | Source Entity | Description / Data Payload Elements |
| :---: | :--- | :--- | :--- |
| **1.1** | `Registration & Login Credentials` | Student | Name, enrollment ID, institutional email (`@vsitr.ac.in`), password, department, batch. |
| **1.2** | `Profile & Resume Submission` | Student | Bio, skills, GitHub/LinkedIn links, uploaded PDF resume, portfolio URLs. |
| **1.3** | `Job & Internship Applications` | Student | Selected job ID, applicant cover letter, resume link, contact details. |
| **1.4** | `Mentorship & Event Registrations` | Student | Target alumni ID, inquiry query/topic, target event ID, seat booking request. |
| **2.1** | `Registration & Verification Details` | Alumni | Name, graduation year, degree certificate/ID, company, job title, personal email, password. |
| **2.2** | `Login Credentials` | Alumni | Verified personal email and encrypted password. |
| **2.3** | `Job & Internship Postings` | Alumni | Title, company name, location, role type, requirements, deadline, application link/in-app toggle. |
| **2.4** | `Mentorship Availability & Guidance` | Alumni | Available slots, domains of expertise, responses/feedback to student mentorship inquiries. |
| **2.5** | `Event & Donation Submissions` | Alumni | Webinar/meetup proposals, donation amount, transaction reference, alumni testimonials. |
| **3.1** | `Admin Login Credentials` | Admin | Administrative identifier, master email, secure password. |
| **3.2** | `Alumni Verification & Approval Decisions` | Admin | Target alumni ID, decision (`Approved` / `Rejected`), rejection reason remarks. |
| **3.3** | `System Configuration & User Moderation` | Admin | User suspension/activation commands, content purge, access policy updates. |
| **3.4** | `Official Announcements, Events & Job Broadcasts` | Admin | Institution-sponsored event schedules, official notices, college placement drives. |
| **4.2** | `Dispatch Status & Delivery Receipts` | Email Service | Delivery confirmation, bounce reports, message transmission timestamps. |

---

### 4.2 Outbound Data Flows (System $\rightarrow$ Entity)

| Flow ID | Flow Name | Target Entity | Description / Data Payload Elements |
| :---: | :--- | :--- | :--- |
| **1.5** | `Auth Status & Access Tokens` | Student | JWT authentication tokens, role permissions, session validation status. |
| **1.6** | `Job, Event & Alumni Directory Data` | Student | Filtered lists of alumni profiles, active job listings, upcoming campus/alumni events. |
| **1.7** | `Application Feedback & Mentorship Updates` | Student | Application status (`Under Review`, `Shortlisted`, `Rejected`), mentor guidance messages. |
| **2.6** | `Account Verification & Auth Status` | Alumni | Onboarding status (`Pending Approval`, `Approved`, `Rejected`), JWT authentication token. |
| **2.7** | `Student Applications & Mentorship Requests` | Alumni | Incoming student resumes, cover letters, incoming mentorship booking slots. |
| **2.8** | `Event Details & Contribution Receipts` | Alumni | Event calendar invitations, donation acknowledgment receipts, platform activity digests. |
| **3.5** | `Admin Session & Auth Confirmation` | Admin | Admin JWT claims, elevated dashboard view authorizations. |
| **3.6** | `Pending Verifications Queue` | Admin | List of unapproved alumni registrations with verification documents and graduation details. |
| **3.7** | `System Analytics, Audit Logs & Reports` | Admin | Metrics on student-alumni interactions, job placement count, active user counts, security logs. |
| **4.1** | `Notification Payloads` | Email Service | Recipient email address, email subject, HTML template body (OTP, approval notices, alerts). |

---

## 5. Architectural Compliance & Conventions Check

- [x] **Single-Process Boundary:** System is depicted strictly as `Process 0.0`.
- [x] **No Internal Data Stores:** All persistence mechanisms remain private to Level 0.
- [x] **No Internal Sub-processes:** Detailed sub-functions (e.g., `1.0 Authentication`, `2.0 Job Portal`) are deferred to Level 1 DFD.
- [x] **Standard Terminators:** Human entities and external software services are properly partitioned.
- [x] **Balanced Flows:** Every external entity has defined input triggers and corresponding system responses.
