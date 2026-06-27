import React, { useEffect, useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Select } from '../../components/ui/Select';
import interviewService from '../../services/interviewService';
import adminService from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { Link } from 'react-router-dom';
import { ClipboardCopy, Eye, Trash2, Plus } from 'lucide-react';

export const InterviewsPage: React.FC = () => {
  const { showToast } = useToast();
  const [interviews, setInterviews] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [jobFilter, setJobFilter] = useState('');

  useEffect(() => {
    fetchInterviews();
    fetchJobs();
  }, [statusFilter, jobFilter]);

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      const res = await interviewService.list({
        status: statusFilter || undefined,
        job: jobFilter || undefined,
      });
      setInterviews(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await adminService.listJobs({ status: 'open' });
      setJobs(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const copyInviteLink = (token: string) => {
    const inviteLink = `${window.location.origin}/interview/join/${token}`;
    navigator.clipboard.writeText(inviteLink);
    showToast('Invitation link copied to clipboard!', 'success');
  };

  const handleCancel = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this interview?')) return;
    try {
      await interviewService.cancel(id);
      showToast('Interview cancelled successfully.', 'success');
      fetchInterviews();
    } catch (e) {
      showToast('Cancellation failed.', 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Interview Sessions"
        description="Monitor candidates scheduling and active rooms."
      />

      {/* Filter Row */}
      <Card className="flex flex-col md:flex-row gap-4 mb-8">
        <Select
          label="Filter by Status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: '', label: 'All Statuses' },
            { value: 'invited', label: 'Invited' },
            { value: 'pending', label: 'Pending Start' },
            { value: 'in-progress', label: 'In Progress' },
            { value: 'completed', label: 'Completed' },
            { value: 'expired', label: 'Expired' },
            { value: 'cancelled', label: 'Cancelled' },
          ]}
          className="md:w-64"
        />

        <Select
          label="Filter by Job opening"
          value={jobFilter}
          onChange={(e) => setJobFilter(e.target.value)}
          options={[
            { value: '', label: 'All Job Roles' },
            ...jobs.map((j) => ({ value: j._id, label: j.title })),
          ]}
          className="md:w-64"
        />
      </Card>

      {loading ? (
        <Card className="text-center py-12 text-slate-500 text-sm">Retrieving interview records...</Card>
      ) : interviews.length === 0 ? (
        <Card className="text-center py-12 text-slate-500 text-sm">No scheduled sessions matches the filters.</Card>
      ) : (
        <Table headers={['Candidate', 'Job opening', 'Active Round', 'Status', 'Date Scheduled', 'AI Grade', 'Actions']}>
          {interviews.map((item) => (
            <TableRow key={item._id}>
              <TableCell className="font-semibold text-white">
                <div className="flex flex-col">
                  <span>{item.candidate?.name || 'Jane Doe'}</span>
                  <span className="text-[10px] text-slate-400 font-mono mt-0.5">{item.candidate?.email}</span>
                </div>
              </TableCell>
              <TableCell>{item.job?.title || 'Assigned Job'}</TableCell>
              <TableCell>Round {item.currentRound}</TableCell>
              <TableCell>
                <Badge status={item.status} />
              </TableCell>
              <TableCell>{new Date(item.scheduledAt).toLocaleString()}</TableCell>
              <TableCell className="font-mono font-bold text-slate-200">
                {item.overallEvaluation ? (
                  <span className="text-emerald-400">{item.overallEvaluation.overallScore} / 100</span>
                ) : (
                  'N/A'
                )}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Link to={`/recruiter/interviews/${item._id}`}>
                    <Button variant="secondary" size="sm" className="gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      Inspect
                    </Button>
                  </Link>

                  {item.status === 'invited' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyInviteLink(item.invitationToken)}
                      className="text-[#6366F1] hover:text-[#5558E3] gap-1"
                    >
                      <ClipboardCopy className="w-3.5 h-3.5" />
                      Copy Link
                    </Button>
                  )}

                  {['invited', 'pending'].includes(item.status) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCancel(item._id)}
                      className="text-rose-500 hover:text-rose-400 gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Cancel
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      )}
    </>
  );
};

export default InterviewsPage;
