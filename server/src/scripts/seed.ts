/**
 * =====================================================
 * RECRUIT AI — DATABASE SEED SCRIPT
 * =====================================================
 * Creates one profile for each RBAC role:
 *   1. Admin      — admin@recruitai.dev   / Admin@1234
 *   2. Recruiter  — recruiter@recruitai.dev / Recruiter@1234
 *   3. Candidate  — candidate@recruitai.dev / Candidate@1234
 *
 * Run from the /server directory:
 *   npx ts-node -r dotenv/config src/scripts/seed.ts
 * =====================================================
 */

import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';

// Load server/.env — resolve relative to where the command is run (CWD = server/)
const envPath = path.resolve(process.cwd(), '.env');
const result = dotenv.config({ path: envPath });
if (result.error) {
  console.warn(`⚠️  Could not load .env from ${envPath}:`, result.error.message);
} else {
  console.log(`📄  Loaded env from: ${envPath}`);
}


// ── Inline crypto helpers (mirrors src/utils/crypto.ts) ────────────────────
const getDerivedKey = (): Buffer =>
  crypto.createHash('sha256').update(process.env.AES_ENCRYPTION_KEY!).digest();

const encrypt = (text: string): string => {
  if (!text) return '';
  const key = getDerivedKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  let enc = cipher.update(text, 'utf8', 'hex');
  enc += cipher.final('hex');
  const tag = cipher.getAuthTag().toString('hex');
  return `${iv.toString('hex')}:${tag}:${enc}`;
};

const hashEmail = (email: string): string =>
  crypto.createHash('sha256').update(email.trim().toLowerCase()).digest('hex');

// ── Schemas (lightweight, no getters needed for write-only seed) ────────────
const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    emailHash: { type: String, unique: true, index: true },
    passwordHash: String,
    role: { type: String, enum: ['admin', 'recruiter'] },
    isActive: { type: Boolean, default: true },
    mfaEnabled: { type: Boolean, default: false },
    mfaSecret: { type: String, default: null },
    lastLogin: { type: Date, default: null },
    loginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    refreshTokens: { type: [String], default: [] },
    profilePicture: { type: String, default: null },
  },
  { timestamps: true }
);

const CandidateSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    emailHash: { type: String, unique: true, index: true },
    phone: String,
    resumeUrl: String,
    resumeParsedData: {
      skills: { type: [String], default: [] },
      experience: { type: Array, default: [] },
      education: { type: Array, default: [] },
      summary: { type: String, default: '' },
    },
    linkedinUrl: { type: String, default: null },
    assignedJobs: { type: [mongoose.Schema.Types.ObjectId], default: [] },
    registeredBy: mongoose.Schema.Types.ObjectId,
    verificationToken: { type: String, default: null },
    isVerified: { type: Boolean, default: true },   // pre-verified for testing
    identityVerified: { type: Boolean, default: false },
    identityDoc: { type: String, default: null },
  },
  { timestamps: true }
);

// ── Helpers ─────────────────────────────────────────────────────────────────
const hashPassword = (plain: string) => bcrypt.hash(plain, 12);

const makeUser = async (
  name: string,
  email: string,
  password: string,
  role: 'admin' | 'recruiter'
) => ({
  name: encrypt(name),
  email: encrypt(email),
  emailHash: hashEmail(email),
  passwordHash: await hashPassword(password),
  role,
  isActive: true,
});

// ── Main ─────────────────────────────────────────────────────────────────────
async function seed() {
  const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/recruitai';

  console.log('\n🌱  Recruit AI — Seed Script');
  console.log(`🔗  Connecting to: ${MONGO_URI}\n`);

  await mongoose.connect(MONGO_URI);

  const User = mongoose.models.User || mongoose.model('User', UserSchema);
  const Candidate = mongoose.models.Candidate || mongoose.model('Candidate', CandidateSchema);

  // ── 1. Admin ───────────────────────────────────────────────────────────────
  const adminEmail = 'admin@recruitai.dev';
  const adminHash  = hashEmail(adminEmail);

  const existingAdmin = await User.findOne({ emailHash: adminHash });
  if (existingAdmin) {
    console.log(`⚠️  Admin already exists — skipping (email: ${adminEmail})`);
  } else {
    await User.create(await makeUser('Admin User', adminEmail, 'Admin@1234', 'admin'));
    console.log('✅  Admin created');
    console.log(`    Email   : ${adminEmail}`);
    console.log(`    Password: Admin@1234`);
    console.log(`    Role    : admin\n`);
  }

  // ── 2. Recruiter ───────────────────────────────────────────────────────────
  const recruiterEmail = 'recruiter@recruitai.dev';
  const recruiterHash  = hashEmail(recruiterEmail);

  const existingRecruiter = await User.findOne({ emailHash: recruiterHash });
  if (existingRecruiter) {
    console.log(`⚠️  Recruiter already exists — skipping (email: ${recruiterEmail})`);
  } else {
    const adminDoc = await User.findOne({ emailHash: adminHash });
    await User.create({
      ...(await makeUser('Sarah Recruiter', recruiterEmail, 'Recruiter@1234', 'recruiter')),
      createdBy: adminDoc?._id ?? null,
    });
    console.log('✅  Recruiter created');
    console.log(`    Email   : ${recruiterEmail}`);
    console.log(`    Password: Recruiter@1234`);
    console.log(`    Role    : recruiter\n`);
  }

  // ── 3. Candidate ────────────────────────────────────────────────────────────
  const candidateEmail = 'candidate@recruitai.dev';
  const candidateHash  = hashEmail(candidateEmail);

  const existingCandidate = await Candidate.findOne({ emailHash: candidateHash });
  if (existingCandidate) {
    console.log(`⚠️  Candidate already exists — skipping (email: ${candidateEmail})`);
  } else {
    const adminDoc = await User.findOne({ emailHash: adminHash });
    await Candidate.create({
      name: encrypt('Alex Candidate'),
      email: encrypt(candidateEmail),
      emailHash: candidateHash,
      phone: encrypt('+91 98765 43210'),
      resumeUrl: encrypt('http://localhost:5000/uploads/sample_resume.pdf'),
      resumeParsedData: {
        skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'MongoDB'],
        experience: [
          { company: 'Tech Startup', role: 'Frontend Developer', years: 2 },
          { company: 'Agency Inc', role: 'Junior Developer', years: 1 },
        ],
        education: [
          { institution: 'State University', degree: 'B.Tech Computer Science', year: 2022 },
        ],
        summary:
          'Motivated full-stack developer with 3 years of experience building web applications.',
      },
      linkedinUrl: 'https://linkedin.com/in/alex-candidate',
      assignedJobs: [],
      registeredBy: adminDoc?._id ?? new mongoose.Types.ObjectId(),
      isVerified: true,
    });
    console.log('✅  Candidate created');
    console.log(`    Email   : ${candidateEmail}`);
    console.log(`    Role    : candidate (Candidate collection)`);
    console.log(`    Note    : Candidates log in via interview link, not email/password.\n`);
  }

  console.log('─────────────────────────────────────────────');
  console.log('🎉  Seed complete! Login credentials summary:');
  console.log('─────────────────────────────────────────────');
  console.log('  Admin      → admin@recruitai.dev      / Admin@1234');
  console.log('  Recruiter  → recruiter@recruitai.dev  / Recruiter@1234');
  console.log('  Candidate  → candidate@recruitai.dev  / (uses interview token link)');
  console.log('─────────────────────────────────────────────\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌  Seed failed:', err);
  process.exit(1);
});
