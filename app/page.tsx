"use client";

import { useState, useEffect } from "react";
import { Bot, Cpu, Database, Send, Sparkles, Tag, Terminal, History, Trash2, AlertCircle, FileJson, Activity, Wifi, ShieldCheck, Copy, Check, Code, Layout } from "lucide-react";

export default function AgenticDashboard() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [systemStatus, setSystemStatus] = useState("OPTIMAL");
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"pretty" | "raw">("pretty");

  useEffect(() => {
    const saved = localStorage.getItem("awe_history");
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const processData = async () => {
    if (!input) return;
    setLoading(true);
    setSystemStatus("PROCESSING");
    try {
      const response = await fetch("/api/brain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawData: input }),
      });
      const data = await response.json();
      setResult(data);
      
      if (data && !data.error) {
        const newEntry = { ...data, timestamp: new Date().toLocaleTimeString(), raw: input };
        const updatedHistory = [newEntry, ...history].slice(0, 5);
        setHistory(updatedHistory);
        localStorage.setItem("awe_history", JSON.stringify(updatedHistory));
        if(data.status === "COMPLETE") setInput(""); 
        setSystemStatus("OPTIMAL");
      }
    } catch (error) {
      setSystemStatus("ERROR");
    } finally {
      setLoading(false);
    }
  };

  const copyEntities = () => {
    if (!result?.entities) return;
    const text = Array.isArray(result.entities) ? result.entities.join(", ") : "";
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exportData = () => {
    if (!result) return;
    const labelName = result.label ? result.label.toLowerCase() : "data";
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `awe_manifest_${labelName}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="min-h-screen bg-[#050505] text-slate-200 font-sans flex flex-col overflow-x-hidden">
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      <main className="relative flex-grow max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-32 w-full">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black tracking-widest uppercase mb-4">
            <Cpu size={14} /> System Node: David Brughoro
          </div>
          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tighter uppercase italic">
            AWE <span className="text-blue-500">AGENT</span>
          </h1>
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-2 px-4">API Integration Specialist Dashboard</p>
        </div>

        {/* Responsive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* COLUMN 1: INPUT */}
          <div className="bg-[#0A0A0A] border border-white/5 rounded-[32px] p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <Terminal className="text-blue-500" size={18} />
              <h2 className="font-black uppercase tracking-widest text-[10px]">Data Ingestion</h2>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ex: Invoice #4502 from Patagonia Fish Co..."
              className="w-full h-40 sm:h-48 bg-black/40 border border-white/10 rounded-2xl p-4 text-xs focus:ring-1 focus:ring-blue-500 outline-none transition-all resize-none text-slate-300"
            />
            <button
              onClick={processData}
              disabled={loading}
              className="w-full mt-4 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white font-black py-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 text-xs uppercase"
            >
              {loading ? <Sparkles className="animate-spin" size={16} /> : <Send size={16} />}
              {loading ? "Processing..." : "Sync to API"}
            </button>
          </div>

          {/* COLUMN 2: REASONING PANEL */}
          <div className="bg-[#0A0A0A] border border-blue-500/20 rounded-[32px] p-6 relative overflow-hidden flex flex-col min-h-[400px]">
            <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4">
              <div className="flex items-center gap-3">
                <Bot className="text-blue-500" size={18} />
                <span className="text-[10px] font-black uppercase tracking-widest">Agent Reasoning</span>
              </div>
              {result && (
                <button 
                  onClick={() => setViewMode(viewMode === "pretty" ? "raw" : "pretty")}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors text-slate-500"
                >
                  {viewMode === "pretty" ? <Code size={14} /> : <Layout size={14} />}
                </button>
              )}
            </div>

            {result ? (
              <div className="space-y-6 flex-grow flex flex-col animate-in fade-in duration-500">
                {viewMode === "pretty" ? (
                  <>
                    <div className="flex justify-between items-center">
                      <span className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-lg text-[10px] font-black border border-blue-500/20 uppercase italic">
                        <Tag size={10} className="inline mr-1" /> {result.label || "UNCLASSIFIED"}
                      </span>
                      <div className={`px-3 py-1 rounded-lg text-[10px] font-black border ${result.status === "COMPLETE" ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"}`}>
                        {result.status}
                      </div>
                    </div>
                    <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                      <p className="text-[11px] text-slate-300 italic leading-relaxed font-medium">
                        "{result.status === "INCOMPLETE" ? result.clarificationQuestion : result.agentAction}"
                      </p>
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-[9px] text-slate-500 font-black uppercase">Extracted Entities</p>
                        {result.entities?.length > 0 && (
                          <button onClick={copyEntities} className="text-slate-500 hover:text-blue-400">
                            {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {Array.isArray(result.entities) && result.entities.map((e: any, i: number) => (
                          <span key={i} className="px-2 py-1 bg-white/5 rounded text-[9px] border border-white/10 text-slate-400 font-mono">{e}</span>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="bg-black/60 border border-white/5 rounded-2xl p-4 flex-grow font-mono text-[10px] text-blue-400 overflow-auto max-h-[300px]">
                    <pre className="whitespace-pre-wrap">{JSON.stringify(result, null, 2)}</pre>
                  </div>
                )}
                
                <button 
                  onClick={exportData}
                  className="w-full mt-auto flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-colors disabled:opacity-30"
                  disabled={!result || result.status === "INCOMPLETE"}
                >
                  <FileJson size={14} className="text-blue-500" />
                  Download Manifest
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center pt-20 text-slate-800 flex-grow">
                <Database size={40} className="mb-2 opacity-10" />
                <p className="text-[9px] font-black uppercase tracking-tighter text-center">System Idle<br/>Await Input</p>
              </div>
            )}
          </div>

          {/* COLUMN 3: PERSISTENCE LOG */}
          <div className="bg-[#0A0A0A] border border-white/5 rounded-[32px] p-6 md:col-span-2 lg:col-span-1">
             <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3 text-slate-500">
                <History size={18} />
                <span className="text-[10px] font-black uppercase tracking-widest">System Logs</span>
              </div>
              <button onClick={() => {setHistory([]); localStorage.removeItem("awe_history");}} className="text-slate-600 hover:text-red-500">
                <Trash2 size={14} />
              </button>
            </div>
            <div className="space-y-4">
              {history.map((item, idx) => (
                <div key={idx} className="p-3 border-l-2 border-blue-600 bg-white/[0.02] rounded-r-xl">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[9px] font-black text-blue-500 uppercase">{item.label}</span>
                    <span className="text-[8px] text-slate-600 font-mono">{item.timestamp}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 truncate">{item.raw}</p>
                </div>
              ))}
              {history.length === 0 && <p className="text-center text-[9px] font-bold text-slate-800 uppercase pt-10 tracking-widest">Log Empty</p>}
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER STATUS BAR */}
      <footer className="fixed bottom-0 w-full bg-black/80 backdrop-blur-md border-t border-white/5 px-6 py-3 flex justify-between items-center z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${systemStatus === "OPTIMAL" ? "bg-green-500 animate-pulse" : systemStatus === "PROCESSING" ? "bg-blue-500 animate-spin" : "bg-red-500"}`} />
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Core: {systemStatus}</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 border-l border-white/10 pl-6 text-slate-600">
            <Wifi size={12} />
            <span className="text-[9px] font-black uppercase tracking-widest">API: Active</span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <ShieldCheck size={12} className="text-blue-500/50" />
          <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest">AWE Encryption Enabled</span>
        </div>
      </footer>
    </div>
  );
}
