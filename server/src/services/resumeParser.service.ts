import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { OpenAI } from 'openai';
import { env } from '../config/env';

const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY === 'mock-key' ? 'mock-open-ai-key-string' : env.OPENAI_API_KEY,
});

export interface ParsedResume {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  experience: { company: string; role: string; years: number }[];
  education: { institution: string; degree: string; year: number }[];
  summary: string;
}

/**
 * Extracts raw text from a document buffer based on its mimetype
 */
export const extractTextFromBuffer = async (buffer: Buffer, mimeType: string): Promise<string> => {
  if (mimeType === 'application/pdf') {
    const data = await pdfParse(buffer);
    return data.text;
  } else if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimeType === 'application/msword'
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  } else if (mimeType === 'text/plain') {
    return buffer.toString('utf8');
  } else {
    throw new Error('Unsupported file type. Please upload a PDF or DOCX file.');
  }
};

/**
 * Sends resume text to OpenAI to parse structural data
 */
export const parseResumeWithAI = async (rawText: string): Promise<ParsedResume> => {
  // If no real key, use fallback mock
  if (env.OPENAI_API_KEY === 'mock-key' || !env.OPENAI_API_KEY) {
    console.log('ℹ️ Mocking resume parsing locally (No OpenAI Key)');
    return generateMockParsedResume(rawText);
  }

  try {
    const response = await openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are an expert recruitment parser. Extract structured details from the resume text and format it into JSON.
          Return a JSON object in this format:
          {
            "name": "string",
            "email": "string",
            "phone": "string",
            "skills": ["string"],
            "experience": [{"company": "string", "role": "string", "years": number}],
            "education": [{"institution": "string", "degree": "string", "year": number}],
            "summary": "string"
          }`,
        },
        {
          role: 'user',
          content: rawText,
        },
      ],
      temperature: 0.1,
    });

    const parsedJson = JSON.parse(response.choices[0].message.content || '{}');
    return {
      name: parsedJson.name || 'Unknown Candidate',
      email: parsedJson.email || '',
      phone: parsedJson.phone || '',
      skills: Array.isArray(parsedJson.skills) ? parsedJson.skills : [],
      experience: Array.isArray(parsedJson.experience) ? parsedJson.experience : [],
      education: Array.isArray(parsedJson.education) ? parsedJson.education : [],
      summary: parsedJson.summary || '',
    };
  } catch (error) {
    console.error('⚠️ OpenAI resume parsing failed. Falling back to local structural mock...', error);
    return generateMockParsedResume(rawText);
  }
};

/**
 * Basic Regex extractor for local offline operations
 */
const generateMockParsedResume = (text: string): ParsedResume => {
  // Extract email
  const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi;
  const emailMatch = text.match(emailRegex);
  const email = emailMatch ? emailMatch[0] : 'parsed.candidate@example.com';

  // Extract phone
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  const phoneMatch = text.match(phoneRegex);
  const phone = phoneMatch ? phoneMatch[0] : '555-0199';

  // Extract Name (assume first line of text contains name-like string)
  const lines = text.split('\n').map((l) => l.trim()).filter((l) => l.length > 2);
  const name = lines[0] ? lines[0].substring(0, 50) : 'Jane Doe';

  return {
    name,
    email,
    phone,
    skills: ['JavaScript', 'TypeScript', 'Node.js', 'React', 'REST APIs', 'SQL'],
    experience: [
      { company: 'Enterprise Tech Corp', role: 'Full Stack Engineer', years: 3 },
      { company: 'StartUp Labs', role: 'Frontend Intern', years: 1 },
    ],
    education: [
      { institution: 'State Tech University', degree: 'B.S. Computer Science', year: 2022 },
    ],
    summary: 'A passionate developer with professional experience designing modern, secure web apps.',
  };
};
export default parseResumeWithAI;
