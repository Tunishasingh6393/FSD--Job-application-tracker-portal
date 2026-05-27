import React from "react";
import { Application, Stage } from "../types.js";
import { Search, MapPin, Calendar, ListTodo, SlidersHorizontal, Trash2, ArrowUpDown } from "lucide-react";

interface ListProps {
  applications: Application[];
  onSelectApp: (app: Application) => void;
  onDeleteApp: (appId: string) => void;
}

const STAGE_TAGS: Record<Stage, { label: string; color: string }> = {
  [Stage.SAVED]: { label: "Saved", color: "bg-slate-100 text-slate-800 border-slate-200" },
  [Stage.APPLIED]: { label: "Applied", color: "bg-blue-50 text-blue-700 border-blue-100" },
  [Stage.OA]: { label: "Online Test", color: "bg-amber-50 text-amber-700 border-amber-100" },
  [Stage.SCREEN]: { label: "HR Screen", color: "bg-teal-50 text-teal-700 border-teal-100" },
  [Stage.TECH]: { label: "Tech Round", color: "bg-indigo-50 text-indigo-700 border-indigo-100" },
  [Stage.HM]: { label: "Hiring Manager", color: "bg-purple-50 text-purple-700 border-purple-100" },
  [Stage.OFFER]: { label: "Offer", color: "bg-emerald-50 text-emerald-700 border-emerald-110" },
  [Stage.REJECT]: { label: "Rejected", color: "bg-rose-50 text-rose-700 border-rose-100" },
  [Stage.WITHDRAWN]: { label: "Withdrawn", color: "bg-neutral-100 text-neutral-600 border-neutral-200" },
  [Stage.ACCEPTED]: { label: "Accepted 🎉", color: "bg-green-100 text-green-800 border-green-200" }
};

type SortField = "company" | "roleTitle" | "createdAt" | "stage" | "matchScore";

export default function ApplicationList({ applications, onSelectApp, onDeleteApp }: ListProps) {
  const [search, setSearch] = React.useState("");
  const [filterStage, setFilterStage] = React.useState<string>("ALL");
  const [sortBy, setSortBy] = React.useState<SortField>("createdAt");
  const [sortOrder, setSortOrder] = React.useState<"asc" | "desc">("desc");

  const filteredAndSorted = React.useMemo(() => {
    return applications
      .filter((app) => {
        const matchesSearch =
          app.company.toLowerCase().includes(search.toLowerCase()) ||
          app.roleTitle.toLowerCase().includes(search.toLowerCase()) ||
          (app.location && app.location.toLowerCase().includes(search.toLowerCase())) ||
          (app.source && app.source.toLowerCase().includes(search.toLowerCase()));

        const matchesStage = filterStage === "ALL" || app.stage === filterStage;

        return matchesSearch && matchesStage;
      })
      .sort((a, b) => {
        let valA: any = a[sortBy] || "";
        let valB: any = b[sortBy] || "";

        if (sortBy === "matchScore") {
          valA = a.matchScore || 0;
          valB = b.matchScore || 0;
        }

        if (valA < valB) return sortOrder === "asc" ? -1 : 1;
        if (valA > valB) return sortOrder === "asc" ? 1 : -1;
        return 0;
      });
  }, [applications, search, filterStage, sortBy, sortOrder]);

  const toggleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {/* Search and control filter panel */}
      <div className="p-4 bg-slate-50/50 border-b border-slate-200 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-2.5 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search roles, companies, locations, or sources..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-1 focus:ring-blue-100 text-sm outline-none bg-white transition-all"
          />
        </div>

        <div className="flex gap-3 w-full sm:w-auto items-center">
          <SlidersHorizontal size={16} className="text-slate-500 flex-shrink-0" />
          <select
            value={filterStage}
            onChange={(e) => setFilterStage(e.target.value)}
            className="flex-1 sm:w-44 py-2 px-3 border border-slate-200 rounded-xl bg-white text-sm text-slate-700 outline-none cursor-pointer focus:border-blue-500"
          >
            <option value="ALL">All Stages</option>
            {Object.keys(Stage).map((s) => (
              <option key={s} value={s}>
                {STAGE_TAGS[s as Stage]?.label || s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Embedded Table Structure */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse table-auto">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-semibold uppercase tracking-wider">
              <th className="py-3.5 px-6 cursor-pointer hover:bg-slate-100" onClick={() => toggleSort("roleTitle")}>
                <div className="flex items-center gap-1.5">
                  Role Title <ArrowUpDown size={14} className="text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-6 cursor-pointer hover:bg-slate-100" onClick={() => toggleSort("company")}>
                <div className="flex items-center gap-1.5">
                  Company <ArrowUpDown size={14} className="text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-6 cursor-pointer hover:bg-slate-100" onClick={() => toggleSort("stage")}>
                <div className="flex items-center gap-1.5">
                  Status Stage <ArrowUpDown size={14} className="text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-6 cursor-pointer hover:bg-slate-100" onClick={() => toggleSort("matchScore")}>
                <div className="flex items-center gap-1.5">
                  ATS Match Score <ArrowUpDown size={14} className="text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-6 cursor-pointer hover:bg-slate-100" onClick={() => toggleSort("createdAt")}>
                <div className="flex items-center gap-1.5">
                  Added Date <ArrowUpDown size={14} className="text-slate-400" />
                </div>
              </th>
              <th className="py-3.5 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredAndSorted.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400">
                  No job applications found matching your research filters. Try adding a new role.
                </td>
              </tr>
            ) : (
              filteredAndSorted.map((app) => {
                const stageDetails = STAGE_TAGS[app.stage];
                const activeTasks = app.tasks?.filter((t) => !t.done).length || 0;

                return (
                  <tr
                    key={app.id}
                    className="hover:bg-slate-50/70 transition-colors cursor-pointer"
                    onClick={() => onSelectApp(app)}
                  >
                    <td className="py-4 px-6 font-medium text-slate-900">
                      <div>
                        {app.roleTitle}
                        {app.location && (
                          <div className="text-xs text-slate-400 font-normal mt-0.5 flex items-center gap-1">
                            <MapPin size={12} /> {app.location}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-700">
                      <div>
                        <span className="font-semibold">{app.company}</span>
                        {app.source && (
                          <span className="text-3xs block text-slate-400 uppercase tracking-widest mt-0.5">
                            via {app.source}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full border ${stageDetails?.color || "bg-slate-100 text-slate-700 hover:opacity-80"}`}>
                        {stageDetails?.label || app.stage}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      {app.matchScore !== undefined && app.matchScore > 0 ? (
                        <div className="flex items-center gap-2">
                          <span className={`inline-block w-2.5 h-2.5 rounded-full ${
                            app.matchScore >= 75 ? "bg-emerald-500" : app.matchScore >= 45 ? "bg-yellow-500" : "bg-red-500"
                          }`} />
                          <span className="font-semibold">{app.matchScore}%</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Not Analyzed</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-slate-400" />
                        {new Date(app.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete ${app.roleTitle} @ ${app.company}?`)) {
                            onDeleteApp(app.id);
                          }
                        }}
                        className="p-1 px-2.5 bg-white border border-slate-200 rounded-lg text-rose-600 hover:bg-rose-50 hover:border-rose-100 text-xs transition-colors flex items-center gap-1 ml-auto"
                      >
                        <Trash2 size={13} />
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
