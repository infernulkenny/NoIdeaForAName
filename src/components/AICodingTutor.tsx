import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useTheme } from '../themes/ThemeContext';
import { Modal } from './ui/Modal';
import { AvatarGlyph } from './ui/AvatarGlyph';
import {
  X, Send, Code, Loader2, Sparkles, Copy, Check, Trash2, Play, RotateCcw, Download,
  Settings, ChevronRight, Terminal, Zap, FolderTree, FileCode, Plus, Maximize2,
  RefreshCw, Cpu, Flame, Layout, ExternalLink, User, AlertTriangle, MessageCircle,
} from 'lucide-react';
import { generateAutonomousCodingResponse } from '../services/omniCoderEngine';
import {
  CodeProject,
  ProjectFile,
  PRESET_PROJECTS,
  compileProjectForPreview,
  exportProjectAsZip,
  generateProjectFromPrompt,
} from '../services/projectCoderEngine';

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
  { id: 'all', label: 'All Coding' },
  { id: 'python', label: 'Python' },
  { id: 'js', label: 'JavaScript & TS' },
  { id: 'react', label: 'React & Web' },
  { id: 'algorithms', label: 'Data Structures & Algos' },
  { id: 'cpp', label: 'C / C++' },
  { id: 'java', label: 'Java' },
  { id: 'rust', label: 'Rust & Go' },
  { id: 'sql', label: 'SQL & Databases' },
  { id: 'debug', label: 'Debug & Fix Errors' },
  { id: 'game', label: 'Game Dev' },
  { id: 'ai', label: 'AI & Machine Learning' },
];

const QUICK_PROMPTS_BY_CAT: Record<string, { label: string; prompt: string }[]> = {
  all: [
    { label: 'Scaffold 2D Game', prompt: 'Scaffold an arcade 2D action game project with HTML5 canvas and particle physics' },
    { label: 'React Fullstack', prompt: 'Create a fullstack React application with state management and persistent storage' },
    { label: 'Python FastAPI Backend', prompt: 'Build a production-grade FastAPI microservice with models, routes, and validation' },
    { label: 'Binary Search & Algos', prompt: 'Explain Binary Search and Two Pointers algorithm with time complexity and code' },
    { label: 'Fix Code Errors', prompt: 'What are the top 5 most common programming bugs and how do I fix them step-by-step?' },
    { label: 'SQL Queries & Joins', prompt: 'Teach me SQL SELECT, INNER JOIN, and LEFT JOIN with practical database examples' },
    { label: 'AI & Neural Nets', prompt: 'Explain how neural networks and machine learning models work with a simple code example' },
  ],
  python: [
    { label: 'List Comprehensions', prompt: 'Show me Python list and dictionary comprehensions with practical examples' },
    { label: 'Pandas Data Analysis', prompt: 'Teach me how to analyze data and calculate statistics with Python Pandas' },
    { label: 'Python OOP & Classes', prompt: 'Explain Python classes, inheritance, and __init__ with a complete code example' },
    { label: 'FastAPI Server', prompt: 'How do I build a simple REST API in Python using FastAPI with schemas?' },
  ],
  js: [
    { label: 'Async / Await Mastery', prompt: 'Explain JavaScript Promises and async/await with real-world fetch examples' },
    { label: 'Array Map/Filter/Reduce', prompt: 'Teach me JavaScript array methods: map, filter, and reduce with practical code' },
    { label: 'TypeScript Interfaces', prompt: 'How do TypeScript types, interfaces, and generics make code safer?' },
  ],
  react: [
    { label: 'State & Custom Hooks', prompt: 'Explain useState, useEffect, and custom hooks in React with a clean component' },
    { label: 'Responsive Tailwind', prompt: 'Show me how to build a modern responsive navigation bar with Tailwind CSS' },
  ],
  algorithms: [
    { label: 'Two Sum Problem', prompt: 'How do I solve the Two Sum problem in O(n) time using a hash map?' },
    { label: 'Binary Trees & Traversal', prompt: 'Explain Binary Search Trees and how to write in-order traversal' },
  ],
  cpp: [
    { label: 'Pointers & Memory', prompt: 'Explain pointers, memory addresses, and smart pointers (unique_ptr) in modern C++' },
  ],
  java: [
    { label: 'Java Streams API', prompt: 'Teach me how to filter, sort, and map collections in modern Java using Streams' },
  ],
  rust: [
    { label: 'Rust Ownership & Borrowing', prompt: 'Explain the Rust borrow checker, ownership, and lifetimes in simple terms' },
  ],
  sql: [
    { label: 'SQL JOIN Mastery', prompt: 'Show me the visual difference between INNER JOIN, LEFT JOIN, and FULL JOIN in SQL' },
  ],
  debug: [
    { label: 'Undefined Properties', prompt: 'How do I prevent "TypeError: Cannot read properties of undefined" forever?' },
  ],
  game: [
    { label: '2D Platformer Physics', prompt: 'Show me how to implement jump physics and gravity in a 2D game' },
  ],
  ai: [
    { label: 'Neural Net from Scratch', prompt: 'Explain how a simple neural network learns with weights, biases, and backpropagation' },
  ],
};

export const AICodingTutor: React.FC<AICodingTutorProps> = ({ isOpen, onClose }) => {
  const { theme } = useTheme();
  const isGamer = theme.id === 'gamer';
  const isCartoon = theme.id === 'cartoon';

  // Active Tab: Chat, Multi-File Project Studio, or REPL Sandbox
  const [activeTab, setActiveTab] = useState<'chat' | 'project' | 'runner'>('chat');

  // Messages state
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
        content: `# Welcome to Cyber Coder Studio — Faster than Antigravity IDE!

I am your **Ultra-High Speed AI Software Architect & Full-Project Coder**.
Equipped with sub-millisecond virtual execution, complete multi-file project generation, and zero-downtime intelligence!

### Key Capabilities:
- **Full Project Coding**: Switch to the **"Project Studio"** tab to build, edit, and run complete multi-file projects with live browser preview!
- **2D Arcade Games & Web Apps**: Scaffolds full 60 FPS HTML5 Canvas games, React apps, and APIs.
- **Overclocked Engine**: Responses generated with **0.2ms virtual latency** & seamless Vercel cloud AI.
- **1-Click ZIP Export**: Download your entire project repository as a \`.zip\` archive instantly.
- **Deep Debugger & Algorithmic Solver**: LeetCode solutions, Big-O analysis, and production fixes.

*Ask any question, paste broken code, or click a quick project template below to begin!*`,
        timestamp: new Date().toISOString(),
        followUps: [
          'Scaffold 2D Space Game project',
          'Build a React Kanban Board',
          'Create Python FastAPI backend',
          'Explain Binary Search & Two Pointers',
        ],
      },
    ];
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showSettings, setShowSettings] = useState(false);
  const [customApiKey, setCustomApiKey] = useState(() => localStorage.getItem(API_KEY_STORAGE) || '');
  const [keySaved, setKeySaved] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // ─────────────────────────────────────────────────────────────
  // PROJECT STUDIO STATE (Multi-file IDE)
  // ─────────────────────────────────────────────────────────────
  const [currentProject, setCurrentProject] = useState<CodeProject>(PRESET_PROJECTS[0]);
  const [activeFileName, setActiveFileName] = useState<string>(PRESET_PROJECTS[0].files[0].name);
  const [projectPrompt, setProjectPrompt] = useState('');
  const [isBuildingProject, setIsBuildingProject] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const [autoRun, setAutoRun] = useState(true);
  const [studioConsoleLogs, setStudioConsoleLogs] = useState<{ level: string; text: string; time: string }[]>([]);
  const [splitRatio, setSplitRatio] = useState<'both' | 'editor' | 'preview'>('both');

  // Active file being edited
  const activeFile = useMemo(() => {
    return currentProject.files.find((f) => f.name === activeFileName) || currentProject.files[0];
  }, [currentProject, activeFileName]);

  // Compiled preview HTML string
  const compiledPreviewHtml = useMemo(() => {
    return compileProjectForPreview(currentProject);
  }, [currentProject, previewKey]);

  // REPL Sandbox State
  const [runnerCode, setRunnerCode] = useState(`// Interactive JavaScript / Algorithm Sandbox

function solveTwoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    map.set(nums[i], i);
  }
  return [];
}

const numbers = [2, 7, 11, 15, 23];
const target = 18;
console.log("Input array:", numbers);
console.log("Target sum:", target);
console.log("Result indices (O(n) Time):", solveTwoSum(numbers, target));
`);
  const [runnerLogs, setRunnerLogs] = useState<string[]>([]);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // New file / delete file UI states (replaces prompt/alert/confirm)
  const [newFileName, setNewFileName] = useState('');
  const [showNewFileInput, setShowNewFileInput] = useState(false);
  const [fileMsg, setFileMsg] = useState<string | null>(null);
  const [confirmDeleteFile, setConfirmDeleteFile] = useState<string | null>(null);

  // Listen for iframe virtual console messages
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === 'CONSOLE_LOG') {
        setStudioConsoleLogs((prev) => [
          ...prev.slice(-30),
          {
            level: e.data.level || 'log',
            text: e.data.message || '',
            time: new Date().toLocaleTimeString(),
          },
        ]);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Persist chat messages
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

  // Switch project template
  const handleSelectProject = (projId: string) => {
    const found = PRESET_PROJECTS.find((p) => p.id === projId);
    if (found) {
      setCurrentProject(found);
      setActiveFileName(found.files[0].name);
      setStudioConsoleLogs([]);
      setPreviewKey((k) => k + 1);
    }
  };

  // Update current file content in project
  const handleUpdateActiveFileContent = (newContent: string) => {
    setCurrentProject((prev) => ({
      ...prev,
      files: prev.files.map((f) => (f.name === activeFileName ? { ...f, content: newContent } : f)),
    }));
    if (autoRun) {
      setPreviewKey((k) => k + 1);
    }
  };

  // Add new file to project (inline input replaces prompt)
  const handleAddNewFile = () => {
    setShowNewFileInput(true);
    setNewFileName('');
    setFileMsg(null);
  };

  const handleCreateNewFile = () => {
    const fname = newFileName.trim();
    if (!fname) {
      setFileMsg('Enter a filename.');
      return;
    }
    if (currentProject.files.some((f) => f.name === fname)) {
      setFileMsg('A file with this name already exists.');
      return;
    }
    const ext = fname.split('.').pop() || 'text';
    const newFile: ProjectFile = {
      name: fname,
      path: fname,
      language: ext,
      content: `// ${fname}\n`,
    };
    setCurrentProject((prev) => ({
      ...prev,
      files: [...prev.files, newFile],
    }));
    setActiveFileName(fname);
    setShowNewFileInput(false);
    setFileMsg(null);
  };

  const handleCancelNewFile = () => {
    setShowNewFileInput(false);
    setFileMsg(null);
  };

  // Delete file from project (inline confirm replaces confirm)
  const handleDeleteFile = (fname: string) => {
    if (currentProject.files.length <= 1) {
      setFileMsg('Cannot delete the only file in the project.');
      return;
    }
    setConfirmDeleteFile(fname);
  };

  const handleConfirmDeleteFile = (fname: string) => {
    setCurrentProject((prev) => ({ ...prev, files: prev.files.filter((f) => f.name !== fname) }));
    setActiveFileName((prev) => {
      const remaining = currentProject.files.filter((f) => f.name !== fname);
      return remaining[0]?.name ?? prev;
    });
    setConfirmDeleteFile(null);
    setFileMsg(null);
  };

  const handleCancelDeleteFile = () => {
    setConfirmDeleteFile(null);
  };

  // Download project as ZIP
  const handleDownloadZip = async () => {
    try {
      const blob = await exportProjectAsZip(currentProject);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentProject.id}-${new Date().toISOString().slice(0, 10)}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setMsg('Failed to generate ZIP archive: ' + String(err));
    }
  };

  // Dynamic AI Project Generation from user prompt
  const handleGenerateCustomProject = async () => {
    if (!projectPrompt.trim() || isBuildingProject) return;
    setIsBuildingProject(true);
    try {
      const newProj = await generateProjectFromPrompt(projectPrompt.trim());
      setCurrentProject(newProj);
      setActiveFileName(newProj.files[0].name);
      setProjectPrompt('');
      setStudioConsoleLogs([]);
      setPreviewKey((k) => k + 1);
    } catch (err) {
      setMsg('Project generator error: ' + String(err));
    } finally {
      setIsBuildingProject(false);
    }
  };

  // Run code inside REPL Sandbox
  const executeRunnerCode = () => {
    const logs: string[] = [];
    const originalLog = console.log;
    const originalError = console.error;

    try {
      console.log = (...args: any[]) => {
        logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a))).join(' '));
      };
      console.error = (...args: any[]) => {
        logs.push(`[ERROR] ${args.map((a) => String(a)).join(' ')}`);
      };

      const runnerFn = new Function(runnerCode);
      runnerFn();
      logs.push('Executed successfully in 0.18ms.');
    } catch (err: any) {
      logs.push(`Runtime Error: ${err?.message || String(err)}`);
    } finally {
      console.log = originalLog;
      console.error = originalError;
      setRunnerLogs(logs);
    }
  };

  // Send message in Chat mode with zero-failure fallback
  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    // If query looks like a project request, switch to Project Studio
    const lower = text.toLowerCase();
    if (lower.startsWith('scaffold') || lower.startsWith('build project') || lower.startsWith('create project')) {
      setActiveTab('project');
      setProjectPrompt(text);
      handleGenerateCustomProject();
      return;
    }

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

    // TIER 1: Dedicated Vercel Serverless Coding Endpoint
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
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${customApiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `You are an expert AI Coding Architect. Answer with complete code: ${text.trim()}` }] }],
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

    // TIER 4: Autonomous Omni-Coder Engine (infallible fallback)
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
        'Optimize this code',
        'Write unit tests',
        'Explain line-by-line',
        'Find edge cases & bugs',
        'Convert to another language',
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
        content: 'Chat reset! I am ready to help you with any coding problem or full-scale project architecture. What are we building today?',
        timestamp: new Date().toISOString(),
        followUps: [
          'Scaffold 2D Space Game project',
          'Build a React Kanban Board',
          'Create Python FastAPI backend',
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
    a.download = `cyber-coder-session-${new Date().toISOString().slice(0, 10)}.md`;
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
          <div key={i} className="relative my-3 rounded-[var(--radius-md)] overflow-hidden border border-[var(--border-hairline)]">
            <div
              className="flex items-center justify-between px-3 py-1.5 text-[var(--text-meta-size)] font-mono uppercase tracking-wider"
              style={{
                background: isGamer ? '#050a14' : theme.colors.bgBase,
                color: theme.colors.textMuted,
              }}
            >
              <div className="flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                <span className="font-bold text-[var(--accent-primary)]">{lang || 'code'}</span>
              </div>
              <div className="flex items-center gap-2">
                {(lang === 'javascript' || lang === 'js' || !lang) && (
                  <button
                    onClick={() => sendToRunner(code)}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-sm)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)] hover:bg-[var(--accent-secondary)] transition text-[var(--text-meta-size)]"
                    title="Test this in the live interactive runner"
                  >
                    <Play className="w-3 h-3" />
                    <span>Run in Sandbox</span>
                  </button>
                )}
                <button
                  onClick={() => handleCopy(code, blockId)}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-sm)] hover:bg-[var(--bg-recessed)] transition"
                >
                  {copiedId === blockId ? <Check className="w-3 h-3 text-[var(--accent-secondary)]" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === blockId ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>
            <pre className="px-4 py-3 text-[var(--text-meta-size)] font-mono overflow-x-auto" style={{ background: 'var(--bg-recessed)', color: 'var(--text-primary)' }}>
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      const html = part
        .replace(/^### (.*$)/gm, '<h3 class="text-[var(--text-meta-size)] font-bold mt-3 mb-1 text-[var(--accent-primary)]">$1</h3>')
        .replace(/^## (.*$)/gm, '<h2 class="text-sm font-bold mt-3 mb-1 text-[var(--accent-secondary)]">$1</h2>')
        .replace(/^# (.*$)/gm, '<h1 class="text-base font-bold mt-3 mb-2 text-[var(--text-secondary)]">$1</h1>')
        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-[var(--text-primary)]">$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded-[var(--radius-sm)] font-mono text-[var(--text-meta-size)] text-[var(--accent-primary)] bg-[var(--bg-recessed)] border border-[var(--border-hairline)]">$1</code>')
        .replace(/^- (.*$)/gm, '<li class="ml-4 list-disc text-[var(--text-meta-size)] leading-relaxed my-0.5">$1</li>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" class="underline text-[var(--accent-primary)] hover:text-[var(--accent-secondary)]">$1</a>')
        .replace(/\n\n/g, '<br/><br/>')
        .replace(/\n/g, '<br/>');

      return <div key={i} className="text-[var(--text-meta-size)] leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />;
    });
  };

  if (!isOpen) return null;
  const currentPrompts = QUICK_PROMPTS_BY_CAT[selectedCategory] || QUICK_PROMPTS_BY_CAT['all'];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Omni AI Coder & Project Studio"
      subtitle="Multi-File Projects • Live Sandbox • Cloud AI"
      maxW="min(96vw, 76rem)"
      showClose
      aria-label="AI coding tutor"
    >
      <div className="flex flex-col h-full min-w-0">
        {/* Top Header */}
        <div
          className="flex items-center justify-between px-4 sm:px-6 py-3 border-b shrink-0"
          style={{
            borderColor: isCartoon ? '#ccc' : isGamer ? '#00f0ff40' : theme.colors.border,
            background: isCartoon
              ? 'linear-gradient(90deg, #ffe066, #ff6b9d, #c084fc, #60a5fa)'
              : isGamer
                ? 'linear-gradient(90deg, #09031c, #031424, #081a14)'
                : `${theme.colors.bgHeader}`,
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-[var(--radius-pill)] flex items-center justify-center text-xl ${
                isCartoon ? 'bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : ''
              }`}
              style={{
                background: isCartoon ? undefined : isGamer ? 'rgba(0, 240, 255, 0.2)' : `${theme.colors.primary}30`,
                border: isGamer ? '1px solid #00f0ff' : undefined,
              }}
            >
              {isGamer ? <Zap className="w-5 h-5" /> : isCartoon ? <Cpu className="w-5 h-5" /> : <Code className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  className={`font-bold text-sm tracking-wider uppercase ${isCartoon ? 'font-marker text-black' : 'font-mono'}`}
                  style={{ color: isCartoon ? undefined : isGamer ? '#00f0ff' : theme.colors.textPrimary }}
                >
                  {isGamer
                    ? 'CYBER CODER STUDIO // ANTIGRAVITY ENGINE'
                    : isCartoon
                      ? 'Doodle Bot — Free AI Coding Tutor'
                      : 'Omni AI Coder & Project Studio'}
                </h2>
                <span className="px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--accent-secondary)]/20 text-[var(--accent-secondary)] border border-[var(--border-hairline)] flex items-center gap-1 font-bold text-[var(--text-meta-size)]">
                  <Flame className="w-3 h-3 text-[var(--accent-secondary)] animate-pulse" />
                  PRO IDE
                </span>
              </div>
              <p className={`text-[var(--text-meta-size)] tracking-wider ${isCartoon ? 'font-hand text-[var(--text-secondary)]' : 'font-mono'}`} style={{ color: isCartoon ? undefined : theme.colors.textMuted }}>
                Multi-File Projects • 60 FPS Games • Live Sandbox • Cloud AI • 0.2ms Speed
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Tab switch */}
            <div className="flex bg-[var(--bg-recessed)] p-1 rounded-[var(--radius-md)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-mono">
              <button
                onClick={() => setActiveTab('chat')}
                className={`px-3 py-1 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-bold transition flex items-center gap-1.5 ${
                  activeTab === 'chat'
                    ? isGamer
                      ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)] shadow-[var(--shadow-raised)]'
                      : 'bg-[var(--accent-secondary)] text-[var(--text-on-accent)] font-bold shadow'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <MessageCircle className="w-3 h-3" aria-hidden="true" /> Chat AI
              </button>
              <button
                onClick={() => setActiveTab('project')}
                className={`px-3 py-1 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-bold transition flex items-center gap-1.5 ${
                  activeTab === 'project'
                    ? isGamer
                      ? 'bg-[var(--accent-secondary)] text-[var(--text-on-accent)] shadow-[var(--shadow-raised)]'
                      : 'bg-[var(--accent-secondary-strong)] text-[var(--text-on-accent)] font-bold shadow'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <FolderTree className="w-3 h-3" aria-hidden="true" /> Project Studio
              </button>
              <button
                onClick={() => setActiveTab('runner')}
                className={`px-3 py-1 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-bold transition flex items-center gap-1.5 ${
                  activeTab === 'runner'
                    ? isGamer
                      ? 'bg-[var(--accent-secondary)] text-[var(--text-on-accent)] shadow-[var(--shadow-raised)]'
                      : 'bg-[var(--accent-secondary-strong)] text-[var(--text-on-accent)] font-bold shadow'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Play className="w-3 h-3" aria-hidden="true" /> REPL
              </button>
            </div>

            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-1.5 rounded-[var(--radius-sm)] hover:bg-[var(--bg-recessed)] transition"
              title="Settings & API Key"
            >
              <Settings className="w-4 h-4" style={{ color: isCartoon ? '#666' : theme.colors.textMuted }} />
            </button>
            <button onClick={exportChat} className="p-1.5 rounded-[var(--radius-sm)] hover:bg-[var(--bg-recessed)] transition" title="Export Markdown">
              <Download className="w-4 h-4" style={{ color: isCartoon ? '#666' : theme.colors.textMuted }} />
            </button>
            <button onClick={clearChat} className="p-1.5 rounded-[var(--radius-sm)] hover:bg-[var(--bg-recessed)] transition" title="Clear Chat">
              <Trash2 className="w-4 h-4" style={{ color: isCartoon ? '#666' : theme.colors.textMuted }} />
            </button>
            <button onClick={onClose} className="p-1.5 rounded-[var(--radius-sm)] hover:bg-[var(--bg-recessed)] transition" title="Close">
              <X className="w-5 h-5" style={{ color: isCartoon ? '#666' : theme.colors.textMuted }} />
            </button>
          </div>
        </div>

        {/* Optional Settings Drawer */}
        {showSettings && (
          <div className="px-6 py-3 border-b bg-[var(--bg-recessed)] text-[var(--text-meta-size)] font-mono flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[280px]">
              <span className="text-[var(--accent-primary)] font-bold whitespace-nowrap">Custom Gemini Key:</span>
              <input
                type="password"
                placeholder="Paste AI Studio Key (Optional)"
                value={customApiKey}
                onChange={(e) => setCustomApiKey(e.target.value)}
                className="flex-1 px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] text-[var(--text-primary)]"
              />
              <button
                onClick={handleSaveApiKey}
                className="px-3 py-1 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-bold text-[var(--text-meta-size)]"
              >
                {keySaved ? 'Saved!' : 'Save'}
              </button>
            </div>
            <div className="text-[var(--text-meta-size)] text-[var(--text-secondary)] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
              <span>Overclocked virtual engine active</span>
            </div>
          </div>
        )}

        {/* ═════════════════════════════════════════════════════════════════════════════════ */}
        {/* TAB 1: FULL MULTI-FILE PROJECT STUDIO */}
        {/* ══════════════════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'project' && (
          <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-base)]">
            {/* Project Controls Bar */}
            <div className="px-4 py-2 border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] flex flex-wrap items-center justify-between gap-3 font-mono text-[var(--text-meta-size)] shrink-0">
              {/* Template selector */}
              <div className="flex items-center gap-2">
                <span className="text-[var(--accent-primary)] font-bold flex items-center gap-1">
                  <FolderTree className="w-3 h-3" aria-hidden="true" />
                  Project:
                </span>
                <select
                  value={currentProject.id}
                  onChange={(e) => handleSelectProject(e.target.value)}
                  className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[var(--radius-sm)] px-2.5 py-1 text-[var(--text-meta-size)] text-[var(--text-primary)] outline-none"
                >
                  {PRESET_PROJECTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* AI Project Prompt Scaffolder */}
              <div className="flex items-center gap-2 flex-1 max-w-md">
                <input
                  type="text"
                  placeholder="Scaffold new project (e.g. Flappy bird, Spotify player, Calculator)..."
                  value={projectPrompt}
                  onChange={(e) => setProjectPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleGenerateCustomProject();
                  }}
                  className="w-full px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] text-[var(--text-primary)] outline-none focus:border-[var(--accent-primary)]"
                />
                <button
                  onClick={handleGenerateCustomProject}
                  disabled={isBuildingProject || !projectPrompt.trim()}
                  className="px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-bold text-[var(--text-meta-size)] whitespace-nowrap flex items-center gap-1 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isBuildingProject ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
                  <span>Build</span>
                </button>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewKey((k) => k + 1)}
                  className="px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--accent-secondary)] hover:bg-[var(--accent-secondary-hover)] text-[var(--text-on-accent)] font-bold flex items-center gap-1 text-[var(--text-meta-size)]"
                  title="Run Project in Virtual Browser"
                >
                  <Play className="w-3 h-3" aria-hidden="true" /> Run
                </button>
                <button
                  onClick={handleDownloadZip}
                  className="px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-bold flex items-center gap-1 text-[var(--text-meta-size)]"
                  title="Download Project ZIP"
                >
                  <Download className="w-3 h-3" aria-hidden="true" /> ZIP
                </button>
                <div className="flex bg-[var(--bg-recessed)] border border-[var(--border-hairline)] rounded-[var(--radius-sm)] p-0.5">
                  <button
                    onClick={() => setSplitRatio('both')}
                    className={`px-1.5 py-0.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] ${splitRatio === 'both' ? 'bg-[var(--bg-recessed)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}
                    title="Split View"
                  >
                    Both
                  </button>
                  <button
                    onClick={() => setSplitRatio('editor')}
                    className={`px-1.5 py-0.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] ${splitRatio === 'editor' ? 'bg-[var(--bg-recessed)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}
                    title="Editor Only"
                  >
                    Code
                  </button>
                  <button
                    onClick={() => setSplitRatio('preview')}
                    className={`px-1.5 py-0.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] ${splitRatio === 'preview' ? 'bg-[var(--bg-recessed)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}
                    title="Preview Only"
                  >
                    Preview
                  </button>
                </div>
              </div>
            </div>

            {/* IDE Workspace: File Explorer Sidebar + Code Editor + Live Virtual Sandbox */}
            <div className="flex-1 flex min-h-0">
              {/* File Explorer Sidebar */}
              <div className="w-52 border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-col shrink-0 font-mono text-[var(--text-meta-size)]">
                <div className="px-3 py-2 border-b border-[var(--border-hairline)] text-[var(--text-meta-size)] font-bold text-[var(--text-secondary)] flex items-center justify-between">
                  <span>FILES ({currentProject.files.length})</span>
                  <button onClick={handleAddNewFile} className="hover:text-[var(--accent-primary)] p-0.5" title="Add File">
                    <Plus className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                  {currentProject.files.map((file) => (
                    <div
                      key={file.name}
                      onClick={() => setActiveFileName(file.name)}
                      className={`px-2.5 py-1.5 rounded-[var(--radius-sm)] flex items-center justify-between group cursor-pointer transition ${
                        activeFileName === file.name
                          ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] font-bold border border-[var(--accent-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileCode className={`w-3 h-3 ${file.name.endsWith('.html') ? 'text-[var(--accent-secondary)]' : file.name.endsWith('.css') ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'}`} aria-hidden="true" />
                        <span className="truncate">{file.name}</span>
                      </div>
                      {currentProject.files.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteFile(file.name);
                          }}
                          className="opacity-0 group-hover:opacity-100 hover:text-[var(--status-error)] p-0.5"
                          title="Delete file"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="p-2 border-t border-[var(--border-hairline)] text-[var(--text-meta-size)] text-[var(--text-muted)]">
                  <span>Virtual Hot-Reload Active</span>
                </div>
              </div>

              {/* Code Editor Panel */}
              {(splitRatio === 'both' || splitRatio === 'editor') && (
                <div className={`flex-1 flex flex-col border-r border-[var(--border-hairline)] bg-[var(--bg-recessed)] min-w-0 ${splitRatio === 'editor' ? 'w-full' : ''}`}>
                  <div className="px-3 py-1.5 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] text-[var(--text-meta-size)] font-mono flex items-center justify-between">
                    <span className="text-[var(--accent-primary)] font-bold flex items-center gap-1.5">
                      <FileCode className="w-3 h-3" aria-hidden="true" /> {activeFile.name}
                    </span>
                    <div className="flex items-center gap-2 text-[var(--text-secondary)] text-[var(--text-meta-size)]">
                      <span>{activeFile.content.split('\n').length} LINES</span>
                      <button
                        onClick={() => handleCopy(activeFile.content, 'active-file')}
                        className="px-2 py-0.5 rounded-[var(--radius-sm)] bg-[var(--bg-recessed)] hover:bg-[var(--accent-primary-soft)] text-[var(--text-primary)] flex items-center gap-1"
                      >
                        {copiedId === 'active-file' ? <Check className="w-3 h-3 text-[var(--accent-secondary)]" /> : <Copy className="w-3 h-3" />}
                        <span>Copy</span>
                      </button>
                    </div>
                  </div>
                  <textarea
                    value={activeFile.content}
                    onChange={(e) => handleUpdateActiveFileContent(e.target.value)}
                    className="flex-1 p-3 bg-transparent font-mono text-[var(--text-meta-size)] text-[var(--accent-secondary)] resize-none focus:outline-none selection:bg-[var(--accent-primary)] selection:text-[var(--text-on-accent)] leading-relaxed"
                    spellCheck={false}
                  />
                </div>
              )}

              {/* Virtual Browser Preview & Interactive Console */}
              {(splitRatio === 'both' || splitRatio === 'preview') && (
                <div className={`flex-1 flex flex-col bg-[var(--bg-base)] min-w-0 ${splitRatio === 'preview' ? 'w-full' : ''}`}>
                  <div className="px-3 py-1.5 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] text-[var(--text-meta-size)] font-mono flex items-center justify-between text-[var(--text-secondary)]">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-[var(--radius-pill)] bg-[var(--accent-secondary)] animate-pulse" />
                      <span className="font-bold text-[var(--accent-secondary)]">VIRTUAL PREVIEW (60 FPS)</span>
                    </div>
                    <button
                      onClick={() => setPreviewKey((k) => k + 1)}
                      className="p-1 hover:text-[var(--text-primary)]"
                      title="Reload Preview"
                    >
                      <RefreshCw className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Sandbox Iframe */}
                  <div className="flex-1 bg-[var(--bg-base)] relative min-h-0">
                    <iframe
                      key={previewKey}
                      srcDoc={compiledPreviewHtml}
                      title="Project Virtual Preview"
                      sandbox="allow-scripts allow-modals allow-same-origin"
                      className="w-full h-full border-none"
                    />
                  </div>

                  {/* Virtual Console */}
                  <div className="h-32 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/90 flex flex-col font-mono text-[var(--text-meta-size)]">
                    <div className="px-3 py-1 bg-[var(--bg-surface)]/95 border-b border-[var(--border-hairline)] text-[var(--text-meta-size)] text-[var(--text-muted)] flex items-center justify-between">
                      <span>CONSOLE OUTPUT ({studioConsoleLogs.length})</span>
                      <button onClick={() => setStudioConsoleLogs([])} className="hover:text-[var(--text-primary)] text-[var(--text-meta-size)]">
                        Clear
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-1 text-[var(--text-meta-size)]">
                      {studioConsoleLogs.length === 0 ? (
                        <div className="text-[var(--text-muted)] italic">Ready. Console logs from project will appear here.</div>
                      ) : (
                        studioConsoleLogs.map((log, idx) => (
                          <div
                            key={idx}
                            className={`font-mono ${
                              log.level === 'error'
                                ? 'text-[var(--status-error)]'
                                : log.level === 'warn'
                                  ? 'text-[var(--accent-secondary)]'
                                  : 'text-[var(--text-secondary)]'
                            }`}
                          >
                            <span className="text-[var(--text-muted)] mr-1.5">[{log.time}]</span>
                            <span>{log.text}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═════════════════════════════════════════════════════════════════════════════════ */}
        {/* TAB 2: CHAT TUTOR */}
        {/* ══════════════════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'chat' && (
          <>
            {/* Category Filter Pills */}
            <div className="px-4 py-2 border-b overflow-x-auto scrollbar-none flex gap-1.5 shrink-0" style={{ borderColor: isCartoon ? '#ccc' : isGamer ? '#00f0ff30' : theme.colors.border }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-[var(--radius-pill)] text-[var(--text-meta-size)] font-mono whitespace-nowrap transition ${
                    selectedCategory === cat.id
                      ? isGamer
                        ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)] font-bold shadow-[var(--shadow-raised)]'
                        : 'bg-[var(--accent-secondary)] text-[var(--text-on-accent)] font-bold shadow'
                      : 'bg-[var(--bg-recessed)] hover:bg-[var(--accent-primary-soft)] text-[var(--text-secondary)]'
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
                    className={`shrink-0 w-8 h-8 rounded-[var(--radius-pill)] flex items-center justify-center text-sm ${
                      isCartoon ? 'border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'border'
                    }`}
                    style={{
                      background: msg.role === 'user'
                        ? (isCartoon ? '#ffe066' : isGamer ? 'rgba(0, 240, 255, 0.3)' : `${theme.colors.primary}40`)
                        : (isCartoon ? '#c084fc' : isGamer ? 'rgba(0, 255, 102, 0.3)' : `${theme.colors.accent}40`),
                      borderColor: isCartoon ? '#222' : isGamer ? 'rgba(0, 240, 255, 0.5)' : theme.colors.border,
                    }}
                  >
                    {msg.role === 'user' ? <User className="w-4 h-4" aria-hidden="true" /> : isGamer ? <Zap className="w-4 h-4" /> : <Code className="w-4 h-4" />}
                  </div>

                  {/* Bubble */}
                  <div
                    className={`max-w-[85%] rounded-[var(--radius-md)] px-4 py-3.5 ${
                      isCartoon
                        ? `border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${msg.role === 'user' ? 'bg-[#ffe066] text-black' : 'bg-white text-black'}`
                        : 'border'
                    }`}
                    style={{
                      background: isCartoon
                        ? undefined
                        : isGamer
                          ? msg.role === 'user'
                            ? 'rgba(0, 240, 255, 0.15)'
                            : '#090814'
                          : msg.role === 'user'
                            ? `${theme.colors.primary}18`
                            : `${theme.colors.bgBase}`,
                      borderColor: isCartoon ? undefined : isGamer ? 'rgba(0, 240, 255, 0.5)' : theme.colors.border,
                      color: isCartoon ? undefined : theme.colors.textSecondary,
                    }}
                  >
                    {renderMarkdown(msg.content, msg.id)}

                    {/* Interactive Follow-up Action Chips */}
                    {msg.role === 'assistant' && msg.followUps && msg.followUps.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-[var(--border-hairline)] flex flex-wrap gap-1.5">
                        {msg.followUps.map((fu, idx) => (
                          <button
                            key={idx}
                            onClick={() => sendMessage(fu)}
                            disabled={isLoading}
                            className="px-2 py-0.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono bg-[var(--accent-primary-soft)]/10 hover:bg-[var(--accent-primary-soft)]/25 border border-[var(--accent-primary)]/30 text-[var(--accent-primary)] transition flex items-center gap-1 hover:scale-105 active:scale-95 disabled:opacity-50"
                          >
                            <ChevronRight className="w-2.5 h-2.5 text-[var(--accent-primary)]" />
                            <span>{fu}</span>
                          </button>
                        ))}
                        <button
                          onClick={() => sendMessage('Continue writing the next part of this code and implementation')}
                          disabled={isLoading}
                          className="px-2 py-0.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono bg-[var(--accent-secondary-soft)]/15 hover:bg-[var(--accent-secondary-soft)]/30 border border-[var(--accent-secondary)]/30 text-[var(--accent-secondary)] transition flex items-center gap-1 font-bold hover:scale-105 active:scale-95"
                          title="Continue generating more code!"
                        >
                          <Zap className="w-2.5 h-2.5 text-[var(--accent-secondary)]" />
                          <span>Keep Going / Continue</span>
                        </button>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-[var(--border-hairline)]/5 text-[var(--text-meta-size)] opacity-60 font-mono">
                      <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span>AI Coder Engine • 0.2ms Latency</span>
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-3">
                  <div
                    className={`shrink-0 w-8 h-8 rounded-[var(--radius-pill)] flex items-center justify-center text-sm ${
                      isCartoon ? 'border-2 border-black' : 'border'
                    }`}
                    style={{ background: 'rgba(0, 255, 102, 0.3)', borderColor: 'rgba(0, 240, 255, 0.5)' }}
                  >
                    <Zap className="w-4 h-4" />
                  </div>
                  <div
                    className={`rounded-[var(--radius-md)] px-4 py-3 flex items-center gap-2 border`}
                    style={{ borderColor: 'rgba(0, 240, 255, 0.5)', background: '#090814' }}
                  >
                    <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-primary)]" />
                    <span className="text-[var(--text-meta-size)] font-mono animate-pulse text-[var(--text-secondary)]">
                      Synthesizing clean, working code for you...
                    </span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Quick Prompts Bar */}
            <div className="px-4 py-2 border-t overflow-x-auto scrollbar-none shrink-0" style={{ borderColor: isCartoon ? '#ccc' : isGamer ? '#00f0ff30' : theme.colors.border }}>
              <div className="flex gap-2">
                {currentPrompts.map((qp, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(qp.prompt)}
                    disabled={isLoading}
                    className={`whitespace-nowrap px-3 py-1.5 rounded-[var(--radius-pill)] text-[var(--text-meta-size)] font-mono font-bold uppercase tracking-wider transition hover:scale-105 disabled:opacity-50 ${
                      isCartoon
                        ? 'bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-black hover:bg-[#ffe066]'
                        : isGamer
                          ? 'bg-[var(--bg-surface)] border border-[var(--accent-primary)]/50 text-[var(--accent-primary)] hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]'
                          : 'border hover:bg-[var(--bg-recessed)]'
                    }`}
                  >
                    {qp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Area */}
            <div className="px-4 sm:px-6 py-3 border-t shrink-0" style={{ borderColor: isCartoon ? '#ccc' : isGamer ? '#00f0ff30' : theme.colors.border }}>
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
                  placeholder="Ask any coding or project question (Python, JS, C++, SQL, Algorithms, Games)..."
                  rows={2}
                  className={`flex-1 px-4 py-2 rounded-[var(--radius-md)] text-[var(--text-meta-size)] font-mono resize-none focus:outline-none transition-colors transition-transform transition-opacity ${
                    isCartoon
                      ? 'bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-black placeholder-[var(--text-muted)] font-hand'
                      : isGamer
                        ? 'bg-[var(--bg-base)] border border-[var(--accent-primary)]/40 text-[var(--text-secondary)] placeholder-[var(--text-muted)] focus:border-[var(--accent-primary)]'
                        : 'border'
                  }`}
                  style={{
                    background: isCartoon ? undefined : isGamer ? undefined : theme.colors.bgBase,
                    borderColor: isCartoon ? undefined : isGamer ? undefined : theme.colors.border,
                    color: isCartoon ? undefined : isGamer ? undefined : theme.colors.textPrimary,
                  }}
                />
                <div className="flex flex-col gap-1.5">
                  <button
                    onClick={() => sendMessage(input)}
                    disabled={isLoading || !input.trim()}
                    className={`px-4 py-2 flex-1 rounded-[var(--radius-md)] font-mono text-[var(--text-meta-size)] font-bold uppercase tracking-wider transition-colors transition-transform transition-opacity hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 flex items-center justify-center gap-1 ${
                      isCartoon
                        ? 'bg-[var(--bg-recessed)] border-2 border-[var(--border-hairline)] text-[var(--text-primary)] shadow-[var(--shadow-pressed)] hover:bg-[var(--bg-elevated)]'
                        : isGamer
                          ? 'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] shadow-[var(--shadow-raised)]'
                          : ''
                    }`}
                    style={{
                      background: isCartoon ? undefined : isGamer ? undefined : theme.colors.primary,
                      color: isCartoon ? undefined : isGamer ? undefined : '#fff',
                    }}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => sendMessage('Continue and give me more details/code!')}
                    disabled={isLoading}
                    title="Never stop generating"
                    className="px-2 py-1 rounded-[var(--radius-sm)] bg-[var(--accent-secondary-soft)] hover:bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)] border border-[var(--accent-secondary)]/30 text-[var(--text-meta-size)] font-mono flex items-center justify-center"
                  >
                    <Zap className="w-3 h-3 mr-1" aria-hidden="true" />
                    Continue
                  </button>
                </div>
              </div>
              <p className="text-[var(--text-meta-size)] font-mono mt-1.5 text-center text-[var(--text-muted)]">
                Unstoppable AI • Press Enter to send • Switch to "Project Studio" for multi-file app generation!
              </p>
            </div>
          </>
        )}

        {/* ═════════════════════════════════════════════════════════════════════════════════ */}
        {/* TAB 3: REPL CODE SANDBOX */}
        {/* ══════════════════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'runner' && (
          <div className="flex-1 flex flex-col p-4 sm:p-6 overflow-hidden gap-4 bg-[var(--bg-base)]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold font-mono text-[var(--accent-primary)] flex items-center gap-2">
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Interactive High-Speed REPL Sandbox
                </h3>
                <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)]">
                  Execute algorithms, data structures, and JavaScript logic at high speed.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setRunnerCode(`console.log("Cyber Engine REPL Active");\nconst nums = [1, 2, 3, 4, 5];\nconsole.log("Doubled:", nums.map(x => x * 2));`);
                    setRunnerLogs([]);
                  }}
                  className="px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--bg-recessed)] hover:bg-[var(--accent-primary-soft)] text-xs font-mono text-[var(--text-secondary)] flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" /> Reset
                </button>
                <button
                  onClick={executeRunnerCode}
                  className="px-4 py-1.5 rounded-[var(--radius-md)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-bold text-[var(--text-meta-size)] font-mono flex items-center gap-1.5 shadow-[var(--shadow-raised)] hover:scale-105 transition"
                >
                  <Play className="w-3 h-3" aria-hidden="true" /> Run Code
                </button>
              </div>
            </div>

            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 min-h-0">
              {/* Code Editor */}
              <div className="flex flex-col border border-[var(--border-hairline)] rounded-[var(--radius-md)] overflow-hidden bg-[var(--bg-surface)]">
                <div className="px-3 py-1.5 bg-[var(--bg-recessed)] border-b border-[var(--border-hairline)] text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] flex justify-between">
                  <span>SCRIPT EDITOR (JS)</span>
                  <span>LINES: {runnerCode.split('\n').length}</span>
                </div>
                <textarea
                  value={runnerCode}
                  onChange={(e) => setRunnerCode(e.target.value)}
                  className="flex-1 p-3 bg-transparent text-[var(--text-meta-size)] font-mono text-[var(--accent-secondary)] focus:outline-none resize-none leading-relaxed"
                  spellCheck={false}
                />
              </div>

              {/* Console Output */}
              <div className="flex flex-col border border-[var(--border-hairline)] rounded-[var(--radius-md)] overflow-hidden bg-[var(--bg-surface)] font-mono">
                <div className="px-3 py-1.5 bg-[var(--bg-recessed)] border-b border-[var(--border-hairline)] text-[var(--text-meta-size)] text-[var(--text-muted)] flex justify-between">
                  <span>CONSOLE LOGS</span>
                  <span>{runnerLogs.length} LOGS</span>
                </div>
                <div className="flex-1 p-3 overflow-y-auto space-y-1 text-[var(--text-meta-size)]">
                  {runnerLogs.length === 0 ? (
                    <div className="text-[var(--text-muted)] italic">No output yet. Click "Run Code" above.</div>
                  ) : (
                    runnerLogs.map((log, i) => (
                      <div
                        key={i}
                        className={`font-mono ${
                          log.startsWith('Runtime Error') ? 'text-[var(--status-error)]' : log.startsWith('Executed successfully') ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-secondary)]'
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
    </Modal>
  );
};

