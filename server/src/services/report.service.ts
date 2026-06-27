import ExcelJS from 'exceljs';
import { Interview } from '../models/Interview.model';
import { Candidate } from '../models/Candidate.model';
import { User } from '../models/User.model';
import { Job } from '../models/Job.model';
import { Evaluation } from '../models/Evaluation.model';

export interface DashboardKPIs {
  totalInterviews: number;
  completedInterviews: number;
  pendingInterviews: number;
  expiredInterviews: number;
  completionRate: number;
  averageScore: number;
  shortlistedCount: number;
  decisionsBreakdown: {
    shortlist: number;
    hold: number;
    reject: number;
    pending: number;
  };
}

/**
 * Compute platform-wide overview metrics
 */
export const getDashboardSummaryMetrics = async (): Promise<DashboardKPIs> => {
  const total = await Interview.countDocuments();
  const completed = await Interview.countDocuments({ status: 'completed' });
  const pending = await Interview.countDocuments({ status: { $in: ['invited', 'pending', 'in-progress'] } });
  const expired = await Interview.countDocuments({ status: 'expired' });

  // Decisions breakdown
  const shortlist = await Interview.countDocuments({ recruiterDecision: 'shortlist' });
  const hold = await Interview.countDocuments({ recruiterDecision: 'hold' });
  const reject = await Interview.countDocuments({ recruiterDecision: 'reject' });
  const undecided = await Interview.countDocuments({ status: 'completed', recruiterDecision: null });

  // Average overall score from evaluations
  const evaluations = await Evaluation.find({ roundNumber: null });
  const averageScore = evaluations.length > 0
    ? Math.round(evaluations.reduce((acc, curr) => acc + curr.overallScore, 0) / evaluations.length)
    : 0;

  return {
    totalInterviews: total,
    completedInterviews: completed,
    pendingInterviews: pending,
    expiredInterviews: expired,
    completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    averageScore,
    shortlistedCount: shortlist,
    decisionsBreakdown: {
      shortlist,
      hold,
      reject,
      pending: undecided,
    },
  };
};

/**
 * Generate Excel document buffer
 */
export const generateExcelReportBuffer = async (): Promise<Buffer> => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Recruit AI Engine';
  workbook.created = new Date();

  // 1. SUMMARY SHEET
  const summarySheet = workbook.addWorksheet('Summary Overview');
  summarySheet.views = [{ showGridLines: true }];

  // Title styling
  summarySheet.mergeCells('A1:D1');
  const titleCell = summarySheet.getCell('A1');
  titleCell.value = 'RECRUIT AI — EXECUTIVE REPORT';
  titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '6366F1' } }; // Indigo branding
  titleCell.alignment = { horizontal: 'center' };

  summarySheet.addRow([]); // empty

  const metrics = await getDashboardSummaryMetrics();
  summarySheet.addRow(['Metric Column', 'Aggregated Value', 'Status / Rate']);
  summarySheet.addRow(['Total Scheduled Interviews', metrics.totalInterviews, '100%']);
  summarySheet.addRow(['Completed Sessions', metrics.completedInterviews, `${metrics.completionRate}% rate`]);
  summarySheet.addRow(['Pending Slots', metrics.pendingInterviews, 'Action Required']);
  summarySheet.addRow(['Expired Invitations', metrics.expiredInterviews, 'Past Expiry']);
  summarySheet.addRow(['System-Wide Average AI Score', `${metrics.averageScore} / 100`, 'Weighted Summary']);
  summarySheet.addRow(['Shortlisted Candidates', metrics.shortlistedCount, 'Passed Threshold']);

  // Format summary header row
  summarySheet.getRow(3).font = { bold: true };
  summarySheet.getColumn(1).width = 30;
  summarySheet.getColumn(2).width = 25;
  summarySheet.getColumn(3).width = 20;

  // 2. CANDIDATES LISTING SHEET
  const candidatesSheet = workbook.addWorksheet('Candidate Registry');
  candidatesSheet.columns = [
    { header: 'ID', key: 'id', width: 25 },
    { header: 'Name', key: 'name', width: 25 },
    { header: 'Email', key: 'email', width: 30 },
    { header: 'Phone', key: 'phone', width: 20 },
    { header: 'Verification Verified', key: 'isVerified', width: 20 },
  ];

  const candidates = await Candidate.find().limit(100);
  candidates.forEach((c) => {
    candidatesSheet.addRow({
      id: c._id.toString(),
      name: c.name, // Will trigger getter decrypt
      email: c.email, // Will trigger getter decrypt
      phone: c.phone, // Will trigger getter decrypt
      isVerified: c.identityVerified ? 'Verified' : 'Pending',
    });
  });

  // Style Candidate sheet header
  candidatesSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
  candidatesSheet.getRow(1).eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '1C2333' } };
  });

  // Write to Buffer
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer as ArrayBuffer);
};

/**
 * Generate PDF document buffer
 */
export const generatePdfReportBuffer = async (): Promise<Buffer> => {
  const metrics = await getDashboardSummaryMetrics();
  
  // Puppeteer generation
  try {
    const puppeteer = require('puppeteer');
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    
    const page = await browser.newPage();
    const htmlContent = `
      <html>
        <head>
          <style>
            body { font-family: 'Inter', sans-serif; background-color: #0A0D14; color: #F1F5F9; padding: 40px; }
            h1 { color: #6366F1; border-bottom: 2px solid #2A3347; padding-bottom: 10px; }
            .kpi-row { display: flex; justify-content: space-between; margin-top: 30px; }
            .kpi-card { background: #111827; border: 1px solid #2A3347; border-radius: 8px; padding: 20px; width: 22%; text-align: center; }
            .kpi-num { font-size: 28px; font-weight: bold; color: #8B5CF6; margin-top: 10px; }
            .table-wrapper { margin-top: 40px; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            th, td { border: 1px solid #2A3347; padding: 12px; text-align: left; }
            th { background-color: #1C2333; color: #94A3B8; }
          </style>
        </head>
        <body>
          <h1>RECRUIT AI — PERFORMANCE SUMMARY</h1>
          <p>Generated on: ${new Date().toLocaleDateString()}</p>
          
          <div class="kpi-row">
            <div class="kpi-card"><div>Total Sessions</div><div class="kpi-num">${metrics.totalInterviews}</div></div>
            <div class="kpi-card"><div>Completion Rate</div><div class="kpi-num">${metrics.completionRate}%</div></div>
            <div class="kpi-card"><div>Avg Grade</div><div class="kpi-num">${metrics.averageScore}</div></div>
            <div class="kpi-card"><div>Shortlisted</div><div class="kpi-num">${metrics.shortlistedCount}</div></div>
          </div>

          <div class="table-wrapper">
            <h3>Decision Statistics</h3>
            <table>
              <thead>
                <tr>
                  <th>Decision Flag</th>
                  <th>Quantity</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Passed (Shortlisted)</td><td>${metrics.decisionsBreakdown.shortlist}</td></tr>
                <tr><td>On Hold</td><td>${metrics.decisionsBreakdown.hold}</td></tr>
                <tr><td>Rejected</td><td>${metrics.decisionsBreakdown.reject}</td></tr>
                <tr><td>Undecided / Review Pending</td><td>${metrics.decisionsBreakdown.pending}</td></tr>
              </tbody>
            </table>
          </div>
        </body>
      </html>
    `;
    
    await page.setContent(htmlContent);
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
    await browser.close();
    return pdfBuffer;
  } catch (error) {
    console.warn('⚠️ Puppeteer launch failed. Generating HTML report buffer directly as fallback...', error);
    // Simple fallback: return a raw HTML report string converted to buffer
    const simpleHtml = `<html><body><h2>Recruit AI - Report</h2><p>Total Interviews: ${metrics.totalInterviews}</p></body></html>`;
    return Buffer.from(simpleHtml, 'utf-8');
  }
};
