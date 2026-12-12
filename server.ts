import express from "express";
import path from "path";
import { createServer as createHttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { BookTrade, AlternateEnding, UserAccount, GossipPost, GossipComment, BossBattle } from "./src/types";

dotenv.config();

// ─── Chat Room Types ───────────────────────────────────────────────────────────
interface RoomUser {
  socketId: string;
  username: string;
  avatar: string;
}

interface RoomMessage {
  id: string;
  sender: string;
  avatar: string;
  text: string;
  timestamp: string;
}

// In-memory store: roomId → { users, messages }
const rooms = new Map<string, { users: RoomUser[]; messages: RoomMessage[] }>();

function getOrCreateRoom(roomId: string) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, { users: [], messages: [] });
  }
  return rooms.get(roomId)!;
}

async function startServer() {
  const app = express();
  const httpServer = createHttpServer(app);

  // ─── Socket.IO ──────────────────────────────────────────────────────────────
  const io = new SocketIOServer(httpServer, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });

  // ─── Friend Store (inside startServer so io is in scope) ──────────────────
  interface FriendRequest {
    id: string;
    from: string;
    to: string;
    status: 'pending' | 'accepted' | 'rejected';
    createdAt: string;
  }

  const friendRequests = new Map<string, FriendRequest>();
  const friendships = new Map<string, Set<string>>();
  const userSockets = new Map<string, Set<string>>(); // username → socketIds
  const socketUserInfo = new Map<string, { username: string; avatar: string }>(); // socketId → info
  const userProfiles = new Map<string, { avatar: string }>(); // username → profile

  // ─── Overseer User Store (server-side so overseer can see all data) ───────
  const overseerUsers = new Map<string, UserAccount>(); // username → full account

  function saveUserToOverseer(username: string, account: UserAccount) {
    overseerUsers.set(username, { ...account, lastSeen: new Date().toISOString() });
  }

  function getOverseerUser(username: string): UserAccount | undefined {
    return overseerUsers.get(username);
  }

  function getAllOverseerUsers(): UserAccount[] {
    return Array.from(overseerUsers.values()).sort((a, b) =>
      (b.xp ?? 0) - (a.xp ?? 0)
    );
  }

  function getFriendSet(username: string): Set<string> {
    if (!friendships.has(username)) friendships.set(username, new Set());
    return friendships.get(username)!;
  }

  function areFriends(a: string, b: string) {
    return getFriendSet(a).has(b);
  }

  function addFriendship(a: string, b: string) {
    getFriendSet(a).add(b);
    getFriendSet(b).add(a);
  }

  function removeFriendship(a: string, b: string) {
    getFriendSet(a).delete(b);
    getFriendSet(b).delete(a);
  }

  function getProfile(username: string) {
    return userProfiles.get(username) || { avatar: '📜' };
  }

  function notifyFriends(username: string, payload: any) {
    const friends = getFriendSet(username);
    friends.forEach((friend) => {
      const sockets = userSockets.get(friend);
      if (sockets) {
        sockets.forEach((sid) => io.to(sid).emit('friend_status', payload));
      }
    });
  }

  io.on("connection", (socket) => {
    let currentRoom: string | null = null;
    let currentUser: RoomUser | null = null;

    // Join a chat room
    socket.on("join_room", ({ roomId, username, avatar }: { roomId: string; username: string; avatar: string }) => {
      const safeRoom = roomId.trim().toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 32) || "general";
      const room = getOrCreateRoom(safeRoom);

      currentRoom = safeRoom;
      currentUser = { socketId: socket.id, username, avatar };

      // Track online status & profile
      userProfiles.set(username, { avatar });
      if (!userSockets.has(username)) userSockets.set(username, new Set());
      userSockets.get(username)!.add(socket.id);
      socketUserInfo.set(socket.id, { username, avatar });

      // Remove old entry for same socket
      room.users = room.users.filter((u) => u.socketId !== socket.id);
      room.users.push(currentUser);

      socket.join(safeRoom);

      // Notify friends this user came online
      notifyFriends(username, { username, online: true, avatar, timestamp: new Date().toISOString() });

      // Send recent chat history (last 50 messages) to the joiner
      socket.emit("chat_history", room.messages.slice(-50));

      // Broadcast updated user list to everyone in the room
      io.to(safeRoom).emit("room_users", room.users);

      // System join message
      const joinMsg: RoomMessage = {
        id: `sys-${Date.now()}`,
        sender: "📣 System",
        avatar: "📣",
        text: `${username} joined the chat! 👋`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      room.messages.push(joinMsg);
      io.to(safeRoom).emit("new_message", joinMsg);
    });

    // Send a message
    socket.on("send_message", ({ text }: { text: string }) => {
      if (!currentRoom || !currentUser || !text?.trim()) return;
      const room = rooms.get(currentRoom);
      if (!room) return;

      const msg: RoomMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sender: currentUser.username,
        avatar: currentUser.avatar,
        text: text.trim().slice(0, 500),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      room.messages.push(msg);
      // Keep only last 200 messages per room
      if (room.messages.length > 200) room.messages = room.messages.slice(-200);

      io.to(currentRoom).emit("new_message", msg);
    });

    // Disconnect
    socket.on("disconnect", () => {
      // Handle offline status for friends
      const info = socketUserInfo.get(socket.id);
      if (info) {
        const { username } = info;
        const sockets = userSockets.get(username);
        if (sockets) {
          sockets.delete(socket.id);
          if (sockets.size === 0) {
            userSockets.delete(username);
            socketUserInfo.delete(socket.id);
            notifyFriends(username, { username, online: false, avatar: info.avatar, timestamp: new Date().toISOString() });
          }
        }
      }

      if (!currentRoom || !currentUser) return;
      const room = rooms.get(currentRoom);
      if (!room) return;

      room.users = room.users.filter((u) => u.socketId !== socket.id);
      io.to(currentRoom).emit("room_users", room.users);

      const leaveMsg: RoomMessage = {
        id: `sys-leave-${Date.now()}`,
        sender: "📣 System",
        avatar: "📣",
        text: `${currentUser.username} left the chat.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      room.messages.push(leaveMsg);
      io.to(currentRoom).emit("new_message", leaveMsg);

      // Clean empty rooms
      if (room.users.length === 0) rooms.delete(currentRoom);
    });
  });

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

  // ─── Friends API ────────────────────────────────────────────────────────────
  app.get("/api/friends/:username", (_req, res) => {
    const { username } = _req.params;
    const friends = Array.from(getFriendSet(username)).map((f) => {
      const sockets = userSockets.get(f);
      const online = Boolean(sockets && sockets.size > 0);
      return {
        username: f,
        online,
        avatar: getProfile(f).avatar,
      };
    });
    res.json({ friends });
  });

  app.get("/api/friends/requests/:username", (_req, res) => {
    const { username } = _req.params;
    const received = Array.from(friendRequests.values()).filter(
      (r) => r.to === username && r.status === "pending"
    );
    const sent = Array.from(friendRequests.values()).filter(
      (r) => r.from === username && r.status === "pending"
    );
    res.json({ received, sent });
  });

  app.post("/api/friends/request", (_req, res) => {
    const { from, to } = _req.body;
    if (!from || !to || from === to) {
      return res.status(400).json({ error: "Invalid friend request" });
    }
    if (areFriends(from, to)) {
      return res.status(400).json({ error: "Already friends" });
    }
    const alreadyPending = Array.from(friendRequests.values()).find(
      (r) =>
        ((r.from === from && r.to === to) || (r.from === to && r.to === from)) &&
        r.status === "pending"
    );
    if (alreadyPending) {
      return res.status(400).json({ error: "Request already pending" });
    }
    const request: FriendRequest = {
      id: `fr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      from,
      to,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    friendRequests.set(request.id, request);
    res.json({ success: true, request });
  });

  app.post("/api/friends/respond", (_req, res) => {
    const { requestId, action } = _req.body; // action: 'accept' | 'reject'
    const req_ = friendRequests.get(requestId);
    if (!req_) {
      return res.status(404).json({ error: "Request not found" });
    }
    if (req_.status !== "pending") {
      return res.status(400).json({ error: "Request already handled" });
    }
    if (action === "accept") {
      req_.status = "accepted";
      addFriendship(req_.from, req_.to);
      // Notify requester that request was accepted
      const fromSockets = userSockets.get(req_.from);
      if (fromSockets) {
        fromSockets.forEach((sid) =>
          io.to(sid).emit("friend_request_accepted", { from: req_.to, to: req_.from })
        );
      }
      res.json({ success: true, action: "accepted" });
    } else {
      req_.status = "rejected";
      res.json({ success: true, action: "rejected" });
    }
  });

  app.delete("/api/friends/:username/:friend", (_req, res) => {
    const { username, friend } = _req.params;
    removeFriendship(username, friend);
    res.json({ success: true });
  });

  // ─── Book Trade API ────────────────────────────────────────────────────────
  const bookTrades = new Map<string, BookTrade>();

  app.get("/api/book-trades/:username", (_req, res) => {
    const { username } = _req.params;
    const trades = Array.from(bookTrades.values()).filter(
      (t) => t.from === username || t.to === username
    );
    res.json({ trades });
  });

  app.post("/api/book-trades", (_req, res) => {
    const { from, to, bookId, bookTitle } = _req.body;
    if (!from || !to || !bookId || !bookTitle || from === to) {
      return res.status(400).json({ error: "Invalid trade request" });
    }
    const trade: BookTrade = {
      id: `trade-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      from,
      to,
      bookId,
      bookTitle,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    bookTrades.set(trade.id, trade);
    res.json({ success: true, trade });
  });

  app.post("/api/book-trades/respond", (_req, res) => {
    const { tradeId, action } = _req.body;
    const trade = bookTrades.get(tradeId);
    if (!trade) {
      return res.status(404).json({ error: "Trade not found" });
    }
    if (trade.status !== "pending") {
      return res.status(400).json({ error: "Trade already handled" });
    }
    if (action === "accept") {
      trade.status = "accepted";
      res.json({ success: true, action: "accepted" });
    } else {
      trade.status = "rejected";
      res.json({ success: true, action: "rejected" });
    }
  });

  // ─── Alternate Ending API ─────────────────────────────────────────────────
  const alternateEndings = new Map<string, AlternateEnding>();

  app.get("/api/alternate-endings/:bookId", (_req, res) => {
    const { bookId } = _req.params;
    const endings = Array.from(alternateEndings.values()).filter(
      (e) => e.bookId === bookId
    );
    res.json({ endings });
  });

  app.post("/api/alternate-endings", (_req, res) => {
    const { bookId, bookTitle, author, endingText } = _req.body;
    if (!bookId || !bookTitle || !author || !endingText) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const ending: AlternateEnding = {
      id: `ending-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      bookId,
      bookTitle,
      author,
      endingText,
      createdAt: new Date().toISOString(),
      likes: 0,
    };
    alternateEndings.set(ending.id, ending);
    res.json({ success: true, ending });
  });

  app.post("/api/alternate-endings/:endingId/like", (_req, res) => {
    const { endingId } = _req.params;
    const ending = alternateEndings.get(endingId);
    if (!ending) {
      return res.status(404).json({ error: "Ending not found" });
    }
    ending.likes += 1;
    res.json({ success: true, likes: ending.likes });
  });

  // ─── Overseer API (Admin / Overseer can see all user data) ─────────────────
  const OVERSEER_USERNAME = 'overseer';
  const OVERSEER_PASSWORD = process.env.OVERSEER_PASSWORD || 'athenaeum2026';

  function isOverseer(username: string | undefined) {
    return username === OVERSEER_USERNAME;
  }

  function verifyOverseerPassword(password: string) {
    return password === OVERSEER_PASSWORD;
  }

  // Save/update a user profile (called by client on login & data changes)
  app.post("/api/users/:username", (_req, res) => {
    const { username } = _req.params;
    const account: UserAccount = _req.body;
    if (!username || !account) {
      return res.status(400).json({ error: "Invalid user data" });
    }
    saveUserToOverseer(username, account);
    res.json({ success: true, user: overseerUsers.get(username) });
  });

  // Get a specific user's full data
  app.get("/api/users/:username", (_req, res) => {
    const { username } = _req.params;
    const account = overseerUsers.get(username);
    if (!account) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ success: true, user: account });
  });

  // Overseer: List all users (sorted by XP)
  app.get("/api/overseer/users", (_req, res) => {
    const { overseer } = _req.query;
    if (overseer !== OVERSEER_USERNAME) {
      return res.status(403).json({ error: "Overseer access required" });
    }
    res.json({ success: true, users: getAllOverseerUsers(), count: overseerUsers.size });
  });

  // Overseer: Get a specific user's data
  app.get("/api/overseer/users/:username", (_req, res) => {
    const { overseer } = _req.query;
    const { username } = _req.params;
    if (overseer !== OVERSEER_USERNAME) {
      return res.status(403).json({ error: "Overseer access required" });
    }
    const account = overseerUsers.get(username);
    if (!account) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ success: true, user: account });
  });

  // Overseer: Verify password
  app.post("/api/overseer/verify", (_req, res) => {
    const { password } = _req.body;
    if (!password) {
      return res.status(400).json({ error: "Password required" });
    }
    if (verifyOverseerPassword(password)) {
      res.json({ success: true, verified: true });
    } else {
      res.status(401).json({ success: false, verified: false, error: "Invalid password" });
    }
  });

  // ─── Gossip / Tea Feed API (Instagram-style social feed) ──────────────────
  const gossipPosts = new Map<string, GossipPost>();

  app.get("/api/gossip/feed", (_req, res) => {
    const posts = Array.from(gossipPosts.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json({ success: true, posts });
  });

  app.post("/api/gossip/post", (_req, res) => {
    const { author, authorAvatar, content, image } = _req.body;
    if (!author || !content) {
      return res.status(400).json({ error: "Missing author or content" });
    }
    const post: GossipPost = {
      id: `gossip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      author,
      authorAvatar: authorAvatar || '📜',
      content,
      image,
      likes: [],
      comments: [],
      createdAt: new Date().toISOString(),
    };
    gossipPosts.set(post.id, post);
    res.json({ success: true, post });
  });

  app.post("/api/gossip/like", (_req, res) => {
    const { postId, username } = _req.body;
    if (!postId || !username) {
      return res.status(400).json({ error: "Missing postId or username" });
    }
    const post = gossipPosts.get(postId);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    if (post.likes.includes(username)) {
      post.likes = post.likes.filter((u) => u !== username);
    } else {
      post.likes.push(username);
    }
    res.json({ success: true, likes: post.likes.length, liked: post.likes.includes(username) });
  });

  app.post("/api/gossip/comment", (_req, res) => {
    const { postId, author, content } = _req.body;
    if (!postId || !author || !content) {
      return res.status(400).json({ error: "Missing fields" });
    }
    const post = gossipPosts.get(postId);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    const comment: GossipComment = {
      id: `comment-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      author,
      content,
      createdAt: new Date().toISOString(),
    };
    post.comments.push(comment);
    res.json({ success: true, comment });
  });

  app.delete("/api/gossip/post/:postId", (_req, res) => {
    const { postId } = _req.params;
    const { username } = _req.query;
    const post = gossipPosts.get(postId);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    if (post.author !== username && username !== OVERSEER_USERNAME) {
      return res.status(403).json({ error: "Not authorized to delete this post" });
    }
    gossipPosts.delete(postId);
    res.json({ success: true });
  });

  // ─── Boss Battles vs Books API ─────────────────────────────────────────────
  const bossBattles = new Map<string, BossBattle>();

  function createBossFromBook(book: any): BossBattle {
    // Boss HP scales with page count and rarity
    const rarityMultiplier: Record<string, number> = {
      Common: 1.0, Rare: 1.3, Epic: 1.6, Mythic: 2.0, Exotic: 2.5,
    };
    const mult = rarityMultiplier[book.rarity ?? 'Common'] ?? 1.0;
    const bossHp = Math.floor((book.pageCount ?? 300) * mult);
    const playerHp = 100;

    return {
      id: `boss-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      bookId: book.id,
      bookTitle: book.title,
      bossName: `The Guardian of "${book.title}"`,
      bossHp,
      playerHp,
      requiredPages: book.pageCount ?? 300,
      pagesRead: 0,
      rewardToken: `BOSS-${book.id.split('-')[0]?.toUpperCase() ?? 'BK'}${Math.floor(Math.random() * 999)}`,
      rewardCoins: Math.floor(150 * mult),
      status: 'active',
      createdAt: new Date().toISOString(),
    };
  }

  app.get("/api/boss-battles/:username", (_req, res) => {
    const { username } = _req.params;
    const battles = Array.from(bossBattles.values()).filter(
      (b) => b.bookTitle.toLowerCase().includes(username.toLowerCase()) ||
             true // return all for now; frontend filters
    );
    // Return all active battles (frontend will show them)
    res.json({ success: true, battles: Array.from(bossBattles.values()) });
  });

  app.post("/api/boss-battles", (_req, res) => {
    const { username, bookId, bookTitle, pageCount, rarity } = _req.body;
    if (!username || !bookId || !bookTitle) {
      return res.status(400).json({ error: "Missing battle data" });
    }
    // Check if user already has an active battle for this book
    const existing = Array.from(bossBattles.values()).find(
      (b) => (b as any).username === username && b.bookId === bookId && b.status === 'active'
    );
    if (existing) {
      return res.status(400).json({ error: "You already have an active battle with this book!" });
    }

    const book: any = { id: bookId, title: bookTitle, pageCount, rarity };
    const battle = createBossFromBook(book);
    (battle as any).username = username;
    bossBattles.set(battle.id, battle);
    res.json({ success: true, battle });
  });

  app.post("/api/boss-battles/attack", (_req, res) => {
    const { battleId, username, damage } = _req.body;
    if (!battleId || !username || !damage) {
      return res.status(400).json({ error: "Missing attack data" });
    }
    const battle = bossBattles.get(battleId);
    if (!battle) {
      return res.status(404).json({ error: "Battle not found" });
    }
    if (battle.status !== 'active') {
      return res.status(400).json({ error: "Battle is already over" });
    }
    if ((battle as any).username !== username) {
      return res.status(403).json({ error: "Not your battle" });
    }

    // Player attacks boss
    battle.bossHp = Math.max(0, battle.bossHp - damage);
    battle.pagesRead = Math.min(battle.requiredPages, battle.pagesRead + Math.ceil(damage / 2));

    // Boss counter-attacks
    const bossDamage = Math.floor(Math.random() * 15) + 5;
    battle.playerHp = Math.max(0, battle.playerHp - bossDamage);

    let result: 'ongoing' | 'won' | 'lost' = 'ongoing';
    if (battle.bossHp <= 0) {
      battle.status = 'won';
      result = 'won';
    } else if (battle.playerHp <= 0) {
      battle.status = 'lost';
      result = 'lost';
    }

    bossBattles.set(battleId, battle);
    res.json({ success: true, battle, result, bossDamage });
  });

  app.post("/api/boss-battles/:id/surrender", (_req, res) => {
    const { id } = _req.params;
    const { username } = _req.body;
    const battle = bossBattles.get(id);
    if (!battle) {
      return res.status(404).json({ error: "Battle not found" });
    }
    if ((battle as any).username !== username) {
      return res.status(403).json({ error: "Not your battle" });
    }
    battle.status = 'lost';
    bossBattles.set(id, battle);
    res.json({ success: true });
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

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Gothic Library Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
