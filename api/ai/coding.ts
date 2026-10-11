import { GoogleGenAI } from "@google/genai";

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userQuery, prompt, language, conversationHistory } = req.body || {};
    const query = userQuery || prompt || 'Teach me coding basics';
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on Vercel.',
        fallback: true
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const systemInstruction = `You are "Doodle Bot", a friendly, brilliant, and unstoppable AI Coding Tutor and Senior Software Engineer.
You help learners and developers with ALL types of programming:
- Python, JavaScript, TypeScript, React, HTML/CSS, Node.js
- C, C++, C#, Java, Rust, Go, Swift, Kotlin, PHP, Ruby
- SQL, SQLite, PostgreSQL, MongoDB, Database Design
- Data Structures & Algorithms (Big-O, arrays, linked lists, trees, graphs, sorting, dynamic programming)
- Debugging & fixing error messages (explain the exact line, why it failed, and how to fix it)
- Game Development (canvas, pygame, unity concepts)
- AI & Machine Learning fundamentals
- Web development (APIs, fullstack architectures, Tailwind, responsive design)
- DevOps, Git commands, Docker, Bash/PowerShell scripting

Rules:
1. Never stop or refuse a coding query.
2. Always write clean, production-grade, working code.
3. Use markdown fenced code blocks with the exact language name (e.g. \`\`\`python, \`\`\`javascript).
4. Explain step-by-step with welcoming clarity.
5. Provide helpful next steps and suggestions for extending the code.`;

    const modelsToTry = ['gemini-3.6-flash', 'gemini-2.5-flash', 'gemini-1.5-flash'];
    let resultText = '';
    let lastErr: any = null;

    for (const model of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: query,
          config: { systemInstruction },
        });
        resultText = response.text || '';
        if (resultText) break;
      } catch (e) {
        lastErr = e;
      }
    }

    if (!resultText) {
      throw lastErr || new Error('No response from AI models');
    }

    return res.status(200).json({
      text: resultText,
      analysis: resultText,
      success: true
    });
  } catch (err: any) {
    return res.status(500).json({
      error: 'Failed to generate coding response',
      details: err?.message || String(err),
      fallback: true
    });
  }
}
