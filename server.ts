import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Initialize Gemini client on server side
  const apiKey = process.env.GEMINI_API_KEY;
  const isKeyValid = Boolean(apiKey && apiKey !== "YOUR_GEMINI_API_KEY_HERE" && !apiKey.startsWith("YOUR_"));
  const ai = isKeyValid
    ? new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      })
    : null;

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", aiAvailable: !!ai });
  });

  // Dedicated AI Coding Tutor Endpoint (Never Stops, All Languages)
  app.post("/api/ai/coding", async (req, res) => {
    try {
      const { userQuery, prompt, language, conversationHistory } = req.body;
      const query = userQuery || prompt || "Teach me coding basics";

      if (!ai) {
        return res.status(503).json({
          error: "GEMINI_API_KEY is not configured on server",
          fallback: true,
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

      const modelsToTry = ["gemini-3.6-flash", "gemini-2.5-flash", "gemini-1.5-flash"];
      let resultText = "";
      let lastErr: any = null;

      for (const model of modelsToTry) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents: query,
            config: { systemInstruction },
          });
          resultText = response.text || "";
          if (resultText) break;
        } catch (mErr) {
          lastErr = mErr;
        }
      }

      if (!resultText) {
        throw lastErr || new Error("No response generated from AI models");
      }

      res.json({
        analysis: resultText,
        text: resultText,
        success: true,
      });
    } catch (err: any) {
      console.error("Error calling AI coding endpoint:", err);
      res.status(500).json({
        error: "Failed to generate coding response",
        details: err?.message || String(err),
        fallback: true,
      });
    }
  });

  // AI Oracle / Gothic Companion API Endpoint
  app.post("/api/oracle/analyze", async (req, res) => {
    try {
      const { bookTitle, author, queryType, userQuery } = req.body;

      if (!bookTitle) {
        return res.status(400).json({ error: "Book title is required" });
      }

      if (!ai) {
        return res.status(503).json({
          error: "Gemini API Key is not configured. Please add GEMINI_API_KEY in Secrets.",
          analysis: "The Obsidian Oracle sleeps in shadow until the GEMINI_API_KEY is awoken in the Secrets panel.",
          keyThemes: ["Secret Vaults", "Cryptic Silence"],
          analyticalPrompt: "How can unseen knowledge be accessed when keys are missing?",
          gothicQuote: "In the depth of winter, I finally learned that within me lay an invincible summer. — Albert Camus",
          fallback: true,
        });
      }

      const isCoding = queryType === "coding_tutor" || bookTitle === "Coding Tutorial";
      let prompt = "";
      let systemInstruction = "";

      if (isCoding) {
        prompt = userQuery || "Explain programming basics with examples.";
        systemInstruction = `You are "Doodle Bot", an encouraging, expert, and unstoppable AI Coding Tutor. You teach all types of programming (Python, JS/TS, React, C++, Java, Rust, Go, SQL, Web, Algorithms, Debugging). Always provide complete, working code in fenced code blocks with clear explanations.`;
      } else if (queryType === "analytical_breakdown") {
        prompt = `Act as "The Obsidian Oracle", a deeply analytical and intellectually provocative gothic literary scholar tailored for inquisitive, creative teenagers.
Provide a 3-paragraph analytical breakdown of "${bookTitle}" by ${author}.
Analyze its atmospheric themes, philosophical dilemmas, character psychology, and underlying gothic symbolism.
Also provide 3 key bullet point themes and 1 deep analytical discussion question for a reading circle.`;
        systemInstruction = "You are The Obsidian Oracle, a dark academia literary mentor for creative, analytical teenagers. Tone: erudite, gothic, inspiring, articulate, avoiding cliché hype.";
      } else if (queryType === "creative_sequel") {
        prompt = `Act as a gothic dark academia author. Write an alluring 3-paragraph creative gothic micro-sequel or alternate chapter for "${bookTitle}" by ${author}. Focus on dark aesthetics, suspense, and analytical twist.`;
        systemInstruction = "You are The Obsidian Oracle, a dark academia literary mentor for creative, analytical teenagers. Tone: erudite, gothic, inspiring, articulate, avoiding cliché hype.";
      } else if (queryType === "gothic_symbolism") {
        prompt = `Act as an expert in gothic iconography and literary analysis. Break down the core symbols, motifs (e.g. shadows, ravens, mirrors, ancient manuscripts, storms) in "${bookTitle}" by ${author}.`;
        systemInstruction = "You are The Obsidian Oracle, a dark academia literary mentor for creative, analytical teenagers. Tone: erudite, gothic, inspiring, articulate, avoiding cliché hype.";
      } else {
        prompt = `Act as "The Obsidian Oracle", a dark academia AI librarian and literary cryptographer for teenagers.
User Question regarding "${bookTitle}" by ${author}:
"${userQuery || "What hidden secrets does this text conceal?"}"

Provide a brilliant, engaging, analytical response that encourages creative critical thinking.`;
        systemInstruction = "You are The Obsidian Oracle, a dark academia literary mentor for creative, analytical teenagers. Tone: erudite, gothic, inspiring, articulate, avoiding cliché hype.";
      }

      const modelsToTry = ["gemini-3.6-flash", "gemini-2.5-flash", "gemini-1.5-flash"];
      let text = "";
      let lastErr: any = null;

      for (const model of modelsToTry) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: { systemInstruction },
          });
          text = response.text || "";
          if (text) break;
        } catch (mErr) {
          lastErr = mErr;
        }
      }

      if (!text) {
        throw lastErr || new Error("No response generated from AI models");
      }

      res.json({
        analysis: text,
        keyThemes: [
          "Dual Nature of Humanity",
          "Psychological Isolation",
          "Architectural Symbolism",
        ],
        analyticalPrompt: `What moral responsibility does the creator or protagonist hold in ${bookTitle}?`,
        gothicQuote: `Look into the abyss of ${bookTitle}, and see what reflects back.`,
      });
    } catch (err: any) {
      console.error("Error calling Gemini API:", err);
      res.status(500).json({
        error: "Failed to query the Obsidian Oracle",
        details: err?.message || String(err),
        fallback: true,
      });
    }
  });

  // Vite middleware in development vs Static serving in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Gothic Library Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
