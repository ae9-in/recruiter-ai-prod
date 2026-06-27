import { Server, Socket } from 'socket.io';
import { Interview } from '../models/Interview.model';
import { Question } from '../models/Question.model';
import { Response as CandidateResponse } from '../models/Response.model';
import { transcribeAudio, getChatCompletion } from '../services/ai.service';
import { runAIEvaluation } from '../services/evaluation.service';
import { logAuditEvent, AUDIT_EVENTS } from '../middleware/auditLogger';

// Helper to keep track of audio chunks in memory per socket/question
const activeRecorders = new Map<string, Buffer[]>();

export const handleInterviewSocket = (io: Server, socket: Socket) => {
  console.log(`🔌 Client connected to Socket.IO: ${socket.id}`);

  // 1. Join room
  socket.on('interview:join', async ({ token }) => {
    try {
      // Decode token to extract details
      const secret = process.env.JWT_INVITATION_PUBLIC_KEY !== 'mock-public-key' && process.env.JWT_INVITATION_PUBLIC_KEY
        ? process.env.JWT_INVITATION_PUBLIC_KEY
        : process.env.JWT_ACCESS_SECRET || 'fallback';
      
      const decoded: any = require('jsonwebtoken').verify(token, secret);
      const { interviewId, candidateId } = decoded;

      // Join standard Socket room
      socket.join(interviewId);
      (socket as any).interviewId = interviewId;
      (socket as any).candidateId = candidateId;

      console.log(`👤 Candidate ${candidateId} joined Interview Room ${interviewId}`);
      socket.emit('interview:started', { success: true });
    } catch (e) {
      socket.emit('error', { message: 'Invalid interview joining token' });
    }
  });

  // 2. Candidate Ready
  socket.on('interview:ready', async () => {
    const interviewId = (socket as any).interviewId;
    if (!interviewId) return;

    try {
      const interview = await Interview.findById(interviewId).populate({
        path: 'rounds.assignedQuestions',
        model: 'Question',
      });

      if (!interview) return;

      const activeRound = interview.rounds.find((r) => r.roundNumber === interview.currentRound);
      if (!activeRound) return;

      // Send first question
      const currentQuestionIdx = activeRound.responses.length; // How many responses exist
      const totalQuestions = activeRound.assignedQuestions.length;

      if (currentQuestionIdx < totalQuestions) {
        const question = activeRound.assignedQuestions[currentQuestionIdx] as any;
        socket.emit('interview:question', {
          question,
          questionNumber: currentQuestionIdx + 1,
          totalQuestions,
          timeLimit: question.timeLimitSeconds,
        });
      } else {
        socket.emit('interview:round-end');
      }
    } catch (err) {
      console.error('Socket interview:ready error:', err);
    }
  });

  // 3. Audio chunk uploaded
  socket.on('response:chunk', async ({ questionId, chunk, isFirst, isLast }) => {
    const interviewId = (socket as any).interviewId;
    if (!interviewId) return;

    const streamKey = `${interviewId}-${questionId}`;
    if (isFirst || !activeRecorders.has(streamKey)) {
      activeRecorders.set(streamKey, []);
    }

    if (chunk) {
      const bufferChunk = Buffer.from(chunk);
      activeRecorders.get(streamKey)!.push(bufferChunk);
    }

    // Process transcription when audio is complete
    if (isLast) {
      console.log(`🎙️ Audio fully received for stream: ${streamKey}. Transcribing...`);
      const chunks = activeRecorders.get(streamKey) || [];
      activeRecorders.delete(streamKey);

      const fullAudioBuffer = Buffer.concat(chunks);

      try {
        const question = await Question.findById(questionId);
        const interview = await Interview.findById(interviewId);
        if (!question || !interview) return;

        // Perform Whisper STT Transcription
        const transcribedText = await transcribeAudio(fullAudioBuffer, `${streamKey}.webm`);

        // Check if we should trigger an AI follow-up (simulate checking or call LLM)
        let followUpQuestion: string | null = null;
        let followUpTriggered = false;

        // Condition: If response is short or contains technical ambiguities, OpenAI asks follow-up
        if (question.category === 'technical' && transcribedText.length > 15) {
          const followUpPrompt = `Given the interview question: "${question.text}"\nand the candidate response: "${transcribedText}"\nAsk a brief, context-aware follow-up question to probe their depth on the topic. Keep the follow-up question under 30 words.`;
          
          try {
            const aiResponse = await getChatCompletion(
              'You are a professional technical interviewer.',
              followUpPrompt
            );
            if (aiResponse && aiResponse !== '{}' && aiResponse.length > 5) {
              followUpQuestion = aiResponse;
              followUpTriggered = true;
            }
          } catch (e) {
            // ignore follow up error
          }
        }

        // Save candidate response to DB
        const newResponse = await CandidateResponse.create({
          interview: interviewId,
          question: questionId,
          roundNumber: interview.currentRound,
          answerType: 'audio',
          answerUrl: 'local', // File saved locally / s3
          answerText: transcribedText,
          timeTakenSeconds: 30, // simulated
          aiTranscript: transcribedText,
          followUpTriggered,
          followUpQuestion,
        });

        // Add response ID to active round
        const idx = interview.rounds.findIndex((r) => r.roundNumber === interview.currentRound);
        if (idx !== -1) {
          interview.rounds[idx].responses.push(newResponse._id as any);
          await interview.save();
        }

        if (followUpTriggered && followUpQuestion) {
          socket.emit('interview:followup', { followUpText: followUpQuestion });
        } else {
          // Proceed to next question check
          triggerNextQuestionOrEnd(socket, interviewId);
        }
      } catch (err) {
        console.error('Transcription socket handler failed:', err);
      }
    }
  });

  // 4. Candidate submits follow-up audio response
  socket.on('response:followup', async ({ questionId, answerText }) => {
    const interviewId = (socket as any).interviewId;
    if (!interviewId) return;

    try {
      const interview = await Interview.findById(interviewId);
      if (!interview) return;

      const idx = interview.rounds.findIndex((r) => r.roundNumber === interview.currentRound);
      if (idx !== -1) {
        const activeRound = interview.rounds[idx];
        const lastResponseId = activeRound.responses[activeRound.responses.length - 1];

        const responseObj = await CandidateResponse.findById(lastResponseId);
        if (responseObj) {
          responseObj.followUpAnswerText = answerText || 'Spoken followup recorded.';
          await responseObj.save();
        }
      }

      // Proceed to next question
      triggerNextQuestionOrEnd(socket, interviewId);
    } catch (error) {
      console.error('Error saving follow-up socket response:', error);
    }
  });

  // 5. Proctoring violation events
  socket.on('proctoring:event', async ({ type, timestamp }) => {
    const interviewId = (socket as any).interviewId;
    if (!interviewId) return;

    try {
      const interview = await Interview.findById(interviewId);
      if (!interview) return;

      // Determine severity
      let severity: 'low' | 'medium' | 'high' = 'low';
      if (type === 'tab-switch') severity = 'medium';
      if (type === 'window-blur') severity = 'low';

      // Push flag
      interview.proctoringFlags.push({
        type,
        timestamp: timestamp ? new Date(timestamp) : new Date(),
        severity,
      });

      await interview.save();

      // Trigger warning back to candidate
      const warningsCount = interview.proctoringFlags.filter((f) => f.type === type).length;
      socket.emit('proctoring:warning', {
        message: `Warning: A proctoring flag (${type}) has been recorded. Limit is 3 warnings.`,
        count: warningsCount,
      });

      await logAuditEvent(null, {
        action: AUDIT_EVENTS.PROCTORING_FLAG_TRIGGERED,
        resource: 'Interview',
        resourceId: interview._id.toString(),
        metadata: { type, count: warningsCount },
      });
    } catch (e) {
      console.error('Proctor socket logic error:', e);
    }
  });

  // 6. Connection heartbeats
  socket.on('interview:heartbeat', () => {
    socket.emit('heartbeat:ack', { timestamp: Date.now() });
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
  });
};

/**
 * Checks for next question or finishes the interview
 */
const triggerNextQuestionOrEnd = async (socket: Socket, interviewId: string) => {
  try {
    const interview = await Interview.findById(interviewId).populate({
      path: 'rounds.assignedQuestions',
      model: 'Question',
    });
    if (!interview) return;

    const activeRound = interview.rounds.find((r) => r.roundNumber === interview.currentRound);
    if (!activeRound) return;

    const currentQuestionIdx = activeRound.responses.length;
    const totalQuestions = activeRound.assignedQuestions.length;

    if (currentQuestionIdx < totalQuestions) {
      const question = activeRound.assignedQuestions[currentQuestionIdx] as any;
      socket.emit('interview:question', {
        question,
        questionNumber: currentQuestionIdx + 1,
        totalQuestions,
        timeLimit: question.timeLimitSeconds,
      });
    } else {
      // Completed round
      activeRound.status = 'completed';
      activeRound.completedAt = new Date();

      // Check if overall interview is completed
      const allRoundsDone = interview.rounds.every((r) => r.status === 'completed');
      if (allRoundsDone) {
        interview.status = 'completed';
        await interview.save();

        console.log(`🏁 All rounds completed for Interview ${interviewId}. Triggering grading...`);
        socket.emit('interview:complete');

        // Automatically trigger AI evaluation
        await runAIEvaluation(interviewId);
        ioInstance?.to(interviewId).emit('evaluation:ready');
      } else {
        interview.currentRound += 1;
        interview.status = 'pending';
        await interview.save();

        socket.emit('interview:round-end');
      }
    }
  } catch (err) {
    console.error('Trigger next question socket error:', err);
  }
};

let ioInstance: Server | null = null;
export const setIoInstance = (io: Server) => {
  ioInstance = io;
};
