import React, { useEffect, useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import adminService from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { Briefcase, EyeOff, CheckSquare, Plus } from 'lucide-react';

export const JobsPage: React.FC = () => {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [description, setDescription] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<'intern' | 'junior' | 'mid' | 'senior' | 'lead'>('mid');
  const [jobType, setJobType] = useState<'full-time' | 'part-time' | 'contract' | 'remote'>('full-time');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [interviewRounds, setInterviewRounds] = useState(1);

  useEffect(() => {
    fetchJobs();
    fetchDepartments();
    fetchTemplates();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await adminService.listJobs();
      setJobs(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await adminService.listDepartments();
      setDepartments(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchTemplates = async () => {
    try {
      const res = await adminService.listTemplates();
      setTemplates(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !selectedDeptId || !selectedTemplateId) {
      showToast('Please fill out all fields.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      await adminService.createJob({
        title,
        department: selectedDeptId,
        description,
        experienceLevel,
        type: jobType,
        template: selectedTemplateId,
        interviewRounds,
      });

      showToast('Job posting created successfully!', 'success');
      setIsCreateOpen(false);
      
      // Clear forms
      setTitle('');
      setSelectedDeptId('');
      setDescription('');
      setSelectedTemplateId('');
      setInterviewRounds(1);

      fetchJobs();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Creation failed.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleDeactivate = async (id: string, currentActive: boolean) => {
    const confirmation = window.confirm(
      `Are you sure you want to ${currentActive ? 'deactivate' : 'activate'} this job posting?`
    );
    if (!confirmation) return;

    try {
      await adminService.updateJob(id, { isActive: !currentActive });
      showToast(`Job posting ${currentActive ? 'deactivated' : 'activated'}.`, 'success');
      fetchJobs();
    } catch (e) {
      showToast('Job update failed.', 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Job Openings"
        description="Configure hiring pipelines and template linkages."
        actions={
          <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Create Job opening
          </Button>
        }
      />

      {loading ? (
        <Card className="text-center py-12 text-slate-500 text-sm">Retrieving job records...</Card>
      ) : jobs.length === 0 ? (
        <Card className="text-center py-12 text-slate-500 text-sm">No job openings created.</Card>
      ) : (
        <Table headers={['Opening Title', 'Department', 'Experience', 'Interview Rounds', 'Link Template', 'Status', 'Actions']}>
          {jobs.map((j) => (
            <TableRow key={j._id}>
              <TableCell className="font-semibold text-white">{j.title}</TableCell>
              <TableCell>{j.department?.name || 'Unscoped'}</TableCell>
              <TableCell className="uppercase text-xs">{j.experienceLevel}</TableCell>
              <TableCell>{j.interviewRounds} Rounds</TableCell>
              <TableCell>{j.template?.name || 'Custom'}</TableCell>
              <TableCell>
                <Badge status={j.status === 'open' && j.isActive ? 'completed' : 'expired'} />
              </TableCell>
              <TableCell>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => toggleDeactivate(j._id, j.isActive)}
                  className="gap-1"
                >
                  {j.isActive ? <EyeOff className="w-3.5 h-3.5 text-rose-500" /> : <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />}
                  {j.isActive ? 'Deactivate' : 'Activate'}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      )}

      {/* Create Job Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Job Opening Pipeline">
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <Input label="Job Title" value={title} onChange={(e) => setTitle(e.target.value)} required />

          <Select
            label="Scope Department"
            value={selectedDeptId}
            onChange={(e) => setSelectedDeptId(e.target.value)}
            options={[
              { value: '', label: 'Select department...' },
              ...departments.map((d) => ({ value: d._id, label: d.name })),
            ]}
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Experience Profile"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value as any)}
              options={[
                { value: 'intern', label: 'Intern' },
                { value: 'junior', label: 'Junior' },
                { value: 'mid', label: 'Mid-Level' },
                { value: 'senior', label: 'Senior' },
                { value: 'lead', label: 'Lead Architect' },
              ]}
            />

            <Select
              label="Job Type"
              value={jobType}
              onChange={(e) => setJobType(e.target.value as any)}
              options={[
                { value: 'full-time', label: 'Full Time' },
                { value: 'part-time', label: 'Part Time' },
                { value: 'contract', label: 'Contract' },
                { value: 'remote', label: 'Remote' },
              ]}
            />
          </div>

          <Select
            label="Assigned Rounds Template"
            value={selectedTemplateId}
            onChange={(e) => setSelectedTemplateId(e.target.value)}
            options={[
              { value: '', label: 'Select round structure template...' },
              ...templates.map((t) => ({ value: t._id, label: t.name })),
            ]}
          />

          <Input
            type="number"
            label="Total Interview Rounds Count"
            value={interviewRounds}
            onChange={(e) => setInterviewRounds(parseInt(e.target.value, 10))}
            min={1}
            max={5}
            required
          />

          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a detailed job description..."
              className="w-full h-24 bg-[#111827] text-white border border-[#2A3347] rounded-lg px-4 py-3 text-sm focus:border-[#6366F1] outline-none placeholder-slate-600 transition-all"
              required
            />
          </div>

          <Button type="submit" loading={isSubmitting} className="w-full mt-2">
            Create Job Opening
          </Button>
        </form>
      </Modal>
    </>
  );
};

export default JobsPage;
