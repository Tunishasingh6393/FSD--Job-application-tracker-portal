# Job Application Tracker Portal - Systems & Architectural Guide 🎓

This technical document details the engineering specifications, database normalization, session patterns, and Gemini API integration vectors of the Job Application Tracker CRM.

---

## 1. Directory Structure Specifications

Our system adheres strictly to the classic decoupled Model-View-Controller (MVC) server layout and decoupled SPA client configuration:

```
Job-Application-Tracker-Portal/
├── client/                      # CLIENT SPA (Vite + React)
│   ├── src/                     # Core React logic
│   │   ├── components/          # Reusable visualization panels
│   │   ├── pages/               # Views (Login pages, Dashboard pages)
│   │   └── types.ts             # Static metadata type-defs
│   ├── index.html               # Main DOM anchor
│   └── package.json             # Dev compile tooling (Vite, PostCSS)
│
├── server/                      # SERVER REST API (Node + Express)
│   ├── config/                  # Environmental files and Database bridges
│   ├── controllers/             # Action route controllers
│   ├── isomorphics/             # Request-Response definitions
│   ├── middleware/              # Cryptographic session verification
│   ├── models/                  # File-based database structures
│   ├── routes/                  # Express HTTP routers
│   └── package.json             # Runtime compilers (TypeScript execution env)
│
├── docs/                        # Architectural Diagrams & Schemas
└── README.md                    # Core Showcase Documentation
```

### Folder Breakdown

#### 📂 `/client/src/components/`
Contains modular visual UI widgets designed for high performance and clean isolation:
- `KanbanBoard.tsx`: Handles column lanes dynamically, tracking app transition states using inline list sorting.
- `ApplicationList.tsx`: Rich search indexing, matching rows across categories.
- `JDAnalyzer.tsx`: Orchestrates the keyword alignment triggers, streaming feedback instantly.
- `AnalyticsView.tsx`: Displays Conversion pipelines, response percentages, and 8-week activity trend bars.

#### 📂 `/client/src/pages/`
Defines key pages of the visual workspace separating authenticated layout containers from anonymous splash/onboarding login frames.

#### 📂 `/server/config/`
Houses central variables and database filesystem connectors. Restricts environment leaks by enforcing strict validation scopes on boot.

#### 📂 `/server/models/`
Defines data Schemas and interfaces. Simulates document queries, supporting index joins and deep updates of nested arrays (e.g., Tasks, Contacts, Documents) atomically.

#### 📂 `/server/controllers/`
Captures Express endpoint actions, decoupling underlying database operations from transport request formats. Houses `AuthController`, `ApplicationController`, and `ReportController`.

#### 📂 `/server/routes/`
Declares the URI request route map, proxying endpoints to respective controllers after enforcing respective middlewares.

#### 📂 `/server/middleware/`
Houses cryptographic utility hooks. Intercepts authorization headers to decode and sign standard JWT tokens securely using HMAC-SHA256 protocols.

---

## 2. Model & Database Schema Specifications

```js
// Application Entity Representation
{
  id: string;              // Primary Key UUID
  userId: string;          // Foreign Key User ID
  company: string;         // Company indexing
  roleTitle: string;       // Role Title
  location: string;        // Local/Hybrid/Remote
  source: string;          // Referral/LinkedIn/Fair
  url: string;             // Anchor Job posting URL
  salaryNote: string;      // Compensation Note
  stage: "SAVED" | "APPLIED" | "OA" | "SCREEN" | "TECH" | "HM" | "OFFER" | "ACCEPTED" | "REJECT";
  statusNote: string;      // Sticky status feedback text
  jdText: string;          // Full text Job description (used in AI ATS check)
  skills: Array<string>;   // Auto-extracted keywords list (via Gemini API)
  matchScore?: number;     // Alignment match metric calculated via semantic overlap
  resumeFeedback?: string; // Markdown recommendations generated via Gemini prompt
  createdAt: string;       // Timestamp
  updatedAt: string;       // Timestamp
  tasks: Array<Task>;      // Internal checklist items
  contacts: Array<Contact>;// Associated recruitment focal points
  notes: Array<Note>;      // Raw comments and discussion transcripts
  documents: Array<Doc>;   // Base64 file stores for offline caching
}
```

---

## 3. Gemini Prompt Engineering Specs

Our backend contacts `Google GenAI` using structured, system-role conditioned prompts:

```text
You are an expert technical recruiter and ATS (Applicant Tracking System) keyword scanner.
Analyze the provided Job Description against the optional Resume experience text.
Determine:
1. An array of up to 15 core technical keywords, certifications, framework terminology, or skills requested in the Job Description.
2. A match compatibility score from 0% to 100%. If no resume is pasted, assume the match score is based solely on a standard missing parameters baseline (or return 0% mapping).
3. Strategic, actionable recommendations (written in bulleted paragraphs) detailing exactly which skills are missing and how to tailor the resume.
```

---

## 4. Production Checklist

To transition this proof-of-work project to PostgreSQL or MongoDB:
1. Replace `/server/config/database.ts` with a **Prisma Client** module.
2. Replace local file reading methods inside Controllers with async `prisma.application.findMany()` invocations.
3. Migrate the local `.env` setup to read secure variables from AWS Secrets Manager or Cloud Run Environment variables.
