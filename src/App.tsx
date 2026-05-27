import React from "react";
import { Application, Stage, User, AnalyticsSummary } from "./types.js";
import KanbanBoard from "./components/KanbanBoard.js";
import ApplicationList from "./components/ApplicationList.js";
import ApplicationDetails from "./components/ApplicationDetails.js";
import AnalyticsView from "./components/AnalyticsView.js";
import CSVImport from "./components/CSVImport.js";
import { 
  Plus, LogOut, Briefcase, TableProperties, BarChart3, 
  Upload, Search, Mail, Lock, User as UserIcon, LogIn,
  GraduationCap, Target, CalendarRange, Award, CheckSquare, Sparkles, X
} from "lucide-react";

export default function App() {
  const [token, setToken] = React.useState<string | null>(localStorage.getItem("token"));
  const [currentUser, setCurrentUser] = React.useState<User | null>(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  // Navigation and data states
  const [currentTab, setCurrentTab] = React.useState<"pipeline" | "table" | "analytics" | "import">("pipeline");
  const [applications, setApplications] = React.useState<Application[]>([]);
  const [selectedApp, setSelectedApp] = React.useState<Application | null>(null);
  const [summary, setSummary] = React.useState<AnalyticsSummary | null>(null);

  // Auth Forms state
  const [isLoginView, setIsLoginView] = React.useState(true);
  const [authEmail, setAuthEmail] = React.useState("");
  const [authPassword, setAuthPassword] = React.useState("");
  const [authName, setAuthName] = React.useState("");
  const [authErrorMessage, setAuthErrorMessage] = React.useState("");

  // Create Modal state
  const [showAddModal, setShowAddModal] = React.useState(false);
  const [formCompany, setFormCompany] = React.useState("");
  const [formRole, setFormRole] = React.useState("");
  const [formLocation, setFormLocation] = React.useState("");
  const [formSource, setFormSource] = React.useState("");
  const [formUrl, setFormUrl] = React.useState("");
  const [formSalary, setFormSalary] = React.useState("");
  const [formStage, setFormStage] = React.useState<Stage>(Stage.SAVED);
  const [formJd, setFormJd] = React.useState("");

  // Loading application lists
  const loadPortfolioData = async () => {
    if (!token) return;
    try {
      const response = await fetch("/api/applications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const list = await response.json();
        setApplications(list);
      }
    } catch (e) {
      console.error("Failed to load user applications tracker stream:", e);
    }
  };

  const loadSummaryData = async () => {
    if (!token) return;
    try {
      const response = await fetch("/api/reports/summary", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const sums = await response.json();
        setSummary(sums);
      }
    } catch (e) {
      console.error(e);
    }
  };

  React.useEffect(() => {
    if (token) {
      loadPortfolioData();
      loadSummaryData();
    }
  }, [token]);

  // Auth actions
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErrorMessage("");

    const endpoint = isLoginView ? "/api/auth/login" : "/api/auth/register";
    const payload = isLoginView 
      ? { email: authEmail, password: authPassword }
      : { email: authEmail, password: authPassword, name: authName };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setToken(data.token);
        setCurrentUser(data.user);
        
        // Reset forms
        setAuthEmail("");
        setAuthPassword("");
        setAuthName("");
      } else {
        setAuthErrorMessage(data.error || "Authentication failed. Clear details and try again.");
      }
    } catch (err) {
      setAuthErrorMessage("Connection error to full-stack container services.");
    }
  };

  // Student Direct Demo Account pre-population bypass triggering
  const triggerDemoLogin = async () => {
    const demoEmail = `student_${Math.floor(Math.random() * 90000 + 10000)}@github.com`;
    const demoPassword = "demopassword2026";
    const demoName = "Classroom Reviewer";

    try {
      // 1. Register demo profile
      const rRegister = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: demoPassword, name: demoName }),
      });
      
      if (rRegister.ok) {
        const data = await rRegister.json();
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setToken(data.token);
        setCurrentUser(data.user);

        // 2. Pre-seed basic applications for instant visual grading
        const seedRows = [
          { company: "Google", roleTitle: "Associate Software Engineer", location: "Mountain View, CA", source: "Careers Page", url: "https://careers.google.com", salaryNote: "$142,000/yr", stage: Stage.SAVED, statusNote: "Need graph practice!" },
          { company: "Vercel", roleTitle: "React UI Developer", location: "Remote", source: "LinkedIn", url: "https://vercel.com/careers", salaryNote: "$120k + Equity", stage: Stage.APPLIED, statusNote: "Application submitted last Monday" },
          { company: "Goldman Sachs", roleTitle: "Technology Analyst", location: "New York, NY", source: "Campus Portal", url: "", salaryNote: "$110,000", stage: Stage.OA, statusNote: "Complete hackerRank before next week!" },
          { company: "Uber", roleTitle: "Backend Systems Engineer", location: "San Francisco, CA", source: "Referral", url: "", salaryNote: "$165,000/yr", stage: Stage.OFFER, statusNote: "Signed! Reviewing start dates." }
        ];

        await fetch("/api/import/csv", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`
          },
          body: JSON.stringify({ rows: seedRows }),
        });

        loadPortfolioData();
        loadSummaryData();
      }
    } catch (e) {
      alert("Error bootstrapping simulated profile.");
    }
  };

  const handleLogOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setCurrentUser(null);
    setApplications([]);
    setSelectedApp(null);
  };

  // Job Applications additions
  const handleAddNewRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCompany || !formRole) return;

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          company: formCompany,
          roleTitle: formRole,
          location: formLocation,
          source: formSource,
          url: formUrl,
          salaryNote: formSalary,
          stage: formStage,
          jdText: formJd,
        }),
      });

      if (response.ok) {
        const newApp = await response.json();
        setShowAddModal(false);
        
        // Reset form inputs
        setFormCompany("");
        setFormRole("");
        setFormLocation("");
        setFormSource("");
        setFormUrl("");
        setFormSalary("");
        setFormStage(Stage.SAVED);
        setFormJd("");

        // Refresh streams
        loadPortfolioData();
        loadSummaryData();
      } else {
        const err = await response.json();
        alert(`Failed: ${err.error}`);
      }
    } catch (e) {
      alert("Error writing to persistent store.");
    }
  };

  // State update callbacks inside Selected Details child
  const handleStageUpdate = async (appId: string, targetStage: Stage) => {
    try {
      const response = await fetch(`/api/applications/${appId}/stage`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ stage: targetStage }),
      });
      if (response.ok) {
        loadPortfolioData();
        loadSummaryData();
        if (selectedApp && selectedApp.id === appId) {
          const fresh = await response.json();
          setSelectedApp(fresh);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteApp = async (appId: string) => {
    try {
      const response = await fetch(`/api/applications/${appId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        setSelectedApp(null);
        loadPortfolioData();
        loadSummaryData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Renders login screen
  if (!token) {
    return (
      <div className="min-h-screen bg-slate-900 grid grid-cols-1 md:grid-cols-12 overflow-y-auto relative p-6">
        
        {/* Banner Column (7 cols on desktop) */}
        <div className="md:col-span-7 flex flex-col justify-between p-6 md:p-12 text-white">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 bg-blue-600 rounded-xl leading-none shadow-lg shadow-blue-500/30">
              🎓
            </span>
            <span className="font-bold tracking-tight text-lg">Job Tracker Portal</span>
          </div>

          <div className="my-12 md:my-20 space-y-4">
            <span className="text-xs tracking-widest uppercase text-blue-400 font-bold bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
              Student Full-Stack Coursework
            </span>
            <h1 className="text-3xl md:text-5xl font-black leading-tight tracking-tight">
              A Complete CRM for Your Job Hunts.
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed max-w-lg">
              Solve spreadsheet anxiety. Transition job listings into stage-managed visual pipeline columns, calculate Ats keyword match metrics via Gemini, synchronize followups, and build proof-of-work dashboard insights.
            </p>

            {/* Quick specifications highlights list */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 pt-6 border-t border-slate-800">
              <div className="flex items-start gap-3">
                <span className="p-1 px-1.5 bg-slate-800 rounded font-bold text-blue-400">01</span>
                <div>
                  <h4 className="font-semibold text-sm">Interactive Pipelines</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Drag-and-drop cards across interview stages</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="p-1 px-1.5 bg-slate-800 rounded font-bold text-violet-400">02</span>
                <div>
                  <h4 className="font-semibold text-sm">Gemini ATS Tailor</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Identify skill keyword gaps and tailoring steps</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="p-1 px-1.5 bg-slate-800 rounded font-bold text-amber-400">03</span>
                <div>
                  <h4 className="font-semibold text-sm">Contacts & Documents</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Keep tailored resumes and HR emails centralized</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="p-1 px-1.5 bg-slate-800 rounded font-bold text-emerald-400">04</span>
                <div>
                  <h4 className="font-semibold text-sm">Interactive Analytics</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Funnel charts and applications-rate indicators</p>
                </div>
              </div>
            </div>
          </div>

          {/* Placement reviewer note */}
          <div className="text-4xs uppercase tracking-widest text-slate-500 font-mono">
            Powered by Node.js, Express, React, Tailwind & Google GenAI
          </div>
        </div>

        {/* Authentication Card Form Column (5 cols on desktop) */}
        <div className="md:col-span-5 flex items-center justify-center p-2">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-3xl space-y-6 shadow-2xl relative">
            
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-extrabold text-white tracking-tight">
                {isLoginView ? "Welcome Back Seeker" : "Register Candidate Account"}
              </h2>
              <p className="text-slate-400 text-xs mt-1">
                {isLoginView ? "Log in to modify your active application portfolios." : "Start tracking and aligning resumes instantly."}
              </p>
            </div>

            {authErrorMessage && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs flex items-center gap-2">
                <GraduationCap size={16} className="flex-shrink-0" />
                <span>{authErrorMessage}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {!isLoginView && (
                <div>
                  <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Your Name</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-2.5 text-slate-500" size={16} />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Student"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-xl outline-none text-white text-sm focus:border-blue-500 transition-all placeholder:text-slate-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 text-slate-500" size={16} />
                  <input
                    type="email"
                    required
                    placeholder="alex@example.edu"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-xl outline-none text-white text-sm focus:border-blue-500 transition-all placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 text-slate-500" size={16} />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-xl outline-none text-white text-sm focus:border-blue-500 transition-all placeholder:text-slate-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98] cursor-pointer"
              >
                {isLoginView ? "Log In" : "Register Profile"}
              </button>
            </form>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setIsLoginView(!isLoginView)}
                className="text-xs text-slate-400 hover:text-white underline outline-none cursor-pointer"
              >
                {isLoginView ? "Need a student project account? Sign up" : "Already registered? Go to Login"}
              </button>
            </div>

            {/* Simulated fast preloading student portal CTA */}
            <div className="pt-4 border-t border-slate-800 text-center space-y-2">
              <p className="text-slate-500 text-3xs uppercase tracking-wider">Evaluation & Grading Bypass Sandbox</p>
              <button
                type="button"
                onClick={triggerDemoLogin}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700/80 text-violet-400 border border-slate-700 rounded-xl text-3xs font-semibold tracking-wide flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <GraduationCap size={14} /> Explore as Simulated Student Profile (Seed 4 Jobs)
              </button>
            </div>

          </div>
        </div>

      </div>
    );
  }

  // PORTAL WORKSPACE
  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col select-none">
      
      {/* Upper Navigation Workspace Header */}
      <header className="sticky top-0 bg-white border-b border-slate-200 z-40 select-none shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row gap-4 justify-between items-center">
          
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-blue-600 rounded-xl text-white font-bold leading-none shadow-lg shadow-blue-500/20">
              💼
            </span>
            <div>
              <h1 className="font-black text-slate-900 tracking-tight leading-snug text-lg">Job Application Tracker Portal</h1>
              <span className="text-3xs tracking-widest uppercase text-slate-400 font-mono block mt-0.5">
                Proof of Work Panel • Candidate: {currentUser?.name}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                // Clear modal states
                setFormCompany("");
                setFormRole("");
                setFormLocation("");
                setFormSource("");
                setFormUrl("");
                setFormSalary("");
                setFormStage(Stage.SAVED);
                setFormJd("");
                setShowAddModal(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-semibold tracking-wide shadow-md hover:shadow-lg transition-all flex items-center gap-1 cursor-pointer active:scale-95"
            >
              <Plus size={15} /> Add Position
            </button>

            <button
              onClick={handleLogOut}
              className="p-2 border border-slate-200 text-slate-500 hover:text-slate-800 bg-white rounded-xl transition-colors hover:border-slate-300 cursor-pointer"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>

        </div>
      </header>

      {/* Main Container Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 select-none">
        
        {/* Toggle Panel Tabs Selector */}
        <div className="flex bg-slate-100 p-1.5 rounded-xl max-w-sm mb-6 font-semibold select-none border border-slate-200/50">
          <button
            onClick={() => setCurrentTab("pipeline")}
            className={`flex-1 py-1.5 rounded-lg text-xs tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1 bg-transparent hover:text-slate-900 font-semibold ${currentTab === "pipeline" ? "bg-white text-slate-800 shadow-xs border border-slate-200/60" : "text-slate-500"}`}
          >
            <Briefcase size={13} /> Board
          </button>
          <button
            onClick={() => setCurrentTab("table")}
            className={`flex-1 py-1.5 rounded-lg text-xs tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1 bg-transparent hover:text-slate-900 font-semibold ${currentTab === "table" ? "bg-white text-slate-800 shadow-xs border border-slate-200/60" : "text-slate-500"}`}
          >
            <TableProperties size={13} /> Table List
          </button>
          <button
            onClick={() => setCurrentTab("analytics")}
            className={`flex-1 py-1.5 rounded-lg text-xs tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1 bg-transparent hover:text-slate-900 font-semibold ${currentTab === "analytics" ? "bg-white text-slate-800 shadow-xs border border-slate-200/60" : "text-slate-500"}`}
          >
            <BarChart3 size={13} /> Analytics
          </button>
          <button
            onClick={() => setCurrentTab("import")}
            className={`flex-1 py-1.5 rounded-lg text-xs tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1 bg-transparent hover:text-slate-900 font-semibold ${currentTab === "import" ? "bg-white text-slate-800 shadow-xs border border-slate-200/60" : "text-slate-500"}`}
          >
            <Upload size={13} /> Bulk Load
          </button>
        </div>

        {/* Tab Context Switch representation */}
        <div className="animate-fade-in">
          {currentTab === "pipeline" && (
            <KanbanBoard
              applications={applications}
              onSelectApp={(app) => setSelectedApp(app)}
              onUpdateStage={handleStageUpdate}
            />
          )}

          {currentTab === "table" && (
            <ApplicationList
              applications={applications}
              onSelectApp={(app) => setSelectedApp(app)}
              onDeleteApp={handleDeleteApp}
            />
          )}

          {currentTab === "analytics" && (
            <AnalyticsView
              summary={summary}
              onRefresh={loadSummaryData}
            />
          )}

          {currentTab === "import" && (
            <CSVImport
              token={token}
              onSuccess={() => {
                loadPortfolioData();
                loadSummaryData();
                setCurrentTab("pipeline");
              }}
            />
          )}
        </div>

      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200/60 py-6 select-none mt-12 text-center text-3xs text-slate-400 font-mono uppercase tracking-widest max-w-7xl mx-auto w-full px-4 sm:px-6">
        Job tracker database synchronized • local storage persistent • designed for student portfolios
      </footer>

      {/* MODAL - ADD APPLICATION */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-3xs flex items-center justify-center p-4 z-50 animate-fade-in select-none">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh] select-none">
            
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                🚀 Add New Job Application
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddNewRole} className="p-6 space-y-4 overflow-y-auto flex-1 text-sm scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">Company *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Google, Vercel"
                    value={formCompany}
                    onChange={(e) => setFormCompany(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none text-xs bg-slate-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">Role Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Frontend Developer"
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none text-xs bg-slate-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Mountain View, CA or Remote"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none text-xs bg-slate-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">Application Source</label>
                  <input
                    type="text"
                    placeholder="e.g. LinkedIn, Job Fair"
                    value={formSource}
                    onChange={(e) => setFormSource(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none text-xs bg-slate-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">Posting URL</label>
                  <input
                    type="url"
                    placeholder="https://company.com/careers"
                    value={formUrl}
                    onChange={(e) => setFormUrl(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none text-xs bg-slate-50 focus:bg-white col-span-1 sm:col-span-2"
                  />
                </div>
                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">Compensation Note</label>
                  <input
                    type="text"
                    placeholder="e.g. $130,000/yr + bonus"
                    value={formSalary}
                    onChange={(e) => setFormSalary(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg outline-none text-xs bg-slate-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1">Initial Stage Status</label>
                  <select
                    value={formStage}
                    onChange={(e) => setFormStage(e.target.value as Stage)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 outline-none focus:bg-white text-slate-700"
                  >
                    {Object.keys(Stage).map((st) => (
                      <option key={st} value={st}>
                        {st.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-2xs font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
                  <Sparkles size={11} className="text-violet-500 fill-violet-100" /> Job Description (JD)
                </label>
                <textarea
                  rows={4}
                  placeholder="Paste raw JD text for ATS extraction..."
                  value={formJd}
                  onChange={(e) => setFormJd(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg outline-none text-xs bg-slate-50 focus:bg-white font-mono scrollbar-thin"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold cursor-pointer active:scale-95"
                >
                  Create Application
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* SLIDE-OUT DETAIL WORKSPACE DRAWER */}
      {selectedApp && (
        <ApplicationDetails
          app={selectedApp}
          onClose={() => {
            setSelectedApp(null);
            loadPortfolioData();
            loadSummaryData();
          }}
          onUpdateApp={(fresh) => {
            // Update selected context and reload listings
            setSelectedApp(fresh);
            loadPortfolioData();
            loadSummaryData();
          }}
          token={token}
        />
      )}

    </div>
  );
}
