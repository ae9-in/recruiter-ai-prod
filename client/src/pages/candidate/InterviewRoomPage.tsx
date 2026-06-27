import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useInterview } from '../../hooks/useInterview';
import { useSocket } from '../../hooks/useSocket';
import { useProctor } from '../../hooks/useProctor';
import { useMediaStream } from '../../hooks/useMediaStream';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { VideoPlayer } from '../../components/interview/VideoPlayer';
import { AIVoiceWave } from '../../components/interview/AIVoiceWave';
import { ProctorOverlay } from '../../components/interview/ProctorOverlay';
import { Mic, Check, CheckSquare, Keyboard, Award, ArrowRight } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { useDispatch } from 'react-redux';
import { setActiveQuestion, setFollowUpQuestion, incrementProctorWarning, completeActiveRound } from '../../store/interviewSlice';

export const InterviewRoomPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const dispatch = useDispatch();

  // 1. Hook state managers
  const { socket, joinRoom } = useSocket();
  const interviewHook = useInterview();

  const [textInputVal, setTextInputVal] = useState('');
  const [showTextForm, setShowTextForm] = useState(false);
  const [warningsCount, setWarningsCount] = useState(0);
  const [warningMessage, setWarningMessage] = useState('');
  const [showWarningOverlay, setShowWarningOverlay] = useState(false);
  const [isDoneScreen, setIsDoneScreen] = useState(false);

  const durationTimerRef = useRef<number>(0);

  // 2. Custom hooks attachments
  const onChunkReady = (bufferChunk: ArrayBuffer, isFirst: boolean, isLast: boolean) => {
    if (socket && interviewHook.currentQuestion) {
      socket.emit('response:chunk', {
        questionId: interviewHook.currentQuestion._id,
        chunk: bufferChunk,
        isFirst,
        isLast,
      });
    }
  };

  const { stream, isRecording, startRecording, stopRecording } = useMediaStream({
    interviewId: interviewHook.activeInterview?._id || 'room',
    questionId: interviewHook.currentQuestion?._id || 'question',
    onChunkReady,
  });

  // Attach real-time proctor listeners
  useProctor({
    interviewId: interviewHook.activeInterview?._id || 'room',
    socket,
    isActive: interviewHook.roundStatus === 'in-progress',
  });

  // 3. Socket event routers
  useEffect(() => {
    if (!socket || !token) return;

    joinRoom(token);

    // Question dispatcher
    socket.on('interview:question', (data) => {
      dispatch(setActiveQuestion(data));
      setShowTextForm(false);
      setTextInputVal('');
      durationTimerRef.current = 0;
      speakTTS(data.question.text);
    });

    // Follow up dispatcher
    socket.on('interview:followup', (data) => {
      dispatch(setFollowUpQuestion(data.followUpText));
      setShowTextForm(false);
      setTextInputVal('');
      durationTimerRef.current = 0;
      speakTTS(data.followUpText);
    });

    // Warning logs
    socket.on('proctoring:warning', (data) => {
      setWarningsCount(data.count);
      setWarningMessage(data.message);
      setShowWarningOverlay(true);
      dispatch(incrementProctorWarning(data.type));
      
      // Auto-hide warning overlay after 3.5 seconds
      setTimeout(() => {
        setShowWarningOverlay(false);
      }, 3500);
    });

    // Round completed
    socket.on('interview:round-end', () => {
      dispatch(completeActiveRound());
      showToast('Round complete! Moving forward.', 'success');
    });

    // Interview fully complete
    socket.on('interview:complete', () => {
      setIsDoneScreen(true);
    });

    return () => {
      socket.off('interview:question');
      socket.off('interview:followup');
      socket.off('proctoring:warning');
      socket.off('interview:round-end');
      socket.off('interview:complete');
    };
  }, [socket, token, joinRoom, dispatch, showToast]);

  // Track answer timing increment
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        durationTimerRef.current += 1;
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // ChatterboxTTS — plays AI-generated speech from ResembleAI/Chatterbox
  const speakTTS = async (text: string) => {
    // Stop any currently playing audio
    if ((window as any).__ttsAudio) {
      ((window as any).__ttsAudio as HTMLAudioElement).pause();
      (window as any).__ttsAudio = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    interviewHook.setSpeaking(true);

    try {
      const response = await fetch('/api/v1/tts/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) throw new Error(`TTS API ${response.status}`);

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const audio = new Audio(url);
      (window as any).__ttsAudio = audio;

      audio.onended = () => {
        interviewHook.setSpeaking(false);
        URL.revokeObjectURL(url);
        (window as any).__ttsAudio = null;
        // Auto-start candidate recording once AI finishes
        startRecording();
      };

      audio.onerror = () => {
        interviewHook.setSpeaking(false);
        URL.revokeObjectURL(url);
        startRecording();
      };

      await audio.play();
    } catch (err) {
      console.warn('ChatterboxTTS unavailable, falling back to browser TTS:', err);

      // Browser Web Speech API fallback
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.95;
        utterance.pitch = 1.0;
        utterance.onstart = () => interviewHook.setSpeaking(true);
        utterance.onend = () => {
          interviewHook.setSpeaking(false);
          startRecording();
        };
        window.speechSynthesis.speak(utterance);
      } else {
        interviewHook.setSpeaking(false);
        startRecording();
      }
    }
  };


  const handleDone = () => {
    if (isRecording) {
      stopRecording();
    } else if (showTextForm) {
      // If typing fallback is enabled, submit text answers via Socket
      if (interviewHook.currentQuestion?._id === 'followup') {
        socket?.emit('response:followup', {
          questionId: 'followup',
          answerText: textInputVal,
        });
      } else {
        interviewHook.submitResponseText(
          interviewHook.currentQuestion._id,
          textInputVal,
          durationTimerRef.current
        );
        socket?.emit('interview:ready'); // trigger check for next question
      }
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 4. Finished exam screen
  if (isDoneScreen) {
    return (
      <div className="w-screen h-screen bg-void flex items-center justify-center dot-grid hero-mesh p-4">
        <Card className="max-w-md w-full text-center border-[#6366F1]/30 p-8 shadow-[0_0_30px_rgba(99,102,241,0.15)] z-10 glassmorphism relative">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto mb-6">
            <Award className="w-8 h-8 animate-bounce" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-wide">Interview Completed</h3>
          <p className="text-sm text-slate-400 leading-relaxed mb-6">
            Thank you for participating! Your audio transcripts and answers have been successfully uploaded. Our AI evaluation engine is compiling your score.
          </p>
          <div className="text-xs font-semibold text-slate-500 border border-[#2A3347] py-2 rounded-lg">
            Status: Graded Report Synced
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen bg-void flex flex-col dot-grid overflow-hidden">
      {/* Top Banner Bar */}
      <header className="h-16 bg-[#111827] border-b border-[#2A3347] flex items-center justify-between px-8 z-10 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
            <span className="text-white font-black text-sm">R</span>
          </div>
          <span className="text-sm font-bold text-white tracking-widest leading-none">RECRUIT AI</span>
        </div>

        {interviewHook.roundStatus === 'in-progress' && (
          <div className="flex items-center gap-4 bg-[#1C2333]/50 border border-[#2A3347]/60 px-4 py-1.5 rounded-lg text-xs font-semibold">
            <span className="text-slate-400 uppercase tracking-wider">Question {interviewHook.questionNumber} of {interviewHook.totalQuestions}</span>
            <span className="text-slate-600">|</span>
            <span className="text-rose-400 font-mono">Time Remaining: {formatTimer(interviewHook.timeRemaining)}</span>
          </div>
        )}
      </header>

      {/* Main Room Viewport */}
      <div className="flex-1 flex flex-col md:flex-row p-6 gap-6 overflow-hidden">
        {/* Left Side: Avatar Waveform & Webcam preview */}
        <div className="flex-1 flex flex-col gap-6 overflow-hidden">
          {/* Avatar Waveform Card */}
          <Card className="flex-1 flex flex-col items-center justify-center gap-4 py-8 relative">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center text-white border border-[#2A3347] shadow-[0_0_20px_rgba(99,102,241,0.15)]">
              <Cpu className="w-10 h-10" />
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">Interviewer AI</span>
            <AIVoiceWave isSpeaking={interviewHook.isSpeaking} />
          </Card>

          {/* Question Display Card */}
          <Card className="border-t-2 border-t-[#6366F1] p-6 shrink-0 relative bg-[#111827]">
            <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest leading-none">Question prompt</span>
            <p className="text-base font-semibold text-white mt-2 leading-relaxed">
              {interviewHook.currentQuestion ? interviewHook.currentQuestion.text : 'Interviewer AI is initializing...'}
            </p>
          </Card>
        </div>

        {/* Right Side: webcam video player PiP & answer inputs */}
        <div className="w-full md:w-80 flex flex-col gap-6 shrink-0">
          {/* Webcam player */}
          <VideoPlayer stream={stream} className="w-full aspect-video md:aspect-square" />

          {/* Interactive controls */}
          <Card className="flex-grow flex flex-col justify-between p-5 gap-4">
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-3">Recording Session</span>
              
              {isRecording && (
                <div className="flex items-center gap-2 mb-4 bg-rose-500/10 border border-rose-500/20 px-3.5 py-2.5 rounded-lg text-xs font-semibold text-rose-500">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
                  </span>
                  <span>Capturing Audio and Video...</span>
                </div>
              )}

              {showTextForm && (
                <textarea
                  value={textInputVal}
                  onChange={(e) => setTextInputVal(e.target.value)}
                  placeholder="Key-in your answers response details here..."
                  className="w-full h-28 bg-[#1C2333]/50 border border-[#2A3347] rounded-lg p-3 text-xs text-white focus:border-[#6366F1] outline-none placeholder-slate-600 transition-all resize-none"
                />
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              {interviewHook.roundStatus === 'pending' ? (
                <Button onClick={interviewHook.startRound} className="w-full gap-2">
                  <ArrowRight className="w-4.5 h-4.5" /> Start Round 1
                </Button>
              ) : (
                <>
                  <Button onClick={handleDone} className="w-full gap-2 justify-center">
                    <Check className="w-4.5 h-4.5" /> Done
                  </Button>

                  <Button
                    variant="secondary"
                    onClick={() => setShowTextForm((prev) => !prev)}
                    className="w-full gap-2 justify-center"
                  >
                    <Keyboard className="w-4.5 h-4.5" />
                    {showTextForm ? 'Audio Record mode' : 'Key-in Answers'}
                  </Button>
                </>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Proctor Warnings Overlay */}
      <ProctorOverlay isVisible={showWarningOverlay} message={warningMessage} count={warningsCount} />
    </div>
  );
};

const Cpu: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect width="16" height="16" x="4" y="4" rx="2" />
    <rect width="6" height="6" x="9" y="9" rx="1" />
    <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3" />
  </svg>
);

export default InterviewRoomPage;
