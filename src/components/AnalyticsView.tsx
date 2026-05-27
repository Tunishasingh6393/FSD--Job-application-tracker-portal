import React from "react";
import { AnalyticsSummary, Stage } from "../types.js";
import { 
  TrendingUp, BarChart2, Calendar, Target, CheckCircle2, 
  HelpCircle, ChevronRight, PieChart, Activity 
} from "lucide-react";

interface AnalyticsProps {
  summary: AnalyticsSummary | null;
  onRefresh: () => void;
}

const CONVERSION_LABELS: Record<string, string> = {
  [Stage.SAVED]: "Saved Roles",
  [Stage.APPLIED]: "Applied",
  [Stage.OA]: "Online Assessments",
  [Stage.SCREEN]: "HR Screens",
  [Stage.TECH]: "Tech Rounds",
  [Stage.HM]: "Hiring Mgr Rounds",
  [Stage.OFFER]: "Offers Received",
  [Stage.ACCEPTED]: "Accepted Offers 🎉",
  [Stage.REJECT]: "Leads Closed / Rejections",
};

export default function AnalyticsView({ summary, onRefresh }: AnalyticsProps) {
  React.useEffect(() => {
    onRefresh();
  }, []);

  if (!summary) {
    return (
      <div className="flex h-96 items-center justify-center text-slate-400 text-sm">
        <Activity className="animate-spin mr-2" /> Loading portfolio metrics...
      </div>
    );
  }

  // Find funnel values
  const maxVal = Math.max(...Object.values(summary.funnel || {}), 1);

  return (
    <div className="space-y-6">
      
      {/* Metrics Row Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total roles */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4 shadow-sm">
          <span className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Target size={20} />
          </span>
          <div>
            <span className="text-3xs uppercase tracking-wider font-semibold text-slate-400 block font-mono">Total Positions</span>
            <span className="text-2xl font-bold text-slate-800 block mt-0.5 leading-none">{summary.totalApplications}</span>
          </div>
        </div>

        {/* Task counter */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4 shadow-sm">
          <span className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Calendar size={20} />
          </span>
          <div>
            <span className="text-3xs uppercase tracking-wider font-semibold text-slate-400 block font-mono">Pending Reminders</span>
            <span className="text-2xl font-bold text-slate-800 block mt-0.5 leading-none">{summary.upcomingTaskCount}</span>
          </div>
        </div>

        {/* Response rate */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4 shadow-sm">
          <span className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp size={20} />
          </span>
          <div>
            <span className="text-3xs uppercase tracking-wider font-semibold text-slate-400 block font-mono">Response Rate</span>
            <span className="text-2xl font-bold text-slate-800 block mt-0.5 leading-none">{summary.responseRatePercentage}%</span>
          </div>
        </div>

        {/* Core Offers count */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4 shadow-sm">
          <span className="p-3 bg-violet-50 text-violet-600 rounded-xl font-semibold">
            🎉
          </span>
          <div>
            <span className="text-3xs uppercase tracking-wider font-semibold text-slate-400 block font-mono">Offers Accepted</span>
            <span className="text-2xl font-bold text-slate-800 block mt-0.5 leading-none">
              {(summary.funnel[Stage.ACCEPTED] || 0) + (summary.funnel[Stage.OFFER] || 0)}
            </span>
          </div>
        </div>

      </div>

      {/* Main Analysis Visual Block Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Horizontal Pipeline Conversion funnel layout - 3 Cols */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 col-span-1 lg:col-span-3 space-y-4 shadow-sm">
          <div>
            <h3 className="font-bold text-base text-slate-800 flex items-center gap-1.5">
              <BarChart2 size={16} className="text-blue-500" /> Stage Conversion Pipeline Funnel
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">Visualize candidate progression hurdles relative to maximum records</p>
          </div>

          <div className="space-y-3.5 pt-3">
            {Object.entries(summary.funnel || {}).map(([stage, count]) => {
              const label = CONVERSION_LABELS[stage] || stage;
              const percent = maxVal > 0 ? Math.round((count / maxVal) * 100) : 0;
              
              return (
                <div key={stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs leading-none">
                    <span className="font-semibold text-slate-700">{label}</span>
                    <span className="font-mono font-bold text-slate-800 bg-slate-100 rounded px-1.5 py-0.5">{count}</span>
                  </div>

                  {/* Horizontal progress representation Bar with conditional visual colors */}
                  <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${Math.max(percent, count > 0 ? 5 : 0)}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        stage === Stage.ACCEPTED || stage === Stage.OFFER
                          ? "bg-emerald-500"
                          : stage === Stage.REJECT
                          ? "bg-rose-400/80"
                          : "bg-blue-500"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weekly application momentum history layout - 2 Cols */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 col-span-1 lg:col-span-2 space-y-4 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base text-slate-800 flex items-center gap-1.5">
              <Activity size={16} className="text-violet-500" /> Portfolio Activity Momentum
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">Track weekly volume patterns across the current 8 weeks cycle</p>
          </div>

          {/* Render visually delightful bar widgets */}
          {(!summary.perWeek || summary.perWeek.length === 0) ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-slate-400 text-xs border border-dashed border-slate-100 rounded-xl mt-4">
              <PieChart size={28} className="text-slate-300 mb-1" />
              <span>Insufficient weekly trend metrics available. Create more logs!</span>
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              {summary.perWeek.map((item, idx) => {
                const formattedDate = new Date(item.week).toLocaleDateString("en-US", { month: "short", day: "numeric" });
                return (
                  <div key={idx} className="flex items-center gap-3 justify-between text-xs">
                    <span className="text-slate-600 font-semibold">{formattedDate}</span>
                    
                    {/* Visual Bar line */}
                    <div className="flex-1 h-2 bg-slate-50 border border-slate-100 rounded-full relative overflow-hidden mx-2">
                      <div 
                        style={{ width: `${Math.min(item.count * 10, 100)}%` }}
                        className="h-full bg-violet-500 rounded-full"
                      />
                    </div>

                    <span className="font-semibold text-slate-800 bg-violet-50 text-violet-700 px-2 py-0.5 rounded font-mono text-3xs border border-violet-100">
                      {item.count} ADDED
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* ATS Insights box summary */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-3xs sm:text-2xs text-slate-500 mt-4 leading-relaxed">
            <span className="font-bold text-slate-700 block mb-1">ATS Optimization Tip:</span>
            Always prioritize positions where your estimated match score lies above 75%. Tailor application bulletins using the interactive <b className="text-violet-600">AI Tailor</b> context drawer matching extracted tech keywords!
          </div>

        </div>

      </div>

    </div>
  );
}
