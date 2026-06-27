import React, { useEffect, useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { ProgressBar } from '../../components/ui/ProgressBar';
import candidateService from '../../services/candidateService';
import { useToast } from '../../hooks/useToast';
import { Link } from 'react-router-dom';
import { UserPlus, FileUp, Linkedin, PhoneCall, Trash2, Eye } from 'lucide-react';
import { useDropzone } from 'react-dropzone';

export const CandidatesPage: React.FC = () => {
  const { showToast } = useToast();
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedCandidateId, setSelectedCandidateId] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Upload progress
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      const res = await candidateService.list();
      setCandidates(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone) {
      showToast('Please fill out all required fields.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await candidateService.create({
        name,
        email,
        phone,
        linkedinUrl: linkedinUrl || null,
      });

      showToast('Candidate profile created successfully!', 'success');
      setIsCreateOpen(false);
      
      // Auto-trigger resume upload modal for the new candidate
      setSelectedCandidateId(res.data._id);
      setIsUploadOpen(true);
      
      fetchCandidates();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Creation failed.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Dropzone for resume file upload
  const onDrop = async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    
    setIsUploading(true);
    setUploadProgress(10);
    try {
      await candidateService.uploadResume(selectedCandidateId, acceptedFiles[0], (pct) => {
        setUploadProgress(pct);
      });
      showToast('Resume parsed and profile updated with skills details!', 'success');
      setIsUploadOpen(false);
      fetchCandidates();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Upload failed.', 'error');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    multiple: false,
  });

  return (
    <>
      <PageHeader
        title="Candidate Directory"
        description="Register and inspect talent profiles."
        actions={
          <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
            <UserPlus className="w-4 h-4" />
            Add Candidate
          </Button>
        }
      />

      {loading ? (
        <Card className="text-center py-12 text-slate-500 text-sm">Synchronizing profiles...</Card>
      ) : candidates.length === 0 ? (
        <Card className="text-center py-12 text-slate-500 text-sm">No profiles registered.</Card>
      ) : (
        <Table headers={['Candidate Name', 'Email Address', 'Phone Number', 'Resume Details', 'Actions']}>
          {candidates.map((c) => (
            <TableRow key={c._id}>
              <TableCell className="font-semibold text-white">
                <div className="flex flex-col">
                  <span>{c.name}</span>
                  {c.linkedinUrl && (
                    <a
                      href={c.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-[#6366F1] flex items-center gap-1 mt-0.5"
                    >
                      <Linkedin className="w-3 h-3" /> LinkedIn Profile
                    </a>
                  )}
                </div>
              </TableCell>
              <TableCell>{c.email}</TableCell>
              <TableCell>{c.phone}</TableCell>
              <TableCell>
                {c.resumeUrl === 'pending' ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedCandidateId(c._id);
                      setIsUploadOpen(true);
                    }}
                    className="text-amber-500 hover:text-amber-400 gap-1"
                  >
                    <FileUp className="w-3.5 h-3.5" />
                    Missing Resume
                  </Button>
                ) : (
                  <Badge status="completed" className="capitalize text-[10px]" />
                )}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Link to={`/recruiter/candidates/${c._id}`}>
                    <Button variant="secondary" size="sm" className="gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      View Profile
                    </Button>
                  </Link>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      )}

      {/* Register Candidate Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Register Talent Profile">
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input type="email" label="Primary Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input label="Contact Phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
          <Input label="LinkedIn URL (Optional)" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} />
          <Button type="submit" loading={isSubmitting} className="w-full mt-4">
            Create Profile
          </Button>
        </form>
      </Modal>

      {/* Upload/Parse Resume Modal */}
      <Modal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} title="Upload and AI-Parse Resume">
        <div className="flex flex-col gap-5">
          <p className="text-xs text-slate-400 leading-relaxed text-center">
            Upload the candidate's PDF/DOCX resume file. Our AI model will extract skills, education, and career experience to structure their profile automatically.
          </p>

          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              isDragActive
                ? 'border-[#6366F1] bg-[#6366F1]/5'
                : 'border-[#2A3347] hover:border-[#6366F1]/50 hover:bg-slate-800/10'
            }`}
          >
            <input {...getInputProps()} />
            <div className="w-12 h-12 rounded-lg bg-slate-800/50 flex items-center justify-center text-slate-400 mx-auto mb-4 border border-[#2A3347]">
              <FileUp className="w-6 h-6" />
            </div>
            {isUploading ? (
              <div className="flex flex-col gap-3">
                <span className="text-xs font-semibold text-slate-200">AI Parsing in progress...</span>
                <ProgressBar value={uploadProgress} />
              </div>
            ) : isDragActive ? (
              <span className="text-xs font-semibold text-[#6366F1]">Drop the file here...</span>
            ) : (
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-300">Drag & drop files or browse folder</span>
                <span className="text-[10px] text-slate-500 mt-1">PDF or DOCX format (Max 5MB)</span>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
};

export default CandidatesPage;
