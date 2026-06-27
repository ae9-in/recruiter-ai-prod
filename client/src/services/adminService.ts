import api from './api';

export const adminService = {
  // Users CRUD
  listUsers: async () => {
    const res = await api.get('/admin/users');
    return res.data;
  },
  updateUser: async (id: string, payload: any) => {
    const res = await api.patch(`/admin/users/${id}`, payload);
    return res.data;
  },
  deactivateUser: async (id: string) => {
    const res = await api.delete(`/admin/users/${id}`);
    return res.data;
  },

  // Audit Logs
  getAuditLogs: async (params?: { action?: string; actor?: string; limit?: number; page?: number }) => {
    const res = await api.get('/admin/audit-logs', { params });
    return res.data;
  },

  // Departments CRUD
  listDepartments: async () => {
    const res = await api.get('/admin/departments');
    return res.data;
  },
  createDepartment: async (payload: any) => {
    const res = await api.post('/admin/departments', payload);
    return res.data;
  },
  updateDepartment: async (id: string, payload: any) => {
    const res = await api.patch(`/admin/departments/${id}`, payload);
    return res.data;
  },

  // AI Configuration
  getAIConfig: async () => {
    const res = await api.get('/admin/ai-config');
    return res.data;
  },
  updateAIConfig: async (payload: any) => {
    const res = await api.patch('/admin/ai-config', payload);
    return res.data;
  },

  // Jobs CRUD
  createJob: async (payload: any) => {
    const res = await api.post('/jobs', payload);
    return res.data;
  },
  listJobs: async (filters?: { status?: string; department?: string }) => {
    const res = await api.get('/jobs', { params: filters });
    return res.data;
  },
  getJobById: async (id: string) => {
    const res = await api.get(`/jobs/${id}`);
    return res.data;
  },
  updateJob: async (id: string, payload: any) => {
    const res = await api.patch(`/jobs/${id}`, payload);
    return res.data;
  },
  deleteJob: async (id: string) => {
    const res = await api.delete(`/jobs/${id}`);
    return res.data;
  },

  // Question CRUD
  createQuestion: async (payload: any) => {
    const res = await api.post('/questions', payload);
    return res.data;
  },
  listQuestions: async (params?: { category?: string; difficulty?: string; search?: string }) => {
    const res = await api.get('/questions', { params });
    return res.data;
  },
  getQuestionById: async (id: string) => {
    const res = await api.get(`/questions/${id}`);
    return res.data;
  },
  updateQuestion: async (id: string, payload: any) => {
    const res = await api.patch(`/questions/${id}`, payload);
    return res.data;
  },
  deleteQuestion: async (id: string) => {
    const res = await api.delete(`/questions/${id}`);
    return res.data;
  },
  importQuestionsCsv: async (csvText: string) => {
    const res = await api.post('/questions/bulk-import', { csvText });
    return res.data;
  },

  // Template CRUD
  createTemplate: async (payload: any) => {
    const res = await api.post('/templates', payload);
    return res.data;
  },
  listTemplates: async () => {
    const res = await api.get('/templates');
    return res.data;
  },
  getTemplateById: async (id: string) => {
    const res = await api.get(`/templates/${id}`);
    return res.data;
  },
  updateTemplate: async (id: string, payload: any) => {
    const res = await api.patch(`/templates/${id}`, payload);
    return res.data;
  },
  deleteTemplate: async (id: string) => {
    const res = await api.delete(`/templates/${id}`);
    return res.data;
  },
  duplicateTemplate: async (id: string) => {
    const res = await api.post(`/templates/${id}/duplicate`);
    return res.data;
  },
};

export default adminService;
