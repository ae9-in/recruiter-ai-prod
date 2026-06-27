import React, { useEffect, useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { DonutChart } from '../../components/charts/DonutChart';
import reportService from '../../services/reportService';
import adminService from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { FileSpreadsheet, FileText, Download } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const { showToast } = useToast();
  const [metrics, setMetrics] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const metricsRes = await reportService.getSummary();
      setMetrics(metricsRes.data);

      const usersRes = await adminService.listUsers();
      // Recruiter stats mock values matching active recruiters
      setUsersList(usersRes.data.filter((u: any) => u.role === 'recruiter'));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleExcelExport = async () => {
    try {
      showToast('Compiling Excel spreadsheet sheets...', 'info');
      await reportService.exportExcel();
      showToast('Excel report downloaded successfully!', 'success');
    } catch (e) {
      showToast('Excel compile failed.', 'error');
    }
  };

  const handlePdfExport = async () => {
    try {
      showToast('Rendering PDF performance review...', 'info');
      await reportService.exportPdf();
      showToast('PDF report downloaded successfully!', 'success');
    } catch (e) {
      showToast('PDF compilation failed.', 'error');
    }
  };

  const decisionPieData = [
    { name: 'Shortlisted', value: metrics?.decisionsBreakdown?.shortlist || 0 },
    { name: 'On Hold', value: metrics?.decisionsBreakdown?.hold || 0 },
    { name: 'Rejected', value: metrics?.decisionsBreakdown?.reject || 0 },
    { name: 'Undecided', value: metrics?.decisionsBreakdown?.pending || 0 },
  ];

  return (
    <>
      <PageHeader
        title="Analytics & Executive Reports"
        description="Monitor system-wide metrics and download styled spreadsheet reports."
      />

      {loading ? (
        <Card className="text-center py-12 text-slate-500 text-sm">Aggregating platform logs...</Card>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* KPI statistics summary list */}
            <Card className="flex flex-col gap-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5">
                Performance Scorecard
              </h3>
              <div className="flex justify-between items-center bg-[#1C2333]/30 border border-[#2A3347]/50 rounded-lg p-3">
                <span className="text-xs text-slate-300">Completion Ratio</span>
                <span className="text-xs font-bold font-mono text-emerald-400">{metrics?.completionRate}%</span>
              </div>
              <div className="flex justify-between items-center bg-[#1C2333]/30 border border-[#2A3347]/50 rounded-lg p-3">
                <span className="text-xs text-slate-300">System Average AI Grade</span>
                <span className="text-xs font-bold font-mono text-[#6366F1]">{metrics?.averageScore} / 100</span>
              </div>
              <div className="flex justify-between items-center bg-[#1C2333]/30 border border-[#2A3347]/50 rounded-lg p-3">
                <span className="text-xs text-slate-300">Shortlisted Ratios</span>
                <span className="text-xs font-bold font-mono text-indigo-400">{metrics?.shortlistedCount} sessions</span>
              </div>

              <div className="flex flex-col gap-2 mt-4">
                <Button onClick={handleExcelExport} className="gap-2 w-full justify-center">
                  <FileSpreadsheet className="w-4 h-4" />
                  Export to Excel Sheet
                </Button>
                <Button variant="secondary" onClick={handlePdfExport} className="gap-2 w-full justify-center">
                  <FileText className="w-4 h-4" />
                  Download PDF Report
                </Button>
              </div>
            </Card>

            {/* outcomes donut summary */}
            <Card className="lg:col-span-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5 mb-4">
                Session Outcomes Distribution
              </h3>
              <DonutChart data={decisionPieData} size={200} />
            </Card>
          </div>

          {/* Recruiter stats metrics table */}
          <div>
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest mb-4">Recruiter Productivity</h3>
            {usersList.length === 0 ? (
              <Card className="text-center py-6 text-slate-500 text-sm">No recruiter statistics logged.</Card>
            ) : (
              <Table headers={['Recruiter Name', 'Email Account', 'Scope Department', 'System Status']}>
                {usersList.map((u) => (
                  <TableRow key={u._id}>
                    <TableCell className="font-semibold text-white">{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{u.department?.name || 'Unassigned'}</TableCell>
                    <TableCell>
                      <span className={`w-2 h-2 rounded-full inline-block mr-2 ${u.isActive ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </TableCell>
                  </TableRow>
                ))}
              </Table>
            )}
          </div>
        </>
      )}
    </>
  );
};

export default ReportsPage;
