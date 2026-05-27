import React from "react";
import { Application, Stage, Task, Contact, Note, Document } from "../types.js";
import { 
  X, Briefcase, Calendar, MapPin, Link as LinkIcon, DollarSign, 
  ListTodo, UserCheck, MessageSquare, FileText, CheckCircle2, Circle, 
  Trash2, Plus, Sparkles, AlertCircle, Download, FileCode 
} from "lucide-react";
import JDAnalyzer from "./JDAnalyzer.js";

interface DetailsProps {
  app: Application;
  onClose: () => void;
  onUpdateApp: (updated: Application) => void;
  token: string;
}

export default function ApplicationDetails({ app, onClose, onUpdateApp, token }: DetailsProps) {
  const [activeTab, setActiveTab] = React.useState<"overview" | "tasks" | "contacts" | "notes" | "documents" | "tailor">("overview");

  // Fields state for edits
  const [editedCompany, setEditedCompany] = React.useState(app.company);
  const [editedRole, setEditedRole] = React.useState(app.roleTitle);
  const [editedLocation, setEditedLocation] = React.useState(app.location || "");
  const [editedSource, setEditedSource] = React.useState(app.source || "");
  const [editedUrl, setEditedUrl] = React.useState(app.url || "");
  const [editedSalary, setEditedSalary] = React.useState(app.salaryNote || "");
  const [editedStage, setEditedStage] = React.useState<Stage>(app.stage);
  const [editedJd, setEditedJd] = React.useState(app.jdText || "");
  const [isSaving, setIsSaving] = React.useState(false);

  // New item inputs
  const [newTaskTitle, setNewTaskTitle] = React.useState("");
  const [newTaskDue, setNewTaskDue] = React.useState("");
  
  const [newContactName, setNewContactName] = React.useState("");
  const [newContactEmail, setNewContactEmail] = React.useState("");
  const [newContactTitle, setNewContactTitle] = React.useState("");
  const [newContactNotes, setNewContactNotes] = React.useState("");

  const [newNoteContent, setNewNoteContent] = React.useState("");

  // Sync state if application prop shifts
  React.useEffect(() => {
    setEditedCompany(app.company);
    setEditedRole(app.roleTitle);
    setEditedLocation(app.location || "");
    setEditedSource(app.source || "");
    setEditedUrl(app.url || "");
    setEditedSalary(app.salaryNote || "");
    setEditedStage(app.stage);
    setEditedJd(app.jdText || "");
  }, [app]);

  // Main CRUD modifications helper
  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      const response = await fetch(`/api/applications/${app.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          company: editedCompany,
          roleTitle: editedRole,
          location: editedLocation,
          source: editedSource,
          url: editedUrl,
          salaryNote: editedSalary,
          stage: editedStage,
          jdText: editedJd,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        onUpdateApp(data);
        alert("Changes saved successfully!");
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.error}`);
      }
    } catch (e) {
      alert("Uh oh! Failed to save your modifications.");
    } finally {
      setIsSaving(false);
    }
  };

  // Stage changes instantly
  const handleStageChange = async (newStage: Stage) => {
    setEditedStage(newStage);
    try {
      const response = await fetch(`/api/applications/${app.id}/stage`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ stage: newStage }),
      });
      if (response.ok) {
        const data = await response.json();
        onUpdateApp(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Task creators & togglers
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle || !newTaskDue) return;

    try {
      const response = await fetch(`/api/applications/${app.id}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: newTaskTitle, dueAt: newTaskDue }),
      });
      if (response.ok) {
        const data = await response.json();
        onUpdateApp(data);
        setNewTaskTitle("");
        setNewTaskDue("");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleTask = async (taskId: string, isDone: boolean) => {
    try {
      const response = await fetch(`/api/applications/${app.id}/tasks/${taskId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ done: !isDone }),
      });
      if (response.ok) {
        const data = await response.json();
        onUpdateApp(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      const response = await fetch(`/api/applications/${app.id}/tasks/${taskId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        onUpdateApp(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Contact additions
  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName) return;

    try {
      const response = await fetch(`/api/applications/${app.id}/contacts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newContactName,
          email: newContactEmail,
          title: newContactTitle,
          notes: newContactNotes,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        onUpdateApp(data);
        setNewContactName("");
        setNewContactEmail("");
        setNewContactTitle("");
        setNewContactNotes("");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteContact = async (contactId: string) => {
    try {
      const response = await fetch(`/api/applications/${app.id}/contacts/${contactId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        onUpdateApp(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Notes addition
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;

    try {
      const response = await fetch(`/api/applications/${app.id}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: newNoteContent }),
      });
      if (response.ok) {
        const data = await response.json();
        onUpdateApp(data);
        setNewNoteContent("");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      const response = await fetch(`/api/applications/${app.id}/notes/${noteId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        onUpdateApp(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // File binary base64 conversion and submission
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const kind = file.name.endsWith(".pdf") ? "resume" : "cover";
    const filename = file.name;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Str = reader.result?.toString().split(",")[1];
      if (!base64Str) return;

      try {
        const response = await fetch(`/api/applications/${app.id}/docs`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            kind,
            filename,
            contentBase64: base64Str,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          onUpdateApp(data);
          alert("File uploaded successfully into local secure sandboxed DB! You can download it below.");
        }
      } catch (err) {
        alert("File parsing failed.");
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-end z-50 animate-fade-in select-none">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col animate-slide-in select-none">
        
        {/* Header Block */}
        <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex gap-3 items-center">
            <span className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Briefcase size={22} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-900 text-lg leading-snug">{app.roleTitle}</h2>
              <p className="text-slate-600 text-sm font-semibold">{app.company}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-100 bg-white overflow-x-auto text-xs font-semibold uppercase tracking-wider text-slate-500">
          <button
            onClick={() => setActiveTab("overview")}
            className={`py-3 px-4 sm:px-5 border-b-2 font-medium transition-colors cursor-pointer ${activeTab === "overview" ? "border-blue-500 text-blue-600" : "border-transparent hover:text-slate-800"}`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("tasks")}
            className={`py-3 px-4 sm:px-5 border-b-2 font-medium transition-colors cursor-pointer ${activeTab === "tasks" ? "border-blue-500 text-blue-600" : "border-transparent hover:text-slate-800"} flex items-center gap-1`}
          >
            Tasks <span className="bg-slate-100 text-slate-600 text-3xs px-1.5 py-0.5 rounded-full">{app.tasks?.length || 0}</span>
          </button>
          <button
            onClick={() => setActiveTab("contacts")}
            className={`py-3 px-4 sm:px-5 border-b-2 font-medium transition-colors cursor-pointer ${activeTab === "contacts" ? "border-blue-500 text-blue-600" : "border-transparent hover:text-slate-800"} flex items-center gap-1`}
          >
            Contacts <span className="bg-slate-100 text-slate-600 text-3xs px-1.5 py-0.5 rounded-full">{app.contacts?.length || 0}</span>
          </button>
          <button
            onClick={() => setActiveTab("notes")}
            className={`py-3 px-4 sm:px-5 border-b-2 font-medium transition-colors cursor-pointer ${activeTab === "notes" ? "border-blue-500 text-blue-600" : "border-transparent hover:text-slate-800"} flex items-center gap-1`}
          >
            Notes <span className="bg-slate-100 text-slate-600 text-3xs px-1.5 py-0.5 rounded-full">{app.notes?.length || 0}</span>
          </button>
          <button
            onClick={() => setActiveTab("documents")}
            className={`py-3 px-4 sm:px-5 border-b-2 font-medium transition-colors cursor-pointer ${activeTab === "documents" ? "border-blue-500 text-blue-600" : "border-transparent hover:text-slate-800"} flex items-center gap-1`}
          >
            Docs <span className="bg-slate-100 text-slate-600 text-3xs px-1.5 py-0.5 rounded-full">{app.documents?.length || 0}</span>
          </button>
          <button
            onClick={() => setActiveTab("tailor")}
            className={`py-3 px-4 sm:px-5 border-b-2 font-medium transition-colors cursor-pointer ${activeTab === "tailor" ? "border-blue-500 text-violet-600" : "border-transparent hover:text-slate-800"} flex items-center gap-1`}
          >
            <Sparkles size={13} className="text-violet-500 fill-violet-200" />
            AI Tailor
          </button>
        </div>

        {/* Content Pane */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              
              {/* Quick Pipeline Status Dropdown Indicator */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
                <div>
                  <h3 className="text-sm font-semibold text-slate-700">Application Stage</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Progress this applicant across standard workflow filters</p>
                </div>
                <select
                  value={editedStage}
                  onChange={(e) => handleStageChange(e.target.value as Stage)}
                  className="py-1.5 px-3 border border-slate-200 rounded-lg text-sm bg-white font-medium text-slate-700 outline-none"
                >
                  {Object.keys(Stage).map((s) => (
                    <option key={s} value={s}>
                      {s.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </div>

              {/* Grid Inputs Form Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Company</label>
                  <input
                    type="text"
                    value={editedCompany}
                    onChange={(e) => setEditedCompany(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none bg-white focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Role Title</label>
                  <input
                    type="text"
                    value={editedRole}
                    onChange={(e) => setEditedRole(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none bg-white focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <MapPin size={11} /> Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Remote, San Francisco, CA"
                    value={editedLocation}
                    onChange={(e) => setEditedLocation(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none bg-white focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <LinkIcon size={11} /> Referral / Platform Source
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. LinkedIn, Referral, Glassdoor"
                    value={editedSource}
                    onChange={(e) => setEditedSource(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none bg-white focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <LinkIcon size={11} /> Posting URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://careers.google.com/..."
                    value={editedUrl}
                    onChange={(e) => setEditedUrl(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none bg-white focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <DollarSign size={11} /> Compensation / Salary Note
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. $120,000/yr + Equity"
                    value={editedSalary}
                    onChange={(e) => setEditedSalary(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none bg-white focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Raw Job Description area description block */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Job Description (JD)</label>
                <textarea
                  rows={6}
                  placeholder="Paste the raw job description text here to feed the Gemini AI Extractor engine..."
                  value={editedJd}
                  onChange={(e) => setEditedJd(e.target.value)}
                  className="w-full p-3 border border-slate-200 rounded-lg text-sm outline-none bg-white focus:border-blue-500 font-mono text-2xs scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent"
                />
              </div>

              {/* Save change actions drawer */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSaveChanges}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm hover:shadow transition-all flex items-center gap-1 px-4 cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : "Save Metadata"}
                </button>
              </div>

            </div>
          )}

          {/* TASKS TAB */}
          {activeTab === "tasks" && (
            <div className="space-y-6">
              
              {/* Task Creation Form */}
              <form onSubmit={handleAddTask} className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
                <h4 className="text-sm font-semibold text-slate-800">Add Stage Reminder / Task</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Follow up email, Prepare OA"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs outline-none focus:border-blue-500 bg-white"
                  />
                  <input
                    type="datetime-local"
                    required
                    value={newTaskDue}
                    onChange={(e) => setNewTaskDue(e.target.value)}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs outline-none focus:border-blue-500 bg-white"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={14} /> Add Reminder
                  </button>
                </div>
              </form>

              {/* Tasks List rendering */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Schedule Reminders</h3>
                {(!app.tasks || app.tasks.length === 0) ? (
                  <div className="text-center py-8 bg-white border border-slate-200 rounded-xl text-slate-400 text-xs">
                    No upcoming tasks configured for this position.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {app.tasks.map((task) => (
                      <div
                        key={task.id}
                        className={`flex items-center justify-between p-3.5 bg-white border border-slate-200 rounded-xl transition-all ${task.done ? "opacity-60 bg-slate-50/50" : ""}`}
                      >
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleToggleTask(task.id, task.done)}
                            className="text-slate-400 hover:text-slate-600 cursor-pointer"
                          >
                            {task.done ? (
                              <CheckCircle2 size={18} className="text-emerald-500 fill-emerald-100" />
                            ) : (
                              <Circle size={18} />
                            )}
                          </button>
                          <div>
                            <p className={`text-sm font-medium ${task.done ? "line-through text-slate-500" : "text-slate-800"}`}>
                              {task.title}
                            </p>
                            <span className="text-2xs text-slate-400 block mt-0.5 flex items-center gap-1">
                              <Calendar size={11} /> Due: {new Date(task.dueAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="p-1 px-1.5 hover:bg-rose-50 rounded text-rose-600 hover:text-rose-700 hover:border-rose-100"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* CONTACTS TAB */}
          {activeTab === "contacts" && (
            <div className="space-y-6">
              
              {/* Form Contact creator */}
              <form onSubmit={handleAddContact} className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
                <h4 className="text-sm font-semibold text-slate-800">Add Interviewer / Recruiter Connection</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Connection Name (Required)"
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs outline-none focus:border-blue-500 bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Title (e.g. Lead HR, Recruiter)"
                    value={newContactTitle}
                    onChange={(e) => setNewContactTitle(e.target.value)}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs outline-none focus:border-blue-500 bg-white"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={newContactEmail}
                    onChange={(e) => setNewContactEmail(e.target.value)}
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs outline-none focus:border-blue-500 bg-white col-span-1 sm:col-span-2"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={14} /> Save Connection
                  </button>
                </div>
              </form>

              {/* Connections list */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Company Network Contacts</h3>
                {(!app.contacts || app.contacts.length === 0) ? (
                  <div className="text-center py-8 bg-white border border-slate-200 rounded-xl text-slate-400 text-xs">
                    No contacts recorded for this position yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {app.contacts.map((contact) => (
                      <div key={contact.id} className="p-4 bg-white border border-slate-200 rounded-xl flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-slate-800 text-sm leading-tight">{contact.name}</p>
                          {contact.title && <span className="text-2xs font-semibold text-slate-500 bg-slate-100 rounded px-1.5 py-0.5 mt-1 inline-block">{contact.title}</span>}
                          {contact.email && (
                            <a href={`mailto:${contact.email}`} className="text-2xs text-blue-600 hover:underline block mt-2 font-medium">
                              {contact.email}
                            </a>
                          )}
                        </div>
                        <button
                          onClick={() => handleDeleteContact(contact.id)}
                          className="p-1 px-1.5 hover:bg-rose-50 rounded text-rose-600"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* NOTES TAB */}
          {activeTab === "notes" && (
            <div className="space-y-6">
              
              {/* Form Note creator */}
              <form onSubmit={handleAddNote} className="space-y-3 bg-white border border-slate-200 p-4 rounded-xl">
                <h4 className="text-sm font-semibold text-slate-800">Post Interview Log / Note</h4>
                <textarea
                  required
                  rows={3}
                  placeholder="Record interview notes, salary feedback, code details, and follow-ups..."
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  className="w-full p-3 border border-slate-200 text-xs rounded-lg outline-none bg-white focus:border-blue-500 font-sans"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={14} /> Post Log
                  </button>
                </div>
              </form>

              {/* Note Render log */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Chronological Session Logs</h3>
                {(!app.notes || app.notes.length === 0) ? (
                  <div className="text-center py-8 bg-white border border-slate-200 rounded-xl text-slate-400 text-xs">
                    No notes logged for this job application.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {app.notes.map((note) => (
                      <div key={note.id} className="p-4 bg-white border border-slate-200 rounded-xl relative">
                        <p className="text-sm text-slate-700 whitespace-pre-wrap">{note.content}</p>
                        <div className="flex items-center justify-between border-t border-slate-100 mt-3 pt-2 text-2xs text-slate-400">
                          <span className="flex items-center gap-1.5">
                            <Calendar size={11} /> {new Date(note.createdAt).toLocaleString()}
                          </span>
                          <button
                            onClick={() => handleDeleteNote(note.id)}
                            className="text-rose-600 hover:text-rose-700"
                          >
                            Delete Note
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* DOCUMENTS TAB */}
          {activeTab === "documents" && (
            <div className="space-y-6">
              
              {/* Document upload block */}
              <div className="p-6 bg-white border-2 border-dashed border-slate-200 rounded-xl text-center">
                <FileText size={32} className="mx-auto text-slate-400 mb-2" />
                <h4 className="text-sm font-semibold text-slate-800">Upload Tailored Resume / Cover Letter</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  Keep files matched to specific applications inside the local JSON database storage directly.
                </p>
                <div className="mt-4">
                  <label className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer inline-block">
                    Select File
                    <input
                      type="file"
                      accept=".pdf,.txt,.docx,.doc"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Uploaded Documents List */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Saved Attachments</h3>
                {(!app.documents || app.documents.length === 0) ? (
                  <div className="text-center py-8 bg-white border border-slate-200 rounded-xl text-slate-400 text-xs">
                    No documents uploaded. Keep tailored assets saved here!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {app.documents.map((doc) => (
                      <div key={doc.id} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <FileCode className="text-blue-500" size={18} />
                          <div>
                            <p className="text-sm font-medium text-slate-800 truncate max-w-[220px]">{doc.filename}</p>
                            <span className="text-2xs font-semibold uppercase tracking-wider text-slate-400">{doc.kind}</span>
                          </div>
                        </div>

                        <a
                          href={`/api/applications/${app.id}/docs/${doc.id}`}
                          download={doc.filename}
                          className="p-1 px-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1 transition-colors"
                        >
                          <Download size={13} /> Download
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* AI TAILOR TAB */}
          {activeTab === "tailor" && (
            <JDAnalyzer app={app} token={token} onUpdateApp={onUpdateApp} />
          )}

        </div>

      </div>
    </div>
  );
}
