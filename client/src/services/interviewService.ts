import api from './api';

export const interviewService = {
  list: async (filters?: { status?: string; job?: string }) => {
    const res = await api.get('/interviews', { params: filters });
    return res.data;
  },
  getById: async (id: string) => {
    const res = await api.get(`/interviews/${id}`);
    return res.data;
  },
  schedule: async (payload: any) => {
    const res = await api.post('/interviews', payload);
    return res.data;
  },
  cancel: async (id: string) => {
    const res = await api.post(`/interviews/${id}/cancel`);
    return res.data;
  },
  joinRoom: async (token: string) => {
    const res = await api.post(`/interviews/join/${token}`);
    return res.data;
  },
  startRound: async (id: string) => {
    const res = await api.post(`/interviews/${id}/start-round`);
    return res.data;
  },
  submitResponse: async (id: string, payload: any) => {
    const res = await api.post(`/interviews/${id}/submit-response`, payload);
    return res.data;
  },
  completeRound: async (id: string) => {
    const res = await api.post(`/interviews/${id}/complete-round`);
    return res.data;
  },
  submitFeedback: async (id: string, payload: any) => {
    const res = await api.patch(`/interviews/${id}/feedback`, payload);
    return res.data;
  },
  getProctorFlags: async (id: string) => {
    const res = await api.get(`/interviews/${id}/proctoring-flags`);
    return res.data;
  },
  triggerEvaluation: async (id: string) => {
    const res = await api.post(`/evaluations/${id}/trigger`);
    return res.data;
  },
  getEvaluation: async (id: string) => {
    const res = await api.get(`/evaluations/${id}`);
    return res.data;
  },
};

export default interviewService;
