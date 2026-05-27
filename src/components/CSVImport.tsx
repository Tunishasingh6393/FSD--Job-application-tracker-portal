import React from "react";
import { Upload, HelpCircle, FileText, CheckCircle2, ChevronRight, Copy } from "lucide-react";

interface CSVProps {
  token: string;
  onSuccess: () => void;
}

export default function CSVImport({ token, onSuccess }: CSVProps) {
  const [csvText, setCsvText] = React.useState("");
  const [importing, setImporting] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const sampleCsv = `company,roleTitle,location,source,url,salaryNote,stage,statusNote
Google,Software Engineer Intern,Remote,Careers Page,https://careers.google.com,120k/yr,SAVED,Need to brush up on Graphs
Meta,Production Engineer,Menlo Park CA,Referral,https://meta.com/careers,150k + Bonus,APPLIED,Referred by college alumni
Stripe,Full Stack Developer,Remote,LinkedIn,,$135k,OA,Received HackerRank test link
Apple,React Frontend Lead,Cupertino CA,Careers Page,,$190k/yr,SCREEN,HR Screening scheduled for Friday
Netflix,Senior Cloud Engineer,Los Gatos CA,LinkedIn,https://netflix.com,,REJECT,Resume screened out`;

  const copySample = () => {
    navigator.clipboard.writeText(sampleCsv);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvText.trim()) return;

    setImporting(true);
    try {
      const lines = csvText.split("\n");
      const headers = lines[0].split(",").map((h) => h.trim());
      
      const rows = [];
      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        
        // Simple manual split with comma, escaping logic is simplified for beginner coursework
        const cols = lines[i].split(",").map((c) => c.trim());
        const row: any = {};
        headers.forEach((h, idx) => {
          row[h] = cols[idx] || "";
        });
        rows.push(row);
      }

      const response = await fetch("/api/import/csv", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rows }),
      });

      if (response.ok) {
        const data = await response.json();
        alert(data.message);
        setCsvText("");
        onSuccess();
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.error}`);
      }
    } catch (err) {
      alert("Invalid CSV structure parsing. Try using the copy template option.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5 shadow-sm">
      <div>
        <h3 className="font-bold text-base text-slate-800 flex items-center gap-1.5">
          <Upload size={16} className="text-blue-500" /> Bulk CSV Application Importer
        </h3>
        <p className="text-slate-400 text-xs mt-0.5">
          Quickly bootstrap your tracker with realistic dummy data or imported spreadsheets for classroom simulation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Help Template Box */}
        <div className="bg-slate-50 border border-slate-200/60 p-5 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-3xs uppercase tracking-widest font-mono font-bold text-slate-400">Sample Template</span>
              <button
                onClick={copySample}
                className="text-slate-500 hover:text-slate-700 p-1 bg-white border border-slate-200 rounded-lg text-3xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Copy size={12} /> {copied ? "Copied!" : "Copy Snippet"}
              </button>
            </div>
            
            <pre className="mt-3 overflow-x-auto text-4xs font-mono text-slate-600 bg-slate-900/5 border border-slate-200 p-3 rounded-lg leading-relaxed select-text">
              {sampleCsv}
            </pre>
          </div>

          <div className="text-3xs text-slate-500 leading-relaxed border-t border-slate-200/50 mt-4 pt-4">
            <span className="font-semibold text-slate-600 block mb-1">Notice:</span>
            Columns require exact formatting matches for header parameters: <b className="text-blue-600">company, roleTitle, location, source, url, salaryNote, stage, statusNote</b>. Stage names should map to: <code className="text-slate-700 bg-slate-100 rounded px-1">SAVED</code>, <code className="text-slate-700 bg-slate-100 rounded px-1">APPLIED</code>, <code className="text-slate-700 bg-slate-100 rounded px-1">OA</code>, etc.
          </div>
        </div>

        {/* Input Text Box Form */}
        <form onSubmit={handleImportSubmit} className="space-y-4">
          <div>
            <label className="block text-slate-700 font-semibold text-xs mb-1.5">Paste comma-separated data</label>
            <textarea
              rows={8}
              required
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="company,roleTitle,location,source,url,salaryNote,stage,statusNote&#10;Google,Intern,Remote,Careers Page,,,SAVED,Follow up next wednesday"
              className="w-full p-3 border border-slate-200 rounded-lg outline-none text-2xs font-mono bg-white focus:border-blue-500 scrollbar-thin"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={importing || !csvText.trim()}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold shadow-sm hover:shadow transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              Parse & Load Applications
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
