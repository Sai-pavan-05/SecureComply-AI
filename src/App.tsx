import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Shield, LayoutDashboard, Search, MessageSquareCode, Award, Users, Sun, Moon, LogOut, Loader, PlusCircle } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Scanner from './components/Scanner';
import AIAssistant from './components/AIAssistant';
import Compliance from './components/Compliance';
import Team from './components/Team';

interface User {
  id: number;
  email: string;
  full_name: string;
  plan: string;
}

interface Project {
  id: number;
  name: string;
  url: string;
}

export default function App() {
  // Theme state (dark mode by default)
  const [darkMode, setDarkMode] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [activeTab, setActiveTab] = useState<'dashboard' | 'scanner' | 'ai' | 'compliance' | 'team'>('dashboard');
  
  // Projects
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  
  // Auth Form State
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [planSelection, setPlanSelection] = useState('free');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Handle dark mode side-effect
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Fetch current user and projects on load/auth change
  useEffect(() => {
    if (token) {
      fetchUserAndProjects();
    } else {
      setUser(null);
      setProjects([]);
      setActiveProject(null);
    }
  }, [token]);

  const fetchUserAndProjects = async () => {
    try {
      const meRes = await axios.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(meRes.data);

      const projRes = await axios.get('/api/projects', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProjects(projRes.data);
      if (projRes.data.length > 0) {
        setActiveProject(projRes.data[0]);
      }
    } catch (err) {
      console.error(err);
      handleLogout();
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      if (authMode === 'login') {
        const res = await axios.post('/api/auth/login', { email, password });
        localStorage.setItem('token', res.data.access_token);
        setToken(res.data.access_token);
      } else {
        const regRes = await axios.post('/api/auth/register', {
          email,
          password,
          full_name: fullName,
          plan: planSelection
        });
        // Auto login after registration
        const logRes = await axios.post('/api/auth/login', { email, password });
        localStorage.setItem('token', logRes.data.access_token);
        setToken(logRes.data.access_token);
      }
      setEmail('');
      setPassword('');
      setFullName('');
    } catch (err: any) {
      setAuthError(err.response?.data?.detail || "Authentication failed. Try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  // Auth screen
  if (!token || !user) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-[#09090b] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="p-3 bg-blue-100 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded-2xl shadow-sm">
              <Shield className="w-8 h-8 animate-pulse" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">SecureComply AI</h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              AI-Powered Security & Compliance Platform for Small Businesses
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/30 text-rose-800 dark:text-rose-450 rounded-lg text-xs text-center font-medium">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full bg-[#ffffff] dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-[8px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-zinc-950 dark:text-zinc-105"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full bg-[#ffffff] dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-[8px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-zinc-950 dark:text-zinc-105"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#ffffff] dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-[8px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-zinc-950 dark:text-zinc-105"
              />
            </div>

            {authMode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Subscription Plan</label>
                <select
                  value={planSelection}
                  onChange={e => setPlanSelection(e.target.value)}
                  className="w-full bg-[#ffffff] dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-[8px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-zinc-950 dark:text-zinc-105"
                >
                  <option value="free">Free ($0/m - Scan 1 site, weekly reports)</option>
                  <option value="starter">Starter ($15/m - Daily scans, alert emails)</option>
                  <option value="professional">Professional ($49/m - Unlimited sites, APIs, teams)</option>
                  <option value="enterprise">Enterprise (Custom - SSO, Dedicated Support)</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white rounded-lg py-2.5 text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {authLoading && <Loader className="w-4 h-4 animate-spin" />}
              {authMode === 'login' ? 'Sign In to Dashboard' : 'Create SaaS Account'}
            </button>
          </form>

          <div className="text-center text-xs text-zinc-500 dark:text-zinc-400">
            {authMode === 'login' ? (
              <p>
                Don't have an account?{' '}
                <button onClick={() => setAuthMode('register')} className="text-blue-500 hover:underline font-semibold">
                  Register here
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <button onClick={() => setAuthMode('login')} className="text-blue-500 hover:underline font-semibold">
                  Sign in here
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#09090b] flex flex-col lg:flex-row transition-colors">
      
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-64 bg-white dark:bg-[#0c0c0f] border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shrink-0">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-6 h-6 text-blue-500" />
            <span className="font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 text-base">SecureComply AI</span>
          </div>

          {/* Project Switcher */}
          <div className="mb-6 space-y-1.5">
            <label className="block text-xxs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Monitored Web App</label>
            <select
              value={activeProject?.id || ''}
              onChange={(e) => {
                const found = projects.find(p => p.id === Number(e.target.value));
                if (found) setActiveProject(found);
              }}
              className="w-full bg-[#ffffff] dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-[8px] px-2.5 py-1.5 text-xs text-zinc-950 dark:text-zinc-100 focus:outline-none"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
              {projects.length === 0 && <option value="">No Sites Registered</option>}
            </select>
            <button 
              onClick={() => setActiveTab('scanner')} 
              className="text-xxs text-blue-500 hover:text-blue-400 flex items-center gap-1 font-semibold"
            >
              <PlusCircle className="w-3 h-3" /> Add another website
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {[
              { id: 'dashboard', label: 'Security Dashboard', icon: LayoutDashboard },
              { id: 'scanner', label: 'Security Scanner', icon: Search },
              { id: 'ai', label: 'AI Security Consultant', icon: MessageSquareCode },
              { id: 'compliance', label: 'Compliance Hub', icon: Award },
              { id: 'team', label: 'Team & Collaboration', icon: Users }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === item.id
                      ? 'bg-zinc-100 dark:bg-zinc-850 text-blue-600 dark:text-blue-400'
                      : 'text-zinc-550 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950/50 flex items-center justify-center font-bold text-xs text-blue-600 dark:text-blue-400 uppercase">
              {user.email[0]}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">{user.full_name || 'Admin User'}</h4>
              <span className="text-xxs text-zinc-500 font-semibold uppercase">{user.plan} PLAN</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 max-w-[1600px] mx-auto">
        {/* Header bar */}
        <header className="px-6 py-4 flex justify-between items-center border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0f] lg:bg-transparent lg:dark:bg-transparent">
          <h2 className="text-lg font-black tracking-tight text-zinc-950 dark:text-zinc-50 capitalize">
            {activeTab === 'ai' ? 'AI Security Assistant' : activeTab}
          </h2>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-blue-500" />}
            </button>
          </div>
        </header>

        {/* Content container */}
        <div className="p-6 flex-1 overflow-y-auto">
          {activeTab === 'dashboard' && <Dashboard activeProject={activeProject} />}
          {activeTab === 'scanner' && (
            <Scanner activeProject={activeProject} onProjectCreated={fetchUserAndProjects} />
          )}
          {activeTab === 'ai' && <AIAssistant />}
          {activeTab === 'compliance' && <Compliance activeProject={activeProject} />}
          {activeTab === 'team' && <Team />}
        </div>
      </main>

    </div>
  );
}
