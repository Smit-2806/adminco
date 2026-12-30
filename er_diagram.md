# Entity-Relationship (ER) Diagram Specification
## VSITR Student–Alumni Engagement Portal

**Document Version:** 1.0.0  
**Data Architecture:** Google Cloud Firestore (Document NoSQL Store) + Express.js Adapter  
**Specification Type:** Logical & Physical Entity-Relationship Model  

---

## 1. Diagram Title
**Logical & Physical Entity-Relationship (ER) Model of the Student–Alumni Portal**

---

## 2. Purpose
The purpose of this ER diagram is to formally define the database structure, entity collections, document attributes, primary keys, cross-document reference keys (logical foreign keys), and relationship cardinalities supporting the VSITR Student–Alumni Portal. 

This model accurately represents the live **Cloud Firestore NoSQL** schema and backend controller mappings in the codebase rather than a synthetic relational database, capturing deliberate NoSQL denormalization patterns (e.g., embedding `postedByName`, `jobTitle`, `company` in application records for sub-millisecond querying).

---

## 3. Entities & Collections Involved

| Entity Collection | Firestore Path | Primary Identifier | Description |
| :--- | :--- | :--- | :--- |
| **`USER`** | `/users/{uid}` | `uid` (Firebase Auth UID) | Stores authenticated student, alumni, and admin user profiles. |
| **`REGISTRATION_REQUEST`** | `/registration_requests/{id}` | `id` (`req-{timestamp}`) | Holds pending user signups awaiting administrative validation. |
| **`JOB`** | `/jobs/{id}` | `id` (Auto-generated Firestore Doc ID) | Represents job and internship opportunities posted by alumni or admins. |
| **`APPLICATION`** | `/applications/{id}` | `id` (`app-{timestamp}`) | Tracks job applications submitted by students, linking applicants to jobs. |
| **`EVENT`** | `/events/{id}` | `id` (Auto-generated Firestore Doc ID) | Stores institutional meetups, webinars, hackathons, and reunions. |
| **`ALUMNI_PROFILE`** | `/alumni/{id}` | `id` (Alumni ID or User UID) | Directory index containing verified professional profiles & mentorship flags. |

---

## 4. Relationships & Cardinalities

```
 +------------------------+              1:N              +------------------------+
 |          USER          | ----------------------------< |          JOB           |
 | (Role: alumni | admin) |   posts / manages listings   | (Career Opportunity)   |
 +------------------------+                               +------------------------+
             |                                                         |
             | 1:N (as applicant)                                      | 1:N
             | submits applications                                    | receives applications
             v                                                         v
 +------------------------+                               +------------------------+
 |      APPLICATION       | >---------------------------- |          JOB           |
 |   (Resume & Status)    |       belongs to a job        |                        |
 +------------------------+                               +------------------------+
             ^
             | 1:N (as job poster)
             | receives & reviews applicants
             |
 +------------------------+
 |          USER          |
 +------------------------+

 +------------------------+              1:1              +------------------------+
 |  REGISTRATION_REQUEST  | ============================> |          USER          |
 |   (Approval Queue)     |    creates account upon       |   (Active Account)     |
 |                        |    Admin Approval             |                        |
 +------------------------+                               +------------------------+

 +------------------------+              1:1              +------------------------+
 |          USER          | ----------------------------- |     ALUMNI_PROFILE     |
 |    (Role: alumni)      |   mirrored in alumni directory| (Directory Index Card) |
 +------------------------+                               +------------------------+

 +------------------------+              1:N              +------------------------+
 |          USER          | ----------------------------< |         EVENT          |
 |     (Role: admin)      |       publishes events        |   (Webinar / Reunion)  |
 +------------------------+                               +------------------------+
```

### Cardinality Definitions:
1. **`USER` to `JOB` (`1 : 0..N`)**:
   - An alumnus or admin user can post **zero or many** job opportunities (`postedBy` references `USER.uid`).
   - Each job must be authored by exactly **one** verified user or administrator.
2. **`USER` to `APPLICATION` (Applicant) (`1 : 0..N`)**:
   - A student user can submit **zero or many** applications (`applicantId` references `USER.uid`).
   - An application is submitted by exactly **one** applicant.
3. **`JOB` to `APPLICATION` (`1 : 0..N`)**:
   - A job listing can receive **zero or many** student applications (`jobId` references `JOB.id`).
   - Each application is bound to exactly **one** job listing.
4. **`REGISTRATION_REQUEST` to `USER` (`0..1 : 1`)**:
   - A pending registration request transforms into **one** active user document upon administrator approval.
5. **`USER` to `ALUMNI_PROFILE` (`1 : 0..1`)**:
   - Every active user with `role = "alumni"` is indexed as **one** directory card in `/alumni`.
6. **`USER` (Admin) to `EVENT` (`1 : 0..N`)**:
   - An administrator can publish **zero or many** campus events and webinars.

---

## 5. Mermaid ER Diagram Source Code

```mermaid
erDiagram
    USER ||--o{ JOB : "posts (postedBy)"
    USER ||--o{ APPLICATION : "submits (applicantId)"
    USER ||--o{ APPLICATION : "reviews (posterId)"
    JOB ||--o{ APPLICATION : "receives (jobId)"
    REGISTRATION_REQUEST ||--o| USER : "promoted to (on approval)"
    USER ||--o| ALUMNI_PROFILE : "indexes into (role=alumni)"
    USER ||--o{ EVENT : "hosts/manages"

    USER {
        string uid PK "Firebase Auth UID"
        string email "Unique user email"
        string displayName "Full legal name"
        string role "student | alumni | admin"
        string classYear "Graduation batch year"
        string department "Academic branch"
        string company "Current employer (optional)"
        string photoURL "Profile avatar link"
        string bio "Professional summary"
        string phoneNumber "Contact telephone"
        string enrollmentNo "College roll/enrollment ID"
        string currentPassword "Hashed/stored credential"
        string createdAt "ISO timestamp"
        string updatedAt "ISO timestamp"
    }

    REGISTRATION_REQUEST {
        string id PK "Unique request ID (req-timestamp)"
        string role "Requested role (student | alumni)"
        string fullName "Applicant full name"
        string email "Verification email"
        string password "Encrypted password"
        string department "Branch / Department"
        string classYear "Batch year"
        string company "Employer name (alumni only)"
        string jobRole "Designation (alumni only)"
        string phoneNumber "Phone number"
        string enrollmentNo "Enrollment ID"
        string bio "Introductory bio"
        string status "pending | approved | rejected"
        string createdAt "Submission timestamp"
        string reviewedAt "Decision timestamp"
        string reviewedBy FK "Admin UID reviewer"
    }

    JOB {
        string id PK "Auto-generated Firestore Doc ID"
        string title "Job or internship title"
        string company "Hiring organization"
        string location "Job location (City or Remote)"
        string description "Role responsibilities & requirements"
        string type "Full-time | Internship | Remote"
        string level "Entry Level | Mid Level | Senior"
        boolean referral "Direct employee referral flag"
        boolean featured "Promoted opportunity flag"
        string deadline "Application cut-off date"
        string postedDate "Human-readable post date"
        string logoColorClass "UI badge styling token"
        string logoText "2-letter brand initials"
        string postedBy FK "Author UID (USER.uid)"
        string postedByName "Author name (Denormalized)"
        string postedByEmail "Author email (Denormalized)"
        string role "Poster role (alumni | admin)"
        string userRole "Poster role copy"
        string createdAt "ISO creation timestamp"
    }

    APPLICATION {
        string id PK "Application ID (app-timestamp)"
        string jobId FK "Target Job ID (JOB.id)"
        string jobTitle "Target Job Title (Denormalized)"
        string company "Target Company (Denormalized)"
        string posterId FK "Recruiter / Poster UID (USER.uid)"
        string posterEmail "Recruiter Email (Denormalized)"
        string applicantId FK "Student UID (USER.uid)"
        string applicantName "Student Name (Denormalized)"
        string applicantEmail "Student Email (Denormalized)"
        string applicantRole "Role (student | alumni)"
        string resumeName "Uploaded PDF/DOCX file key"
        string resumeUrl "Direct secure download link"
        string coverLetter "Candidate introductory note"
        string appliedDate "Formatted application date"
        string status "Under Review | Selected | Rejected"
        string createdAt "ISO submission timestamp"
    }

    EVENT {
        string id PK "Auto-generated Event Doc ID"
        string title "Event title"
        string month "3-letter uppercase month (e.g. NOV)"
        string day "2-digit day (e.g. 15)"
        string location "Physical venue or Virtual Link"
        string description "Event agenda & details"
        boolean isVirtual "True if webinar/virtual meetup"
        string imageUrl "Cover banner asset link"
        string createdAt "ISO creation timestamp"
    }

    ALUMNI_PROFILE {
        string id PK "Alumni ID or User UID"
        string name "Alumnus full name"
        string email "Contact email"
        string classYear "Graduation batch"
        string department "Academic discipline"
        string company "Current employer"
        string role "Job designation"
        array skills "Indexed skill tags"
        string avatarUrl "Headshot image URL"
        boolean isVerified "Institutional verification flag"
        boolean isMentor "Available for student mentorship"
        string createdAt "ISO record timestamp"
    }
```

---

## 6. Entity Dictionary & Field Specifications

### 6.1 `USER` Collection
* **Document Key:** `uid` (Matches Firebase Authentication `request.auth.uid`).
* **Attributes:**
  - `uid` (`string`, Mandatory): Primary Identifier.
  - `email` (`string`, Mandatory): Canonical user login email.
  - `displayName` (`string`, Mandatory): Display name shown across platform.
  - `role` (`string`, Mandatory): Access control discriminator (`"student"`, `"alumni"`, `"admin"`).
  - `classYear` (`string`, Optional): Year of graduation or batch.
  - `department` (`string`, Optional): Field of engineering/study (e.g., Computer Science, IT, Mechanical).
  - `company` (`string`, Optional): Current workplace for alumni.
  - `photoURL` (`string`, Optional): URI to profile headshot.
  - `bio` (`string`, Optional): Multi-line self-description.
  - `enrollmentNo` (`string`, Optional): Institutional roll / enrollment ID.

### 6.2 `REGISTRATION_REQUEST` Collection
* **Document Key:** `id` (e.g., `req-1712683921000`).
* **Attributes:**
  - `status` (`string`, Mandatory): Current lifecycle stage (`"pending"`, `"approved"`, `"rejected"`).
  - `email` (`string`, Mandatory): Candidate email to receive registration verdict.
  - `role` (`string`, Mandatory): Target role requested (`"student"`, `"alumni"`).
  - `password` (`string`, Mandatory): Pre-provisioned encrypted user password for automatic account activation.

### 6.3 `JOB` Collection
* **Document Key:** `id` (Firestore auto-generated 20-character key).
* **Attributes:**
  - `title` (`string`, Mandatory): Role position title.
  - `company` (`string`, Mandatory): Hiring company name.
  - `location` (`string`, Mandatory): Work location or `"Remote"`.
  - `postedBy` (`string`, Mandatory): Foreign key referencing author's `USER.uid`.
  - `referral` (`boolean`, Optional): `true` if alumnus provides internal referral.
  - `type` (`string`, Mandatory): `"Full-time"`, `"Internship"`, `"Part-time"`.

### 6.4 `APPLICATION` Collection
* **Document Key:** `id` (e.g., `app-1712684002000`).
* **Attributes:**
  - `jobId` (`string`, Mandatory): Foreign Key to target `JOB.id`.
  - `applicantId` (`string`, Mandatory): Foreign Key to student's `USER.uid`.
  - `posterId` (`string`, Mandatory): Foreign Key to recruiter's `USER.uid`.
  - `resumeName` (`string`, Mandatory): Unique file slug saved in `/uploads`.
  - `resumeUrl` (`string`, Mandatory): Publicly accessible file URL.
  - `status` (`string`, Mandatory): Lifecycle state (`"Under Review"`, `"Selected"`, `"Rejected"`).

### 6.5 `EVENT` Collection
* **Document Key:** `id` (Firestore auto-generated key).
* **Attributes:**
  - `title` (`string`, Mandatory): Title of meetup/webinar.
  - `month` (`string`, Mandatory): Uppercase abbreviation (e.g., `"NOV"`, `"DEC"`).
  - `day` (`string`, Mandatory): Numerical day (e.g., `"15"`).
  - `isVirtual` (`boolean`, Mandatory): Distinction between in-person and online events.

---

## 7. Assumptions and Implementation Realities
1. **NoSQL Denormalization by Design**:
   - In `APPLICATION`, fields like `applicantName`, `jobTitle`, `company`, and `posterEmail` are denormalized and stored directly on the application document. This avoids multi-collection joins in Firestore, ensuring real-time application listing with a single read query.
2. **Dual-Source Alumni Directory**:
   - The `/api/alumni` endpoint synthesizes records from both the static `/alumni` collection and active registered users in `/users` with `role = "alumni"`, ensuring verified alumni users immediately appear in directory searches.
3. **No Foreign Key Constraints in Firestore Engine**:
   - Referential integrity (`postedBy` -> `users.uid`, `jobId` -> `jobs.id`) is maintained and enforced at the **Express.js controller layer** and **Firestore Security Rules layer**.
