import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useInterview } from '../../hooks/useInterview';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ShieldCheck, Video, HelpCircle, AlertCircle } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

export const CandidatePortal: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const { loadSession } = useInterview();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [interview, setInterview] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (token) {
      joinRoom();
    }
  }, [token]);

  const joinRoom = async () => {
    try {
      setLoading(true);
      const data = await loadSession(token!);
      setInterview(data);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Access token invalid or expired.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    navigate(`/interview/setup/${token}`);
  };

  if (loading) {
    return (
      <div className="w-screen h-screen bg-void flex items-center justify-center text-slate-500 font-bold uppercase tracking-widest dot-grid">
        Verifying secure access link...
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="w-screen h-screen bg-void flex items-center justify-center dot-grid px-4">
        <Card className="max-w-md w-full text-center border-rose-500/30 p-8 shadow-[0_0_30px_rgba(239,68,68,0.1)]">
          <div className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-500 mx-auto mb-6">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2 uppercase tracking-wide">Verification Failed</h3>
          <p className="text-sm text-slate-400 leading-relaxed mb-6">{errorMsg}</p>
          <span className="text-xs text-slate-500">If you believe this is an error, please contact hiring HR.</span>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen bg-void flex items-center justify-center dot-grid hero-mesh p-4 overflow-y-auto">
      <Card className="max-w-2xl w-full p-8 z-10 glassmorphism relative">
        {/* Header */}
        <div className="text-center border-b border-[#2A3347] pb-6 mb-6">
          <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Candidate Assessment</span>
          <h2 className="text-2xl font-bold text-white mt-1.5">{interview?.candidate?.name}</h2>
          <p className="text-sm text-slate-400 mt-1">Applying for: <strong className="text-slate-200">{interview?.job?.title}</strong></p>
        </div>

        {/* Conduct rules guidelines */}
        <div className="flex flex-col gap-5 mb-8">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
            <ShieldCheck className="w-4.5 h-4.5 text-[#6366F1]" />
            Interview Room Instructions & Rules
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#1C2333]/30 border border-[#2A3347]/50 rounded-lg p-4 flex gap-3 text-slate-300">
              <Video className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <h4 className="font-bold text-white mb-1">Webcam & Microphone Required</h4>
                <p className="leading-relaxed text-slate-400">You must authorize video/audio device permissions to record assessment responses.</p>
              </div>
            </div>

            <div className="bg-[#1C2333]/30 border border-[#2A3347]/50 rounded-lg p-4 flex gap-3 text-slate-300">
              <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <h4 className="font-bold text-white mb-1">Automated Proctoring Anti-Cheat</h4>
                <p className="leading-relaxed text-slate-400">Switching tabs or loss of window focus is automatically flagged. Limit is 3 warnings.</p>
              </div>
            </div>
          </div>

          <div className="text-xs bg-[#1C2333]/50 border border-[#2A3347] rounded-lg p-4 leading-relaxed text-slate-400">
            <strong>Duration & Format:</strong> This round contains <strong className="text-slate-200">{interview?.rounds?.[0]?.assignedQuestions?.length || 5} questions</strong>. Each question has an independent answer countdown timer. Once you begin, you cannot pause the session.
          </div>
        </div>

        {/* CTA */}
        <Button onClick={handleNext} className="w-full py-3.5">
          Proceed to Hardware Device Check
        </Button>
      </Card>
    </div>
  );
};

export default CandidatePortal;
