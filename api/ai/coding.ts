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
    if (!body || typeof body === 'string') {
      try {
        body = typeof body === 'string' ? JSON.parse(body) : {};
      } catch (e) {
        body = {};
      }
    }

    const query = body?.userQuery || body?.prompt || 'Teach me coding basics with examples';
    const rawKey = process.env.GEMINI_API_KEY || '';
    const apiKey = rawKey.replace(/^["']|["']$/g, '').trim();

    if (!apiKey) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on Vercel.',
        fallback: true
      });
    }

    const systemInstruction = `You are "Doodle Bot", a friendly, brilliant, and unstoppable AI Coding Tutor. You teach all types of programming (Python, JS/TS, React, C++, Java, Rust, Go, SQL, Web, Algorithms, Debugging). Always provide complete, working code in fenced code blocks with clear explanations.`;

    const modelsToTry = ['gemini-2.5-flash', 'gemini-3.6-flash', 'gemini-flash-latest', 'gemini-2.5-pro'];
    let resultText = '';
    let lastErrDetail = '';

    for (const model of modelsToTry) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{ text: `${systemInstruction}\n\nQuestion: ${query}` }]
              }
            ]
          })
        });

        const rawText = await response.text();
        if (response.ok) {
          try {
            const data = JSON.parse(rawText);
            resultText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            if (resultText) break;
          } catch (jsonErr: any) {
            lastErrDetail = `JSON parse failed: ${jsonErr?.message}`;
          }
        } else {
          lastErrDetail = `HTTP ${response.status}: ${rawText.slice(0, 300)}`;
        }
      } catch (fetchErr: any) {
        lastErrDetail = `Fetch failed: ${fetchErr?.message}`;
      }
    }

    if (!resultText) {
      return res.status(500).json({
        error: 'Failed to generate coding response from AI',
        details: lastErrDetail,
        fallback: true
      });
    }

    return res.status(200).json({
      text: resultText,
      analysis: resultText,
      success: true
    });
  } catch (err: any) {
    console.error('Handler error:', err);
    return res.status(500).json({
      error: 'Unhandled server error',
      details: err?.message || String(err),
      fallback: true
    });
  }
}
