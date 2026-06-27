import fs from 'fs';
import path from 'path';

// AWS S3 disabled for this project
const isAwsConfigured = false;
const s3 = null;

// Ensure local uploads directory exists
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
console.log('📁 Local directory initialized for uploads:', uploadDir);

export { s3, isAwsConfigured };
export default s3;
