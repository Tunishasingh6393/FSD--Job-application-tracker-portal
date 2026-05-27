# Job Application Tracker Portal 💼

Welcome to the **Job Application Tracker Portal** – a robust, industry-grade, full-stack CRM application designed specifically for active job seekers, graduates, college placement departments, and recruiters to organize, analyze, progress, and optimize candidates' professional career searches.

This repository serves as a showcase **Proof of Work** for full-stack software development roles on GitHub (covering Frontend separation, Backend controllers, JWT custom verification rules, and Google Gemini GenAI service state machines).

---

## 📈 SYSTEM VISUALIZATION BOARDS (MOCKUPS)

### 1. The Interactive Kanban Pipeline Lane Grid
```text
+-------------------+  +-------------------+  +-------------------+  +-------------------+
|    SAVED (3)      |  |   APPLIED (1)     |  |   INTERVIEW (2)   |  |   OFFERS (1)      |
+-------------------+  +-------------------+  +-------------------+  +-------------------+
| [Vercel] UI Dev   |  | [Google] Associate|  | [Stripe] FullStack|  | [Uber] Systems Eng|
| $120k • 2 tasks   |  | $142k • 1 task    |  | $135k • 4 tasks   |  | $165k • Completed |
| (Drag ⬇ to Apply) |  | [ATS: 84%]        |  | [ATS: 76%]        |  | ⭐ Accepted 🎉    |
+-------------------+  +-------------------+  +-------------------+  +-------------------+
```

### 2. Live Conversion Pipeline & Funnel Progression
```text
Saved Roles : [██████████████████████████████] (12)
Applied     : [██████████████████████] (9) -> 75%
Screens-HR  : [████████████████] (6) --------- -> 50%
Tech Rounds : [████████] (3) ----------------- -> 25%
Offers Recd : [████] (2) --------------------- -> 16%
```

### 3. Weekly Momentum Activity Velocity Tracker (8-Week Highs)
```text
Week of Apr 12: █ (1)
Week of Apr 26: ████ (4)
Week of May 10: █████████ (9) [High Activity Cycle]
Week of May 24: ██████ (6)
```

---

## 📂 HIGH-LEVEL REPOSITORY DIRECTORY LAYOUT

This project is meticulously partitioned to enforce a complete separation of concerns. This structure represents a highly polished, production-ready MERN/NERT (Node-Express-React-TypeScript) architecture:

```text
Job-Application-Tracker-Portal/
│
├── client/                     # FRONTEND SPA (Vite + React 19)
│   ├── src/
│   │   ├── components/         # Independent Modular Visualizer Widgets
│   │   │   ├── KanbanBoard.tsx # Dynamic board lanes tracking card positions
│   │   │   ├── ApplicationList.tsx # Searchable and status-filterable row indexes
│   │   │   ├── ApplicationDetails.tsx # Sliding panel for tasks & contact edits
│   │   │   ├── JDAnalyzer.tsx  # Gemini powered keyword checker & match score card
│   │   │   ├── AnalyticsView.tsx # Horizontal conversion funnel & weekly momentum
│   │   │   └── CSVImport.tsx   # Spreadsheet array uploader template parser
│   │   ├── types.ts            // Reusable Enums and Data Models
│   │   ├── App.tsx             // Global Application structure, tabs, authentication feeds
│   │   ├── main.tsx            // Bundle mounter and virtual node initializer
│   │   └── index.css           // Tailwinds variables, fonts & slick keyframes
│   ├── index.html              # Main index client-side entry hook
│   └── package.json            # Client dependencies (Vite, Tailwind, Lucide React)
│
├── server/                     # BACKEND API (Node + Express Custom Router)
│   ├── config/
│   │   └── database.ts         # JSON-backed robust persistence file-system sync
│   ├── controllers/
│   │   ├── authController.ts   # Secure register protocols & custom Bearer logs
│   │   ├── appController.ts    # Complete CRUD, attachment transfers & nested tables
│   │   └── reportController.ts # Conversions & historical weekly activity aggregates
│   ├── middleware/
│   │   └── authMiddleware.ts   # Intercepts cryptographically signed JWT header keys
│   ├── models/
│   │   └── schemas.ts          # Static request constraints validation boundaries
│   ├── routes/
│   │   ├── authRoutes.ts       # Maps `/api/auth/*` requests
│   │   └── appRoutes.ts        # Maps `/api/applications/*` requests
│   ├── geminiService.ts        # Google `@google/genai` API SDK custom parser
│   ├── server.ts               # Production custom microservice express engine
│   └── package.json            # Dev server compilers (TypeScript runner environment)
│
├── docs/
│   └── SYSTEM_GUIDE.md         # Extreme systems integration spec documentations
├── README.md                   # Repository Overview (This File)
└── .gitignore                  # File/Folder sync omissions list
```

### Folder Explanations & Responsibility Matrix

*   **📂 `/client/` (Frontend Tier)**: Holds standard assets and single page client modules. All network fetches are directed to relative proxy URLs (`/api/*`) keeping keys safely hidden on the host. Include responsive desktop-first grids built with Tailwind utility parameters.
*   **📂 `/client/src/components/`**: Houses self-contained user widgets. These do not depend on global storage, simplifying layout changes and visual audits.
*   **📂 `/server/` (Backend Tier)**: Directs the REST API and resource orchestration under Express JS. Strict separation keeps endpoints isolated from persistent structures.
*   **📂 `/server/routes/`**: Handles path validation, grouping URIs into organized namespaces, and enforces state checks like checking session headers before continuing.
*   **📂 `/server/controllers/`**: Isolates application behaviors, mapping user credentials and form payloads, ensuring clean and debuggable request parameters.
*   **📂 `/server/middleware/`**: Enforces strict security rules. Restricts database operations to authenticated sessions by verifying the custom signed JWT tokens.
*   **📂 `/server/config/`**: Holds configuration models and direct interfaces to physical stores (JSON file bridge can swap instantly with MongoDB or SQL via Prisma).

---

## 🔑 REST API ROUTING GUIDE

Our system uses stateless REST endpoints with custom-designed token headers for complete end-user session tracking:

| Method | Endpoint | Description | Headers Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Secure a new seeker profile in persistent database | None |
| `POST` | `/api/auth/login` | Return signed SHA-256 JWT string upon credentials verification | None |
| `GET` | `/api/applications` | Dynamic seeker-scoped application card index list | `Authorization: Bearer <JWT>` |
| `POST` | `/api/applications` | Create a new application tracking lane card | `Authorization: Bearer <JWT>` |
| `PUT` | `/api/applications/:id` | Modify card description parameters (location, salary, URL, etc.) | `Authorization: Bearer <JWT>` |
| `PATCH` | `/api/applications/:id/stage`| Fast-toggle column lane assignments via board drag action | `Authorization: Bearer <JWT>` |
| `POST` | `/api/applications/:id/tasks` | Create dynamic calendar events and follow-up checklists | `Authorization: Bearer <JWT>` |
| `POST` | `/api/applications/:id/contacts`| Append recruiter cards (title, office email, note logs) | `Authorization: Bearer <JWT>` |
| `POST` | `/api/applications/:id/docs` | Upload base64 encoded document attachments (PDF, DOCX) | `Authorization: Bearer <JWT>` |
| `POST` | `/api/applications/:id/analyze`| Connect Gemini AI to parse JD, highlight keywords, check score | `Authorization: Bearer <JWT>` |
| `GET` | `/api/reports/summary` | Query database funnel arrays to return stats and velocity lists | `Authorization: Bearer <JWT>` |

---

## 🛠️ LOCAL CONFIGURATION AND INSTALLATION

### System Pre-requisites
- Ensure **Node.js (v18 or v20)** and **npm** are installed.

### Step 1: Clone & Configure Environmental secrets
Duplicate the directory and create a **`.env`** file at the root:
```env
# Server orchestration values (Server Directory)
JWT_SECRET="classroom-evaluation-bypass-authorization-jwt"
GEMINI_API_KEY="AIzaSy...your-actual-google-gemini-key"
NODE_ENV="development"
```

### Step 2: Establish Backend microservice
```bash
cd server
npm install
npm run dev
```
The Server boots on **`http://localhost:3000`** proxying custom static builds.

### Step 3: Establish Client Single Page application
```bash
cd ../client
npm install
npm run dev
```

---

## 🎓 SWE COURSEWORK PRESENTATION (INTERVIEW PREP)

Be prepared to explain your system to recruiters using these concise, impactful talking points:

### 1. "Explain your application's architecture."
> **Answer**: I structured the Job Tracker as a **decoupled Client-Server MERN-style application in 100% TypeScript**. The React frontend communicates with an Express API back-end using stateless REST endpoints. Users are authenticated via secure, cryptographically signed Bearer JWT strings. For data, rather than adding complex docker or database infrastructure, I built a zero-dependency local JSON file adapter that isolates user data and holds nested models (e.g. nested lists for contacts, documents, and schedules) using standard referential indexes. The backend integrates with the **Google `@google/genai` SDK** to run resume keyword checks and map job description specifications to the student's candidate profile automatically.

### 2. "How did you optimize files transfers without S3 bucket hosting?"
> **Answer**: To keep this project completely self-contained and easy to review without third-party cloud costs, I developed a lightweight **Base64 binary encoding stream**. The browser reads uploaded documents (like custom PDF resumes) as Base64 text streams. This string is transferred inside standard REST JSON packets and saved securely in the database. When the user requests to download, the Express backend decodes the text block back into raw document bytes, sends attachment header indicators, and pushes the file directly through the response stream to the user's browser for instant download.

---
*Maintained by Academic Full-Stack Engineering Showcase. Give us a ⭐ if this layout helped you structure your repository!*
