# UML Sequence Diagram Specification
## VSITR Student–Alumni Engagement Portal

**Document Version:** 1.0.0  
**Specification Type:** UML 2.5 Sequence Diagram  
**Workflow Focus:** Student/Alumni Registration, Admin Approval/Rejection Lifecycle, & Post-Approval Authentication  

---

## 1. Diagram Title
**UML Sequence Diagram: User Registration, Admin Review Approval/Rejection & Account Activation**

---

## 2. Purpose
This sequence diagram models the precise chronological message exchange between actors, presentation layers, application servers, persistence stores, and external notification engines during:
1. **Student / Alumni Registration Submission** (with institutional or personal email).
2. **Pending State Enforcement** (blocking unauthorized login attempts before approval).
3. **Administrative Decision Workflow** (handling alternative branches for Approval vs Rejection).
4. **Account Activation & Directory Indexing** (creating active records in `/users` and `/alumni`).
5. **Transactional Email Notification** (dispatching approval notice).
6. **Post-Approval Authentication & Session Token Issuance**.

---

## 3. Participants & Lifelines

| Lifeline / Participant | Stereotype | Description |
| :--- | :--- | :--- |
| **`Actor`** | `:User (Student / Alumni)` | Initiates registration and authenticates once approved. |
| **`Client`** | `:Web Client (Next.js UI)` | React presentation layer, forms, and `AuthContext` state manager. |
| **`Server`** | `:API Gateway / Express App` | REST backend (`registrationController`, `authController`). |
| **`Firestore`** | `:Cloud Firestore DB` | Document database hosting `/registration_requests`, `/users`, and `/alumni`. |
| **`Admin`** | `:Portal Administrator` | Staff reviewer acting on pending registration queues. |
| **`EmailService`** | `:Email Engine (Nodemailer / SMTP)` | Asynchronous email transport service. |

---

## 4. PlantUML Sequence Diagram Source Code

```plantuml
@startuml
autonumber
skinparam roundcorner 8
skinparam shadowing false
skinparam monochrome false
skinparam defaultFontName "Inter", "Helvetica", "Arial"
skinparam defaultFontSize 12

skinparam participant {
    BackgroundColor #FFFFFF
    BorderColor #0F172A
    BorderThickness 1.5
}
skinparam actor {
    BackgroundColor #FFFFFF
    BorderColor #0F172A
}
skinparam sequence {
    ArrowColor #334155
    LifeLineBorderColor #64748B
    LifeLineBackgroundColor #F1F5F9
    GroupBorderColor #0F172A
    GroupBackgroundColor #F8FAFC
}

actor "Candidate\n(Student/Alumni)" as User #0D9488
participant "Web Client\n(Next.js App)" as Client #FFFFFF
participant "Express API\nController" as Server #FFFFFF
database "Cloud Firestore\nNoSQL DB" as DB #F59E0B
actor "Portal Admin\n(Reviewer)" as Admin #0F172A
participant "Email Dispatch\nService (SMTP)" as Email #64748B

== Phase 1: Registration Submission & Staging ==

User -> Client: Fill Registration Form\n[Student: Inst. Email | Alumni: Personal Email]
activate Client
Client -> Server: POST /api/registration-requests\n{role, fullName, email, password, dept, classYear...}
activate Server

Server -> DB: Query /users (check existing email)
activate DB
DB --> Server: null (No active user found)
deactivate DB

Server -> DB: Query /registration_requests (check duplicate pending)
activate DB
DB --> Server: null (No existing pending request)
deactivate DB

Server -> DB: doc("req-{timestamp}").set({...data, status: "pending"})
activate DB
DB --> Server: Success (Document Written)
deactivate DB

Server --> Client: 201 Created\n{success: true, message: "Pending admin review"}
deactivate Server
Client --> User: Display "Registration Pending Approval" Modal
deactivate Client

== Phase 2: Login Gatekeeping (While Pending) ==

opt Candidate Attempts Premature Login
    User -> Client: Submit Sign In credentials
    activate Client
    Client -> Server: POST /api/auth/login {email, password, role}
    activate Server
    Server -> DB: Query /users where email == cleanEmail
    activate DB
    DB --> Server: null (User not in active collection)
    deactivate DB
    Server -> DB: Query /registration_requests where email == cleanEmail
    activate DB
    DB --> Server: Found document {status: "pending"}
    deactivate DB
    Server --> Client: 403 Forbidden\n{isPending: true, message: "Pending administrator review"}
    deactivate Server
    Client --> User: Display Warning: "Your account is pending review"
    deactivate Client
end

== Phase 3: Admin Review & Decision Branching ==

Admin -> Client: Access Admin Console (/admin)
activate Client
Client -> Server: GET /api/registration-requests
activate Server
Server -> DB: Query /registration_requests where status == "pending"
activate DB
DB --> Server: List of pending candidates
deactivate DB
Server --> Client: 200 OK [pendingRequests[]]
deactivate Server
Client --> Admin: Render Candidate Cards in Review Queue
deactivate Client

alt Branch A: Administrator Approves Candidate

    Admin -> Client: Click "Approve Request"
    activate Client
    Client -> Server: PATCH /api/registration-requests/:id/status\n{status: "approved"}
    activate Server

    Server -> DB: doc("registration_requests/:id").delete()
    activate DB
    DB --> Server: Deleted from pending queue
    deactivate DB

    Server -> DB: doc("users/usr-{timestamp}").set({...userData, role})
    activate DB
    DB --> Server: User document created
    deactivate DB

    opt If Candidate Role == "alumni"
        Server -> DB: doc("alumni/usr-{timestamp}").set({...alumniProfile})
        activate DB
        DB --> Server: Alumni directory index updated
        deactivate DB
    end

    Server -> Email: sendApprovalEmail({fullName, email, role...})
    activate Email
    Email --> Server: Email dispatched successfully
    deactivate Email

    Server --> Client: 200 OK {success: true, status: "approved"}
    deactivate Server
    Client --> Admin: Remove card from queue & show Success Toast
    deactivate Client

    Email -> User: Deliver Welcome & Approval Email\n(Confirmation & login instructions)

else Branch B: Administrator Rejects Candidate

    Admin -> Client: Click "Reject Request"
    activate Client
    Client -> Server: PATCH /api/registration-requests/:id/status\n{status: "rejected"}
    activate Server

    Server -> DB: doc("registration_requests/:id").delete()
    activate DB
    DB --> Server: Request purged
    deactivate DB

    Server --> Client: 200 OK {success: true, status: "rejected"}
    deactivate Server
    Client --> Admin: Remove card from queue & show Notice Toast
    deactivate Client

end

== Phase 4: Successful Post-Approval Authentication ==

User -> Client: Enter credentials on Login page
activate Client
Client -> Server: POST /api/auth/login {email, password, role}
activate Server
Server -> DB: Query /users where email == cleanEmail
activate DB
DB --> Server: Return active user document {uid, role, displayName...}
deactivate DB

Server -> Server: Verify password & generate session token
Server --> Client: 200 OK\n{success: true, token: "base64-jwt", user: userData}
deactivate Server

Client -> Client: Initialize AuthContext state & store session
Client --> User: Redirect to Role Dashboard (/home)
deactivate Client

@enduml
```

---

## 5. Mermaid Sequence Diagram (For Direct Markdown Rendering)

```mermaid
sequenceDiagram
    autonumber
    actor User as 👤 Candidate (Student/Alumni)
    participant Client as 💻 Web Client (Next.js)
    participant Server as ⚙️ Express API Server
    participant DB as 🗄️ Firestore DB
    actor Admin as 🛡️ Portal Administrator
    participant Email as ✉️ Email Service (SMTP)

    %% Registration
    rect rgb(240, 249, 255)
    Note over User, DB: 1. Registration Submission & Staging
    User->>Client: Fill registration details & submit
    Client->>Server: POST /api/registration-requests
    Server->>DB: Check /users (no active duplicate)
    Server->>DB: Set /registration_requests/{id} (status: "pending")
    Server-->>Client: 201 Created (Pending approval)
    Client-->>User: Show "Awaiting Approval" confirmation
    end

    %% Premature Login Gatekeeping
    rect rgb(255, 241, 242)
    Note over User, DB: 2. Login Attempt While Pending
    User->>Client: Attempt login before review
    Client->>Server: POST /api/auth/login
    Server->>DB: Lookup /users (not found)
    Server->>DB: Lookup /registration_requests (found pending)
    Server-->>Client: 403 Forbidden (isPending: true)
    Client-->>User: Alert: "Account under admin review"
    end

    %% Admin Review
    rect rgb(245, 243, 255)
    Note over Admin, Email: 3. Admin Decision Lifecycle
    Admin->>Client: Open Admin Console (/admin)
    Client->>Server: GET /api/registration-requests
    Server->>DB: Fetch pending requests
    Server-->>Client: 200 OK [requests]
    Client-->>Admin: Display pending candidates
    
    alt Branch A: Administrator Approves
        Admin->>Client: Click "Approve"
        Client->>Server: PATCH /api/registration-requests/{id}/status ("approved")
        Server->>DB: Delete from /registration_requests
        Server->>DB: Create active record in /users/{uid}
        opt Role is Alumni
            Server->>DB: Index into /alumni/{id}
        end
        Server->>Email: sendApprovalEmail(userData)
        Server-->>Client: 200 OK (Approved)
        Client-->>Admin: Show Success Toast
        Email-->>User: Deliver Acceptance & Welcome Email
    else Branch B: Administrator Rejects
        Admin->>Client: Click "Reject"
        Client->>Server: PATCH /api/registration-requests/{id}/status ("rejected")
        Server->>DB: Delete /registration_requests/{id}
        Server-->>Client: 200 OK (Rejected)
        Client-->>Admin: Show Rejection Notice
    end
    end

    %% Post-Approval Login
    rect rgb(236, 253, 245)
    Note over User, Client: 4. Post-Approval Sign In
    User->>Client: Sign In with approved credentials
    Client->>Server: POST /api/auth/login
    Server->>DB: Lookup /users/{uid} (active found)
    Server-->>Client: 200 OK (Session Token + User Profile)
    Client->>Client: Set AuthContext & Theme
    Client-->>User: Redirect to Role Dashboard (/home)
    end
```

---

## 6. Implementation Reality vs. Planned Behavior Analysis

### 6.1 Confirmed Implementation (Verified in Code)
1. **Staging Queue Architecture**: Registrations are explicitly intercepted into `/registration_requests` rather than directly entering Firebase Auth active users.
2. **Gatekeeping Logic**: `POST /api/auth/login` checks both `/users` and `/registration_requests` to distinguish between bad credentials (`401`) and pending accounts (`403 isPending: true`).
3. **Atomic Activation on Approval**: Approving a candidate atomically removes the request document from the queue, creates an active user profile in `/users/{uid}`, mirrors alumni entries in `/alumni`, and dispatches an HTML welcome email.
4. **Immediate Deletion on Rejection**: Rejection purges the request document from the queue to prevent database bloat.

### 6.2 Missing Evidence / Planned Extensions
1. **Pre-Approval Email Link Verification**: In the current codebase, email verification occurs via notification email dispatch after admin approval; direct client-side Firebase Auth email link verification (`sendEmailVerification()`) prior to staging is a planned extension.
2. **Formal Rejection Email Template**: While approval triggers `sendApprovalEmail()`, rejection currently purges the database record without an automated rejection reason email.
