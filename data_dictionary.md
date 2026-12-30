# Data Dictionary Specification
## VSITR Student–Alumni Engagement Portal

**Document Version:** 1.0.0  
**System Architecture:** Next.js (Frontend) + Express.js & Google Cloud Firestore / Local Store (Backend)  
**Database Type:** Document-Oriented NoSQL (Cloud Firestore) & RESTful File Storage  
**Project:** VSITR Student & Alumni Portal

---

## 📑 Table of Contents
1. [Overview & Purpose](#1-overview--purpose)
2. [Data Collections Summary](#2-data-collections-summary)
3. [Detailed Data Dictionaries by Collection](#3-detailed-data-dictionaries-by-collection)
   - [3.1 Collection: `users`](#31-collection-users)
   - [3.2 Collection: `registration_requests`](#32-collection-registration_requests)
   - [3.3 Collection: `jobs`](#33-collection-jobs)
   - [3.4 Collection: `applications`](#34-collection-applications)
   - [3.5 Collection: `events`](#35-collection-events)
   - [3.6 Collection: `alumni`](#36-collection-alumni)
   - [3.7 Collection: `sent_emails`](#37-collection-sent_emails)
4. [File & Binary Storage Dictionary](#4-file--binary-storage-dictionary)
5. [Cross-Collection Logical Relationships & Foreign Keys](#5-cross-collection-logical-relationships--foreign-keys)
6. [Data Validation & Integrity Rules](#6-data-validation--integrity-rules)

---

## 1. Overview & Purpose

This **Data Dictionary** provides a comprehensive reference of all data entities, document structures, attributes, data types, constraints, validation rules, and default values across the **VSITR Student–Alumni Portal**. 

The system leverages **Google Cloud Firestore** (with a fail-safe localized persistent JSON store in Express.js) where documents are stored within root collections. Due to the NoSQL document paradigm, deliberate denormalization patterns are utilized (such as duplicating author names and job titles inside application documents) to maximize read performance and eliminate complex joins.

---

## 2. Data Collections Summary

| # | Collection Name | Firestore Document Path | Primary Key | Description |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **`users`** | `/users/{uid}` | `uid` (Firebase Auth UID) | Stores authenticated student, alumni, and administrator profile accounts. |
| **2** | **`registration_requests`** | `/registration_requests/{id}` | `id` (`req-{timestamp}`) | Holds pending account registration submissions awaiting admin approval. |
| **3** | **`jobs`** | `/jobs/{id}` | `id` (`job-{timestamp}` or Firestore ID) | Career and internship opportunities posted by alumni or administrators. |
| **4** | **`applications`** | `/applications/{id}` | `id` (`app-{timestamp}`) | Job/internship applications submitted by candidates, linking resumes to jobs. |
| **5** | **`events`** | `/events/{id}` | `id` (`eve-{timestamp}` or Firestore ID) | Institutional webinars, meetups, hackathons, and reunion events. |
| **6** | **`alumni`** | `/alumni/{id}` | `id` (Alumni ID or User UID) | Directory index cards of verified alumni with mentorship status and skills. |
| **7** | **`sent_emails`** | `/sent_emails/{id}` | `id` (`mail-{timestamp}-{rand}`) | Audit log of transactional notification emails dispatched via SMTP/Ethereal. |

---

## 3. Detailed Data Dictionaries by Collection

### 3.1 Collection: `users`
* **Path:** `/users/{uid}`
* **Purpose:** Stores authenticated user accounts, authorization roles, and extended profiles.

| Field Name | Data Type | Constraint | Nullable | Default | Description & Allowed Values |
| :--- | :--- | :--- | :-: | :--- | :--- |
| **`uid`** | `String` | **PK** | No | None | Unique Firebase Authentication User ID. |
| **`email`** | `String` | Unique, Index | No | None | Canonical email address used for login and notifications. |
| **`displayName`** | `String` | Required | No | None | Full legal or display name of the user. |
| **`role`** | `String` | Required | No | `"student"` | Access control level: `"student"` \| `"alumni"` \| `"admin"`. |
| **`department`** | `String` | Optional | Yes | `""` | Academic branch (e.g., `"Information Technology"`, `"Computer Science"`). |
| **`classYear`** | `String` | Optional | Yes | `""` | Graduation batch year (e.g., `"2024"`, `"Class of '25"`, `"Staff"`). |
| **`company`** | `String` | Optional | Yes | `""` | Current employer / organization (primarily for alumni). |
| **`jobRole`** | `String` | Optional | Yes | `""` | Professional designation / job title (e.g., `"Senior Engineer"`). |
| **`phoneNumber`** | `String` | Optional | Yes | `""` | 10-digit mobile contact number. |
| **`enrollmentNo`** | `String` | Optional | Yes | `""` | College student enrollment / registration roll number. |
| **`photoURL`** | `String` | Optional | Yes | `""` | URL link to avatar image (hosted locally under `/uploads` or Cloud Storage). |
| **`bio`** | `String` | Optional | Yes | `""` | Short personal/professional biographical summary. |
| **`currentPassword`**| `String` | Optional | Yes | `""` | Stored credential hash/token for localized password retrieval support. |
| **`createdAt`** | `Timestamp` / `ISOString` | Required | No | Current Date | Timestamp when the user account was initialized. |
| **`updatedAt`** | `Timestamp` / `ISOString` | Required | No | Current Date | Timestamp of the most recent profile edit. |

---

### 3.2 Collection: `registration_requests`
* **Path:** `/registration_requests/{id}`
* **Purpose:** Queue of user registration forms submitted by prospective students or alumni requiring manual review by the administrator.

| Field Name | Data Type | Constraint | Nullable | Default | Description & Allowed Values |
| :--- | :--- | :--- | :-: | :--- | :--- |
| **`id`** | `String` | **PK** | No | `req-{timestamp}` | Unique request identifier. |
| **`fullName`** | `String` | Required | No | None | Full name of the applicant. |
| **`email`** | `String` | Required | No | None | Email address for credentials and verification result. |
| **`role`** | `String` | Required | No | `"student"` | Desired platform role: `"student"` \| `"alumni"`. |
| **`password`** | `String` | Required | No | None | Raw or hashed registration password for automatic account provisioning. |
| **`department`** | `String` | Required | No | None | Academic engineering discipline / branch. |
| **`classYear`** | `String` | Required | No | None | Passing year or current batch year. |
| **`phoneNumber`** | `String` | Required | No | None | Contact mobile number (validated 10-digit format). |
| **`enrollmentNo`** | `String` | Required | No | None | University enrollment or roll number. |
| **`company`** | `String` | Optional | Yes | `""` | Current company of the alumnus (required if role is `"alumni"`). |
| **`jobRole`** | `String` | Optional | Yes | `""` | Current job designation (alumni only). |
| **`bio`** | `String` | Optional | Yes | `""` | Brief self-introduction. |
| **`status`** | `String` | Required | No | `"pending"` | Verification state: `"pending"` \| `"approved"` \| `"rejected"`. |
| **`createdAt`** | `Timestamp` / `ISOString` | Required | No | Current Date | Date and time the signup form was submitted. |
| **`reviewedAt`** | `Timestamp` / `ISOString` | Optional | Yes | `null` | Date and time the administrator took an approval/rejection action. |
| **`reviewedBy`** | `String` | **FK** | Yes | `null` | Admin UID who reviewed the request. |

---

### 3.3 Collection: `jobs`
* **Path:** `/jobs/{id}`
* **Purpose:** Career listings, full-time jobs, internships, and employee referral postings.

| Field Name | Data Type | Constraint | Nullable | Default | Description & Allowed Values |
| :--- | :--- | :--- | :-: | :--- | :--- |
| **`id`** | `String` | **PK** | No | `job-{timestamp}` | Auto-generated unique job document key. |
| **`title`** | `String` | Required | No | None | Title of the position (e.g., `"Full Stack Intern"`, `"DevOps Engineer"`). |
| **`company`** | `String` | Required | No | None | Name of the hiring company or institution. |
| **`location`** | `String` | Required | No | None | Work location (e.g., `"Gandhinagar"`, `"Ahmedabad"`, `"Remote"`). |
| **`description`** | `String` | Optional | Yes | `""` | Detailed job responsibilities, skills needed, salary details, and criteria. |
| **`type`** | `String` | Required | No | `"Full-time"` | Employment type: `"Full-time"` \| `"Internship"` \| `"Part-time"` \| `"Contract"`. |
| **`level`** | `String` | Required | No | `"Entry Level"` | Seniority tier: `"Entry Level"` \| `"Mid Level"` \| `"Senior"` \| `"Lead"`. |
| **`referral`** | `Boolean` | Required | No | `false` | Indicates whether the alumnus offers a direct internal referral. |
| **`featured`** | `Boolean` | Required | No | `false` | Flag to highlight and pin the opportunity on the home page. |
| **`deadline`** | `String` | Optional | Yes | `"Ends in 30 days"` | Human-readable or ISO application deadline string. |
| **`postedDate`** | `String` | Optional | Yes | `"Just now"` | Relative human-readable posting date (e.g., `"2 days ago"`). |
| **`logoColorClass`**| `String` | Optional | Yes | `"bg-surface-container"` | Tailwind CSS background color class for fallback initials badge. |
| **`logoText`** | `String` | Optional | Yes | `""` | 2-letter uppercase initials generated from company name. |
| **`logoUrl`** | `String` | Optional | Yes | `""` | Direct web link to company logo image. |
| **`alumniCount`** | `Number` | Optional | Yes | `0` | Number of college alumni currently employed at this organization. |
| **`postedBy`** | `String` | **FK** | Yes | `""` | Reference to the author's `users.uid`. |
| **`postedByName`** | `String` | Denormalized | Yes | `""` | Author display name (stored directly for fast queries). |
| **`postedByEmail`**| `String` | Denormalized | Yes | `""` | Author email address. |
| **`role`** / **`userRole`** | `String` | Optional | Yes | `"alumni"` | Role of the poster (`"alumni"` \| `"admin"`). |
| **`createdAt`** | `Timestamp` / `ISOString` | Required | No | Current Date | Record creation timestamp. |

---

### 3.4 Collection: `applications`
* **Path:** `/applications/{id}`
* **Purpose:** Candidate job application submissions, linking students to jobs with attached resume documents.

| Field Name | Data Type | Constraint | Nullable | Default | Description & Allowed Values |
| :--- | :--- | :--- | :-: | :--- | :--- |
| **`id`** | `String` | **PK** | No | `app-{timestamp}` | Unique application tracking ID. |
| **`jobId`** | `String` | **FK** | No | None | References the target `jobs.id`. |
| **`jobTitle`** | `String` | Denormalized | No | `"Role"` | Title of the target job position. |
| **`company`** | `String` | Denormalized | No | `"Company"` | Hiring company name. |
| **`posterId`** | `String` | **FK** | Yes | `""` | UID of the job poster / recruiter (`users.uid`). |
| **`posterEmail`** | `String` | Denormalized | Yes | `""` | Email of the recruiter to receive applicant notifications. |
| **`applicantId`** | `String` | **FK** | No | None | UID of the applicant candidate (`users.uid`). |
| **`applicantName`** | `String` | Denormalized | No | `"Candidate"` | Full name of the student applicant. |
| **`applicantEmail`**| `String` | Denormalized | No | None | Contact email of the applicant. |
| **`applicantRole`** | `String` | Optional | No | `"student"` | Role of the applicant (`"student"` \| `"alumni"`). |
| **`resumeName`** | `String` | Required | No | None | Original filename of uploaded document (e.g., `resume.pdf`). |
| **`resumeUrl`** | `String` | Required | No | None | Accessible URL link to resume document (local `/uploads` or cloud). |
| **`coverLetter`** | `String` | Optional | Yes | `""` | Candidate's introductory note or cover letter message. |
| **`appliedDate`** | `String` | Required | No | Current Date | Human-formatted date of application (e.g., `"Oct 10, 2026"`). |
| **`status`** | `String` | Required | No | `"Under Review"` | Workflow state: `"Under Review"` \| `"Selected"` \| `"Rejected"`. |
| **`createdAt`** | `Timestamp` / `ISOString` | Required | No | Current Date | Submission timestamp. |
| **`updatedAt`** | `Timestamp` / `ISOString` | Optional | Yes | Current Date | Timestamp of last status evaluation by recruiter. |

---

### 3.5 Collection: `events`
* **Path:** `/events/{id}`
* **Purpose:** Academic sessions, webinars, reunions, and campus career events.

| Field Name | Data Type | Constraint | Nullable | Default | Description & Allowed Values |
| :--- | :--- | :--- | :-: | :--- | :--- |
| **`id`** | `String` | **PK** | No | `eve-{timestamp}` | Unique event document identifier. |
| **`title`** | `String` | Required | No | None | Event name (e.g., `"MEET-UP 2k26"`, `"Alumni Tech Summit"`). |
| **`month`** | `String` | Required | No | None | 3-letter uppercase or capitalized month abbreviation (e.g., `"Nov"`). |
| **`day`** | `String` | Required | No | None | Day number of event date (e.g., `"15"`). |
| **`location`** | `String` | Required | No | None | Campus venue or `"Virtual Event"`. |
| **`description`** | `String` | Optional | Yes | `""` | Comprehensive agenda, keynote speaker details, and registration instructions. |
| **`isVirtual`** | `Boolean` | Required | No | `false` | `true` if online webinar/meet, `false` if physical campus gathering. |
| **`imageUrl`** | `String` | Optional | Yes | `""` | Banner image link (Unsplash or uploaded asset). |
| **`time`** | `String` | Optional | Yes | `""` | Time of the event (e.g., `"10:00 AM - 1:00 PM"`). |
| **`createdAt`** | `Timestamp` / `ISOString` | Required | No | Current Date | Timestamp when the event listing was created. |

---

### 3.6 Collection: `alumni`
* **Path:** `/alumni/{id}`
* **Purpose:** Publicly accessible alumni directory index, enabling student search, mentoring matching, and networking.

| Field Name | Data Type | Constraint | Nullable | Default | Description & Allowed Values |
| :--- | :--- | :--- | :-: | :--- | :--- |
| **`id`** | `String` | **PK** | No | Auto / UID | Alumni profile unique ID (often maps 1:1 to `users.uid`). |
| **`name`** | `String` | Required | No | None | Full name of the alumnus. |
| **`email`** | `String` | Required | No | None | Professional email address. |
| **`department`** | `String` | Required | No | None | College engineering department / stream. |
| **`classYear`** | `String` | Required | No | None | Graduation batch year (e.g., `"2023"`). |
| **`company`** | `String` | Required | No | None | Current employer / organization (e.g., `"Google"`, `"TCS"`). |
| **`role`** | `String` | Required | No | None | Current professional designation (e.g., `"Software Engineer"`). |
| **`phoneNumber`** | `String` | Optional | Yes | `""` | Verified telephone contact number. |
| **`enrollmentNo`** | `String` | Optional | Yes | `""` | College enrollment number. |
| **`skills`** | `Array<String>` | Required | No | `[]` | Indexed technical and domain skills tags. |
| **`avatarUrl`** | `String` | Optional | Yes | `""` | Profile photo URL. |
| **`isVerified`** | `Boolean` | Required | No | `true` | Institutional verification flag (verified by admin). |
| **`isMentor`** | `Boolean` | Required | No | `true` | Openness to mentor current students. |
| **`createdAt`** | `Timestamp` / `ISOString` | Required | No | Current Date | Registration / approval timestamp. |

---

### 3.7 Collection: `sent_emails`
* **Path:** `/sent_emails/{id}`
* **Purpose:** Transactional email dispatch history, storing verification notices, candidate selection letters, and audit logs.

| Field Name | Data Type | Constraint | Nullable | Default | Description & Allowed Values |
| :--- | :--- | :--- | :-: | :--- | :--- |
| **`id`** | `String` | **PK** | No | `mail-{timestamp}` | Unique mail message identifier. |
| **`to`** | `String` | Required | No | None | Recipient email address. |
| **`recipientName`** | `String` | Optional | Yes | `""` | Recipient person's name. |
| **`role`** | `String` | Optional | Yes | `""` | Target role of the recipient (`"student"` \| `"alumni"`). |
| **`subject`** | `String` | Required | No | None | Subject line of the email. |
| **`bodyText`** | `String` | Required | No | None | Plaintext email body content. |
| **`bodyHtml`** | `String` | Optional | Yes | `""` | Rich HTML formatted email template. |
| **`previewUrl`** | `String` | Optional | Yes | `""` | Ethereal test inbox URL for inspection in development mode. |
| **`messageId`** | `String` | Optional | Yes | `""` | SMTP transport message ID. |
| **`status`** | `String` | Required | No | `"sent"` | Delivery status: `"sent"` \| `"failed"` \| `"queued"`. |
| **`sentAt`** | `ISOString` | Required | No | Current Date | Timestamp of email dispatch. |
| **`isRealSmtp`** | `Boolean` | Required | No | `false` | `true` if delivered via production SMTP, `false` if Ethereal sandbox. |

---

## 4. File & Binary Storage Dictionary

The portal handles user file uploads for resumes, profile avatars, and event cover images.

| Category | Storage Target | Supported Formats | Max File Size | File Naming Convention | Associated Field |
| :--- | :--- | :--- | :-: | :--- | :--- |
| **Candidate Resumes** | `backend/uploads/` or Cloud Storage | `.pdf`, `.docx`, `.doc` | 10 MB | `doc-{timestamp}-{random}.pdf` | `applications.resumeUrl` |
| **Profile Photos** | `backend/uploads/` or Cloud Storage | `.jpg`, `.jpeg`, `.png`, `.webp` | 5 MB | `avatar-{timestamp}-{random}.jpg` | `users.photoURL` |
| **Event Banners** | Web URLs / Static Assets | `.jpg`, `.jpeg`, `.png`, `.webp` | 5 MB | External CDN / Unsplash URIs | `events.imageUrl` |

---

## 5. Cross-Collection Logical Relationships & Foreign Keys

```
 [ REGISTRATION_REQUEST ] ──(Admin Approval: 1:1)──> [ USER ]
                                                        │
                      ┌─────────────────────────────────┼────────────────────────────────┐
                      │ 1:N                             │ 1:1                            │ 1:N
                      ▼                                 ▼                                ▼
                   [ JOB ]                      [ ALUMNI_PROFILE ]                    [ EVENT ]
                      │                                                               (Admin Host)
                      │ 1:N
                      ▼
               [ APPLICATION ] <──(1:N Candidate)── [ USER (Student) ]
```

| Source Collection | Foreign Key Field | Target Collection | Target Key | Relationship Cardinality | Business Meaning |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `jobs` | `postedBy` | `users` | `uid` | **N : 1** | An alumnus or admin authors multiple jobs. |
| `applications` | `jobId` | `jobs` | `id` | **N : 1** | Multiple students apply for one job opportunity. |
| `applications` | `applicantId` | `users` | `uid` | **N : 1** | A student submits multiple job applications. |
| `applications` | `posterId` | `users` | `uid` | **N : 1** | Job author receives and reviews applications. |
| `alumni` | `id` | `users` | `uid` | **1 : 1** | An approved alumni user corresponds to a directory card. |
| `registration_requests` | `reviewedBy` | `users` | `uid` | **N : 1** | An administrator reviews pending registration entries. |

---

## 6. Data Validation & Integrity Rules

1. **Email Integrity**:
   - Must match standard RFC 5322 regex: `^[^\s@]+@[^\s@]+\.[^\s@]+$`.
   - Admin account is restricted to canonical institutional administrative emails.

2. **Phone Number Integrity**:
   - Must be a valid 10-digit numerical sequence: `^[0-9]{10}$`.

3. **Enrollment Number**:
   - Alphanumeric string required for students and alumni validation (e.g., `24BEIT30012`).

4. **Access Control Discriminator (`role`)**:
   - Restricted strictly to: `"student"`, `"alumni"`, or `"admin"`.
   - Administrators are strictly prohibited from submitting job applications (`403 Forbidden`).

5. **Application Status State Machine**:
   - Allowed transitions: `Under Review` $\rightarrow$ `Selected` OR `Rejected`.
   - When status becomes `Selected`, an automated selection notification is dispatched via `mailController`.
