import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import {
  tickTimer,
  setInterviewSession,
  startActiveRound,
  completeActiveRound,
  finishSession,
  setAiSpeaking,
} from '../store/interviewSlice';
import interviewService from '../services/interviewService';

export const useInterview = () => {
  const dispatch = useDispatch();
  const interviewState = useSelector((state: RootState) => state.interview);

  // Tick the countdown timer every second
  useEffect(() => {
    if (interviewState.roundStatus === 'in-progress' && interviewState.currentQuestion) {
      const interval = setInterval(() => {
        dispatch(tickTimer());
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [interviewState.roundStatus, interviewState.currentQuestion, dispatch]);

  const loadSession = useCallback(
    async (token: string) => {
      try {
        const res = await interviewService.joinRoom(token);
        const { interview } = res.data;
        dispatch(setInterviewSession({ interview, token }));
        return interview;
      } catch (err) {
        dispatch(finishSession());
        throw err;
      }
    },
    [dispatch]
  );

  const startRound = useCallback(async () => {
    if (!interviewState.activeInterview) return;
    const id = interviewState.activeInterview._id;
    try {
      await interviewService.startRound(id);
      dispatch(startActiveRound());
    } catch (e) {
      console.error(e);
    }
  }, [interviewState.activeInterview, dispatch]);

  const submitResponseText = useCallback(
    async (questionId: string, text: string, duration: number) => {
      if (!interviewState.activeInterview) return;
      const id = interviewState.activeInterview._id;
      try {
        const payload = {
          questionId,
          answerType: 'text',
          answerText: text,
          timeTakenSeconds: duration,
        };
        await interviewService.submitResponse(id, payload);
      } catch (e) {
        console.error(e);
      }
    },
    [interviewState.activeInterview]
  );

  const setSpeaking = useCallback(
    (speaking: boolean) => {
      dispatch(setAiSpeaking(speaking));
    },
    [dispatch]
  );

  const completeRound = useCallback(async () => {
    if (!interviewState.activeInterview) return;
    const id = interviewState.activeInterview._id;
    try {
      const res = await interviewService.completeRound(id);
      const interview = res.data;
      if (interview.status === 'completed') {
        dispatch(finishSession());
      } else {
        dispatch(completeActiveRound());
      }
    } catch (e) {
      console.error(e);
    }
  }, [interviewState.activeInterview, dispatch]);

  return {
    ...interviewState,
    loadSession,
    startRound,
    submitResponseText,
    completeRound,
    setSpeaking,
  };
};

export default useInterview;
