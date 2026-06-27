import api from './api';

export const candidateService = {
  list: async () => {
    const res = await api.get('/candidates');
    return res.data;
  },
  getById: async (id: string) => {
    const res = await api.get(`/candidates/${id}`);
    return res.data;
  },
  create: async (payload: any) => {
    const res = await api.post('/candidates/register', payload);
    return res.data;
  },
  update: async (id: string, payload: any) => {
    const res = await api.patch(`/candidates/${id}`, payload);
    return res.data;
  },
  uploadResume: async (id: string, file: File, onProgress?: (pct: number) => void) => {
    const formData = new FormData();
    formData.append('resume', file);
    
    const res = await api.post(`/candidates/${id}/resume`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      },
    });
    return res.data;
  },
  assignJob: async (candidateId: string, jobId: string) => {
    const res = await api.post(`/candidates/${candidateId}/assign-job`, { jobId });
    return res.data;
  },
  verifyIdentity: async (candidateId: string, file: File) => {
    const formData = new FormData();
    formData.append('doc', file);
    const res = await api.post(`/candidates/${candidateId}/verify-identity`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  delete: async (id: string) => {
    const res = await api.delete(`/candidates/${id}`);
    return res.data;
  },
};

export default candidateService;
