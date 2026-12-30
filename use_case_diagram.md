# UML Use Case Diagram Specification
## VSITR Student–Alumni Engagement Portal

**Document Version:** 1.0.0  
**Specification Type:** UML 2.5 Use Case Diagram  
**Scope:** Functional System Boundaries, Actors, Core Use Cases & Relationship Semantics  

---

## 1. Diagram Title
**UML Use Case Diagram: VSITR Student–Alumni Portal System**

---

## 2. Purpose
The purpose of this UML Use Case Diagram is to define the functional boundaries of the **VSITR Student–Alumni Portal**, illustrating the interactions between human/system actors and the discrete operations provided by the system. 

It formalizes the access control hierarchy, operational privileges, `<<include>>` dependency relations, and optional `<<extend>>` extensions based on the verified implementation in the codebase and approved software requirements.

---

## 3. Actors & Boundary Definitions

### 3.1 Human Actors
| Actor | Generalization / Role | Description |
| :--- | :--- | :--- |
| **`Guest / Unregistered User`** | Base Actor | An unauthenticated visitor who can explore public landing content and initiate student or alumni registration. |
| **`Student`** | Authenticated User | An active student with a verified institutional email (`@vsitr.ac.in` / enrollment ID). Accesses the Student Dashboard, searches alumni, applies for jobs with resumes, and registers for events. |
| **`Alumni`** | Authenticated User | A verified graduate with a personal email. Accesses the Alumni Dashboard, posts jobs/internships, reviews student applications, and provides mentorship. |
| **`Portal Administrator`** | Authenticated User | Staff member who manages registration approval queues, oversees users, creates official institutional events/jobs, and monitors analytics. |

### 3.2 Secondary / System Actors
| System Actor | Description |
| :--- | :--- |
| **`Firebase Auth & Security Engine`** | Manages encrypted credential validation, JWT token exchange, and role verification. |
| **`Email Dispatch Service (Nodemailer / SMTP)`** | Asynchronously delivers verification links, approval verdict notices, and application decision emails. |

---

## 4. Subsystems & Use Case Inventory

```
+--------------------------------------------------------------------------------------------------------+
|                                    VSITR ALUMNI PORTAL SYSTEM BOUNDARY                                 |
|                                                                                                        |
|  [Subsystem: Authentication & Onboarding]                                                               |
|    - UC01: Register as Student (Institutional Email)                                                   |
|    - UC02: Register as Alumni (Personal Email & Degree)                                                |
|    - UC03: Verify Email Address                                                                        |
|    - UC04: Authenticate / Sign In                                                                      |
|    - UC05: Reset Password                                                                              |
|                                                                                                        |
|  [Subsystem: Profiles & Role Dashboards]                                                               |
|    - UC06: Access Role-Specific Dashboard (Student / Alumni / Admin)                                   |
|    - UC07: Manage Personal Profile & Portfolio Links                                                   |
|    - UC08: Upload Profile Avatar                                                                       |
|                                                                                                        |
|  [Subsystem: Alumni Directory & Mentorship]                                                            |
|    - UC09: Search & Filter Alumni Directory                                                            |
|    - UC10: View Detailed Alumni Career Profile                                                         |
|    - UC11: Request Mentorship & Outreach                                                               |
|    - UC12: Manage Mentorship Availability Flag                                                         |
|                                                                                                        |
|  [Subsystem: Jobs, Internships & Career Referrals]                                                     |
|    - UC13: Browse & Search Job Listings                                                                |
|    - UC14: Apply for Job / Internship (Upload Resume)                                                  |
|    - UC15: Request Employee Referral                                                                   |
|    - UC16: Track Submitted Application Status                                                          |
|    - UC17: Post Career Opportunity / Job Listing                                                       |
|    - UC18: Review Candidate Applications & Download Resumes                                            |
|    - UC19: Update Applicant Status (Select / Reject)                                                   |
|                                                                                                        |
|  [Subsystem: Events & Webinars]                                                                        |
|    - UC20: Browse Upcoming Events & Webinars                                                           |
|    - UC21: Register / RSVP for Event                                                                   |
|    - UC22: Create & Publish Official Event                                                             |
|    - UC23: Manage Event Details & Attendees                                                            |
|                                                                                                        |
|  [Subsystem: Administration & Governance]                                                              |
|    - UC24: Review Pending Registration Approval Queue                                                  |
|    - UC25: Approve / Reject User Registration                                                          |
|    - UC26: Manage Users & Assign Roles                                                                 |
|    - UC27: Monitor Portal Analytics & Statistics                                                       |
|    - UC28: Post Institutional Placement Drive / Announcements                                          |
+--------------------------------------------------------------------------------------------------------+
```

---

## 5. PlantUML Use Case Diagram Source Code

```plantuml
@startuml
left to right direction
skinparam packageStyle rectangle
skinparam roundcorner 10
skinparam actorStyle awesome
skinparam shadowing false
skinparam monochrome false

skinparam defaultFontName "Inter", "Helvetica", "Arial"
skinparam defaultFontSize 12

skinparam rectangle {
    BackgroundColor #F8FAFC
    BorderColor #94A3B8
    BorderThickness 1.5
}

skinparam usecase {
    BackgroundColor #FFFFFF
    BorderColor #0F172A
    ArrowColor #334155
    ActorBorderColor #0F172A
}

actor "Guest User" as Guest #94A3B8
actor "Student" as Student #0D9488
actor "Alumni" as Alumni #2563EB
actor "Portal Admin" as Admin #0F172A

actor "Email Service" as EmailService <<System>> #64748B
actor "Firebase Auth" as FirebaseAuth <<System>> #F59E0B

rectangle "VSITR Student–Alumni Portal System" {

    ' Authentication Package
    package "Authentication & Onboarding" #F1F5F9 {
        usecase "UC01: Register (Student)\n[Inst. Email]" as UC_RegStudent
        usecase "UC02: Register (Alumni)\n[Personal Email]" as UC_RegAlumni
        usecase "UC03: Verify Email" as UC_VerifyEmail
        usecase "UC04: Sign In / Authenticate" as UC_SignIn
        usecase "UC05: Reset Password" as UC_ResetPassword
    }

    ' Profiles & Dashboards Package
    package "Profiles & Role Dashboards" #F1F5F9 {
        usecase "UC06: Access Role Dashboard" as UC_Dashboard
        usecase "UC07: Manage Profile & Links" as UC_ManageProfile
        usecase "UC08: Upload Avatar Image" as UC_UploadAvatar
    }

    ' Directory & Mentorship Package
    package "Directory & Mentorship" #F1F5F9 {
        usecase "UC09: Search Alumni Directory" as UC_SearchAlumni
        usecase "UC10: View Alumni Profile" as UC_ViewAlumni
        usecase "UC11: Request Mentorship" as UC_ReqMentor
        usecase "UC12: Set Mentorship Status" as UC_SetMentor
    }

    ' Jobs & Career Opportunities Package
    package "Career & Opportunities" #F1F5F9 {
        usecase "UC13: Browse Jobs & Internships" as UC_BrowseJobs
        usecase "UC14: Apply for Job" as UC_ApplyJob
        usecase "UC14a: Upload Resume (PDF/DOC)" as UC_UploadResume
        usecase "UC15: Request Referral" as UC_ReqReferral
        usecase "UC16: Track Application Status" as UC_TrackStatus
        usecase "UC17: Post Job Listing" as UC_PostJob
        usecase "UC18: Review Applicants & Resumes" as UC_ReviewApps
        usecase "UC19: Decide Application (Select/Reject)" as UC_DecideApp
    }

    ' Events & Webinars Package
    package "Events & Meetups" #F1F5F9 {
        usecase "UC20: Browse Events & Webinars" as UC_BrowseEvents
        usecase "UC21: RSVP / Register for Event" as UC_RSVPEvent
        usecase "UC22: Create & Publish Event" as UC_CreateEvent
        usecase "UC23: Manage Event Details" as UC_ManageEvent
    }

    ' Administration & Governance Package
    package "Administration & Governance" #F1F5F9 {
        usecase "UC24: View Registration Queue" as UC_ViewQueue
        usecase "UC25: Approve/Reject Registration" as UC_ApproveReg
        usecase "UC26: Manage Users & Roles" as UC_ManageUsers
        usecase "UC27: View Platform Analytics" as UC_ViewAnalytics
        usecase "UC28: Post Institutional Opportunity" as UC_PostAdminJob
    }
}

' ==========================================
' RELATIONSHIPS & ASSOCIATIONS
' ==========================================

' Guest Interactions
Guest --> UC_RegStudent
Guest --> UC_RegAlumni
Guest --> UC_SignIn
Guest --> UC_ResetPassword

' Student Associations
Student --> UC_SignIn
Student --> UC_Dashboard
Student --> UC_ManageProfile
Student --> UC_SearchAlumni
Student --> UC_ViewAlumni
Student --> UC_ReqMentor
Student --> UC_BrowseJobs
Student --> UC_ApplyJob
Student --> UC_TrackStatus
Student --> UC_BrowseEvents
Student --> UC_RSVPEvent

' Alumni Associations
Alumni --> UC_SignIn
Alumni --> UC_Dashboard
Alumni --> UC_ManageProfile
Alumni --> UC_SetMentor
Alumni --> UC_SearchAlumni
Alumni --> UC_BrowseJobs
Alumni --> UC_PostJob
Alumni --> UC_ReviewApps
Alumni --> UC_DecideApp
Alumni --> UC_BrowseEvents
Alumni --> UC_RSVPEvent

' Administrator Associations
Admin --> UC_SignIn
Admin --> UC_Dashboard
Admin --> UC_ManageProfile
Admin --> UC_ViewQueue
Admin --> UC_ApproveReg
Admin --> UC_ManageUsers
Admin --> UC_ViewAnalytics
Admin --> UC_CreateEvent
Admin --> UC_ManageEvent
Admin --> UC_PostAdminJob
Admin --> UC_ReviewApps

' Include & Extend Relationships
UC_ApplyJob .> UC_UploadResume : <<include>>
UC_ManageProfile .> UC_UploadAvatar : <<extend>>
UC_ApplyJob <. UC_ReqReferral : <<extend>>
UC_SearchAlumni <. UC_ViewAlumni : <<extend>>
UC_ApproveReg .> UC_VerifyEmail : <<include>>

' External System Associations
UC_SignIn --> FirebaseAuth
UC_ResetPassword --> FirebaseAuth
UC_ApproveReg --> EmailService : Notification
UC_DecideApp --> EmailService : Decision Alert
UC_VerifyEmail --> EmailService : Send Link

@enduml
```

---

## 6. Mermaid Diagram Representation (For Direct Markdown Rendering)

```mermaid
graph LR
    %% Actors
    subgraph Actors [Actors]
        Guest["👤 Guest User"]
        Student["🎓 Student"]
        Alumni["💼 Alumni"]
        Admin["🛡️ Portal Administrator"]
        EmailSystem["✉️ Email Service"]
        AuthSystem["🔑 Firebase Auth"]
    end

    %% Subsystems
    subgraph AuthSubsystem ["1. Authentication & Onboarding"]
        UC01["UC01: Register (Student - Inst. Email)"]
        UC02["UC02: Register (Alumni - Personal Email)"]
        UC03["UC03: Verify Email"]
        UC04["UC04: Sign In / Authenticate"]
        UC05["UC05: Reset Password"]
    end

    subgraph ProfileSubsystem ["2. Profile & Dashboards"]
        UC06["UC06: Access Role Dashboard"]
        UC07["UC07: Manage Profile & Links"]
        UC08["UC08: Upload Avatar"]
    end

    subgraph DirectorySubsystem ["3. Directory & Mentorship"]
        UC09["UC09: Search Alumni Directory"]
        UC10["UC10: View Alumni Details"]
        UC11["UC11: Request Mentorship"]
        UC12["UC12: Set Mentorship Status"]
    end

    subgraph CareerSubsystem ["4. Career & Opportunities"]
        UC13["UC13: Browse Jobs & Internships"]
        UC14["UC14: Apply for Job"]
        UC14a["UC14a: Upload Resume (PDF/DOCX)"]
        UC15["UC15: Request Referral"]
        UC16["UC16: Track Application Status"]
        UC17["UC17: Post Job Listing"]
        UC18["UC18: Review Applicants & Resumes"]
        UC19["UC19: Update Applicant Status (Select/Reject)"]
    end

    subgraph EventSubsystem ["5. Events & Webinars"]
        UC20["UC20: Browse Events & Webinars"]
        UC21["UC21: RSVP / Register for Event"]
        UC22["UC22: Create & Publish Event"]
        UC23["UC23: Manage Event Details"]
    end

    subgraph AdminSubsystem ["6. Administration & Governance"]
        UC24["UC24: Review Registration Queue"]
        UC25["UC25: Approve/Reject Registration"]
        UC26["UC26: Manage Users & Roles"]
        UC27["UC27: Monitor Platform Analytics"]
        UC28["UC28: Post Institutional Placement Drive"]
    end

    %% Associations: Guest
    Guest --> UC01
    Guest --> UC02
    Guest --> UC04
    Guest --> UC05

    %% Associations: Student
    Student --> UC04
    Student --> UC06
    Student --> UC07
    Student --> UC09
    Student --> UC10
    Student --> UC11
    Student --> UC13
    Student --> UC14
    Student --> UC16
    Student --> UC20
    Student --> UC21

    %% Associations: Alumni
    Alumni --> UC04
    Alumni --> UC06
    Alumni --> UC07
    Alumni --> UC12
    Alumni --> UC09
    Alumni --> UC13
    Alumni --> UC17
    Alumni --> UC18
    Alumni --> UC19
    Alumni --> UC20
    Alumni --> UC21

    %% Associations: Admin
    Admin --> UC04
    Admin --> UC06
    Admin --> UC24
    Admin --> UC25
    Admin --> UC26
    Admin --> UC27
    Admin --> UC22
    Admin --> UC23
    Admin --> UC28
    Admin --> UC18

    %% Include / Extend Relationships
    UC14 -.->|«include»| UC14a
    UC07 -.->|«extend»| UC08
    UC14 -.->|«extend»| UC15
    UC25 -.->|«include»| UC03

    %% System Actor Links
    UC04 --> AuthSystem
    UC25 --> EmailSystem
    UC19 --> EmailSystem
```

---

## 7. Use Case Detailed Specifications Matrix

| Use Case ID | Name | Primary Actor | Preconditions | Trigger | Main Flow Summary | Postconditions |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`UC01`** | Register as Student | Guest | Guest possesses valid institutional email (`@vsitr.ac.in`) & enrollment number | User submits student signup form | User fills student form; system creates pending entry in `registration_requests` | Request queued for Admin approval |
| **`UC02`** | Register as Alumni | Guest | Alumnus possesses valid degree/batch details | User submits alumni signup form | User enters personal email, degree, branch, employer; system stages request | Request queued for Admin approval |
| **`UC04`** | Authenticate / Sign In | All Users | Account exists and status is `approved` | User inputs credentials | Firebase Auth validates email/password; server fetches role and renders theme | Session token established; user enters dashboard |
| **`UC14`** | Apply for Job | Student | Authenticated student with complete profile | Student clicks "Apply" on job | Student attaches PDF resume (`<<include>> UC14a`) and cover note; submits | Application created in `applications` with status `"Under Review"` |
| **`UC17`** | Post Job Listing | Alumni / Admin | Verified Alumnus or Admin role | User clicks "Post a Job" | User fills role details, company, criteria, and referral checkbox | Job published to live `/jobs` feed |
| **`UC19`** | Decide Application | Alumni / Admin | Job author reviewing received applications | Recruiter selects "Select" or "Reject" | System updates status in Firestore and dispatches email alert | Candidate application status updated; email delivered |
| **`UC22`** | Create & Publish Event | Admin | Authenticated Administrator | Admin opens Event Manager | Admin inputs title, month, day, location, virtual link, cover banner | Event published to `/events` |
| **`UC25`** | Approve/Reject Registration | Admin | Pending requests exist in queue | Admin clicks "Approve" or "Reject" | If approved, system moves user to `/users` and sends welcome email | User activated for sign in |

---

## 8. UML Validation & Compliance Checklist

- [x] **Actor Differentiation:** Students use institutional email formats (`@vsitr.ac.in`); Alumni register with personal email and employer info.
- [x] **Registration Separation:** Both student and alumni registration paths feed into the Admin approval queue (`registration_requests`).
- [x] **Email Verification Decoupling:** Email verification and approval notices are handled independently via the email notification service.
- [x] **Role-Specific Dashboards:** Student Dashboard, Alumni Dashboard, and Admin Console have distinct entry points and security privileges.
- [x] **Event Governance:** Event creation and publishing (`UC22`) is restricted strictly to Portal Administrators; Students and Alumni participate via RSVP/Browse (`UC20`, `UC21`).
- [x] **Career & Referral Operations:** Alumni and Admins post jobs (`UC17`); Students submit applications with uploaded resumes (`UC14`, `UC14a`).
- [x] **Semantic Relationship Integrity:**
  - `UC14` (Apply for Job) `<<includes>>` `UC14a` (Upload Resume).
  - `UC15` (Request Referral) `<<extends>>` `UC14` (Apply for Job).
  - `UC25` (Approve Registration) triggers `UC03` (Verify Email / Notify).
