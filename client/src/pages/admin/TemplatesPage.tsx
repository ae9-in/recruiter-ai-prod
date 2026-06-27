import React, { useEffect, useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import adminService from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { FileUp, Trash2, Plus, Copy } from 'lucide-react';

export const TemplatesPage: React.FC = () => {
  const { showToast } = useToast();
  const [templates, setTemplates] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState('');
  
  // Weights (default values)
  const [techWeight, setTechWeight] = useState(40);
  const [commWeight, setCommWeight] = useState(30);
  const [confWeight, setConfWeight] = useState(15);
  const [relWeight, setRelWeight] = useState(10);
  const [aptWeight, setAptWeight] = useState(5);

  useEffect(() => {
    fetchTemplates();
    fetchDepartments();
  }, []);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const res = await adminService.listTemplates();
      setTemplates(res.data);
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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const sum = techWeight + commWeight + confWeight + relWeight + aptWeight;
    if (sum !== 100) {
      showToast(`Evaluation Criteria Weights must equal 100%. Current sum: ${sum}%`, 'warning');
      return;
    }

    if (!selectedDeptId) {
      showToast('Please select a department.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      await adminService.createTemplate({
        name,
        role,
        department: selectedDeptId,
        rounds: [
          {
            roundNumber: 1,
            name: 'Technical Round 1',
            questionCategories: ['technical', 'communication'],
            questionCount: 3,
            timeLimitMinutes: 15,
          },
        ],
        evaluationCriteria: {
          technical: techWeight,
          communication: commWeight,
          confidence: confWeight,
          relevance: relWeight,
          aptitude: aptWeight,
        },
      });

      showToast('Interview template generated successfully!', 'success');
      setIsCreateOpen(false);

      // Clear forms
      setName('');
      setRole('');
      setSelectedDeptId('');

      fetchTemplates();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Creation failed.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await adminService.duplicateTemplate(id);
      showToast('Template cloned successfully!', 'success');
      fetchTemplates();
    } catch (e) {
      showToast('Duplicate failed.', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this template permanently?')) return;
    try {
      await adminService.deleteTemplate(id);
      showToast('Template removed.', 'success');
      fetchTemplates();
    } catch (e) {
      showToast('Deletion failed.', 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Rounds & Weights Templates"
        description="Configure standard testing formats and criteria weights."
        actions={
          <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Create Template
          </Button>
        }
      />

      {loading ? (
        <Card className="text-center py-12 text-slate-500 text-sm">Synchronizing templates...</Card>
      ) : templates.length === 0 ? (
        <Card className="text-center py-12 text-slate-500 text-sm">No templates configured.</Card>
      ) : (
        <Table headers={['Template Name', 'Role Targeting', 'Scope Department', 'Weights Matrix (T/C/Cf/R/A)', 'Actions']}>
          {templates.map((t) => (
            <TableRow key={t._id}>
              <TableCell className="font-semibold text-white">{t.name}</TableCell>
              <TableCell>{t.role}</TableCell>
              <TableCell>{t.department?.name || 'Unscoped'}</TableCell>
              <TableCell className="font-mono text-xs">
                {t.evaluationCriteria?.technical}% / {t.evaluationCriteria?.communication}% /{' '}
                {t.evaluationCriteria?.confidence}% / {t.evaluationCriteria?.relevance}% /{' '}
                {t.evaluationCriteria?.aptitude}%
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => handleDuplicate(t._id)} className="text-[#6366F1] hover:text-[#5558E3] gap-1">
                    <Copy className="w-3.5 h-3.5" /> Clone
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(t._id)} className="text-rose-500 hover:text-rose-400 gap-1">
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      )}

      {/* Create Template Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Template Profile">
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <Input label="Template Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Target Job Role" value={role} onChange={(e) => setRole(e.target.value)} required />

          <Select
            label="Target Department"
            value={selectedDeptId}
            onChange={(e) => setSelectedDeptId(e.target.value)}
            options={[
              { value: '', label: 'Select department...' },
              ...departments.map((d) => ({ value: d._id, label: d.name })),
            ]}
          />

          <div className="border border-[#2A3347] rounded-lg p-4 bg-[#111827]/40 flex flex-col gap-3 mt-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">Evaluation Criteria Weights (%)</span>
            
            <div className="grid grid-cols-5 gap-3">
              <Input type="number" label="Tech" value={techWeight} onChange={(e) => setTechWeight(parseInt(e.target.value, 10))} min={0} max={100} required />
              <Input type="number" label="Comm" value={commWeight} onChange={(e) => setCommWeight(parseInt(e.target.value, 10))} min={0} max={100} required />
              <Input type="number" label="Conf" value={confWeight} onChange={(e) => setConfWeight(parseInt(e.target.value, 10))} min={0} max={100} required />
              <Input type="number" label="Rel" value={relWeight} onChange={(e) => setRelWeight(parseInt(e.target.value, 10))} min={0} max={100} required />
              <Input type="number" label="Apt" value={aptWeight} onChange={(e) => setAptWeight(parseInt(e.target.value, 10))} min={0} max={100} required />
            </div>
            
            <div className="text-[10px] text-slate-400 text-right font-semibold">
              Total Weight: <span className={techWeight + commWeight + confWeight + relWeight + aptWeight === 100 ? 'text-emerald-400' : 'text-rose-500'}>
                {techWeight + commWeight + confWeight + relWeight + aptWeight}%
              </span> (Must equal 100%)
            </div>
          </div>

          <Button type="submit" loading={isSubmitting} className="w-full mt-4">
            Save Template
          </Button>
        </form>
      </Modal>
    </>
  );
};

export default TemplatesPage;
