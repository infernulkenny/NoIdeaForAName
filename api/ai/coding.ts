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
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch (e) {
        // use raw or empty
      }
    }

    const { userQuery, prompt, language, conversationHistory } = body || {};
    const query = userQuery || prompt || 'Teach me coding basics with examples';
    const rawKey = process.env.GEMINI_API_KEY || '';
    const apiKey = rawKey.replace(/^["']|["']$/g, '').trim();

    if (!apiKey) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on Vercel.',
        fallback: true
      });
    }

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

    const modelsToTry = ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-2.0-flash'];
    let resultText = '';
    let lastErr: any = null;

    // Use direct REST call for maximum reliability in serverless environments
    for (const model of modelsToTry) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: `${systemInstruction}\n\nUser Question:\n${query}`
                    }
                  ]
                }
              ]
            })
          }
        );

        if (response.ok) {
          const data = await response.json();
          resultText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          if (resultText) break;
        } else {
          const errData = await response.text();
          lastErr = new Error(`Model ${model} returned ${response.status}: ${errData}`);
        }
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
