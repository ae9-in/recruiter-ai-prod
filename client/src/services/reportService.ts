import api from './api';

export const reportService = {
  getSummary: async () => {
    const res = await api.get('/reports/summary');
    return res.data;
  },
  exportExcel: async () => {
    const res = await api.post('/reports/export/excel', {}, { responseType: 'blob' });
    const blob = new Blob([res.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `recruit_ai_report_${Date.now()}.xlsx`;
    link.click();
    window.URL.revokeObjectURL(link.href);
  },
  exportPdf: async () => {
    const res = await api.post('/reports/export/pdf', {}, { responseType: 'blob' });
    const blob = new Blob([res.data], { type: 'application/pdf' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `recruit_ai_report_${Date.now()}.pdf`;
    link.click();
    window.URL.revokeObjectURL(link.href);
  },
};

export default reportService;
