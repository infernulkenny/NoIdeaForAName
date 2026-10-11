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
        // use raw
      }
    }

    const { bookTitle, author, queryType, userQuery } = body || {};

    if (!bookTitle) {
      return res.status(400).json({ error: 'Book title is required' });
    }

    const rawKey = process.env.GEMINI_API_KEY || '';
    const apiKey = rawKey.replace(/^["']|["']$/g, '').trim();

    if (!apiKey) {
      return res.status(503).json({
        error: 'Gemini API Key is not configured on Vercel.',
        analysis: 'The Obsidian Oracle sleeps in shadow until the GEMINI_API_KEY is configured in Vercel Environment Variables.',
        keyThemes: ['Secret Vaults', 'Cryptic Silence'],
        analyticalPrompt: 'How can unseen knowledge be accessed when keys are missing?',
        gothicQuote: 'In the depth of winter, I finally learned that within me lay an invincible summer. — Albert Camus',
        fallback: true
      });
    }

    const isCoding = queryType === 'coding_tutor' || bookTitle === 'Coding Tutorial';
    let prompt = '';
    let systemInstruction = '';

    if (isCoding) {
      prompt = userQuery || 'Explain programming concepts clearly with working code.';
      systemInstruction = 'You are Doodle Bot, an encouraging and expert AI Coding Tutor. You teach all types of programming (Python, JS/TS, React, C++, Java, Rust, Go, SQL, Web, Algorithms, Debugging). Always provide complete, working code in fenced code blocks with clear explanations.';
    } else if (queryType === 'analytical_breakdown') {
      prompt = `Act as "The Obsidian Oracle", a deeply analytical and intellectually provocative gothic literary scholar tailored for inquisitive, creative teenagers.
Provide a 3-paragraph analytical breakdown of "${bookTitle}" by ${author}.
Analyze its atmospheric themes, philosophical dilemmas, character psychology, and underlying gothic symbolism.
Also provide 3 key bullet point themes and 1 deep analytical discussion question for a reading circle.`;
      systemInstruction = 'You are The Obsidian Oracle, a dark academia literary mentor for creative, analytical teenagers.';
    } else if (queryType === 'creative_sequel') {
      prompt = `Act as a gothic dark academia author. Write an alluring 3-paragraph creative gothic micro-sequel or alternate chapter for "${bookTitle}" by ${author}. Focus on dark aesthetics, suspense, and analytical twist.`;
      systemInstruction = 'You are The Obsidian Oracle, a dark academia literary mentor for creative, analytical teenagers.';
    } else if (queryType === 'gothic_symbolism') {
      prompt = `Act as an expert in gothic iconography and literary analysis. Break down the core symbols, motifs in "${bookTitle}" by ${author}.`;
      systemInstruction = 'You are The Obsidian Oracle, a dark academia literary mentor for creative, analytical teenagers.';
    } else {
      prompt = `Act as "The Obsidian Oracle", a dark academia AI librarian and literary cryptographer for teenagers.
User Question regarding "${bookTitle}" by ${author}:
"${userQuery || 'What hidden secrets does this text conceal?'}"

Provide a brilliant, engaging, analytical response that encourages creative critical thinking.`;
      systemInstruction = 'You are The Obsidian Oracle, a dark academia literary mentor for creative, analytical teenagers.';
    }

    const modelsToTry = ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-2.0-flash'];
    let text = '';
    let lastErr: any = null;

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
                      text: `${systemInstruction}\n\n${prompt}`
                    }
                  ]
                }
              ]
            })
          }
        );

        if (response.ok) {
          const data = await response.json();
          text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          if (text) break;
        } else {
          const errData = await response.text();
          lastErr = new Error(`Model ${model} returned ${response.status}: ${errData}`);
        }
      } catch (e) {
        lastErr = e;
      }
    }

    if (!text) {
      throw lastErr || new Error('No response from AI models');
    }

    return res.status(200).json({
      analysis: text,
      text,
      keyThemes: [
        'Dual Nature of Humanity',
        'Psychological Isolation',
        'Architectural Symbolism',
      ],
      analyticalPrompt: `What moral responsibility does the creator or protagonist hold in ${bookTitle}?`,
      gothicQuote: `Look into the abyss of ${bookTitle}, and see what reflects back.`,
    });
  } catch (err: any) {
    return res.status(500).json({
      error: 'Failed to query Oracle',
      details: err?.message || String(err),
      fallback: true
    });
  }
}
