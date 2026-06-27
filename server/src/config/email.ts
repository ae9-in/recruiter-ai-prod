import nodemailer from 'nodemailer';
import { env } from './env';

let transporter: nodemailer.Transporter;

if (env.SMTP_HOST && env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
  console.log('✉️ SMTP Mailer configured.');
} else {
  // Mock transporter for local testing
  transporter = {
    sendMail: async (options: any) => {
      console.log('✉️ [SMTP Mock] Mail Event:');
      console.log(`  From:    "${options.from || env.FROM_NAME}" <${env.FROM_EMAIL}>`);
      console.log(`  To:      ${options.to}`);
      console.log(`  Subject: ${options.subject}`);
      console.log(`  Content Preview: ${options.html ? '(HTML content rendered)' : options.text}`);
      return { messageId: `mock-email-id-${Date.now()}` };
    }
  } as any;
  console.log('✉️ SMTP Mailer running in MOCK (Console) mode.');
}

export { transporter };
export default transporter;
