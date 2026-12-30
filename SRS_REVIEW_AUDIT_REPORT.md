# Comprehensive Academic & Technical Review Report
## Student Alumni Portal Project Report / SRS
**Institution:** Vidush Somany Institute of Technology and Research (VSITR), Kadi  
**Affiliation:** Kadi Sarva Vishwavidyalaya (KSV), Gandhinagar  
**Evaluation Perspective:** Senior Internal Project Guide & Viva Review Committee  
**Document Version:** 1.0 (Audit & Actionable Resolution Report)  

---

## 1. Executive Summary

A comprehensive, line-by-line academic and technical audit of the 35-page project report / SRS submitted for the **Student Alumni Portal (Semester-7, Academic Year 2026–2027)** was conducted.

The audit checked:
1. **Administrative Details & Certificates:** Student names, enrollment numbers, guide/HOD titles, formatting.
2. **Typography & Formatting:** Punctuation, commas, full stops, capitalization, stray glyphs, figure captions.
3. **Architectural & Diagrammatic Consistency:** ER diagram, Use Case diagram, Sequence diagram, Level-0 and Level-1 DFDs, Activity diagram.
4. **Data Dictionary Integrity:** Comparing every collection, attribute, data type, key constraint, and nullability against the live project codebase (`store.json`, `backend/src/controllers/`, `schema.md`, `package.json`).
5. **Functional and Non-Functional Requirements Alignment:** Verifying requirements against actual features and eliminating contradictions.

The findings have been categorized into actionable tables below.

---

## 2. Critical Discrepancies (Blockers for Submission)

| # | Location | Defect Description | Current Text in PDF | Corrected Value / Required Action |
|---|---|---|---|---|
| **C-01** | **Cover Page (p. 1) vs. Certificate (p. 2)** | **Student Enrollment Number Mismatch** | Cover Page: `Patadiya Smit (23BECE45014)`<br>Certificate: `23BECE54014` | Change Cover Page to **`23BECE54014`**. A mismatch between cover page and hall ticket/certificate causes immediate rejection during university viva. |
| **C-02** | **Cover Page (p. 1) vs. Certificate (p. 3)** | **Student Enrollment Number Mismatch** | Cover Page: `Patel Harshil (23BECE45024)`<br>Certificate: `23BECE54024` | Change Cover Page to **`23BECE54024`**. Ensure strict consistency across all pages. |
| **C-03** | **Table of Contents (pp. 7–8) vs. Pagination** | **Index Page Number Misalignment** | Table of Contents lists physical PDF pages (`1.1 Purpose: 9`, `Overall Description: 10`, `Architecture: 12`, `Data Dictionary: 20`, `FR: 29`, etc.) instead of the printed document page numbers in the footer. | Re-index using printed document page numbers:<br>• Introduction: Page 1<br>• Overall Description: Page 2<br>• Architecture: Page 4<br>• Interface Design: Page 9<br>• System Models: Page 10<br>• Data Dictionary: Page 12<br>• Functional Requirements: Page 21<br>• Non-Functional Requirements: Page 23<br>• Existing System Analysis: Page 25<br>• Conclusion & References: Page 26 |
| **C-04** | **Abstract (p. 6, para 2)** | **Internal Scratchpad Remarks in Abstract** | *"The 19 inconsistencies found are documented with proposed resolutions, and open decisions are listed for team review."* | Delete this sentence completely. A university project abstract must summarize the problem, architecture, methodology, and deliverables, not internal bug-tracking notes. |
| **C-05** | **Sequence Diagram Fig. 3.3 (p. 14) vs. Section 5.2 (p. 18)** | **Direct Diagram vs. Text Conflict** | Fig. 3.3 shows 5 lifelines: Registration, Login, Profile Management, Browse Opportunities, Logout.<br>Section 5.2 describes: "Flow 1: User Login, Flow 2: Send Email". | Fig. 3.3 does not contain a "Send Email" flow. Update Section 5.2 to describe the 5 operational flows depicted in Fig. 3.3. |
| **C-06** | **DFD Level-1 Fig. 3.5 (p. 15) vs. Table 5.3 (p. 19)** | **Process Numbering & Naming Mismatch** | Fig. 3.5 contains 7 numbered processes (1.0 to 7.0). Table 5.3 lists only 4 processes with completely different names (1.0 User Management, 2.0 Alumni & Directory Management, etc.). | Update Table 5.3 to list all 7 processes matching the numbered bubbles in Figure 3.5. |

---

## 3. Data Dictionary Audit Against Project Codebase

| Collection / Field | Location in Report | Issue Identified | Ground Truth in Codebase | Recommended Correction |
|---|---|---|---|---|
| **Missing Collections** | **Chapter 6 (pp. 20–28) vs. ER Diagram (p. 12)** | Fig. 3.1 ER diagram has `MENTORSHIP`, `EVENT_REGISTRATION`, `MESSAGE`, and `NOTIFICATION`. These are completely omitted from the Data Dictionary tables. | In the live codebase, mentorship is a boolean flag (`isMentor`) on `alumni`, notifications are managed via `sent_emails`, and chat is deferred. | Add a note under Section 6.2 explaining the relational logical model vs. the denormalized Firestore collections. |
| **Field `users.status`** | **Section 6.3 (p. 21)** | ER diagram has `status` and `is_verified` on `USER`. Table 6.3 omitted them. | Backend user objects track account status and verification. | Add `status` (String, Enumerated: `active`, `pending`, `suspended`) and `isVerified` (Boolean) to Table 6.3. |
| **Field `role / userRole`** | **Section 6.5 (p. 23)** | Field Name column has a slash: `role / userRole`. | Slashes are invalid in database schema definitions. In `store.json` it is `userRole`. | Rename to `userRole` with a note explaining legacy alias `role`. |
| **Stray Space in Path** | **Section 6.2 (p. 20, Row 5)** | Written as `/events/ {id}`. | All other rows follow `/collection/{id}`. | Remove the space: change to `/events/{id}`. |
| **Event Organizer ID** | **Section 6.7 (p. 25)** | Fig. 3.1 ER diagram includes `organizer_id`. Table 6.7 omitted it. | Backend events record the creator. | Add `createdBy` (String, Logical FK to `users.uid`) to Table 6.7. |
| **Resume Upload Limit Conflict** | **Section 6.10 (p. 27) vs. NFR-07 (p. 31)** | Section 6.10 specifies **10 MB** for resumes. NFR-07 specifies an overall limit of **5 MB**. | Internal specification conflict. | Update NFR-07 to explicitly state 10 MB for resumes and 5 MB for images. |
| **Password Storage Claim** | **Section 2.5 (p. 11) & Section 6.3** | Section 2.5 claims `password_hash` with bcrypt `$2b$10$`. Section 6.3 states passwords are not in `users`. Backend uses Firebase Auth and base64 session tokens. | SQL relational leftover text. | Harmonize Section 2.5 to state credentials are delegated to Firebase Authentication. |

---

## 4. High & Medium Priority Formatting & Style Issues

| # | Location | Defect Type | Current State | Required Correction |
|---|---|---|---|---|
| **H-01** | **Chapter 4 (p. 17)** | **Figure Numbering Regression** | Figures are numbered Fig. 1.1 through Fig. 1.8 instead of Fig. 4.1 through Fig. 4.8. | Renumber to `Fig. 4.1` through `Fig. 4.8`. |
| **H-02** | **Figure Captions (p. 17)** | **Inconsistent Spacing** | Fig. 1.2 is titled *"Signup For Student"*; Fig. 1.4 is titled *"Sign up For Alumni"*. | Standardize to `"Sign Up for Student"` and `"Sign Up for Alumni"`. |
| **H-03** | **ER Diagram Fig. 3.1 (p. 12)** | **Duplicate Bubble** | The `JOB` entity has the attribute bubble `description` rendered twice. | Remove the redundant second `description` bubble. |
| **H-04** | **Activity Diagram Fig. 3.6 (p. 16)** | **Out-of-Scope Features** | Contains "Join Community / Forums" and "Manage Community", which Section 1.2 marked as out of scope. | Remove forum nodes or label them as future enhancements. |
| **H-05** | **Reference [4] (p. 35)** | **Encoding Error Glyph** | Broken URL contains `www-projectapplication-security...`. | Change to `https://owasp.org/www-project-application-security-verification-standard/`. |
| **M-01** | **Certificates (pp. 2–5)** | Blank Date Line | `Date of Submission: ____________________` is empty. | Fill in the scheduled submission date before printing. |
| **M-02** | **Certificate (p. 4)** | Stray Dot Character | Orphan period `.` floating above the date line. | Remove the stray period character. |
| **M-03** | **Section 1.2 Scope (p. 9)** | Incomplete Sentence Fragment | *"Entities that appear only in the alternate ER image (Donation, Feedback, Post, Comment)."* | Rephrase as a complete sentence: *"Entities from preliminary models (Donation, Feedback, Post, Comment) are excluded from this baseline release."* |
| **M-04** | **Top of Page 24** | Broken Bullet Glyph | ` Business rule: Only authorized alumni...` | Replace broken symbol `` with standard bullet `•`. |
| **M-05** | **FR-22 (p. 30)** | Misleading Requirement Name | *"FR-22 System Health Check: ...populate test data when required."* | Rename to *"FR-22 System Diagnostics & Health Check"* focusing on database connectivity and health monitoring. |

---

## 5. Ready-to-Use Artifacts Provided in Repository

To ensure you can submit the project report in one go without any remaining errors, the following files have been prepared and saved in your workspace:

1. [PROJECT_REPORT_SRS_FINAL.md](file:///d:/Frontend%20(2)/Frontend/Alumni-protal/PROJECT_REPORT_SRS_FINAL.md):  
   The complete, publication-ready project report / SRS document with all 10 chapters, synchronized enrollment numbers, corrected table of contents, verified data dictionaries, and embedded Mermaid architecture diagrams.
2. [SRS_REVIEW_AUDIT_REPORT.md](file:///d:/Frontend%20(2)/Frontend/Alumni-protal/SRS_REVIEW_AUDIT_REPORT.md):  
   This detailed faculty review report in markdown format.
