import { Client } from '@gradio/client';

/**
 * ChatterboxTTS via ResembleAI/Chatterbox on Hugging Face Spaces (Gradio API).
 *
 * Synthesizes speech from `text` using the /generate_tts_audio endpoint.
 * Returns a Buffer containing the WAV audio binary.
 *
 * Parameters mirror the Gradio API spec:
 * - exaggeration: 0.0–1.0 (emotion intensity, 0.5 = neutral)
 * - temperature:  0.0–1.0 (variance/expressiveness, 0.8 default)
 * - seed:         0 = random
 * - cfgw:         0.0–1.0 (CFG / pace control, 0.5 default)
 */
export interface TTSOptions {
  exaggeration?: number;
  temperature?: number;
  seed?: number;
  cfgw?: number;
}

export const generateSpeech = async (
  text: string,
  options: TTSOptions = {}
): Promise<Buffer> => {
  const {
    exaggeration = 0.5,
    temperature = 0.8,
    seed = 0,
    cfgw = 0.5,
  } = options;

  // Truncate to 300 chars max (API hard limit)
  const safeText = text.slice(0, 300);

  console.log(`🎙️ ChatterboxTTS: synthesizing ${safeText.length} chars...`);

  const client = await Client.connect('ResembleAI/Chatterbox');

  const result = await client.predict('/generate_tts_audio', {
    text_input: safeText,
    audio_prompt_path_input: null,   // no reference audio → default voice
    exaggeration_input: exaggeration,
    temperature_input: temperature,
    seed_num_input: seed,
    cfgw_input: cfgw,
    vad_trim_input: false,
  });

  // result.data[0] is the output Audio object from Gradio:
  // { name: string, data: string (base64 data-uri), is_file: boolean, ... }
  const data = (result.data as any[])[0];

  if (!data) {
    throw new Error('ChatterboxTTS returned empty response');
  }

  // Gradio returns audio as a base64 data-URI: "data:audio/wav;base64,..."
  let audioBuffer: Buffer;

  if (typeof data === 'string' && data.startsWith('data:')) {
    const base64 = data.split(',')[1];
    audioBuffer = Buffer.from(base64, 'base64');
  } else if (data?.data && typeof data.data === 'string') {
    // Nested data URI inside FileData object
    const base64 = data.data.includes(',') ? data.data.split(',')[1] : data.data;
    audioBuffer = Buffer.from(base64, 'base64');
  } else if (data?.url) {
    // Gradio returned a URL — fetch it
    const res = await fetch(data.url);
    if (!res.ok) throw new Error(`ChatterboxTTS fetch failed: ${res.status}`);
    audioBuffer = Buffer.from(await res.arrayBuffer());
  } else {
    throw new Error(`ChatterboxTTS: unrecognised audio payload shape: ${JSON.stringify(data).slice(0, 200)}`);
  }

  console.log(`✅ ChatterboxTTS: got ${audioBuffer.byteLength} bytes of audio`);
  return audioBuffer;
};
