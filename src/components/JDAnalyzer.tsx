import React from "react";
import { Application } from "../types.js";
import { Sparkles, CheckCircle2, AlertCircle, FileText, Send, Code, Award } from "lucide-react";

interface AnalyzerProps {
  app: Application;
  token: string;
  onUpdateApp: (updated: Application) => void;
}

export default function JDAnalyzer({ app, token, onUpdateApp }: AnalyzerProps) {
  const [resumeText, setResumeText] = React.useState("");
  const [analyzing, setAnalyzing] = React.useState(false);
  const [currentJd, setCurrentJd] = React.useState(app.jdText || "");

  React.useEffect(() => {
    setCurrentJd(app.jdText || "");
  }, [app.jdText]);

  const handleRunAnalysis = async () => {
    if (!currentJd.trim()) {
      alert("Please paste a Job Description in order to analyze keywords!");
      return;
    }

    setAnalyzing(true);
    try {
      const response = await fetch(`/api/applications/${app.id}/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          jdText: currentJd,
          resumeText: resumeText || undefined,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        // Since /api/applications/:id/analyze updates the item in db, refetch listing
        const itemResponse = await fetch(`/api/applications/${app.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (itemResponse.ok) {
          const freshItem = await itemResponse.json();
          onUpdateApp(freshItem);
        }
      } else {
        const err = await response.json();
        alert(`Analysis Error: ${err.error}`);
      }
    } catch (e) {
      alert("ATS Analysis failed to run.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Introduction banner */}
      <div className="bg-gradient-to-r from-violet-500 to-indigo-600 p-5 rounded-2xl text-white shadow-md relative overflow-hidden flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        {/* Spark decoration background */}
        <div className="absolute right-0 bottom-0 top-0 opacity-10 pointer-events-none">
          <Sparkles size={160} className="text-white fill-white" />
        </div>

        <span className="p-3.5 bg-white/20 text-white rounded-xl flex-shrink-0 backdrop-blur-md">
          <Sparkles size={24} className="fill-current" />
        </span>
        <div>
          <h3 className="font-bold text-base leading-snug">Gemini Resume Tailoring Assistant</h3>
          <p className="text-white/80 text-xs mt-1 leading-relaxed max-w-md">
            Instantly parse standard job descriptions, extract crucial tech keywords, check ATS compatibility, and craft highly aligned bullet-points.
          </p>
        </div>
      </div>

      {/* Inputs block */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <div>
          <label className="block text-slate-700 font-semibold text-sm mb-1.5">Paste/Update Job Description (JD)</label>
          <textarea
            rows={4}
            value={currentJd}
            onChange={(e) => setCurrentJd(e.target.value)}
            placeholder="Paste raw requirements text here..."
            className="w-full p-3 border border-slate-200 rounded-lg outline-none text-xs bg-slate-50 font-mono scrollbar-thin focus:border-violet-500 transition-all focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-semibold text-sm mb-1.5">Paste Master Resume Content (Optional for ATS check)</label>
          <textarea
            rows={5}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your general resume experience text or highlight bullet points here to calculate alignment..."
            className="w-full p-3 border border-slate-200 rounded-lg outline-none text-xs bg-slate-50 font-sans scrollbar-thin focus:border-violet-500 transition-all focus:bg-white"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleRunAnalysis}
            disabled={analyzing}
            className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold shadow-sm hover:shadow transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Sparkles size={15} className="fill-white" />
            {analyzing ? "AI Analysis in progress..." : "Run AI Resume Alignment Review"}
          </button>
        </div>
      </div>

      {/* Analysis Output Results */}
      {(app.skills?.length > 0 || app.matchScore !== undefined) && (
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Analysis Outcome</h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* ATS Score card */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col items-center justify-center text-center">
              <span className="text-xs font-semibold text-slate-500 mb-2">ATS Compatibility Match</span>
              <div className="relative flex items-center justify-center">
                <span className={`text-4xl font-extrabold tracking-tight ${
                  (app.matchScore || 0) >= 75 ? "text-emerald-500" : (app.matchScore || 0) >= 45 ? "text-yellow-600" : "text-rose-500"
                }`}>
                  {app.matchScore || 0}%
                </span>
              </div>
              <span className="text-4xs uppercase tracking-wider font-semibold text-slate-400 mt-2">
                {(app.matchScore || 0) >= 75 ? "Excellent Match" : (app.matchScore || 0) >= 45 ? "Needs Tailoring" : "Low keyword coverage"}
              </span>
            </div>

            {/* Core tags card */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 col-span-2">
              <span className="text-xs font-semibold text-slate-600 block mb-2.5 flex items-center gap-1">
                <Award size={13} className="text-violet-500" /> Necessary Keywords Identified
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                {app.skills?.map((skill, idx) => (
                  <span
                    key={idx}
                    className="bg-violet-50 font-mono text-2xs px-2.5 py-1 rounded border border-violet-100 text-violet-700 font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

          </div>

          {/* Detailed Markdown output container */}
          {app.resumeFeedback && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
              <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-100 inline-block">
                Tailoring Recommendations
              </span>
              <div 
                className="text-slate-700 text-xs leading-relaxed space-y-2 markdown-tailor-body pt-2 border-t border-slate-100 whitespace-pre-line"
              >
                {app.resumeFeedback}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
