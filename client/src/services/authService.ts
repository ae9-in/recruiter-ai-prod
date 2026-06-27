import api from './api';

export const authService = {
  login: async (payload: any) => {
    const res = await api.post('/auth/login', payload);
    return res.data;
  },
  logout: async () => {
    const res = await api.post('/auth/logout');
    return res.data;
  },
  registerRecruiter: async (payload: any) => {
    const res = await api.post('/auth/register', payload);
    return res.data;
  },
  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },
  updateMe: async (payload: any) => {
    const res = await api.patch('/auth/me', payload);
    return res.data;
  },
  mfaSetup: async () => {
    const res = await api.post('/auth/mfa/setup');
    return res.data;
  },
  mfaVerify: async (code: string) => {
    const res = await api.post('/auth/mfa/verify', { code });
    return res.data;
  },
};

export default authService;
