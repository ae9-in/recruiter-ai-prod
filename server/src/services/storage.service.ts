import fs from 'fs';
import path from 'path';
import { env } from '../config/env';

/**
 * Uploads file buffer to local uploads folder.
 * Returns the public URL of the uploaded file.
 */
export const uploadFile = async (
  filename: string,
  buffer: Buffer,
  mimeType: string
): Promise<string> => {
  const uniqueName = `${Date.now()}-${filename.replace(/\s+/g, '_')}`;

  // Local storage upload
  try {
    const uploadDir = path.join(__dirname, '../../uploads');
    
    // Ensure dir exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const localPath = path.join(uploadDir, uniqueName);
    await fs.promises.writeFile(localPath, buffer);
    console.log(`📁 File written locally to uploads: ${uniqueName}`);

    // Return full local URL served statically by express
    return `http://localhost:${env.PORT}/uploads/${uniqueName}`;
  } catch (error) {
    console.error('❌ Local file write failed:', error);
    throw new Error('File storage operation failed');
  }
};

/**
 * Helper to delete files
 */
export const deleteFile = async (fileUrl: string): Promise<void> => {
  try {
    const key = fileUrl.substring(fileUrl.lastIndexOf('/') + 1);
    const filePath = path.join(__dirname, '../../uploads', key);
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
      console.log(`📁 Local file deleted: ${key}`);
    }
  } catch (e) {
    console.error('Local file delete failed:', e);
  }
};

export default uploadFile;
