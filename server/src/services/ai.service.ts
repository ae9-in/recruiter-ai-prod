import { OpenAI } from 'openai';
import { env } from '../config/env';
import fs from 'fs';
import path from 'path';

const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY === 'mock-key' ? 'mock-open-ai-key-string' : env.OPENAI_API_KEY,
});

/**
 * Sends audio file buffer to OpenAI Whisper API for speech-to-text transcription.
 * Falls back to a mock responder if keys are missing.
 */
export const transcribeAudio = async (
  buffer: Buffer,
  filename: string
): Promise<string> => {
  if (env.OPENAI_API_KEY === 'mock-key' || !env.OPENAI_API_KEY) {
    console.log('ℹ️ Whisper STT running in mock mode.');
    return 'This is a mock transcribed response demonstrating speech-to-text integration.';
  }

  try {
    // Whisper API requires writing buffer to a temporary file locally first
    const tempDir = path.join(__dirname, '../../temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const tempFilePath = path.join(tempDir, `${Date.now()}-${filename}`);
    await fs.promises.writeFile(tempFilePath, buffer);

    const translationResult = await openai.audio.transcriptions.create({
      file: fs.createReadStream(tempFilePath),
      model: 'whisper-1',
    });

    // Cleanup temp file async
    fs.promises.unlink(tempFilePath).catch((err) => console.error('Temp file delete error:', err));

    return translationResult.text;
  } catch (error) {
    console.error('❌ Whisper transcription failed. Using local text mock...', error);
    return 'Decryption / Transcription placeholder - Please verify your OpenAI key config.';
  }
};

/**
 * Direct OpenAI Chat completions helper
 */
export const getChatCompletion = async (
  systemPrompt: string,
  userMessage: string,
  jsonFormat = false
): Promise<string> => {
  if (env.OPENAI_API_KEY === 'mock-key' || !env.OPENAI_API_KEY) {
    return '{}';
  }

  try {
    const response = await openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      response_format: jsonFormat ? { type: 'json_object' } : undefined,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.2,
    });

    return response.choices[0].message.content || '';
  } catch (error) {
    console.error('❌ OpenAI chat completion failed:', error);
    throw error;
  }
};
