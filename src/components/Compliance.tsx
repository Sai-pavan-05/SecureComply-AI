import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Award, CheckCircle, Circle, AlertCircle, FileText, Download } from 'lucide-react';

interface Project {
  id: number;
  name: string;
  url: string;
}

interface ComplianceState {
  id: number;
  project_id: number;
  standard: string;
  status_json: { [key: string]: string };
  updated_at: string;
}

export default function Compliance({ activeProject }: { activeProject: Project | null }) {
  const [states, setStates] = useState<ComplianceState[]>([]);
  const [selectedStandard, setSelectedStandard] = useState<string>('GDPR');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeProject) {
      fetchCompliance();
    }
  }, [activeProject]);

  const fetchCompliance = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/compliance/${activeProject?.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStates(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleCheck = async (stdName: string, checkKey: string) => {
    const targetState = states.find(s => s.standard === stdName);
    if (!targetState) return;

    const newStatusJson = { ...targetState.status_json };
    const currentStatus = newStatusJson[checkKey];
    
    // Toggle: pending -> passed -> failed -> pending
    if (currentStatus === 'pending') newStatusJson[checkKey] = 'passed';
    else if (currentStatus === 'passed') newStatusJson[checkKey] = 'failed';
    else newStatusJson[checkKey] = 'pending';

    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(`/api/compliance/${targetState.id}`, {
        status_json: newStatusJson
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setStates(prev => prev.map(s => s.id === targetState.id ? res.data : s));
    } catch (err) {
      console.error(err);
    }
  };

  const getStandardProgress = (std: ComplianceState | undefined) => {
    if (!std || !std.status_json) return 0;
    const items = Object.values(std.status_json);
    const passed = items.filter(v => v === 'passed').length;
    return Math.round((passed / items.length) * 100);
  };

  const currentStandardData = states.find(s => s.standard === selectedStandard);
  const GDPR_state = states.find(s => s.standard === 'GDPR');
  const SOC2_state = states.find(s => s.standard === 'SOC2');
  const ISO_state = states.find(s => s.standard === 'ISO27001');
  const HIPAA_state = states.find(s => s.standard === 'HIPAA');
  const PCI_state = states.find(s => s.standard === 'PCIDSS');

  if (!activeProject) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-[#0c0c0f] p-8 text-center">
        <Award className="w-12 h-12 text-zinc-400 mb-3" />
        <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50 mb-1">No Site Registered</h3>
        <p className="text-xs text-zinc-500 max-w-sm">
          Please register your website to track and generate regulatory compliance standards.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">Compliance Assurance Center</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Generate documents and self-assess checklists for regulatory standards.</p>
      </div>

      {/* Grid of compliance cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[
          { id: 'GDPR', title: 'GDPR', state: GDPR_state, desc: 'EU Privacy' },
          { id: 'SOC2', title: 'SOC 2', state: SOC2_state, desc: 'Trust & Security' },
          { id: 'ISO27001', title: 'ISO 27001', state: ISO_state, desc: 'Security Mgmt' },
          { id: 'HIPAA', title: 'HIPAA', state: HIPAA_state, desc: 'Health Privacy' },
          { id: 'PCIDSS', title: 'PCI DSS', state: PCI_state, desc: 'Payment Security' }
        ].map((c) => {
          const progress = getStandardProgress(c.state);
          return (
            <button
              key={c.id}
              onClick={() => setSelectedStandard(c.id)}
              className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all shadow-sm bg-white dark:bg-[#0c0c0f] ${
                selectedStandard === c.id
                  ? 'border-blue-500 ring-2 ring-blue-500/20'
                  : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-350 dark:hover:border-zinc-700'
              }`}
            >
              <div>
                <Award className={`w-6 h-6 mb-2 ${selectedStandard === c.id ? 'text-blue-500' : 'text-zinc-400'}`} />
                <h4 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">{c.title}</h4>
                <p className="text-xxs text-zinc-500 mt-0.5">{c.desc}</p>
              </div>
              <div className="mt-4 w-full">
                <div className="flex justify-between text-xxs text-zinc-500 font-semibold mb-1">
                  <span>Progress</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1 rounded-full overflow-hidden">
                  <div className="bg-blue-500 h-full rounded-full" style={{ width: `${progress}%` }} />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main compliance checklist display */}
      {currentStandardData && (
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50">{selectedStandard} Compliance Audit Checklist</h3>
              <p className="text-xs text-zinc-500 mt-1">Click a check to toggle status: Pending ➜ Passed ➜ Failed</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-zinc-500">Updated: {new Date(currentStandardData.updated_at).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="space-y-3">
            {Object.entries(currentStandardData.status_json).map(([check, status]) => (
              <div
                key={check}
                onClick={() => toggleCheck(selectedStandard, check)}
                className="flex items-center justify-between p-3.5 border border-zinc-150 dark:border-zinc-800/80 hover:border-zinc-200 dark:hover:border-zinc-750 bg-zinc-50/50 dark:bg-zinc-900/30 rounded-xl cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3">
                  {status === 'passed' ? (
                    <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                  ) : status === 'failed' ? (
                    <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-zinc-400 shrink-0" />
                  )}
                  <span className="text-xs font-medium text-zinc-800 dark:text-zinc-250">{check}</span>
                </div>
                <div>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xxs font-semibold uppercase ${
                    status === 'passed' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' :
                    status === 'failed' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/30 dark:text-rose-400' :
                    'bg-zinc-100 text-zinc-850 dark:bg-zinc-800 dark:text-zinc-350'
                  }`}>
                    {status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
