import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { ScoreRing } from '../../components/ui/ScoreRing';
import { RadarChart } from '../../components/charts/RadarChart';
import { TranscriptViewer } from '../../components/interview/TranscriptViewer';
import interviewService from '../../services/interviewService';
import { useToast } from '../../hooks/useToast';
import { ChevronLeft, ShieldAlert, Award, ThumbsUp, ThumbsDown, Clock } from 'lucide-react';

export const InterviewDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();

  const [interview, setInterview] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Recruiter decision form
  const [feedbackText, setFeedbackText] = useState('');
  const [decision, setDecision] = useState<'shortlist' | 'hold' | 'reject'>('shortlist');
  const [savingDecision, setSavingDecision] = useState(false);

  useEffect(() => {
    fetchInterviewDetail();
  }, [id]);

  const fetchInterviewDetail = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await interviewService.getById(id);
      setInterview(res.data);
      if (res.data.recruiterFeedback) {
        setFeedbackText(res.data.recruiterFeedback);
      }
      if (res.data.recruiterDecision) {
        setDecision(res.data.recruiterDecision);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDecisionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    if (!feedbackText) {
      showToast('Please write feedback first.', 'warning');
      return;
    }

    setSavingDecision(true);
    try {
      await interviewService.submitFeedback(id, {
        feedback: feedbackText,
        decision,
      });
      showToast('Evaluation decision updated successfully!', 'success');
      fetchInterviewDetail();
    } catch (e) {
      showToast('Failed to update decision.', 'error');
    } finally {
      setSavingDecision(false);
    }
  };

  if (loading) {
    return <Card className="text-center py-12 text-slate-500 text-sm">Loading interview detail...</Card>;
  }

  if (!interview) {
    return <Card className="text-center py-12 text-slate-500 text-sm">Session not found.</Card>;
  }

  // Compile proctor warnings summaries
  const tabSwitches = interview.proctoringFlags?.filter((f: any) => f.type === 'tab-switch').length || 0;
  const blurEvents = interview.proctoringFlags?.filter((f: any) => f.type === 'window-blur').length || 0;

  // Flatten response objects from rounds
  const responses = interview.rounds?.flatMap((r: any) => r.responses) || [];

  return (
    <>
      <div className="mb-4">
        <Link to="/recruiter/interviews" className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-semibold">
          <ChevronLeft className="w-4 h-4" /> Back to Sessions
        </Link>
      </div>

      <PageHeader
        title={`Evaluation Scorecard: ${interview.candidate?.name || 'Guest'}`}
        description={`Applied Role: ${interview.job?.title} • Status: ${interview.status.toUpperCase()}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* left metrics overview */}
        <div className="flex flex-col gap-6">
          {/* Circular Score Ring Card */}
          <Card className="flex flex-col items-center justify-center py-8 gap-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">AI Overall Score</h4>
            {interview.overallEvaluation ? (
              <ScoreRing score={interview.overallEvaluation.overallScore} size={150} />
            ) : (
              <div className="text-center py-4">
                <span className="text-xs text-slate-500 font-semibold block uppercase">Evaluation Pending</span>
                <span className="text-[10px] text-slate-500 block mt-1">Status: {interview.status}</span>
              </div>
            )}
            {interview.recruiterDecision && (
              <Badge status={interview.recruiterDecision} className="mt-2 text-xs uppercase" />
            )}
          </Card>

          {/* Proctoring security events overview */}
          <Card className="flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              Proctoring Anti-Cheat Audit
            </h3>
            <div className="flex justify-between items-center bg-[#1C2333]/30 border border-[#2A3347]/50 rounded-lg p-3">
              <span className="text-xs text-slate-300">Window Tab Switches</span>
              <span className={`text-xs font-bold font-mono ${tabSwitches > 1 ? 'text-rose-500' : 'text-slate-200'}`}>
                {tabSwitches} / 3
              </span>
            </div>
            <div className="flex justify-between items-center bg-[#1C2333]/30 border border-[#2A3347]/50 rounded-lg p-3">
              <span className="text-xs text-slate-300">Window Focus Lost</span>
              <span className="text-xs font-bold font-mono text-slate-200">{blurEvents} events</span>
            </div>
          </Card>
        </div>

        {/* radar chart & evaluation metrics summaries */}
        <div className="lg:col-span-2">
          {interview.overallEvaluation ? (
            <Card className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5">
                  AI Metrics Analysis
                </h3>
                <RadarChart scores={interview.overallEvaluation.scores} size={200} />
              </div>
              <div className="flex flex-col gap-4">
                <div>
                  <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">Grading Summary</span>
                  <p className="text-xs text-slate-300 leading-relaxed mt-1 font-medium">
                    {interview.overallEvaluation.summary}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Key Strengths</span>
                  <ul className="text-xs text-slate-300 list-disc list-inside mt-1 flex flex-col gap-1 leading-relaxed">
                    {interview.overallEvaluation.strengths.map((str: string, idx: number) => (
                      <li key={idx}>{str}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="flex flex-col items-center justify-center p-12 text-center text-slate-500 text-sm">
              AI Evaluation is processing or pending candidate submission.
            </Card>
          )}
        </div>
      </div>

      {/* dialogue dialog transcript reader */}
      <div className="mb-8">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest mb-4">Spoken Dialogue Transcripts</h3>
        <TranscriptViewer responses={responses} />
      </div>

      {/* Recruiter Evaluation feedback form */}
      <Card className="mb-10">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5 mb-6">
          Record Recruiter Assessment Decision
        </h3>
        <form onSubmit={handleDecisionSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Hiring Assessment Feedback
              </label>
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Write detailed assessment feedback notes on the candidate's answers..."
                className="w-full h-28 bg-[#111827] text-white border border-[#2A3347] rounded-lg px-4 py-3 text-sm focus:border-[#6366F1] outline-none placeholder-slate-600 transition-all"
                required
              />
            </div>
            <div>
              <Select
                label="Hiring Action Decision"
                value={decision}
                onChange={(e) => setDecision(e.target.value as any)}
                options={[
                  { value: 'shortlist', label: 'Shortlist Candidate' },
                  { value: 'hold', label: 'Place On Hold' },
                  { value: 'reject', label: 'Reject Profile' },
                ]}
              />
              <Button type="submit" loading={savingDecision} className="w-full mt-8 gap-2">
                {decision === 'shortlist' ? <ThumbsUp className="w-4 h-4" /> : <ThumbsDown className="w-4 h-4" />}
                Log Decision
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </>
  );
};

export default InterviewDetailPage;
