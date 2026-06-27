import React, { useEffect, useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import adminService from '../../services/adminService';
import reportService from '../../services/reportService';
import { useToast } from '../../hooks/useToast';
import { Link } from 'react-router-dom';
import { Users, Building2, Cpu, ShieldCheck, ClipboardCheck, History } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [metrics, setMetrics] = useState<any>(null);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [recruitersCount, setRecruitersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminSummary();
  }, []);

  const fetchAdminSummary = async () => {
    try {
      setLoading(true);
      const metricsRes = await reportService.getSummary();
      setMetrics(metricsRes.data);

      const logsRes = await adminService.getAuditLogs({ limit: 5 });
      setRecentLogs(logsRes.data.logs);

      const usersRes = await adminService.listUsers();
      setRecruitersCount(usersRes.data.filter((u: any) => u.role === 'recruiter').length);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Admin Control Center"
        description="System health monitors and security auditing tools."
      />

      {loading ? (
        <Card className="text-center py-12 text-slate-500 text-sm">Synchronizing system logs...</Card>
      ) : (
        <>
          {/* KPI summaries */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="flex items-center gap-4 relative overflow-hidden group">
              <div className="w-12 h-12 rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/20 flex items-center justify-center text-[#6366F1]">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest leading-none">Active Recruiters</span>
                <h3 className="text-2xl font-bold text-white mt-1.5 leading-none">{recruitersCount}</h3>
              </div>
            </Card>

            <Card className="flex items-center gap-4 relative overflow-hidden group">
              <div className="w-12 h-12 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest leading-none">Graded Sessions</span>
                <h3 className="text-2xl font-bold text-white mt-1.5 leading-none">{metrics?.completedInterviews || 0}</h3>
              </div>
            </Card>

            <Card className="flex items-center gap-4 relative overflow-hidden group">
              <div className="w-12 h-12 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest leading-none">System Security</span>
                <h3 className="text-2xl font-bold text-white mt-1.5 leading-none">OWASP v10</h3>
              </div>
            </Card>
          </div>

          {/* Quick links settings grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            <Card className="flex flex-col gap-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5">
                Quick Configuration Shortcuts
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <Link to="/admin/users">
                  <Button variant="secondary" className="w-full text-xs">Configure Recruiters</Button>
                </Link>
                <Link to="/admin/jobs">
                  <Button variant="secondary" className="w-full text-xs">Job Openings</Button>
                </Link>
                <Link to="/admin/questions">
                  <Button variant="secondary" className="w-full text-xs">Question Banks</Button>
                </Link>
                <Link to="/admin/ai-config">
                  <Button variant="secondary" className="w-full text-xs">AI Weight Profiles</Button>
                </Link>
              </div>
            </Card>

            {/* System logs status */}
            <Card className="flex flex-col gap-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5 flex items-center justify-between">
                <span>Recent Auditable Actions</span>
                <Link to="/admin/audit-logs" className="text-[10px] text-[#6366F1] font-bold uppercase tracking-wider">
                  View full history →
                </Link>
              </h3>
              <div className="flex flex-col gap-2.5">
                {recentLogs.length === 0 ? (
                  <span className="text-xs text-slate-500">No actions logged yet.</span>
                ) : (
                  recentLogs.map((log) => (
                    <div key={log._id} className="flex justify-between items-center bg-[#1C2333]/30 border border-[#2A3347]/50 rounded-lg px-4.5 py-3 text-xs">
                      <div>
                        <span className="font-bold text-slate-300">{log.action}</span>
                        <span className="text-[10px] text-slate-500 block mt-0.5">Actor: {log.actor?.name || 'System'}</span>
                      </div>
                      <span className="text-slate-500 text-[10px] font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </>
  );
};

export default AdminDashboard;
