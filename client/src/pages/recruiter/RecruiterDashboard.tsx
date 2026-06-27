import React, { useEffect, useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { BarChart } from '../../components/charts/BarChart';
import { LineChart } from '../../components/charts/LineChart';
import reportService from '../../services/reportService';
import interviewService from '../../services/interviewService';
import candidateService from '../../services/candidateService';
import adminService from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { Link } from 'react-router-dom';
import { Calendar, UserPlus, FileDown, CheckCircle, Clock, AlertTriangle, ClipboardCopy } from 'lucide-react';

export const RecruiterDashboard: React.FC = () => {
  const { showToast } = useToast();
  
  // Data States
  const [metrics, setMetrics] = useState<any>(null);
  const [recentInterviews, setRecentInterviews] = useState<any[]>([]);
  const [candidatesList, setCandidatesList] = useState<any[]>([]);
  const [jobsList, setJobsList] = useState<any[]>([]);
  
  // Modal states
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState('');
  const [selectedJob, setSelectedJob] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const summaryRes = await reportService.getSummary();
      setMetrics(summaryRes.data);

      const interviewsRes = await interviewService.list();
      setRecentInterviews(interviewsRes.data.slice(0, 5));

      const candidatesRes = await candidateService.list();
      setCandidatesList(candidatesRes.data);

      const jobsRes = await adminService.listJobs({ status: 'open' });
      setJobsList(jobsRes.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCandidate || !selectedJob || !scheduleDate || !expiryDate) {
      showToast('Please fill out all fields.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      // Find template of selected job
      const jobObj = jobsList.find((j) => j._id === selectedJob);
      if (!jobObj) throw new Error('Job template mapping not found');

      await interviewService.schedule({
        candidate: selectedCandidate,
        job: selectedJob,
        template: jobObj.template._id || jobObj.template,
        scheduledAt: new Date(scheduleDate).toISOString(),
        expiresAt: new Date(expiryDate).toISOString(),
        sendEmail: true,
      });

      showToast('Interview scheduled and invitation link dispatched!', 'success');
      setIsScheduleOpen(false);
      fetchData();
    } catch (err: any) {
      showToast(err.message || 'Scheduling failed.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Mock charts
  const outcomeData = [
    { name: 'Shortlisted', value: metrics?.decisionsBreakdown?.shortlist || 12 },
    { name: 'On Hold', value: metrics?.decisionsBreakdown?.hold || 8 },
    { name: 'Rejected', value: metrics?.decisionsBreakdown?.reject || 4 },
  ];

  const trendData = [
    { name: 'Mon', value: 4 },
    { name: 'Tue', value: 6 },
    { name: 'Wed', value: 8 },
    { name: 'Thu', value: 5 },
    { name: 'Fri', value: 10 },
  ];

  return (
    <>
      <PageHeader
        title="Recruiter Command Center"
        description="Hire Smarter. Interview Faster. Decide Confidently."
        actions={
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => reportService.exportExcel()} className="gap-2">
              <FileDown className="w-4 h-4" />
              Download Report
            </Button>
            <Button onClick={() => setIsScheduleOpen(true)} className="gap-2">
              <Calendar className="w-4 h-4" />
              Schedule Interview
            </Button>
          </div>
        }
      />

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="flex items-center gap-4 relative overflow-hidden group">
          <div className="w-12 h-12 rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/20 flex items-center justify-center text-[#6366F1] group-hover:scale-105 transition-all">
            <ClipboardCopy className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest leading-none">Total Sessions</span>
            <h3 className="text-2xl font-bold text-white mt-1.5 leading-none">{metrics?.totalInterviews || 0}</h3>
          </div>
        </Card>

        <Card className="flex items-center gap-4 relative overflow-hidden group">
          <div className="w-12 h-12 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-all">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest leading-none">Completed</span>
            <h3 className="text-2xl font-bold text-white mt-1.5 leading-none">{metrics?.completedInterviews || 0}</h3>
          </div>
        </Card>

        <Card className="flex items-center gap-4 relative overflow-hidden group">
          <div className="w-12 h-12 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-all">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest leading-none">Pending Slots</span>
            <h3 className="text-2xl font-bold text-white mt-1.5 leading-none">{metrics?.pendingInterviews || 0}</h3>
          </div>
        </Card>

        <Card className="flex items-center gap-4 relative overflow-hidden group">
          <div className="w-12 h-12 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 group-hover:scale-105 transition-all">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest leading-none">Expired</span>
            <h3 className="text-2xl font-bold text-white mt-1.5 leading-none">{metrics?.expiredInterviews || 0}</h3>
          </div>
        </Card>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        <Card>
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-6">Outcome Distribution</h4>
          <BarChart data={outcomeData} size={220} />
        </Card>
        <Card>
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-6">Weekly Session Rates</h4>
          <LineChart data={trendData} size={220} />
        </Card>
      </div>

      {/* Recent Interviews Grid */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest">Recent Interview Invitations</h3>
          <Link to="/recruiter/interviews" className="text-xs text-[#6366F1] font-semibold hover:text-[#5558E3]">
            View all sessions →
          </Link>
        </div>

        {recentInterviews.length === 0 ? (
          <Card className="text-center py-12 text-slate-500 text-sm">No scheduled sessions recorded.</Card>
        ) : (
          <Table headers={['Candidate Name', 'Job Role', 'Status', 'Date Scheduled', 'Overall Score', 'Actions']}>
            {recentInterviews.map((item) => (
              <TableRow key={item._id}>
                <TableCell className="font-semibold text-white">{(item.candidate as any)?.name || 'Guest'}</TableCell>
                <TableCell>{(item.job as any)?.title || 'Assigned Job'}</TableCell>
                <TableCell>
                  <Badge status={item.status} />
                </TableCell>
                <TableCell>{new Date(item.scheduledAt).toLocaleDateString()}</TableCell>
                <TableCell className="font-mono font-bold text-slate-200">
                  {item.overallEvaluation ? `${item.overallEvaluation.overallScore} / 100` : 'N/A'}
                </TableCell>
                <TableCell>
                  <Link to={`/recruiter/interviews/${item._id}`}>
                    <Button variant="secondary" size="sm">
                      Inspect
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </Table>
        )}
      </div>

      {/* Schedule Interview Modal */}
      <Modal isOpen={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} title="Schedule Candidate Session">
        <form onSubmit={handleSchedule} className="flex flex-col gap-4">
          <Select
            label="Target Candidate"
            value={selectedCandidate}
            onChange={(e) => setSelectedCandidate(e.target.value)}
            options={[
              { value: '', label: 'Select candidate...' },
              ...candidatesList.map((c) => ({ value: c._id, label: `${c.name} (${c.email})` })),
            ]}
          />

          <Select
            label="Assigned Opening / Role"
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            options={[
              { value: '', label: 'Select job opening...' },
              ...jobsList.map((j) => ({ value: j._id, label: j.title })),
            ]}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              type="datetime-local"
              label="Interview Date"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
            />
            <Input
              type="datetime-local"
              label="Link Expiration Date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
            />
          </div>

          <Button type="submit" loading={isSubmitting} className="w-full mt-4">
            Schedule & Dispatch Link
          </Button>
        </form>
      </Modal>
    </>
  );
};

export default RecruiterDashboard;
