import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import axios from 'axios';
import { Shield, AlertTriangle, CheckCircle, Clock, AlertOctagon, TrendingUp, TrendingDown, Layers } from 'lucide-react';

interface Project {
  id: number;
  name: string;
  url: string;
}

interface Scan {
  id: number;
  status: string;
  score: number;
  risk_level: string;
  created_at: string;
  finished_at: string;
  vulnerabilities: any[];
}

export default function Dashboard({ activeProject }: { activeProject: Project | null }) {
  const [scans, setScans] = useState<Scan[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  });

  useEffect(() => {
    if (activeProject) {
      fetchScans();
    }
  }, [activeProject]);

  const fetchScans = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/scans/${activeProject?.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setScans(res.data);
      calculateStats(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (scanList: Scan[]) => {
    const latest = scanList.find(s => s.status === 'completed');
    if (!latest) return;

    let crit = 0, high = 0, med = 0, low = 0;
    latest.vulnerabilities.forEach(v => {
      const r = v.risk_level.toLowerCase();
      if (r === 'critical') crit++;
      else if (r === 'high') high++;
      else if (r === 'medium') med++;
      else if (r === 'low') low++;
    });

    setStats({
      total: latest.vulnerabilities.length,
      critical: crit,
      high: high,
      medium: med,
      low: low
    });
  };

  const latestScan = scans.find(s => s.status === 'completed') || scans[0];

  // ECharts Configurations
  const getGaugeOption = (score: number) => {
    let color = '#10b981'; // Green
    if (score < 50) color = '#ef4444'; // Red
    else if (score < 80) color = '#f59e0b'; // Orange

    return {
      series: [
        {
          type: 'gauge',
          startAngle: 180,
          endAngle: 0,
          center: ['50%', '75%'],
          radius: '90%',
          min: 0,
          max: 100,
          splitNumber: 5,
          axisLine: {
            lineStyle: {
              width: 10,
              color: [
                [0.4, '#ef4444'],
                [0.8, '#f59e0b'],
                [1, '#10b981']
              ]
            }
          },
          pointer: {
            icon: 'path://M12.8,0.7l12,20c0.4,0.7,0.2,1.5-0.5,1.9c-0.2,0.1-0.4,0.1-0.7,0.1H0.4c-0.8,0-1.5-0.7-1.5-1.5c0-0.2,0.1-0.4,0.1-0.6l12-20C11.4,0,12.2,0,12.8,0.7z',
            length: '12%',
            width: 12,
            offsetCenter: [0, '-45%'],
            itemStyle: {
              color: 'auto'
            }
          },
          axisTick: {
            length: 8,
            lineStyle: {
              color: 'auto',
              width: 2
            }
          },
          splitLine: {
            length: 15,
            lineStyle: {
              color: 'auto',
              width: 3
            }
          },
          title: {
            offsetCenter: [0, '-20%'],
            fontSize: 14,
            fontWeight: 'bold',
            color: '#71717a'
          },
          detail: {
            fontSize: 32,
            offsetCenter: [0, '0%'],
            valueAnimation: true,
            formatter: '{value}',
            color: 'auto',
            fontWeight: 'bold'
          },
          data: [
            {
              value: score,
              name: 'Security Score'
            }
          ]
        }
      ]
    };
  };

  const getVulnerabilitiesTrendOption = () => {
    const completedScans = [...scans].filter(s => s.status === 'completed').reverse();
    const dates = completedScans.map(s => new Date(s.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    const scores = completedScans.map(s => s.score);
    const issueCounts = completedScans.map(s => s.vulnerabilities.length);

    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(9, 9, 11, 0.95)',
        borderColor: '#1e1e24',
        textStyle: { color: '#fafafa' }
      },
      legend: {
        data: ['Security Score', 'Vulnerability Count'],
        textStyle: { color: '#71717a' }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: dates.length ? dates : ['No Data'],
        axisLabel: { color: '#71717a' },
        axisLine: { lineStyle: { color: '#1e1e24' } }
      },
      yAxis: [
        {
          type: 'value',
          name: 'Score',
          min: 0,
          max: 100,
          axisLabel: { color: '#71717a' },
          splitLine: { lineStyle: { color: '#1e1e24' } }
        },
        {
          type: 'value',
          name: 'Vulnerabilities',
          axisLabel: { color: '#71717a' },
          splitLine: { show: false }
        }
      ],
      series: [
        {
          name: 'Security Score',
          type: 'line',
          data: scores.length ? scores : [100],
          smooth: true,
          lineStyle: { width: 3, color: '#3b82f6' },
          itemStyle: { color: '#3b82f6' }
        },
        {
          name: 'Vulnerability Count',
          type: 'bar',
          yAxisIndex: 1,
          data: issueCounts.length ? issueCounts : [0],
          itemStyle: { color: '#f59e0b', opacity: 0.8 }
        }
      ]
    };
  };

  if (!activeProject) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-[#0c0c0f] p-8 text-center">
        <Shield className="w-16 h-16 text-blue-500 mb-4 animate-pulse" />
        <h3 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 mb-2">No Website Registered</h3>
        <p className="text-zinc-500 dark:text-zinc-400 max-w-md mb-6">
          To start monitoring and secure your systems, register your website in the navigation panel above or the left menu.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">Risk Level</p>
              <h3 className="text-2xl font-bold text-zinc-950 dark:text-zinc-50 mt-1 capitalize">
                {latestScan ? latestScan.risk_level : 'Safe'}
              </h3>
            </div>
            <div className={`p-2 rounded-lg ${latestScan?.risk_level === 'critical' || latestScan?.risk_level === 'high' ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400'}`}>
              <AlertOctagon className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" /> Stable
            </span>
            <span>compared to last week</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">Total Risks</p>
              <h3 className="text-2xl font-bold text-zinc-950 dark:text-zinc-50 mt-1">
                {stats.total}
              </h3>
            </div>
            <div className="p-2 bg-amber-100 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            {stats.total > 0 ? (
              <span className="flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                <TrendingDown className="w-3.5 h-3.5" /> {stats.total} open
              </span>
            ) : (
              <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle className="w-3.5 h-3.5" /> Clean
              </span>
            )}
            <span>requires attention</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">Compliance Score</p>
              <h3 className="text-2xl font-bold text-zinc-950 dark:text-zinc-50 mt-1">
                85%
              </h3>
            </div>
            <div className="p-2 bg-blue-100 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 rounded-lg">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">12/15</span>
            <span>standard checks passed</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">Latest Run</p>
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50 mt-2 truncate">
                {latestScan ? new Date(latestScan.created_at).toLocaleString() : 'N/A'}
              </h3>
            </div>
            <div className="p-2 bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-semibold text-zinc-900 dark:text-zinc-200">
              {latestScan?.status.toUpperCase() || 'IDLE'}
            </span>
            <span>scan engine state</span>
          </div>
        </div>
      </div>

      {/* Main Charts Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Security Score Gauge */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm lg:col-span-1 flex flex-col justify-between">
          <h4 className="text-base font-bold tracking-tight text-zinc-950 dark:text-zinc-50">Vulnerability Rating</h4>
          <div className="h-[200px] flex items-center justify-center">
            {latestScan ? (
              <ReactECharts option={getGaugeOption(latestScan.score)} style={{ width: '100%', height: '100%' }} />
            ) : (
              <p className="text-sm text-zinc-500">Run a scan to see rating</p>
            )}
          </div>
          <div className="space-y-2 mt-4 text-xs text-zinc-500 dark:text-zinc-400 border-t border-zinc-200 dark:border-zinc-800 pt-3">
            <div className="flex justify-between">
              <span>Critical Risks:</span>
              <span className="font-bold text-rose-600">{stats.critical}</span>
            </div>
            <div className="flex justify-between">
              <span>High Risks:</span>
              <span className="font-bold text-orange-500">{stats.high}</span>
            </div>
            <div className="flex justify-between">
              <span>Medium Risks:</span>
              <span className="font-bold text-amber-500">{stats.medium}</span>
            </div>
            <div className="flex justify-between">
              <span>Low Risks:</span>
              <span className="font-bold text-blue-500">{stats.low}</span>
            </div>
          </div>
        </div>

        {/* Scan History Trend */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm lg:col-span-2">
          <h4 className="text-base font-bold tracking-tight text-zinc-950 dark:text-zinc-50 mb-4">Security Trend (Continuous Scanning)</h4>
          <div className="h-[280px]">
            <ReactECharts option={getVulnerabilitiesTrendOption()} style={{ width: '100%', height: '100%' }} />
          </div>
        </div>
      </div>

      {/* Vulnerabilities Quicklist */}
      <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-[12px] overflow-hidden shadow-sm">
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
          <h4 className="text-base font-bold tracking-tight text-zinc-950 dark:text-zinc-50">Latest Vulnerabilities Details</h4>
          <span className="text-xs font-mono px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
            Target: {activeProject.url}
          </span>
        </div>
        <div className="overflow-x-auto">
          {latestScan?.vulnerabilities && latestScan.vulnerabilities.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  <th className="p-4">Vulnerability</th>
                  <th className="p-4">Risk Level</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Remediation Status</th>
                  <th className="p-4">Assigned To</th>
                </tr>
              </thead>
              <tbody className="text-sm text-zinc-900 dark:text-zinc-200">
                {latestScan.vulnerabilities.map((v) => (
                  <tr key={v.id} className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                    <td className="p-4">
                      <div>
                        <div className="font-bold text-zinc-900 dark:text-zinc-100">{v.title}</div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-1">{v.description}</div>
                      </div>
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
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        v.status === 'resolved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}>
                        {v.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-zinc-500 dark:text-zinc-400">
                      {v.assigned_to || 'Unassigned'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-zinc-500 dark:text-zinc-400">
              No vulnerabilities detected. Run a scan to fetch issues.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
