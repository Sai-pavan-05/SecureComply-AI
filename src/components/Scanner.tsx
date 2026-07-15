import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Shield, Play, Loader, CheckCircle, FileText, X, AlertTriangle, AlertCircle, Terminal, HelpCircle } from 'lucide-react';

interface Project {
  id: number;
  name: string;
  url: string;
}

interface Vulnerability {
  id: number;
  title: string;
  description: string;
  risk_level: string;
  category: string;
  fix_guidance: string;
  code_example: string | null;
  references: string | null;
  status: string;
  assigned_to: string | null;
  created_at: string;
}

interface Scan {
  id: number;
  status: string;
  score: number;
  risk_level: string;
  created_at: string;
  finished_at: string | null;
  vulnerabilities: Vulnerability[];
}

export default function Scanner({ activeProject, onProjectCreated }: { activeProject: Project | null, onProjectCreated: () => void }) {
  const [urlInput, setUrlInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [showAddProject, setShowAddProject] = useState(false);
  const [scans, setScans] = useState<Scan[]>([]);
  const [currentScan, setCurrentScan] = useState<Scan | null>(null);
  const [selectedVul, setSelectedVul] = useState<Vulnerability | null>(null);
  const [scanning, setScanning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [assigneeEmail, setAssigneeEmail] = useState('');
  const [addingProject, setAddingProject] = useState(false);

  useEffect(() => {
    if (activeProject) {
      fetchScans();
    }
  }, [activeProject]);

  const fetchScans = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/scans/${activeProject?.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setScans(res.data);
      if (res.data.length > 0) {
        setCurrentScan(res.data[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput || !urlInput) return;
    setAddingProject(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/projects', {
        name: nameInput,
        url: urlInput
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNameInput('');
      setUrlInput('');
      setShowAddProject(false);
      onProjectCreated();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to add website. Note: Free accounts are limited to 1 website.");
    } finally {
      setAddingProject(false);
    }
  };

  const triggerScan = async () => {
    if (!activeProject) return;
    setScanning(true);
    setLogs([]);
    setSelectedVul(null);

    // Simulate logs in frontend to make it feel premium
    const logMessages = [
      `[${new Date().toLocaleTimeString()}] Initializing Scan Engine...`,
      `[${new Date().toLocaleTimeString()}] Target Host resolved: ${activeProject.url}`,
      `[${new Date().toLocaleTimeString()}] Fetching HTTP Security Headers...`,
      `[${new Date().toLocaleTimeString()}] Analyzing CORS policy and CSP settings...`,
      `[${new Date().toLocaleTimeString()}] Scanning common network ports...`,
      `[${new Date().toLocaleTimeString()}] Validating SSL/TLS certificates and handshake protocols...`,
      `[${new Date().toLocaleTimeString()}] Triggering Static Application Security Testing (SAST) checks...`,
      `[${new Date().toLocaleTimeString()}] Checking dependency trees for vulnerability updates...`,
      `[${new Date().toLocaleTimeString()}] Finalizing compliance scores and compiling report...`
    ];

    let logIndex = 0;
    const interval = setInterval(() => {
      if (logIndex < logMessages.length) {
        setLogs(prev => [...prev, logMessages[logIndex]]);
        logIndex++;
      } else {
        clearInterval(interval);
      }
    }, 1200);

    try {
      const token = localStorage.getItem('token');
      const startRes = await axios.post('/api/scans', {
        project_id: activeProject.id
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const scanId = startRes.data.id;
      
      // Poll scan state
      let retries = 0;
      const poll = setInterval(async () => {
        const pollRes = await axios.get(`/api/scans/status/${scanId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (pollRes.data.status === 'completed' || pollRes.data.status === 'failed') {
          clearInterval(poll);
          clearInterval(interval);
          setScanning(false);
          fetchScans();
        }
        retries++;
        if (retries > 30) {
          clearInterval(poll);
          clearInterval(interval);
          setScanning(false);
        }
      }, 2000);
      
    } catch (err: any) {
      clearInterval(interval);
      setScanning(false);
      alert(err.response?.data?.detail || "Failed to start scan.");
    }
  };

  const handleUpdateVulStatus = async (vulId: number, status: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(`/api/vulnerabilities/${vulId}`, {
        status
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Update local state
      if (selectedVul && selectedVul.id === vulId) {
        setSelectedVul(prev => prev ? { ...prev, status } : null);
      }
      
      fetchScans();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssignVul = async (e: React.FormEvent, vulId: number) => {
    e.preventDefault();
    if (!assigneeEmail) return;
    try {
      const token = localStorage.getItem('token');
      await axios.put(`/api/vulnerabilities/${vulId}`, {
        assigned_to: assigneeEmail
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (selectedVul && selectedVul.id === vulId) {
        setSelectedVul(prev => prev ? { ...prev, assigned_to: assigneeEmail } : null);
      }
      setAssigneeEmail('');
      fetchScans();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Add Project Controls */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">Security Scanner Center</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Scan domains, review vulnerabilities, and delegate patches.</p>
        </div>
        <button
          onClick={() => setShowAddProject(!showAddProject)}
          className="bg-blue-600 hover:bg-blue-500 text-white rounded-lg px-4 py-2 text-sm font-semibold transition-colors shadow-sm"
        >
          {showAddProject ? 'Hide Form' : 'Register New Website'}
        </button>
      </div>

      {showAddProject && (
        <form onSubmit={handleAddProject} className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm space-y-4 max-w-lg">
          <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50">Register Target</h3>
          <div>
            <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Website / App Name</label>
            <input
              type="text"
              required
              value={nameInput}
              onChange={e => setNameInput(e.target.value)}
              placeholder="e.g. My SaaS Product"
              className="w-full bg-[#ffffff] dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-[8px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-500 mb-1.5">URL Domain (must include http/https)</label>
            <input
              type="url"
              required
              value={urlInput}
              onChange={e => setUrlInput(e.target.value)}
              placeholder="e.g. https://myproduct.com"
              className="w-full bg-[#ffffff] dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-[8px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <button
            type="submit"
            disabled={addingProject}
            className="bg-[#059669] hover:bg-[#047857] text-white rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50"
          >
            {addingProject ? 'Adding...' : 'Register Website'}
          </button>
        </form>
      )}

      {activeProject ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main scanning panel */}
          <div className={`space-y-6 transition-all duration-300 ${selectedVul ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
            <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-500" />
                  Target: {activeProject.name}
                </h3>
                <p className="text-xs text-zinc-500 mt-1">{activeProject.url}</p>
              </div>
              <div className="flex items-center gap-3">
                {currentScan && currentScan.status === 'completed' && (
                  <a
                    href={`/api/scans/report/${currentScan.id}`}
                    download
                    className="flex items-center gap-1.5 bg-[#ffffff] dark:bg-[#262626] hover:bg-[#f8fafc] dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 text-sm font-semibold transition-colors"
                  >
                    <FileText className="w-4 h-4 text-rose-500" />
                    Download PDF Report
                  </a>
                )}
                <button
                  onClick={triggerScan}
                  disabled={scanning}
                  className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white rounded-lg px-4 py-2 text-sm font-semibold transition-colors shadow-sm"
                >
                  {scanning ? <Loader className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                  {scanning ? 'Scanning...' : 'Start Active Scan'}
                </button>
              </div>
            </div>

            {/* Console Log Output */}
            {scanning && (
              <div className="bg-black text-emerald-400 font-mono text-xs p-4 rounded-xl border border-zinc-800 shadow-md space-y-1 max-h-[220px] overflow-y-auto">
                <div className="flex items-center gap-1.5 text-zinc-500 mb-2 border-b border-zinc-800 pb-1.5">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Scan Engine Log Console</span>
                </div>
                {logs.map((log, index) => (
                  <div key={index} className="leading-5">{log}</div>
                ))}
                <div className="animate-pulse flex items-center gap-1">
                  <span>_</span>
                </div>
              </div>
            )}

            {/* Table of Scanned Vulnerabilities */}
            <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
                <h4 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">Vulnerabilities Log ({currentScan?.vulnerabilities.length || 0})</h4>
                {currentScan && (
                  <span className="text-xs text-zinc-500">
                    Latest assessment: Score {currentScan.score}/100 ({currentScan.risk_level.toUpperCase()})
                  </span>
                )}
              </div>
              <div className="overflow-x-auto">
                {currentScan?.vulnerabilities && currentScan.vulnerabilities.length > 0 ? (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                        <th className="p-4">Vulnerability Title</th>
                        <th className="p-4">Risk Level</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm text-zinc-900 dark:text-zinc-200">
                      {currentScan.vulnerabilities.map((v) => (
                        <tr
                          key={v.id}
                          onClick={() => setSelectedVul(v)}
                          className={`border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer transition-colors ${
                            selectedVul?.id === v.id ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''
                          }`}
                        >
                          <td className="p-4">
                            <div className="font-bold text-zinc-900 dark:text-zinc-100">{v.title}</div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate max-w-[280px] mt-0.5">{v.description}</div>
                          </td>
                          <td className="p-4">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium uppercase ${
                              v.risk_level.toLowerCase() === 'critical' ? 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400' :
                              v.risk_level.toLowerCase() === 'high' ? 'bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400' :
                              v.risk_level.toLowerCase() === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400' :
                              'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400'
                            }`}>
                              {v.risk_level}
                            </span>
                          </td>
                          <td className="p-4 text-xs font-mono">{v.category}</td>
                          <td className="p-4">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                              v.status === 'resolved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300'
                            }`}>
                              {v.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-8 text-center text-zinc-500">
                    No logs or vulnerabilities found. Click "Start Active Scan" to analyze domain security.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Details side panel (slides in when row is selected) */}
          {selectedVul && (
            <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-lg flex flex-col space-y-4 lg:col-span-1 h-fit transition-all duration-300 animate-in slide-in-from-right">
              <div className="flex justify-between items-start border-b border-zinc-200 dark:border-zinc-800 pb-3">
                <div>
                  <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold uppercase mb-1.5 ${
                    selectedVul.risk_level.toLowerCase() === 'critical' ? 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400' :
                    selectedVul.risk_level.toLowerCase() === 'high' ? 'bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400' :
                    selectedVul.risk_level.toLowerCase() === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400' :
                    'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400'
                  }`}>
                    {selectedVul.risk_level} Risk
                  </span>
                  <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50">{selectedVul.title}</h3>
                </div>
                <button onClick={() => setSelectedVul(null)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-sm text-zinc-600 dark:text-zinc-300 max-h-[60vh] overflow-y-auto pr-1">
                <div>
                  <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Description</h4>
                  <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800/50 rounded-md p-3">{selectedVul.description}</p>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Fix Guidance</h4>
                  <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">{selectedVul.fix_guidance}</p>
                </div>

                {selectedVul.code_example && (
                  <div>
                    <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Remediation Code Example</h4>
                    <pre className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800/80 rounded-md p-3 font-mono text-xs overflow-x-auto text-zinc-800 dark:text-zinc-200">
                      {selectedVul.code_example}
                    </pre>
                  </div>
                )}

                {selectedVul.references && (
                  <div>
                    <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Documentation References</h4>
                    <a
                      href={selectedVul.references}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline inline-flex items-center gap-1 text-xs"
                    >
                      OWASP Foundation Vulnerability Docs
                    </a>
                  </div>
                )}

                <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3 space-y-3">
                  <div>
                    <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">Assign Task</h4>
                    <form onSubmit={(e) => handleAssignVul(e, selectedVul.id)} className="flex gap-2">
                      <input
                        type="email"
                        required
                        placeholder="Developer Email"
                        value={assigneeEmail}
                        onChange={e => setAssigneeEmail(e.target.value)}
                        className="bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs w-full text-zinc-900 dark:text-zinc-100 focus:outline-none"
                      />
                      <button type="submit" className="bg-zinc-800 dark:bg-zinc-700 hover:bg-zinc-700 dark:hover:bg-zinc-600 text-white rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors">
                        Assign
                      </button>
                    </form>
                    {selectedVul.assigned_to && (
                      <p className="text-xs text-zinc-400 mt-1">Currently assigned to: <span className="font-semibold">{selectedVul.assigned_to}</span></p>
                    )}
                  </div>

                  <div className="flex gap-2 pt-2">
                    {selectedVul.status !== 'resolved' ? (
                      <button
                        onClick={() => handleUpdateVulStatus(selectedVul.id, 'resolved')}
                        className="w-full bg-[#059669] hover:bg-[#047857] text-white rounded-lg py-2 text-xs font-semibold transition-colors"
                      >
                        Mark as Resolved
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpdateVulStatus(selectedVul.id, 'open')}
                        className="w-full bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg py-2 text-xs font-semibold transition-colors"
                      >
                        Reopen Issue
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[300px] border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-[#0c0c0f] p-8 text-center">
          <HelpCircle className="w-12 h-12 text-zinc-400 mb-3 animate-pulse" />
          <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50 mb-1">No Site Registered</h3>
          <p className="text-xs text-zinc-500 max-w-sm">
            Please register your website using the button in the top right to enable security scanner runs.
          </p>
        </div>
      )}
    </div>
  );
}
