import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import candidateService from '../../services/candidateService';
import adminService from '../../services/adminService';
import interviewService from '../../services/interviewService';
import { useToast } from '../../hooks/useToast';
import { Briefcase, Mail, Phone, MapPin, Plus, GraduationCap, ChevronLeft } from 'lucide-react';

export const CandidateProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();

  const [candidate, setCandidate] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Assign job
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await candidateService.getById(id);
      setCandidate(res.data);

      const allJobs = await adminService.listJobs({ status: 'open' });
      setJobs(allJobs.data);

      const allInterviews = await interviewService.list();
      // Filter interviews for this candidate
      const candInterviews = allInterviews.data.filter((i: any) => i.candidate?._id === id);
      setInterviews(candInterviews);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!id || !selectedJobId) return;
    setAssigning(true);
    try {
      await candidateService.assignJob(id, selectedJobId);
      showToast('Opening assigned to candidate successfully!', 'success');
      setIsAssignOpen(false);
      fetchProfile();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Assignment failed.', 'error');
    } finally {
      setAssigning(false);
    }
  };

  if (loading) {
    return <Card className="text-center py-12 text-slate-500 text-sm">Loading candidate profile...</Card>;
  }

  if (!candidate) {
    return <Card className="text-center py-12 text-slate-500 text-sm">Profile not found.</Card>;
  }

  return (
    <>
      <div className="mb-4">
        <Link to="/recruiter/candidates" className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-semibold">
          <ChevronLeft className="w-4 h-4" />
          Back to Candidates
        </Link>
      </div>

      <PageHeader
        title={candidate.name}
        description={`Registered email: ${candidate.email}`}
        actions={
          <Button onClick={() => setIsAssignOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Assign Job Opening
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact info card */}
        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5">
              Contact Details
            </h3>
            <div className="flex items-center gap-3 text-slate-300">
              <Mail className="w-4 h-4 text-slate-500" />
              <span className="text-sm font-semibold truncate">{candidate.email}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-300">
              <Phone className="w-4 h-4 text-slate-500" />
              <span className="text-sm font-semibold">{candidate.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-300">
              <MapPin className="w-4 h-4 text-slate-500" />
              <span className="text-sm font-semibold">Global (Remote)</span>
            </div>
          </Card>

          {/* Assigned Jobs & Application status */}
          <Card className="flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5">
              Assigned Job Openings
            </h3>
            {candidate.assignedJobs?.length === 0 ? (
              <span className="text-xs text-slate-500">No jobs assigned.</span>
            ) : (
              <div className="flex flex-col gap-3">
                {candidate.assignedJobs.map((job: any) => (
                  <div key={job._id} className="flex justify-between items-center bg-[#1C2333]/30 border border-[#2A3347]/50 rounded-lg p-3">
                    <span className="text-xs font-bold text-white">{job.title}</span>
                    <Badge status="completed" className="text-[10px]" />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Parsed CV contents */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card className="flex flex-col gap-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5">
              AI Professional Summary
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed italic">
              "{candidate.resumeParsedData?.summary || 'No professional summary extracted.'}"
            </p>

            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5 mt-2">
              Skills Catalog
            </h3>
            <div className="flex flex-wrap gap-2">
              {candidate.resumeParsedData?.skills?.length === 0 ? (
                <span className="text-xs text-slate-500">No skills parsed.</span>
              ) : (
                candidate.resumeParsedData.skills.map((skill: string) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded bg-[#1C2333] border border-[#2A3347] text-slate-300 text-xs font-semibold"
                  >
                    {skill}
                  </span>
                ))
              )}
            </div>

            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5 mt-2">
              Experience History
            </h3>
            <div className="flex flex-col gap-4">
              {candidate.resumeParsedData?.experience?.length === 0 ? (
                <span className="text-xs text-slate-500">No experience blocks parsed.</span>
              ) : (
                candidate.resumeParsedData.experience.map((exp: any, idx: number) => (
                  <div key={idx} className="flex gap-4 items-start">
                    <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center text-slate-400 shrink-0 mt-0.5 border border-[#2A3347]">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{exp.role}</h4>
                      <span className="text-xs text-slate-400 font-semibold">{exp.company}</span>
                      <p className="text-xs text-[#6366F1] font-bold mt-1">{exp.years} years of service</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5 mt-2">
              Education Overview
            </h3>
            <div className="flex flex-col gap-4">
              {candidate.resumeParsedData?.education?.length === 0 ? (
                <span className="text-xs text-slate-500">No education blocks parsed.</span>
              ) : (
                candidate.resumeParsedData.education.map((edu: any, idx: number) => (
                  <div key={idx} className="flex gap-4 items-start">
                    <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center text-slate-400 shrink-0 mt-0.5 border border-[#2A3347]">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{edu.degree}</h4>
                      <span className="text-xs text-slate-400 font-semibold">{edu.institution}</span>
                      <p className="text-xs text-slate-500 font-bold mt-1">Graduation Year: {edu.year}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Past interview scores summary */}
          <Card className="flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5">
              Assigned Interview Records
            </h3>
            {interviews.length === 0 ? (
              <span className="text-xs text-slate-500">No scheduled interview sessions exist for this profile.</span>
            ) : (
              <div className="flex flex-col gap-3">
                {interviews.map((item) => (
                  <div key={item._id} className="flex justify-between items-center bg-[#1C2333]/30 border border-[#2A3347]/50 rounded-lg p-4">
                    <div>
                      <h4 className="text-xs font-bold text-white">{item.job?.title}</h4>
                      <span className="text-[10px] text-slate-400">Scheduled: {new Date(item.scheduledAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      {item.overallEvaluation && (
                        <span className="text-xs font-mono font-bold text-emerald-400">
                          Score: {item.overallEvaluation.overallScore} / 100
                        </span>
                      )}
                      <Link to={`/recruiter/interviews/${item._id}`}>
                        <Button variant="secondary" size="sm">
                          View Session
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Assign job opening modal */}
      <Modal isOpen={isAssignOpen} onClose={() => setIsAssignOpen(false)} title="Assign Job Opening">
        <div className="flex flex-col gap-4">
          <Select
            label="Job Opening"
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            options={[
              { value: '', label: 'Select opening...' },
              ...jobs
                .filter((j) => !candidate.assignedJobs?.some((aj: any) => aj._id === j._id))
                .map((j) => ({ value: j._id, label: j.title })),
            ]}
          />
          <Button onClick={handleAssign} loading={assigning} className="w-full mt-4">
            Confirm Assignment
          </Button>
        </div>
      </Modal>
    </>
  );
};

export default CandidateProfilePage;
