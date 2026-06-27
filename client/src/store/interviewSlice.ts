import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface InterviewState {
  activeInterview: any | null;
  token: string | null;
  currentQuestion: any | null;
  questionNumber: number;
  totalQuestions: number;
  timeRemaining: number;
  proctorWarnings: Record<string, number>;
  roundStatus: 'pending' | 'in-progress' | 'completed' | 'finished';
  isSpeaking: boolean; // AI avatar waveform driver
}

const initialState: InterviewState = {
  activeInterview: null,
  token: null,
  currentQuestion: null,
  questionNumber: 0,
  totalQuestions: 0,
  timeRemaining: 0,
  proctorWarnings: {},
  roundStatus: 'pending',
  isSpeaking: false,
};

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    setInterviewSession: (state, action: PayloadAction<{ interview: any; token: string }>) => {
      state.activeInterview = action.payload.interview;
      state.token = action.payload.token;
      state.roundStatus = 'pending';
    },
    startActiveRound: (state) => {
      state.roundStatus = 'in-progress';
    },
    setActiveQuestion: (
      state,
      action: PayloadAction<{ question: any; questionNumber: number; totalQuestions: number; timeLimit: number }>
    ) => {
      state.currentQuestion = action.payload.question;
      state.questionNumber = action.payload.questionNumber;
      state.totalQuestions = action.payload.totalQuestions;
      state.timeRemaining = action.payload.timeLimit;
      state.isSpeaking = true; // AI reads question
    },
    setFollowUpQuestion: (state, action: PayloadAction<string>) => {
      state.currentQuestion = {
        _id: 'followup',
        text: action.payload,
        category: 'technical',
        timeLimitSeconds: 60,
      };
      state.timeRemaining = 60;
      state.isSpeaking = true;
    },
    tickTimer: (state) => {
      if (state.timeRemaining > 0) {
        state.timeRemaining -= 1;
      }
    },
    setAiSpeaking: (state, action: PayloadAction<boolean>) => {
      state.isSpeaking = action.payload;
    },
    incrementProctorWarning: (state, action: PayloadAction<string>) => {
      const type = action.payload;
      state.proctorWarnings[type] = (state.proctorWarnings[type] || 0) + 1;
    },
    completeActiveRound: (state) => {
      state.roundStatus = 'completed';
      state.currentQuestion = null;
    },
    finishSession: (state) => {
      state.roundStatus = 'finished';
      state.currentQuestion = null;
      state.activeInterview = null;
    },
  },
});

export const {
  setInterviewSession,
  startActiveRound,
  setActiveQuestion,
  setFollowUpQuestion,
  tickTimer,
  setAiSpeaking,
  incrementProctorWarning,
  completeActiveRound,
  finishSession,
} = interviewSlice.actions;

export default interviewSlice.reducer;
