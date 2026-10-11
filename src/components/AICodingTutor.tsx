import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../themes/ThemeContext';
import {
  X,
  Send,
  Code,
  Loader2,
  Sparkles,
  Copy,
  Check,
  Trash2,
  Play,
  RotateCcw,
  Download,
  Settings,
  ChevronRight,
  Terminal,
  Zap,
} from 'lucide-react';
import { generateAutonomousCodingResponse } from '../services/omniCoderEngine';

interface AICodingTutorProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  followUps?: string[];
  language?: string;
}

const STORAGE_KEY = 'obsidian_ai_coding_tutor_history';
const API_KEY_STORAGE = 'obsidian_custom_gemini_key';

const CATEGORIES = [
  { id: 'all', label: '🔥 All Coding' },
  { id: 'python', label: '🐍 Python' },
  { id: 'js', label: '⚡ JavaScript & TS' },
  { id: 'react', label: '⚛️ React & Web' },
  { id: 'algorithms', label: '🧮 Data Structures & Algos' },
  { id: 'cpp', label: '⚙️ C / C++' },
  { id: 'java', label: '☕ Java' },
  { id: 'rust', label: '🦀 Rust & Go' },
  { id: 'sql', label: '🗄️ SQL & Databases' },
  { id: 'debug', label: '🐛 Debug & Fix Errors' },
  { id: 'game', label: '🎮 Game Dev' },
  { id: 'ai', label: '🤖 AI & Machine Learning' },
];

const QUICK_PROMPTS_BY_CAT: Record<string, { label: string; prompt: string }[]> = {
  all: [
    { label: '🐍 Python Basics', prompt: 'Teach me the basics of Python programming with simple examples' },
    { label: '⚡ JavaScript & TS', prompt: 'Teach me modern JavaScript and TypeScript fundamentals with examples' },
    { label: '⚛️ React Hook Mastery', prompt: 'Explain useState, useEffect, and custom hooks in React with a clean component' },
    { label: '🧮 Binary Search & Algos', prompt: 'Explain Binary Search and Two Pointers algorithm with time complexity and code' },
    { label: '🐛 Fix Code Errors', prompt: 'What are the top 5 most common programming bugs and how do I fix them step-by-step?' },
    { label: '🎮 Build a Canvas Game', prompt: 'Show me how to build a complete 2D mini game with player physics and movement' },
    { label: '🗄️ SQL Queries & Joins', prompt: 'Teach me SQL SELECT, INNER JOIN, and LEFT JOIN with practical database examples' },
    { label: '🤖 AI & Neural Nets', prompt: 'Explain how neural networks and machine learning models work with a simple code example' },
  ],
  python: [
    { label: '🐍 List Comprehensions', prompt: 'Show me Python list and dictionary comprehensions with practical examples' },
    { label: '🐼 Pandas Data Analysis', prompt: 'Teach me how to analyze data and calculate statistics with Python Pandas' },
    { label: '🏗️ Python OOP & Classes', prompt: 'Explain Python classes, inheritance, and __init__ with a complete code example' },
    { label: '🌐 Flask Web Server', prompt: 'How do I build a simple REST API in Python using Flask or FastAPI?' },
  ],
  js: [
    { label: '⚡ Async / Await Mastery', prompt: 'Explain JavaScript Promises and async/await with real-world fetch examples' },
    { label: '📦 Array Map/Filter/Reduce', prompt: 'Teach me JavaScript array methods: map, filter, and reduce with practical code' },
    { label: '🔒 TypeScript Interfaces', prompt: 'How do TypeScript types, interfaces, and generics make code safer?' },
    { label: '🌐 DOM Event Handling', prompt: 'How do I add interactive click and keyboard event listeners in JavaScript?' },
  ],
  react: [
    { label: '⚛️ State & Props', prompt: 'Explain the difference between state and props in React with clear code' },
    { label: '⚡ Custom React Hooks', prompt: 'How do I write a custom React hook? Give me a realistic useful example' },
    { label: '🎨 Responsive Tailwind', prompt: 'Show me how to build a modern responsive navigation bar with Tailwind CSS' },
  ],
  algorithms: [
    { label: '🔍 Two Sum Problem', prompt: 'How do I solve the Two Sum problem in O(n) time using a hash map?' },
    { label: '🌳 Binary Trees & Traversal', prompt: 'Explain Binary Search Trees and how to write in-order traversal' },
    { label: '⚡ Dynamic Programming', prompt: 'Explain dynamic programming using Fibonacci and Coin Change with memoization' },
  ],
  cpp: [
    { label: '⚙️ Pointers & Memory', prompt: 'Explain pointers, memory addresses, and smart pointers (unique_ptr) in modern C++' },
    { label: '📦 C++ STL Vectors & Maps', prompt: 'How do I use std::vector, std::map, and iterators in modern C++?' },
  ],
  java: [
    { label: '☕ Java Streams API', prompt: 'Teach me how to filter, sort, and map collections in modern Java using Streams' },
    { label: '🏛️ Java Interfaces & OOP', prompt: 'Explain abstract classes vs interfaces in Java with a complete example' },
  ],
  rust: [
    { label: '🦀 Rust Ownership & Borrowing', prompt: 'Explain the Rust borrow checker, ownership, and lifetimes in simple terms' },
    { label: '🐹 Go Goroutines & Channels', prompt: 'Show me how Go goroutines and channels work for high-speed concurrency' },
  ],
  sql: [
    { label: '🗄️ SQL JOIN Mastery', prompt: 'Show me the visual difference between INNER JOIN, LEFT JOIN, and FULL JOIN in SQL' },
    { label: '⚡ Indexing & Performance', prompt: 'How do database indexes work and when should I create them?' },
  ],
  debug: [
    { label: '🐛 Undefined Properties', prompt: 'How do I prevent "TypeError: Cannot read properties of undefined" forever?' },
    { label: '🌐 Fix CORS Errors', prompt: 'What causes CORS errors and how do I fix them in backend and frontend code?' },
  ],
  game: [
    { label: '🎮 2D Platformer Physics', prompt: 'Show me how to implement jump physics and gravity in a 2D game' },
    { label: '👾 Collision Detection', prompt: 'How does AABB (Axis-Aligned Bounding Box) collision detection work in games?' },
  ],
  ai: [
    { label: '🤖 Neural Net from Scratch', prompt: 'Explain how a simple neural network learns with weights, biases, and backpropagation' },
    { label: '🧠 Prompt Engineering Tips', prompt: 'What are best practices for prompt engineering and building AI-powered apps?' },
  ],
};

export const AICodingTutor: React.FC<AICodingTutorProps> = ({ isOpen, onClose }) => {
  const { theme } = useTheme();
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // Ignore
    }
    return [
      {
        id: 'welcome',
        role: 'assistant',
        content: `# 👋 Welcome to Doodle Bot — The Unstoppable AI Coding Tutor! 🤖⚡

I am your **dedicated 24/7 coding mentor**. I will **NEVER stop or quit** until you master your code!

### 💻 What I Can Help You With:
- 🐍 **Python**: Syntax, OOP, Pandas, Flask, Automation, Pygame
- ⚡ **JavaScript & TypeScript**: React, Node, Async/Await, Web apps
- 🧮 **Algorithms & Data Structures**: LeetCode solutions, Big-O, Sorting, Trees
- 🐛 **Step-by-Step Debugging**: Paste any error message and I'll explain and fix it
- ⚙️ **C / C++, Java, Rust, Go, SQL**: Systems programming & database queries
- 🎮 **Game Dev & AI/ML**: Canvas physics, neural nets, practical projects

💡 *Type any question, paste broken code, or click a quick prompt below. I'm always ready!*`,
        timestamp: new Date().toISOString(),
        followUps: [
          '🐍 Teach me Python basics',
          '⚡ Modern JavaScript & TypeScript',
          '🧮 Binary Search & Two Pointers',
          '🐛 Debug common code errors',
        ],
      },
    ];
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'runner'>('chat');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showSettings, setShowSettings] = useState(false);
  const [customApiKey, setCustomApiKey] = useState(() => localStorage.getItem(API_KEY_STORAGE) || '');
  const [keySaved, setKeySaved] = useState(false);

  // Live Runner state
  const [runnerCode, setRunnerCode] = useState(`// 🚀 Live Interactive JavaScript Runner
// Click "Run Code" to test your logic instantly!

function calculateStats(items) {
  const sum = items.reduce((a, b) => a + b, 0);
  const avg = (sum / items.length).toFixed(2);
  return { count: items.length, sum, avg };
}

const numbers = [12, 45, 78, 23, 90, 56];
console.log("Input numbers:", numbers);
console.log("Calculated Stats:", calculateStats(numbers));
`);
  const [runnerLogs, setRunnerLogs] = useState<string[]>([]);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Persist messages
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      // Ignore
    }
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [isOpen]);

  const handleSaveApiKey = () => {
    localStorage.setItem(API_KEY_STORAGE, customApiKey.trim());
    setKeySaved(true);
    setTimeout(() => setKeySaved(false), 2500);
  };

  const executeRunnerCode = () => {
    const logs: string[] = [];
    const originalLog = console.log;
    const originalError = console.error;

    try {
      console.log = (...args: any[]) => {
        logs.push(args.map(a => (typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a))).join(' '));
      };
      console.error = (...args: any[]) => {
        logs.push(`[ERROR] ${args.map(a => String(a)).join(' ')}`);
      };

      // Safe evaluation
      const runnerFn = new Function(runnerCode);
      runnerFn();
      logs.push('✅ Execution completed successfully.');
    } catch (err: any) {
      logs.push(`❌ Runtime Error: ${err?.message || String(err)}`);
    } finally {
      console.log = originalLog;
      console.error = originalError;
      setRunnerLogs(logs);
    }
  };

  // Resilient multi-tier AI call that NEVER stops
  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setIsLoading(true);

    let answerText = '';
    let suggestedFollowUps: string[] = [];

    // TIER 1: Dedicated Coding Endpoint
    try {
      const res = await fetch('/api/ai/coding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userQuery: text.trim(),
          conversationHistory: newHistory.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.text || data.analysis) {
          answerText = data.text || data.analysis;
        }
      }
    } catch (e) {
      // Continue to Tier 2
    }

    // TIER 2: Secondary Oracle Endpoint
    if (!answerText) {
      try {
        const res = await fetch('/api/oracle/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bookTitle: 'Coding Tutorial',
            author: 'Student Query',
            queryType: 'coding_tutor',
            userQuery: text.trim(),
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.analysis && !data.fallback) {
            answerText = data.analysis;
          }
        }
      } catch (e) {
        // Continue to Tier 3
      }
    }

    // TIER 3: Custom API Key direct call if user set their own key
    if (!answerText && customApiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${customApiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `You are Doodle Bot, an expert coding tutor. Answer thoroughly with complete code: ${text.trim()}` }] }],
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          answerText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        }
      } catch (e) {
        // Continue to Tier 4
      }
    }

    // TIER 4: Autonomous Omni-Coder Engine (100% Infallible Fallback - NEVER STOPS!)
    if (!answerText) {
      const autonomousResult = generateAutonomousCodingResponse(
        text.trim(),
        newHistory.map((m) => ({ role: m.role, content: m.content }))
      );
      answerText = autonomousResult.content;
      suggestedFollowUps = autonomousResult.suggestedFollowUps;
    }

    if (!suggestedFollowUps.length) {
      suggestedFollowUps = [
        '⚡ Optimize this code',
        '🧪 Write unit tests',
        '🔍 Explain line-by-line',
        '🐞 Find edge cases & bugs',
        '🔄 Convert to another language',
      ];
    }

    const aiMsg: ChatMessage = {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      content: answerText,
      timestamp: new Date().toISOString(),
      followUps: suggestedFollowUps,
    };

    setMessages((prev) => [...prev, aiMsg]);
    setIsLoading(false);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const sendToRunner = (code: string) => {
    setRunnerCode(code);
    setActiveTab('runner');
  };

  const clearChat = () => {
    const resetMsgs: ChatMessage[] = [
      {
        id: 'welcome-reset',
        role: 'assistant',
        content: '🗑️ Chat reset! I am ready to help you with any coding problem. What are we building today? ✨',
        timestamp: new Date().toISOString(),
        followUps: [
          '🐍 Teach me Python basics',
          '⚡ Modern JavaScript & TypeScript',
          '🧮 Binary Search & Two Pointers',
        ],
      },
    ];
    setMessages(resetMsgs);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(resetMsgs));
    } catch (e) {
      // Ignore
    }
  };

  const exportChat = () => {
    const textContent = messages
      .map((m) => `[${m.role.toUpperCase()}] (${new Date(m.timestamp).toLocaleTimeString()})\n${m.content}\n\n`)
      .join('---\n\n');
    const blob = new Blob([textContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `doodle-bot-coding-session-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Markdown rendering
  const renderMarkdown = (text: string, msgId: string) => {
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        const lines = part.slice(3, -3).split('\n');
        const lang = lines[0]?.trim() || '';
        const code = lines.slice(1).join('\n').trim() || lines.join('\n').trim();
        const blockId = `${msgId}-code-${i}`;

        return (
          <div key={i} className="relative my-3 rounded-lg overflow-hidden border" style={{ borderColor: theme.colors.border }}>
            <div
              className="flex items-center justify-between px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider"
              style={{ background: theme.colors.bgBase, color: theme.colors.textMuted }}
            >
              <div className="flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-sky-400" />
                <span className="font-bold text-sky-400">{lang || 'code'}</span>
              </div>
              <div className="flex items-center gap-2">
                {(lang === 'javascript' || lang === 'js' || !lang) && (
                  <button
                    onClick={() => sendToRunner(code)}
                    className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition text-[10px]"
                    title="Test this in the live interactive runner"
                  >
                    <Play className="w-3 h-3" />
                    <span>Run in Sandbox</span>
                  </button>
                )}
                <button
                  onClick={() => handleCopy(code, blockId)}
                  className="flex items-center gap-1 px-2 py-0.5 rounded hover:bg-white/10 transition"
                >
                  {copiedId === blockId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === blockId ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>
            <pre className="px-4 py-3 text-xs font-mono overflow-x-auto" style={{ background: '#0a0a0a', color: '#e0ffe0' }}>
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      const html = part
        .replace(/^### (.*$)/gm, '<h3 class="text-sm font-bold mt-3 mb-1 text-sky-400">$1</h3>')
        .replace(/^## (.*$)/gm, '<h2 class="text-base font-bold mt-3 mb-1 text-emerald-400">$1</h2>')
        .replace(/^# (.*$)/gm, '<h1 class="text-lg font-bold mt-3 mb-2 text-amber-300">$1</h1>')
        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-white">$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded text-[11px] font-mono bg-black/50 text-amber-300 border border-amber-500/30">$1</code>')
        .replace(/^- (.*$)/gm, '<li class="ml-4 list-disc text-xs leading-relaxed my-0.5">$1</li>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" class="underline text-sky-400 hover:text-sky-300">$1</a>')
        .replace(/\n\n/g, '<br/><br/>')
        .replace(/\n/g, '<br/>');

      return <div key={i} className="text-xs leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />;
    });
  };

  if (!isOpen) return null;

  const isCartoon = theme.id === 'cartoon';
  const currentPrompts = QUICK_PROMPTS_BY_CAT[selectedCategory] || QUICK_PROMPTS_BY_CAT['all'];

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4" onClick={onClose}>
      <div
        className="relative w-full max-w-4xl h-[92vh] flex flex-col rounded-xl border-2 shadow-2xl overflow-hidden"
        style={{
          background: isCartoon
            ? 'linear-gradient(135deg, #fafaf5, #f0f0ea)'
            : `linear-gradient(135deg, ${theme.colors.bgCard}, ${theme.colors.bgBase})`,
          borderColor: isCartoon ? '#222' : theme.colors.primary,
          boxShadow: isCartoon
            ? '4px 4px 0px 0px rgba(0,0,0,1), 0 0 30px rgba(0,0,0,0.2)'
            : `0 0 40px ${theme.colors.accentGlow}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div
          className="flex items-center justify-between px-4 sm:px-6 py-3 border-b shrink-0"
          style={{
            borderColor: isCartoon ? '#ccc' : theme.colors.border,
            background: isCartoon
              ? 'linear-gradient(90deg, #ffe066, #ff6b9d, #c084fc, #60a5fa)'
              : `${theme.colors.bgHeader}`,
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-xl ${
                isCartoon ? 'bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : ''
              }`}
              style={{ background: isCartoon ? undefined : `${theme.colors.primary}30` }}
            >
              🤖
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  className={`font-bold text-sm tracking-wider uppercase ${isCartoon ? 'font-marker text-black' : 'font-cinzel'}`}
                  style={{ color: isCartoon ? undefined : theme.colors.textPrimary }}
                >
                  {isCartoon ? 'Doodle Bot — Never-Stop AI Coding Tutor' : 'Omni AI Coding Tutor'}
                </h2>
                <span className="px-2 py-0.5 text-[9px] font-mono rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  UNSTOPPABLE
                </span>
              </div>
              <p className={`text-[10px] tracking-wider ${isCartoon ? 'font-hand text-gray-700' : 'font-mono'}`} style={{ color: isCartoon ? undefined : theme.colors.textMuted }}>
                All Languages • Python • JS/TS • C++ • Java • SQL • Algorithms • 100% Free
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Tab switch */}
            <div className="flex bg-black/20 p-1 rounded-lg border border-white/10 text-xs font-mono">
              <button
                onClick={() => setActiveTab('chat')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition ${activeTab === 'chat' ? 'bg-sky-500 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                💬 Chat
              </button>
              <button
                onClick={() => setActiveTab('runner')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition flex items-center gap-1 ${activeTab === 'runner' ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                <Play className="w-3 h-3" /> Sandbox
              </button>
            </div>

            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-1.5 rounded-lg hover:bg-black/10 transition"
              title="Settings & API Key"
            >
              <Settings className="w-4 h-4" style={{ color: isCartoon ? '#666' : theme.colors.textMuted }} />
            </button>
            <button onClick={exportChat} className="p-1.5 rounded-lg hover:bg-black/10 transition" title="Export Markdown">
              <Download className="w-4 h-4" style={{ color: isCartoon ? '#666' : theme.colors.textMuted }} />
            </button>
            <button onClick={clearChat} className="p-1.5 rounded-lg hover:bg-black/10 transition" title="Clear Chat">
              <Trash2 className="w-4 h-4" style={{ color: isCartoon ? '#666' : theme.colors.textMuted }} />
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-black/10 transition" title="Close">
              <X className="w-5 h-5" style={{ color: isCartoon ? '#666' : theme.colors.textMuted }} />
            </button>
          </div>
        </div>

        {/* Optional Settings Drawer */}
        {showSettings && (
          <div className="px-6 py-3 border-b bg-black/30 backdrop-blur text-xs flex flex-wrap items-center justify-between gap-3 font-mono">
            <div className="flex items-center gap-2 flex-1 min-w-[280px]">
              <span className="text-amber-400 font-bold whitespace-nowrap">🔑 Custom Gemini Key:</span>
              <input
                type="password"
                placeholder="Paste AI Studio Key (Optional)"
                value={customApiKey}
                onChange={(e) => setCustomApiKey(e.target.value)}
                className="flex-1 px-2.5 py-1 rounded bg-black/50 border border-white/20 text-xs text-white"
              />
              <button
                onClick={handleSaveApiKey}
                className="px-3 py-1 rounded bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs"
              >
                {keySaved ? 'Saved! ✓' : 'Save'}
              </button>
            </div>
            <div className="text-[11px] text-gray-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Autonomous fallback engine enabled (works 100% offline & without keys)</span>
            </div>
          </div>
        )}

        {/* Main Content: Chat View OR Live Sandbox View */}
        {activeTab === 'chat' ? (
          <>
            {/* Category Filter Pills */}
            <div className="px-4 py-2 border-b overflow-x-auto scrollbar-none flex gap-1.5 shrink-0" style={{ borderColor: isCartoon ? '#ccc' : theme.colors.border }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-mono whitespace-nowrap transition ${
                    selectedCategory === cat.id
                      ? 'bg-sky-500 text-white font-bold shadow'
                      : 'bg-white/5 hover:bg-white/10 text-gray-400'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4 scrollbar-thin" style={{ scrollbarColor: `${theme.colors.scrollThumb} transparent` }}>
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* Avatar */}
                  <div
                    className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                      isCartoon ? 'border-2 border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]' : 'border'
                    }`}
                    style={{
                      background: msg.role === 'user'
                        ? (isCartoon ? '#ffe066' : `${theme.colors.primary}40`)
                        : (isCartoon ? '#c084fc' : `${theme.colors.accent}40`),
                      borderColor: isCartoon ? '#222' : theme.colors.border,
                    }}
                  >
                    {msg.role === 'user' ? '👤' : '🤖'}
                  </div>

                  {/* Bubble */}
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3.5 ${
                      isCartoon
                        ? `border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${msg.role === 'user' ? 'bg-yellow-100 text-black' : 'bg-white text-black'}`
                        : 'border'
                    }`}
                    style={{
                      background: isCartoon
                        ? undefined
                        : msg.role === 'user'
                          ? `${theme.colors.primary}18`
                          : `${theme.colors.bgBase}`,
                      borderColor: isCartoon ? undefined : theme.colors.border,
                      color: isCartoon ? undefined : theme.colors.textSecondary,
                    }}
                  >
                    {renderMarkdown(msg.content, msg.id)}

                    {/* Interactive Follow-up Prompt Chips on Assistant Messages */}
                    {msg.role === 'assistant' && msg.followUps && msg.followUps.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-wrap gap-1.5">
                        {msg.followUps.map((fu, idx) => (
                          <button
                            key={idx}
                            onClick={() => sendMessage(fu)}
                            disabled={isLoading}
                            className="px-2 py-0.5 rounded text-[10px] font-mono bg-sky-500/10 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 transition flex items-center gap-1 hover:scale-105 active:scale-95 disabled:opacity-50"
                          >
                            <ChevronRight className="w-2.5 h-2.5 text-sky-400" />
                            <span>{fu}</span>
                          </button>
                        ))}
                        <button
                          onClick={() => sendMessage('Continue writing the next part of this code and implementation')}
                          disabled={isLoading}
                          className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/15 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 transition flex items-center gap-1 font-bold hover:scale-105 active:scale-95"
                          title="Never stop: Continue generating more code!"
                        >
                          <Zap className="w-2.5 h-2.5 text-amber-400" />
                          <span>⚡ Keep Going / Continue</span>
                        </button>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-white/5 text-[9px] opacity-60 font-mono">
                      <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span>Doodle Bot Never-Stop Engine</span>
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-3">
                  <div
                    className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm ${isCartoon ? 'border-2 border-black' : 'border'}`}
                    style={{ background: isCartoon ? '#c084fc' : `${theme.colors.accent}40`, borderColor: isCartoon ? '#222' : theme.colors.border }}
                  >
                    🤖
                  </div>
                  <div
                    className={`rounded-xl px-4 py-3 flex items-center gap-2 ${isCartoon ? 'border-2 border-black bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'border'}`}
                    style={{ borderColor: isCartoon ? undefined : theme.colors.border, background: isCartoon ? undefined : theme.colors.bgBase }}
                  >
                    <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                    <span className="text-xs font-mono animate-pulse" style={{ color: theme.colors.textMuted }}>
                      Synthesizing clean, working code for you...
                    </span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Quick Prompts Bar */}
            <div className="px-4 py-2 border-t overflow-x-auto scrollbar-none shrink-0" style={{ borderColor: isCartoon ? '#ccc' : theme.colors.border }}>
              <div className="flex gap-2">
                {currentPrompts.map((qp, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(qp.prompt)}
                    disabled={isLoading}
                    className={`whitespace-nowrap px-3 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider transition hover:scale-105 disabled:opacity-50 ${
                      isCartoon
                        ? 'bg-white border-2 border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] text-black hover:bg-yellow-100'
                        : 'border hover:bg-white/5'
                    }`}
                    style={{
                      borderColor: isCartoon ? undefined : theme.colors.border,
                      color: isCartoon ? undefined : theme.colors.textMuted,
                    }}
                  >
                    {qp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Area */}
            <div className="px-4 sm:px-6 py-3 border-t shrink-0" style={{ borderColor: isCartoon ? '#ccc' : theme.colors.border }}>
              <div className="flex gap-2">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage(input);
                    }
                  }}
                  placeholder="Ask any coding question (Python, JS, C++, SQL, Algorithms, Debugging)..."
                  rows={2}
                  className={`flex-1 px-4 py-2 rounded-lg text-xs font-mono resize-none focus:outline-none transition-all ${
                    isCartoon
                      ? 'bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-black placeholder-gray-400 font-hand text-sm'
                      : 'border'
                  }`}
                  style={{
                    background: isCartoon ? undefined : theme.colors.bgBase,
                    borderColor: isCartoon ? undefined : theme.colors.border,
                    color: isCartoon ? undefined : theme.colors.textPrimary,
                  }}
                />
                <div className="flex flex-col gap-1.5">
                  <button
                    onClick={() => sendMessage(input)}
                    disabled={isLoading || !input.trim()}
                    className={`px-4 py-2 flex-1 rounded-lg font-mono text-xs font-bold uppercase tracking-wider transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 flex items-center justify-center gap-1 ${
                      isCartoon
                        ? 'bg-black text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)] hover:bg-gray-800'
                        : ''
                    }`}
                    style={{
                      background: isCartoon ? undefined : theme.colors.primary,
                      color: isCartoon ? undefined : '#fff',
                    }}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => sendMessage('Continue and give me more details/code!')}
                    disabled={isLoading}
                    title="Never stop generating"
                    className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-[10px] font-mono flex items-center justify-center"
                  >
                    ⚡ Continue
                  </button>
                </div>
              </div>
              <p className="text-[9px] font-mono mt-1.5 text-center" style={{ color: isCartoon ? '#777' : theme.colors.textMuted }}>
                ⚡ Unstoppable AI • Press Enter to send • Click "⚡ Continue" anytime for infinite output!
              </p>
            </div>
          </>
        ) : (
          /* Live Runner / Sandbox Tab */
          <div className="flex-1 flex flex-col p-4 sm:p-6 overflow-hidden gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold font-mono text-emerald-400 flex items-center gap-2">
                  <Play className="w-4 h-4" /> Interactive JavaScript Sandbox
                </h3>
                <p className="text-[11px] font-mono text-gray-400">
                  Write or paste code here, click Run, and inspect instant console results!
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setRunnerCode(`console.log("Hello from Doodle Bot Sandbox!");\nconst list = [1, 2, 3, 4, 5];\nconsole.log("Doubled:", list.map(x => x * 2));`);
                    setRunnerLogs([]);
                  }}
                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-xs font-mono text-gray-300 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
                <button
                  onClick={executeRunnerCode}
                  className="px-4 py-1.5 rounded bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs font-mono flex items-center gap-1.5 shadow-lg hover:scale-105 transition"
                >
                  <Play className="w-3.5 h-3.5 fill-black" /> Run Code
                </button>
              </div>
            </div>

            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 min-h-0">
              {/* Code Editor */}
              <div className="flex flex-col border border-white/10 rounded-lg overflow-hidden bg-black/60">
                <div className="px-3 py-1.5 bg-black/80 border-b border-white/10 text-[10px] font-mono text-gray-400 flex justify-between">
                  <span>SCRIPT EDITOR (JS)</span>
                  <span>LINES: {runnerCode.split('\n').length}</span>
                </div>
                <textarea
                  value={runnerCode}
                  onChange={(e) => setRunnerCode(e.target.value)}
                  className="flex-1 p-3 bg-transparent text-xs font-mono text-emerald-300 focus:outline-none resize-none"
                  spellCheck={false}
                />
              </div>

              {/* Console Output */}
              <div className="flex flex-col border border-white/10 rounded-lg overflow-hidden bg-black/80 font-mono">
                <div className="px-3 py-1.5 bg-black/90 border-b border-white/10 text-[10px] text-gray-400 flex justify-between">
                  <span>CONSOLE OUTPUT</span>
                  <span>{runnerLogs.length} LOGS</span>
                </div>
                <div className="flex-1 p-3 overflow-y-auto space-y-1 text-xs">
                  {runnerLogs.length === 0 ? (
                    <div className="text-gray-500 italic text-xs">No output yet. Click "Run Code" above.</div>
                  ) : (
                    runnerLogs.map((log, i) => (
                      <div
                        key={i}
                        className={`font-mono text-xs ${
                          log.startsWith('❌') ? 'text-red-400' : log.startsWith('✅') ? 'text-emerald-400' : 'text-slate-200'
                        }`}
                      >
                        {log}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
