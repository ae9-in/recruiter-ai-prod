import { z } from 'zod';

// Auth Validation
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  mfaCode: z.string().length(6).optional(),
});

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(10).regex(/[A-Z]/, { message: 'Must contain 1 uppercase letter' }).regex(/[0-9]/, { message: 'Must contain 1 number' }).regex(/[^A-Za-z0-9]/, { message: 'Must contain 1 special character' }),
  role: z.enum(['admin', 'recruiter']).default('recruiter'),
  department: z.string().optional(),
});

export const resetPasswordSchema = z.object({
  token: z.string(),
  newPassword: z.string().min(10).regex(/[A-Z]/).regex(/[0-9]/).regex(/[^A-Za-z0-9]/),
});

// Candidate Validation
export const candidateCreateSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string(),
  resumeUrl: z.string().url().optional(),
  linkedinUrl: z.string().url().nullable().optional(),
});

export const assignJobSchema = z.object({
  jobId: z.string(),
});

// Job Validation
export const jobCreateSchema = z.object({
  title: z.string().min(3),
  department: z.string(),
  description: z.string().min(10),
  requirements: z.array(z.string()).default([]),
  experienceLevel: z.enum(['intern', 'junior', 'mid', 'senior', 'lead']),
  type: z.enum(['full-time', 'part-time', 'contract', 'remote']),
  status: z.enum(['open', 'closed', 'on-hold']).default('open'),
  template: z.string(),
  interviewRounds: z.number().int().min(1).default(1),
});

// Question Validation
export const questionCreateSchema = z.object({
  text: z.string().min(5),
  category: z.enum(['technical', 'hr', 'aptitude', 'communication', 'situational']),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  jobRoles: z.array(z.string()).default([]),
  expectedAnswer: z.string().nullable().optional(),
  followUps: z.array(z.string()).default([]),
  timeLimitSeconds: z.number().int().min(10).default(60),
});

// Template Validation
export const templateRoundSchema = z.object({
  roundNumber: z.number().int().min(1),
  name: z.string().min(2),
  questionCategories: z.array(z.enum(['technical', 'hr', 'aptitude', 'communication', 'situational'])).min(1),
  questionCount: z.number().int().min(1).default(5),
  randomize: z.boolean().default(true),
  questions: z.array(z.string()).default([]),
  timeLimitMinutes: z.number().int().min(1).default(15),
});

export const templateCreateSchema = z.object({
  name: z.string().min(3),
  role: z.string().min(2),
  department: z.string(),
  rounds: z.array(templateRoundSchema).default([]),
  evaluationCriteria: z.object({
    technical: z.number().min(0).max(100),
    communication: z.number().min(0).max(100),
    confidence: z.number().min(0).max(100),
    relevance: z.number().min(0).max(100),
    aptitude: z.number().min(0).max(100),
  }).refine((data) => {
    const sum = data.technical + data.communication + data.confidence + data.relevance + data.aptitude;
    return sum === 100;
  }, { message: 'Sum of criteria weights must equal 100%' }),
});

// Interview Validation
export const scheduleInterviewSchema = z.object({
  candidate: z.string(),
  job: z.string(),
  template: z.string(),
  scheduledAt: z.string().transform((val) => new Date(val)),
  expiresAt: z.string().transform((val) => new Date(val)),
  sendEmail: z.boolean().default(true),
  sendSms: z.boolean().default(false),
});

export const addFeedbackSchema = z.object({
  feedback: z.string().min(5),
  decision: z.enum(['shortlist', 'hold', 'reject']),
});
