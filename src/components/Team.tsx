import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UserPlus, User, Shield, Mail, CheckCircle } from 'lucide-react';

interface TeamMember {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

export default function Team() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Developer');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/team', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMembers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('/api/team', {
        email: inviteEmail,
        role: inviteRole
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setSuccessMsg(res.data.message);
      
      // Add member locally to demonstrate collaboration reactivity
      const newMember: TeamMember = {
        id: Date.now(),
        name: inviteEmail.split('@')[0],
        email: inviteEmail,
        role: inviteRole,
        status: 'pending'
      };
      setMembers(prev => [...prev, newMember]);
      setInviteEmail('');
      
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">Team & Access Management</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Invite developers, allocate vulnerability assignments, and manage roles.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team list (2/3 width) */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden lg:col-span-2">
          <div className="p-4 border-b border-zinc-200 dark:border-zinc-800">
            <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">Authorized Staff ({members.length})</h3>
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {members.map((m) => (
              <div key={m.id} className="p-4 flex items-center justify-between hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-650 dark:text-zinc-450">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-950 dark:text-zinc-50 capitalize">{m.name}</h4>
                    <p className="text-xs text-zinc-500 flex items-center gap-1.5 mt-0.5">
                      <Mail className="w-3.5 h-3.5" /> {m.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-450 border border-blue-100/50 dark:border-blue-900/30">
                    {m.role}
                  </span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xxs font-semibold uppercase ${
                    m.status === 'active' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400'
                  }`}>
                    {m.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Invite Member form (1/3 width) */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm h-fit">
          <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50 mb-4 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-blue-500" />
            Invite Staff Member
          </h3>
          
          {successMsg && (
            <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-400 rounded-lg p-3 text-xs mb-4 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleInvite} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={e => setInviteEmail(e.target.value)}
                placeholder="e.g. dev@company.com"
                className="w-full bg-[#ffffff] dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-[8px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-zinc-950 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-500 mb-1.5">System Access Role</label>
              <select
                value={inviteRole}
                onChange={e => setInviteRole(e.target.value)}
                className="w-full bg-[#ffffff] dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-[8px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-zinc-950 dark:text-zinc-100"
              >
                <option value="Developer">Developer (Remediation Patches)</option>
                <option value="Security Engineer">Security Engineer (Scan Execution)</option>
                <option value="Admin">Admin (Configuration & Billing)</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full bg-[#059669] hover:bg-[#047857] text-[#000000] text-white rounded-lg py-2 text-sm font-semibold transition-colors shadow-sm"
            >
              Send Access Invitation
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
