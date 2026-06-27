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
import authService from '../../services/authService';
import { useToast } from '../../hooks/useToast';
import { UserPlus, UserX, UserCheck } from 'lucide-react';

export const UsersPage: React.FC = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'recruiter'>('recruiter');
  const [selectedDeptId, setSelectedDeptId] = useState('');

  useEffect(() => {
    fetchUsers();
    fetchDepartments();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await adminService.listUsers();
      setUsers(res.data);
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
    if (!name || !email || !password) {
      showToast('Please fill out all fields.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.registerRecruiter({
        name,
        email,
        password,
        role,
        department: selectedDeptId || undefined,
      });

      showToast('User account created successfully!', 'success');
      setIsCreateOpen(false);
      
      // Clear forms
      setName('');
      setEmail('');
      setPassword('');
      setSelectedDeptId('');
      
      fetchUsers();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Creation failed.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleDeactivate = async (id: string, currentActive: boolean) => {
    const confirmation = window.confirm(
      `Are you sure you want to ${currentActive ? 'deactivate' : 'activate'} this user account?`
    );
    if (!confirmation) return;

    try {
      if (currentActive) {
        await adminService.deactivateUser(id);
        showToast('Recruiter account deactivated.', 'success');
      } else {
        await adminService.updateUser(id, { isActive: true });
        showToast('Recruiter account activated.', 'success');
      }
      fetchUsers();
    } catch (e) {
      showToast('Status modification failed.', 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Recruiters & Users"
        description="Provision and audit credential profiles."
        actions={
          <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
            <UserPlus className="w-4 h-4" />
            Provision Recruiter Account
          </Button>
        }
      />

      {loading ? (
        <Card className="text-center py-12 text-slate-500 text-sm">Retrieving users lists...</Card>
      ) : (
        <Table headers={['User Details', 'Role Status', 'Scope Department', 'System Status', 'Actions']}>
          {users.map((u) => (
            <TableRow key={u._id}>
              <TableCell className="font-semibold text-white">
                <div className="flex flex-col">
                  <span>{u.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono mt-0.5">{u.email}</span>
                </div>
              </TableCell>
              <TableCell className="capitalize">{u.role}</TableCell>
              <TableCell>{u.department?.name || 'Unscoped (Global)'}</TableCell>
              <TableCell>
                <span className={`w-2 h-2 rounded-full inline-block mr-2 ${u.isActive ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                {u.isActive ? 'Active' : 'Deactivated'}
              </TableCell>
              <TableCell>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => toggleDeactivate(u._id, u.isActive)}
                  className="gap-1 text-slate-300 hover:text-white"
                >
                  {u.isActive ? <UserX className="w-3.5 h-3.5 text-rose-500" /> : <UserCheck className="w-3.5 h-3.5 text-emerald-400" />}
                  {u.isActive ? 'Deactivate' : 'Activate'}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      )}

      {/* Provision Recruiter Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Provision Corporate Profile">
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <Input label="Recruiter Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input type="email" label="Business Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input type="password" label="Temporary Password" value={password} onChange={(e) => setPassword(e.target.value)} required />

          <Select
            label="Role Privileges"
            value={role}
            onChange={(e) => setRole(e.target.value as any)}
            options={[
              { value: 'recruiter', label: 'Standard Recruiter Access' },
              { value: 'admin', label: 'Platform Administrator Access' },
            ]}
          />

          <Select
            label="Scope Department Mapping"
            value={selectedDeptId}
            onChange={(e) => setSelectedDeptId(e.target.value)}
            options={[
              { value: '', label: 'Global Scope (Unassigned)' },
              ...departments.map((d) => ({ value: d._id, label: d.name })),
            ]}
          />

          <Button type="submit" loading={isSubmitting} className="w-full mt-4">
            Provision Account credentials
          </Button>
        </form>
      </Modal>
    </>
  );
};

export default UsersPage;
