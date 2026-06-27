import React, { useEffect, useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import adminService from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { Plus, CheckSquare, XSquare } from 'lucide-react';

export const DepartmentsPage: React.FC = () => {
  const { showToast } = useToast();
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const res = await adminService.listDepartments();
      setDepartments(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code) {
      showToast('Name and code are required.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      await adminService.createDepartment({ name, code });
      showToast('Department created successfully!', 'success');
      setIsCreateOpen(false);
      
      setName('');
      setCode('');
      
      fetchDepartments();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Creation failed.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleStatus = async (id: string, currentActive: boolean) => {
    try {
      await adminService.updateDepartment(id, { isActive: !currentActive });
      showToast('Department status updated.', 'success');
      fetchDepartments();
    } catch (e) {
      showToast('Update failed.', 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Departments Configuration"
        description="Maintain corporate departments scopes."
        actions={
          <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Create Department
          </Button>
        }
      />

      {loading ? (
        <Card className="text-center py-12 text-slate-500 text-sm">Retrieving departments...</Card>
      ) : departments.length === 0 ? (
        <Card className="text-center py-12 text-slate-500 text-sm">No departments configured.</Card>
      ) : (
        <Table headers={['Department Name', 'Corporate Code', 'Status', 'Actions']}>
          {departments.map((d) => (
            <TableRow key={d._id}>
              <TableCell className="font-semibold text-white">{d.name}</TableCell>
              <TableCell className="font-mono text-xs font-bold text-slate-300">{d.code}</TableCell>
              <TableCell>
                <span className={`w-2 h-2 rounded-full inline-block mr-2 ${d.isActive ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                {d.isActive ? 'Active' : 'Deactivated'}
              </TableCell>
              <TableCell>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => toggleStatus(d._id, d.isActive)}
                  className="gap-1"
                >
                  {d.isActive ? <XSquare className="w-3.5 h-3.5 text-rose-500" /> : <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />}
                  {d.isActive ? 'Deactivate' : 'Activate'}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      )}

      {/* Create Department Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Department Scope">
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <Input label="Department Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Engineering" required />
          <Input label="Department Code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. ENG" required />
          <Button type="submit" loading={isSubmitting} className="w-full mt-4">
            Create Department
          </Button>
        </form>
      </Modal>
    </>
  );
};

export default DepartmentsPage;
