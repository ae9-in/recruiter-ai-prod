import React, { useEffect, useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Input } from '../../components/ui/Input';
import adminService from '../../services/adminService';
import { ShieldCheck, Search, ChevronLeft, ChevronRight } from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionQuery, setActionQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, [page, actionQuery]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await adminService.getAuditLogs({
        page,
        limit: 15,
        action: actionQuery || undefined,
      });
      setLogs(res.data.logs);
      setTotalPages(res.data.pagination.pages || 1);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Audit Logs History"
        description="Immutable system-wide operations log."
      />

      {/* Search Filter Bar */}
      <Card className="flex items-center gap-4 mb-8">
        <div className="relative flex-1">
          <Input
            placeholder="Search by Action Event (e.g. USER_LOGIN)..."
            value={actionQuery}
            onChange={(e) => {
              setActionQuery(e.target.value);
              setPage(1);
            }}
            className="pl-10"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </Card>

      {loading ? (
        <Card className="text-center py-12 text-slate-500 text-sm">Searching audit records...</Card>
      ) : logs.length === 0 ? (
        <Card className="text-center py-12 text-slate-500 text-sm">No operations matching query.</Card>
      ) : (
        <>
          <Table headers={['Timestamp', 'User Account', 'Privileges', 'Action Event', 'Resource Class', 'Client Host (IP)']}>
            {logs.map((log) => (
              <TableRow key={log._id}>
                <TableCell className="font-mono text-xs text-slate-400">
                  {new Date(log.timestamp).toLocaleString()}
                </TableCell>
                <TableCell className="font-semibold text-white">
                  {log.actor?.name || 'System / Guest'}
                </TableCell>
                <TableCell className="capitalize text-xs font-bold">{log.actorRole}</TableCell>
                <TableCell className="font-bold text-slate-300 font-mono text-xs">{log.action}</TableCell>
                <TableCell>{log.resource}</TableCell>
                <TableCell className="font-mono text-xs text-slate-500">{log.ipAddress}</TableCell>
              </TableRow>
            ))}
          </Table>

          {/* Pagination Controllers */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <span className="text-xs text-slate-500">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  disabled={page === 1}
                  className="gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={page === totalPages}
                  className="gap-1.5"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
};

export default AuditLogsPage;
