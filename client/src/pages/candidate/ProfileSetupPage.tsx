import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useInterview } from '../../hooks/useInterview';
import { useMediaStream } from '../../hooks/useMediaStream';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { VideoPlayer } from '../../components/interview/VideoPlayer';
import { Camera, Mic, ChevronLeft, Check, AlertTriangle } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

export const ProfileSetupPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const { loadSession } = useInterview();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [interview, setInterview] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Hook into Media stream recorder controls
  const { stream, permissionState, initDevices } = useMediaStream({
    interviewId: 'setup',
    questionId: 'setup',
    onChunkReady: () => {},
  });

  useEffect(() => {
    fetchSession();
  }, [token]);

  const fetchSession = async () => {
    try {
      setLoading(true);
      const data = await loadSession(token!);
      setInterview(data);
      // Automatically request device stream on setup load
      await initDevices();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleStartExam = () => {
    showToast('Entering Secure AI Interview Room...', 'info');
    navigate(`/interview/room/${token}`);
  };

  if (loading) {
    return (
      <div className="w-screen h-screen bg-void flex items-center justify-center text-slate-500 font-bold uppercase tracking-widest dot-grid">
        Loading setup panels...
      </div>
    );
  }

  return (
    <div className="w-screen h-screen bg-void flex items-center justify-center dot-grid hero-mesh p-4 overflow-y-auto">
      <Card className="max-w-xl w-full p-8 z-10 glassmorphism relative">
        {/* Back Link */}
        <div className="mb-4">
          <button
            onClick={() => navigate(`/interview/join/${token}`)}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-semibold outline-none"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Rules
          </button>
        </div>

        <div className="text-center mb-6">
          <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Hardware validation</span>
          <h2 className="text-xl font-bold text-white mt-1">Audio & Video Preview</h2>
          <p className="text-xs text-slate-400 mt-1">Verify that your face is centered and your microphone levels register.</p>
        </div>

        {/* Video preview container */}
        <div className="flex flex-col gap-5 items-center mb-6">
          <VideoPlayer stream={stream} className="w-full aspect-video rounded-xl border border-[#2A3347]" />

          {/* Validation indicators */}
          <div className="w-full grid grid-cols-2 gap-4">
            <div className="bg-[#1C2333]/40 border border-[#2A3347]/50 rounded-lg p-3 flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                permissionState === 'granted' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
              }`}>
                <Camera className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide leading-none">Webcam Status</span>
                <span className="text-xs text-white font-semibold mt-1">
                  {permissionState === 'granted' ? 'Connected' : 'Offline / Blocked'}
                </span>
              </div>
            </div>

            <div className="bg-[#1C2333]/40 border border-[#2A3347]/50 rounded-lg p-3 flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                permissionState === 'granted' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
              }`}>
                <Mic className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide leading-none">Microphone</span>
                <span className="text-xs text-white font-semibold mt-1">
                  {permissionState === 'granted' ? 'Online' : 'Offline / Blocked'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Warning block if offline */}
        {permissionState !== 'granted' && (
          <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-lg p-4 flex gap-3 text-xs leading-relaxed mb-6 font-semibold">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>
              Device permissions are blocked. If you don't authorize mic/camera, the interview room will run in simulated keyboard-only preview mode.
            </span>
          </div>
        )}

        <Button onClick={handleStartExam} className="w-full py-3.5 gap-2">
          <Check className="w-4.5 h-4.5" />
          Begin AI Assessment Room
        </Button>
      </Card>
    </div>
  );
};

export default ProfileSetupPage;
