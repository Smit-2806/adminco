# UML Activity Diagram Specification
## VSITR Student–Alumni Engagement Portal

**Document Version:** 1.0.0  
**Specification Type:** UML 2.5 Activity Diagram with Swimlanes  
**Scope:** Onboarding, Role-Specific Verification, Admin Review & Login Lifecycle  

---

## 1. Diagram Title
**UML Activity Diagram: Multi-Role Onboarding, Email Verification, Admin Review & Account Activation**

---

## 2. Purpose
The purpose of this UML Activity Diagram is to model the complete behavioral workflow and operational decision logic governing:
1. **Role-Driven Registration**: Distinct intake requirements for Students (institutional email & enrollment ID) versus Alumni (personal email & company details).
2. **Form Validation & Duplicate Prevention**: Client and server-side checks against existing active accounts and pending requests.
3. **Email Verification Pipeline**: Separate verification mechanism validating email ownership.
4. **Staging & Access Gatekeeping**: Holding accounts in a `pending` state until administrative vetting.
5. **Administrative Decision Gate**: Dual-branch resolution (*Approve* vs *Reject*) and persistence updates.
6. **Subsequent Login Eligibility**: Final session token generation and dashboard redirection.

---

## 3. Swimlanes (Partitions)

| Partition / Swimlane | Responsibility |
| :--- | :--- |
| **`User (Student / Alumni)`** | Form entry, credential input, email link confirmation, and login initiation. |
| **`Portal System & Firebase Backend`** | Data validation, duplicate checking, Firestore document lifecycle, token generation, and SMTP email dispatch. |
| **`Portal Administrator`** | Inspecting candidate credentials in the approval queue and issuing one-time final approval or rejection verdicts. |

---

## 4. PlantUML Activity Diagram Source Code

```plantuml
@startuml
skinparam roundcorner 10
skinparam shadowing false
skinparam monochrome false
skinparam defaultFontName "Inter", "Helvetica", "Arial"
skinparam defaultFontSize 12

skinparam activity {
    BackgroundColor #FFFFFF
    BorderColor #0F172A
    BorderThickness 1.5
    ArrowColor #334155
}
skinparam diamond {
    BackgroundColor #F8FAFC
    BorderColor #0F172A
}
skinparam partition {
    BackgroundColor #F8FAFC
    BorderColor #94A3B8
    BorderThickness 1
}

|#E2E8F0|User (Student / Alumni)|
|#F1F5F9|Portal System & Firebase Backend|
|#E2E8F0|Portal Administrator|

|User (Student / Alumni)|
start
:Open VSITR Alumni Portal;
:Click "Register" on Landing Page;

' Role Selection Branch
if (Select Registration Role?) then ([Student])
    :Enter Institutional Email (@vsitr.ac.in);
    :Enter Full Name, Password, & Enrollment ID;
    :Select Department & Graduation Batch;
else ([Alumni])
    :Enter Personal Email & Password;
    :Enter Full Name, Degree & Batch Year;
    :Provide Current Employer & Job Designation;
endif

:Submit Registration Form;

|Portal System & Firebase Backend|
:Execute Client & Server-Side Form Validation;

if (Input Fields Valid & Complete?) then ([No])
    :Return 400 Bad Request (Validation Errors);
    |User (Student / Alumni)|
    :Display Form Error Messages;
    detach
else ([Yes])
    |Portal System & Firebase Backend|
    :Query /users for Existing Email;
    if (Active Account Exists?) then ([Yes])
        :Return 409 Conflict ("Account already exists");
        |User (Student / Alumni)|
        :Show "Account exists, please sign in" prompt;
        stop
    else ([No])
        |Portal System & Firebase Backend|
        :Stage Record in /registration_requests\n(Set status = "pending");
        
        fork
            ' Email Verification Branch
            :Dispatch Email Verification / Confirmation Notice;
            |User (Student / Alumni)|
            :Receive Verification Email in Inbox;
            :Click Verification Link;
            |Portal System & Firebase Backend|
            :Mark Email as Verified in Staging Record;
        fork again
            ' Staging Notice to User
            |Portal System & Firebase Backend|
            :Return 201 Created ("Request Pending Review");
            |User (Student / Alumni)|
            :Display "Registration Submitted - Awaiting Admin Approval" Screen;
        end fork
    endif
endif

' Premature Login Gatekeeping Check
|User (Student / Alumni)|
:Attempt Sign In (While Status is "pending");
|Portal System & Firebase Backend|
:Lookup User in /users;
:Lookup Request in /registration_requests;
:Detect status == "pending";
:Return 403 Forbidden (isPending: true);
|User (Student / Alumni)|
:Display Notice: "Account is pending administrator approval";

' Admin Decision Phase
|Portal Administrator|
:Log in to Admin Console (/admin);
:Navigate to "Registration Review Queue";
|Portal System & Firebase Backend|
:Fetch Pending Documents from /registration_requests;
|Portal Administrator|
:Inspect Candidate Enrollment Details, Batch & Identity;

if (Admin Evaluation Verdict?) then ([Approve])
    :Click "Approve Request";
    |Portal System & Firebase Backend|
    :Delete Document from /registration_requests;
    :Create Active User Profile in /users/{uid};
    
    if (Candidate Role is Alumni?) then ([Yes])
        :Index Profile Card into /alumni Collection;
    else ([No])
    endif
    
    :Dispatch Welcome & Approval Email (SMTP);
    |Portal Administrator|
    :Display "Candidate Approved" Toast;
    |User (Student / Alumni)|
    :Receive Official Approval & Activation Email;
    
    ' Post-Approval Sign In
    :Navigate to Login Page;
    :Enter Email, Password, & Select Role Tab;
    |Portal System & Firebase Backend|
    :Validate Credentials against /users;
    :Generate Base64 Session Token;
    :Return 200 OK with User Profile Data;
    |User (Student / Alumni)|
    :Set AuthContext & Dynamic Role Theme;
    :Redirect to Role Dashboard (/home);
    stop

else ([Reject])
    |Portal Administrator|
    :Click "Reject Request";
    |Portal System & Firebase Backend|
    :Delete Document from /registration_requests;
    |Portal Administrator|
    :Display "Request Rejected & Removed" Notice;
    |User (Student / Alumni)|
    :Registration Discarded (No active account created);
    stop
endif

@enduml
```

---

## 5. Mermaid Activity Diagram (For Markdown Rendering)

```mermaid
flowchart TD
    %% Partitions & Styling
    classDef userClass fill:#F0F9FF,stroke:#0284C7,stroke-width:1.5px;
    classDef systemClass fill:#F8FAFC,stroke:#334155,stroke-width:1.5px;
    classDef adminClass fill:#FEF2F2,stroke:#DC2626,stroke-width:1.5px;

    Start((Start)) --> A1[Open Portal Landing Page]:::userClass
    A1 --> A2[Click Register]:::userClass
    A2 --> A3{Select Role}:::userClass

    %% Role Selection
    A3 -->|Student| B1[Enter Institutional Email @vsitr.ac.in, Enrollment No, Dept, Batch]:::userClass
    A3 -->|Alumni| B2[Enter Personal Email, Degree, Batch, Company, Designation]:::userClass

    B1 --> C1[Submit Registration Form]:::userClass
    B2 --> C1

    %% System Validation
    C1 --> S1[Execute Server-Side Validation]:::systemClass
    S1 --> S2{Valid Inputs?}:::systemClass
    S2 -->|No| S3[Return 400 Bad Request]:::systemClass
    S3 --> A1
    S2 -->|Yes| S4{Email in /users?}:::systemClass
    S4 -->|Yes| S5[Return 409 Conflict: Account Exists]:::systemClass
    S5 --> End1((Stop))

    S4 -->|No| S6[Stage Record in /registration_requests status: pending]:::systemClass
    
    %% Staging & Verification
    S6 --> S7[Return 201 Created: Awaiting Approval]:::systemClass
    S7 --> U1[Display Pending Review Screen]:::userClass
    
    S6 --> S8[Dispatch Confirmation / Verification Notice]:::systemClass
    S8 --> U2[User Confirms Email in Inbox]:::userClass

    %% Premature Login Attempt
    U1 -.-> U3[Attempt Early Login]:::userClass
    U3 -.-> S9[Auth Check: status == pending]:::systemClass
    S9 -.-> U4[Show Warning: Account Under Review]:::userClass

    %% Admin Workflow
    U1 --> AD1[Admin Logs in to /admin]:::adminClass
    AD1 --> AD2[Fetch Pending Requests Queue]:::adminClass
    AD2 --> AD3[Inspect Student/Alumni Details]:::adminClass
    AD3 --> AD4{Admin Verdict?}:::adminClass

    %% Approval Path
    AD4 -->|Approve| S10[Delete from /registration_requests]:::systemClass
    S10 --> S11[Create Active Profile in /users/{uid}]:::systemClass
    S11 --> S12{Is Alumni?}:::systemClass
    S12 -->|Yes| S13[Mirror Card in /alumni]:::systemClass
    S12 -->|No| S14[Skip Directory Mirror]:::systemClass
    S13 --> S15[Dispatch Acceptance Email via SMTP]:::systemClass
    S14 --> S15
    S15 --> U5[User Receives Approval Email]:::userClass

    %% Post-Approval Login
    U5 --> U6[Enter Credentials on Login Page]:::userClass
    U6 --> S16[Validate Credentials & Generate Token]:::systemClass
    S16 --> U7[Redirect to Role Dashboard /home]:::userClass
    U7 --> End2((Success End))

    %% Rejection Path
    AD4 -->|Reject| S17[Purge Document from /registration_requests]:::systemClass
    S17 --> AD5[Display Request Rejected Toast]:::adminClass
    AD5 --> End3((Rejected End))
```

---

## 6. Implementation Realities & Flagged Items

| Flow Step | Implementation Status | Technical Location | Notes |
| :--- | :--- | :--- | :--- |
| **Role-Specific Inputs** | **Verified Implemented** | `frontend/src/app/page.tsx` | Student asks for enrollment number and department; Alumni asks for company and job role. |
| **Server Staging Queue** | **Verified Implemented** | `registrationController.js:61` | Pending requests staged in `/registration_requests` collection with `status = "pending"`. |
| **Gatekeeping Protection** | **Verified Implemented** | `authController.js:131` | Explicit check blocks sign-in with HTTP 403 `isPending: true` if request is awaiting admin review. |
| **Admin Decision Logic** | **Verified Implemented** | `registrationController.js:157` | Approval creates document in `/users`, optionally mirrors in `/alumni`, and dispatches SMTP approval email. |
| **Standalone Email Link Verification** | **Partially Implemented (Planned Extension)** | `emailService.js` | Email notices are dispatched via SMTP; dedicated client-side Firebase Auth email link verification before staging is an optional enhancement. |
| **Formal Rejection Notification** | **Partially Implemented (Planned Extension)** | `registrationController.js:188` | Rejections currently delete the staged request from Firestore; sending a dedicated rejection reason email is a recommended addition. |
