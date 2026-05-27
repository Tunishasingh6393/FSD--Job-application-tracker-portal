import React from "react";
import { Application, Stage } from "../types.js";
import { Briefcase, MapPin, ExternalLink, Calendar, ListTodo, AlertTriangle } from "lucide-react";

interface KanbanProps {
  applications: Application[];
  onSelectApp: (app: Application) => void;
  onUpdateStage: (appId: string, stage: Stage) => void;
}

const STAGES_DETAILS: Record<Stage, { label: string; bg: string; text: string; border: string }> = {
  [Stage.SAVED]: { label: "Saved Roles", bg: "bg-slate-50", text: "text-slate-700", border: "border-slate-200" },
  [Stage.APPLIED]: { label: "Applied", bg: "bg-blue-50/50", text: "text-blue-700", border: "border-blue-200" },
  [Stage.OA]: { label: "Online Test / OA", bg: "bg-amber-50/50", text: "text-amber-700", border: "border-amber-200" },
  [Stage.SCREEN]: { label: "HR Screen", bg: "bg-teal-50/50", text: "text-teal-700", border: "border-teal-200" },
  [Stage.TECH]: { label: "Technical Round", bg: "bg-indigo-50/50", text: "text-indigo-700", border: "border-indigo-200" },
  [Stage.HM]: { label: "Hiring Manager", bg: "bg-purple-50/50", text: "text-purple-700", border: "border-purple-200" },
  [Stage.OFFER]: { label: "Offer Received!", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  [Stage.REJECT]: { label: "Rejected", bg: "bg-rose-50/50", text: "text-rose-700", border: "border-rose-200" },
  [Stage.WITHDRAWN]: { label: "Withdrawn", bg: "bg-gray-50", text: "text-gray-600", border: "border-gray-200" },
  [Stage.ACCEPTED]: { label: "Accepted 🎉", bg: "bg-emerald-100/50", text: "text-emerald-800", border: "border-emerald-300" }
};

export default function KanbanBoard({ applications, onSelectApp, onUpdateStage }: KanbanProps) {
  // Ordered column rendering
  const activeStages = [
    Stage.SAVED,
    Stage.APPLIED,
    Stage.OA,
    Stage.SCREEN,
    Stage.TECH,
    Stage.HM,
    Stage.OFFER,
    Stage.ACCEPTED,
    Stage.REJECT
  ];

  const grouped = React.useMemo(() => {
    const map: Record<Stage, Application[]> = {} as any;
    Object.keys(Stage).forEach((s) => (map[s as Stage] = []));
    applications.forEach((a) => {
      if (map[a.stage]) {
        map[a.stage].push(a);
      }
    });
    return map;
  }, [applications]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDragStart = (e: React.DragEvent, appId: string) => {
    e.dataTransfer.setData("text/plain", appId);
  };

  const handleDrop = (e: React.DragEvent, targetStage: Stage) => {
    e.preventDefault();
    const appId = e.dataTransfer.getData("text/plain");
    if (appId) {
      onUpdateStage(appId, targetStage);
    }
  };

  return (
    <div className="flex h-[calc(100vh-220px)] overflow-x-auto gap-4 pb-4 select-none scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
      {activeStages.map((stage) => {
        const metadata = STAGES_DETAILS[stage];
        const apps = grouped[stage] || [];

        return (
          <div
            key={stage}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, stage)}
            className="flex-shrink-0 w-80 bg-slate-50/80 rounded-xl flex flex-col border border-slate-100 overflow-hidden"
          >
            {/* Header */}
            <div className={`p-4 border-b bg-white flex items-center justify-between border-slate-100`}>
              <div className="flex items-center gap-2">
                <span className={`inline-block w-2.5 h-2.5 rounded-full ${metadata.text.replace("text-", "bg-")}`} />
                <h4 className="font-semibold text-slate-800 text-sm">{metadata.label}</h4>
              </div>
              <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                {apps.length}
              </span>
            </div>

            {/* List */}
            <div className="p-3 flex-1 overflow-y-auto space-y-3 dynamic-kanban-lane max-h-[calc(100vh-280px)]">
              {apps.length === 0 ? (
                <div className="h-28 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 p-4 text-center">
                  <Briefcase size={20} className="mb-1 text-slate-300" />
                  <p className="text-xs">Drag roles here</p>
                </div>
              ) : (
                apps.map((app) => {
                  const pendingTasks = app.tasks?.filter((t) => !t.done).length || 0;
                  return (
                    <div
                      key={app.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, app.id)}
                      onClick={() => onSelectApp(app)}
                      className="group p-4 bg-white rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-sm cursor-pointer transition-all duration-150 relative overflow-hidden active:scale-[0.98]"
                    >
                      {/* Left vertical visual accent bar */}
                      <div className={`absolute top-0 left-0 bottom-0 w-1 ${metadata.text.replace("text-", "bg-")}`} />

                      {/* Content */}
                      <div className="flex justify-between items-start gap-2 mb-1 pl-1">
                        <h5 className="font-medium text-slate-900 leading-snug text-sm group-hover:text-blue-600 transition-colors line-clamp-2">
                          {app.roleTitle}
                        </h5>
                        {app.url && (
                          <a
                            href={app.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-slate-400 hover:text-slate-600 p-0.5"
                          >
                            <ExternalLink size={14} />
                          </a>
                        )}
                      </div>

                      <p className="text-xs font-semibold text-slate-700 pl-1 mb-3">
                        {app.company}
                      </p>

                      {/* Footer Metadata */}
                      <div className="flex flex-wrap items-center gap-y-2 gap-x-3 text-2xs text-slate-500 border-t border-slate-100 pt-3 pl-1">
                        {app.location && (
                          <span className="flex items-center gap-1.5">
                            <MapPin size={12} className="text-slate-400" />
                            <span className="truncate max-w-[120px]">{app.location}</span>
                          </span>
                        )}

                        <span className="flex items-center gap-1.5 ml-auto">
                          <Calendar size={12} className="text-slate-400" />
                          <span>{new Date(app.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                        </span>
                      </div>

                      {/* Badge Counters */}
                      <div className="flex items-center gap-2 mt-2 pl-1">
                        {pendingTasks > 0 && (
                          <span className="flex items-center gap-1 bg-amber-50 text-amber-700 text-3xs font-semibold px-2 py-0.5 rounded border border-amber-100">
                            <ListTodo size={11} />
                            {pendingTasks} {pendingTasks === 1 ? "task" : "tasks"}
                          </span>
                        )}

                        {app.matchScore !== undefined && app.matchScore > 0 && (
                          <span className={`text-3xs font-semibold px-2 py-0.5 rounded border ${
                            app.matchScore >= 75
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                              : app.matchScore >= 45
                              ? "bg-yellow-50 text-yellow-700 border-yellow-101"
                              : "bg-red-50 text-red-700 border-red-100"
                          }`}>
                            ATS: {app.matchScore}%
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
