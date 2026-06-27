import { Router, Request, Response } from 'express';
import { generateSpeech, TTSOptions } from '../services/tts.service';

const router = Router();

/**
 * POST /api/tts/speak
 *
 * Body:
 *   { text: string, exaggeration?: number, temperature?: number, seed?: number, cfgw?: number }
 *
 * Returns: audio/wav binary stream
 */
router.post('/speak', async (req: Request, res: Response) => {
  const { text, exaggeration, temperature, seed, cfgw } = req.body as {
    text: string;
    exaggeration?: number;
    temperature?: number;
    seed?: number;
    cfgw?: number;
  };

  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return res.status(400).json({ error: 'text is required' });
  }

  try {
    const options: TTSOptions = { exaggeration, temperature, seed, cfgw };
    const audioBuffer = await generateSpeech(text.trim(), options);

    res.set({
      'Content-Type': 'audio/wav',
      'Content-Length': audioBuffer.byteLength.toString(),
      'Cache-Control': 'no-cache',
    });

    return res.status(200).end(audioBuffer);
  } catch (err: any) {
    console.error('❌ TTS route error:', err?.message || err);
    return res.status(502).json({
      error: 'TTS generation failed',
      detail: err?.message || 'Unknown error from ChatterboxTTS',
    });
  }
});

export default router;
