import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import * as pdfParseModule from 'pdf-parse';
const pdfParse = (pdfParseModule as any).default || pdfParseModule;

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));

// Lazy initialization for Gemini client
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Chunking helper
function createChunks(text: string, chunkSize = 1000, overlap = 200) {
  const chunks: { id: string; index: number; text: string; startChar: number; endChar: number }[] = [];
  let start = 0;
  let index = 0;
  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push({
      id: `chunk-${index}`,
      index,
      text: text.slice(start, end),
      startChar: start,
      endChar: end,
    });
    if (end === text.length) break;
    start += chunkSize - overlap;
    index++;
  }
  return chunks;
}

// TF-IDF / Keyword similarity search helper for context extraction
function retrieveTopChunks(question: string, chunks: { text: string; index: number }[], topK = 5) {
  if (!chunks || chunks.length === 0) return [];
  if (chunks.length <= topK) return chunks.map(c => c.text);

  const keywords = question
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 2);

  if (keywords.length === 0) {
    return chunks.slice(0, topK).map(c => c.text);
  }

  const scored = chunks.map(c => {
    const textLower = c.text.toLowerCase();
    let score = 0;
    keywords.forEach(kw => {
      const occurrences = (textLower.match(new RegExp(`\\b${kw}`, 'g')) || []).length;
      score += occurrences;
    });
    return { chunk: c.text, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK).map(s => s.chunk);
}

// --- API ROUTES ---

// 1. PDF & Text Upload/Parse Endpoint
app.post('/api/pdf/parse', async (req, res) => {
  try {
    const { pdfBase64, textInput, fileName } = req.body;
    let extractedText = '';

    if (pdfBase64) {
      const pdfBuffer = Buffer.from(pdfBase64, 'base64');

      // Attempt 1: Local pdf-parse library
      try {
        let parsed: any = null;
        if (typeof pdfParse === 'function') {
          parsed = await pdfParse(pdfBuffer);
        } else if (pdfParseModule && typeof (pdfParseModule as any).pdf === 'function') {
          parsed = await (pdfParseModule as any).pdf(pdfBuffer);
        } else if (pdfParseModule && typeof (pdfParseModule as any).PDFParse === 'function') {
          const parser = new (pdfParseModule as any).PDFParse();
          parsed = await parser.parse(pdfBuffer);
        }
        if (parsed && typeof parsed.text === 'string' && parsed.text.trim().length > 10) {
          extractedText = parsed.text;
        }
      } catch (pdfParseErr: any) {
        console.warn('pdf-parse library error, falling back to Gemini PDF parser:', pdfParseErr?.message || pdfParseErr);
      }

      // Attempt 2: Fallback to Gemini 3.6 Flash native PDF document parsing
      if (!extractedText || extractedText.trim().length < 10) {
        try {
          const ai = getGeminiClient();
          const geminiRes = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents: [
              {
                inlineData: {
                  mimeType: 'application/pdf',
                  data: pdfBase64,
                },
              },
              'Please extract all text content, study notes, headings, key definitions, formulas, and sections from this PDF document verbatim into structured Markdown. Retain all factual information.',
            ],
          });
          extractedText = geminiRes.text || '';
        } catch (geminiErr: any) {
          console.error('Gemini PDF parsing error:', geminiErr?.message || geminiErr);
        }
      }
    } else if (textInput) {
      extractedText = textInput;
    } else {
      return res.status(400).json({ error: 'Please provide pdfBase64 or textInput' });
    }

    extractedText = extractedText.replace(/\r\n/g, '\n').trim();

    if (!extractedText) {
      return res.status(422).json({
        error: 'Unable to extract text from this PDF. Please ensure the file is not password-protected, or copy-paste the study text directly in the "Paste Study Notes" tab.',
      });
    }

    const chunks = createChunks(extractedText);

    return res.json({
      title: fileName || 'Uploaded Study Material',
      text: extractedText,
      chunks,
      charCount: extractedText.length,
      chunkCount: chunks.length,
    });
  } catch (error: any) {
    console.error('Error parsing document:', error);
    return res.status(500).json({ error: error.message || 'Failed to parse document.' });
  }
});

// 2. RAG Answer Query
app.post('/api/rag/query', async (req, res) => {
  try {
    const { question, chunks, fullContext, history } = req.body;
    const ai = getGeminiClient();

    let contextText = '';
    if (chunks && Array.isArray(chunks) && chunks.length > 0) {
      const topRelevant = retrieveTopChunks(question, chunks, 5);
      contextText = topRelevant.join('\n\n---\n\n');
    } else if (fullContext) {
      contextText = fullContext.slice(0, 15000);
    }

    const conversationHistoryStr = history && Array.isArray(history)
      ? history.slice(-6).map((h: any) => `${h.sender === 'user' ? 'User' : 'Assistant'}: ${h.text}`).join('\n')
      : '';

    const prompt = `You are an expert AI Study Assistant and Tutor.
Use ONLY the context provided below to answer the student's question accurately.
If the answer cannot be found in the context, explicitly inform the student, but offer a helpful educational synthesis based on closest related context.

Context from Study Material:
${contextText || 'No study material context uploaded yet.'}

${conversationHistoryStr ? `Recent Conversation History:\n${conversationHistoryStr}\n` : ''}

Student's Question:
${question}

Instructions:
- Provide a clear, detailed, and nicely formatted Markdown response.
- Use bold headings, bullet points, and code blocks or math formulas where appropriate.
- Include a "Sources / References" section at the end if specific concepts from the context were referenced.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
    });

    return res.json({
      answer: response.text,
      usedContextSnippet: contextText.slice(0, 300) + '...',
    });
  } catch (error: any) {
    console.error('RAG query error:', error);
    return res.status(500).json({ error: error.message || 'Error processing RAG query.' });
  }
});

// 3. Quiz Generator Endpoint
app.post('/api/quiz/generate', async (req, res) => {
  try {
    const { topic, context } = req.body;
    const ai = getGeminiClient();

    const prompt = `You are an academic test designer.
Using ONLY the context below, generate a 5-question multiple-choice quiz on the topic "${topic || 'General Material'}".

Context:
${(context || 'General academic topics').slice(0, 12000)}

Format Requirements:
Generate a JSON object with a "questions" array.
Each element must have:
- id: number (1 to 5)
- question: string
- options: array of 4 objects with "key" ("A", "B", "C", "D") and "text" (string)
- correctAnswer: string ("A", "B", "C", or "D")
- explanation: string explaining why that answer is correct based on the context.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        key: { type: Type.STRING },
                        text: { type: Type.STRING },
                      },
                      required: ['key', 'text'],
                    },
                  },
                  correctAnswer: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
                required: ['id', 'question', 'options', 'correctAnswer', 'explanation'],
              },
            },
          },
          required: ['questions'],
        },
      },
    });

    const parsedData = JSON.parse(response.text || '{}');
    return res.json({
      topic: topic || 'Study Notes Quiz',
      questions: parsedData.questions || [],
      generatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Quiz generation error:', error);
    return res.status(500).json({ error: error.message || 'Failed to generate quiz.' });
  }
});

// 4. Study Planner Endpoint
app.post('/api/planner/generate', async (req, res) => {
  try {
    const { days = 5, topic, context } = req.body;
    const ai = getGeminiClient();

    const prompt = `You are an expert academic study planner and productivity mentor.
Using ONLY the context below, create a comprehensive ${days}-day study plan for the student.

Context / Syllabus:
${(context || topic || 'General syllabus').slice(0, 12000)}

Generate a JSON response structured with:
- title: string
- durationDays: number (${days})
- overview: short summary of objectives
- days: array of ${days} objects, each with:
  - day: number (1, 2, ...)
  - title: string (theme of the day)
  - topics: array of string
  - revision: array of string
  - practiceQuestions: array of string`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            durationDays: { type: Type.INTEGER },
            overview: { type: Type.STRING },
            days: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                  revision: { type: Type.ARRAY, items: { type: Type.STRING } },
                  practiceQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['day', 'title', 'topics', 'revision', 'practiceQuestions'],
              },
            },
          },
          required: ['title', 'durationDays', 'overview', 'days'],
        },
      },
    });

    const parsedData = JSON.parse(response.text || '{}');
    return res.json(parsedData);
  } catch (error: any) {
    console.error('Study plan generation error:', error);
    return res.status(500).json({ error: error.message || 'Failed to generate study plan.' });
  }
});

// 5. Project Mentor Endpoint
app.post('/api/project/generate', async (req, res) => {
  try {
    const { topic, context } = req.body;
    const ai = getGeminiClient();

    const prompt = `You are a Project Mentor and Hands-On Engineering Advisor.
Using the study context below, design a practical, hands-on portfolio project based on the subject matter.

Context:
${(context || topic || 'General computer science and AI').slice(0, 12000)}

User's Topic/Interest:
${topic || 'Hands-on Application'}

Return a JSON object with:
- title: string
- objective: string
- techStackOrTools: array of strings
- prerequisites: array of strings
- steps: array of objects with (stepNumber: number, title: string, description: string, codeSnippet?: string)
- deliverables: array of strings`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            objective: { type: Type.STRING },
            techStackOrTools: { type: Type.ARRAY, items: { type: Type.STRING } },
            prerequisites: { type: Type.ARRAY, items: { type: Type.STRING } },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stepNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  codeSnippet: { type: Type.STRING },
                },
                required: ['stepNumber', 'title', 'description'],
              },
            },
            deliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['title', 'objective', 'techStackOrTools', 'prerequisites', 'steps', 'deliverables'],
        },
      },
    });

    const parsedData = JSON.parse(response.text || '{}');
    return res.json(parsedData);
  } catch (error: any) {
    console.error('Project generation error:', error);
    return res.status(500).json({ error: error.message || 'Failed to generate project mentor guide.' });
  }
});

// 6. Career Guidance Endpoint
app.post('/api/career/generate', async (req, res) => {
  try {
    const { query, context } = req.body;
    const ai = getGeminiClient();

    const prompt = `You are an Industry Career Counselor and Technical Recruiter.
Using the provided course material/context, outline target career paths, in-demand roles, skills, and resume bullet points.

Context:
${(context || query || 'Technical study notes').slice(0, 12000)}

User Query / Career Focus:
${query || 'Career opportunities and roles'}

Return a JSON object with:
- query: string
- targetJobRoles: array of objects with (roleTitle: string, description: string, demandLevel: 'High'|'Very High'|'Moderate')
- keyIndustrySkills: array of strings
- resumeBulletPoints: array of strings
- recommendedNextSteps: array of strings`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            query: { type: Type.STRING },
            targetJobRoles: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  roleTitle: { type: Type.STRING },
                  description: { type: Type.STRING },
                  demandLevel: { type: Type.STRING },
                },
                required: ['roleTitle', 'description', 'demandLevel'],
              },
            },
            keyIndustrySkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            resumeBulletPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['query', 'targetJobRoles', 'keyIndustrySkills', 'resumeBulletPoints', 'recommendedNextSteps'],
        },
      },
    });

    const parsedData = JSON.parse(response.text || '{}');
    return res.json(parsedData);
  } catch (error: any) {
    console.error('Career guidance error:', error);
    return res.status(500).json({ error: error.message || 'Failed to generate career guidance.' });
  }
});

// 7. Smart Router Endpoint
app.post('/api/router', async (req, res) => {
  try {
    const { prompt, context, days } = req.body;
    const lower = (prompt || '').toLowerCase();

    let route: 'QUIZ' | 'PLANNER' | 'PROJECT' | 'CAREER' | 'CHAT' = 'CHAT';

    if (lower.includes('quiz') || lower.includes('test me') || lower.includes('multiple choice') || lower.includes('mcq') || lower.includes('questions')) {
      route = 'QUIZ';
    } else if (lower.includes('study plan') || lower.includes('schedule') || lower.includes('planner') || lower.includes('day plan') || lower.includes('timetable')) {
      route = 'PLANNER';
    } else if (lower.includes('project') || lower.includes('hands-on') || lower.includes('assignment') || lower.includes('build an app') || lower.includes('portfolio')) {
      route = 'PROJECT';
    } else if (lower.includes('career') || lower.includes('job') || lower.includes('interview') || lower.includes('resume') || lower.includes('salary') || lower.includes('hiring')) {
      route = 'CAREER';
    }

    return res.json({ route, prompt });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Vite Server Setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Study Companion server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
