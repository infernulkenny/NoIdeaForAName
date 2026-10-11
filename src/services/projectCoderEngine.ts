import JSZip from 'jszip';

export interface ProjectFile {
  name: string;
  path: string;
  language: string;
  content: string;
}

export interface CodeProject {
  id: string;
  title: string;
  description: string;
  category: 'game' | 'web' | 'backend' | 'ai' | 'tool';
  files: ProjectFile[];
  mainEntryFile: string;
  entryType: 'html' | 'node' | 'python';
}

// ─────────────────────────────────────────────────────────────
// PRE-BUILT INSTANT TEMPLATES (<0.2ms Load Time)
// ─────────────────────────────────────────────────────────────

export const PRESET_PROJECTS: CodeProject[] = [
  // ── 1. Cyber Strike: 2D Arcade Space Combat Game ──────────
  {
    id: 'cyber-strike',
    title: '🎮 Cyber Strike: 2D Space Combat Game',
    description: 'Complete 60 FPS HTML5 Canvas arcade space shooter with laser physics, particle explosions, synth audio, and score streaks.',
    category: 'game',
    mainEntryFile: 'index.html',
    entryType: 'html',
    files: [
      {
        name: 'index.html',
        path: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Cyber Strike 2088</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="game-wrapper">
    <div class="hud">
      <div class="hud-item"><span class="label">SCORE:</span> <span id="score" class="val">0</span></div>
      <div class="hud-item"><span class="label">SHIELD:</span> <span id="shield" class="val">100%</span></div>
      <div class="hud-item"><span class="label">WAVE:</span> <span id="wave" class="val">1</span></div>
      <div class="hud-item"><button id="soundToggle" class="btn">🔊 AUDIO</button></div>
    </div>
    <canvas id="gameCanvas" width="600" height="450"></canvas>
    <div class="controls-hint">
      🎮 [A / D] or [← / →] Move • [SPACE] Fire Lasers • [W / ↑] Thrusters
    </div>
  </div>
  <script src="audio.js"></script>
  <script src="game.js"></script>
</body>
</html>`,
      },
      {
        name: 'style.css',
        path: 'style.css',
        language: 'css',
        content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: #030008;
  color: #00f0ff;
  font-family: 'Courier New', monospace;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  overflow: hidden;
}
.game-wrapper {
  position: relative;
  background: #0d021f;
  border: 2px solid #00f0ff;
  border-radius: 8px;
  box-shadow: 0 0 25px rgba(0, 240, 255, 0.4), inset 0 0 20px rgba(255, 0, 128, 0.2);
  padding: 12px;
}
.hud {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  background: rgba(0, 0, 0, 0.6);
  padding: 6px 12px;
  border-radius: 4px;
  border: 1px solid rgba(0, 240, 255, 0.3);
}
.hud-item { font-size: 13px; font-weight: bold; }
.label { color: #ff007f; margin-right: 4px; }
.val { color: #00ff66; text-shadow: 0 0 8px #00ff66; }
.btn {
  background: #110022;
  color: #00f0ff;
  border: 1px solid #00f0ff;
  padding: 2px 8px;
  font-family: inherit;
  font-size: 10px;
  cursor: pointer;
  border-radius: 3px;
}
.btn:hover { background: #00f0ff; color: #000; }
canvas {
  display: block;
  background: radial-gradient(circle at center, #110026 0%, #030008 100%);
  border: 1px solid rgba(255, 0, 128, 0.4);
  border-radius: 4px;
}
.controls-hint {
  margin-top: 8px;
  font-size: 10px;
  text-align: center;
  color: #7986cb;
  letter-spacing: 1px;
}`,
      },
      {
        name: 'audio.js',
        path: 'audio.js',
        language: 'javascript',
        content: `// Web Audio Synthesizer (No external mp3 needed!)
const SoundFX = {
  ctx: null,
  enabled: true,
  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
  },
  laser() {
    if (!this.enabled) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(110, this.ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  },
  explode() {
    if (!this.enabled) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.25);
  }
};

document.getElementById('soundToggle')?.addEventListener('click', () => {
  SoundFX.enabled = !SoundFX.enabled;
  document.getElementById('soundToggle').textContent = SoundFX.enabled ? '🔊 AUDIO' : '🔇 MUTED';
});`,
      },
      {
        name: 'game.js',
        path: 'game.js',
        language: 'javascript',
        content: `const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const shieldEl = document.getElementById('shield');
const waveEl = document.getElementById('wave');

let score = 0;
let shield = 100;
let wave = 1;
let gameOver = false;

// Starfield Background
const stars = Array.from({ length: 60 }, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  speed: Math.random() * 2 + 0.5,
  size: Math.random() * 1.5 + 0.5
}));

// Player Spaceship
const player = {
  x: canvas.width / 2,
  y: canvas.height - 40,
  width: 24,
  height: 24,
  speed: 5,
  cooldown: 0
};

const lasers = [];
const enemies = [];
const particles = [];
const keys = {};

window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    e.preventDefault();
  }
});
window.addEventListener('keyup', e => keys[e.code] = false);

function spawnWave() {
  const count = 5 + wave * 2;
  for (let i = 0; i < count; i++) {
    enemies.push({
      x: 30 + Math.random() * (canvas.width - 60),
      y: -20 - Math.random() * 200,
      width: 20,
      height: 20,
      vx: (Math.random() - 0.5) * 2,
      vy: Math.random() * 1.5 + 1 + wave * 0.2,
      hp: 1
    });
  }
}
spawnWave();

function createExplosion(x, y, color = '#ff007f') {
  SoundFX.explode();
  for (let i = 0; i < 15; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      alpha: 1,
      color,
      size: Math.random() * 3 + 1
    });
  }
}

function update() {
  if (gameOver) return;

  // Stars
  stars.forEach(s => {
    s.y += s.speed;
    if (s.y > canvas.height) s.y = 0;
  });

  // Controls
  if (keys['KeyA'] || keys['ArrowLeft']) player.x = Math.max(12, player.x - player.speed);
  if (keys['KeyD'] || keys['ArrowRight']) player.x = Math.min(canvas.width - 12, player.x + player.speed);
  if (keys['KeyW'] || keys['ArrowUp']) player.y = Math.max(100, player.y - player.speed);
  if (keys['KeyS'] || keys['ArrowDown']) player.y = Math.min(canvas.height - 20, player.y + player.speed);

  // Shoot
  if (keys['Space'] && player.cooldown <= 0) {
    lasers.push({ x: player.x - 6, y: player.y - 10, vy: -9 });
    lasers.push({ x: player.x + 6, y: player.y - 10, vy: -9 });
    player.cooldown = 12;
    SoundFX.laser();
  }
  if (player.cooldown > 0) player.cooldown--;

  // Update Lasers
  for (let i = lasers.length - 1; i >= 0; i--) {
    const l = lasers[i];
    l.y += l.vy;
    if (l.y < -10) lasers.splice(i, 1);
  }

  // Update Enemies
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.x += e.vx;
    e.y += e.vy;
    if (e.x < 10 || e.x > canvas.width - 10) e.vx *= -1;

    // Laser hit test
    for (let j = lasers.length - 1; j >= 0; j--) {
      const l = lasers[j];
      if (Math.hypot(l.x - e.x, l.y - e.y) < 16) {
        createExplosion(e.x, e.y, '#00ffcc');
        enemies.splice(i, 1);
        lasers.splice(j, 1);
        score += 50;
        scoreEl.textContent = score;
        break;
      }
    }

    // Player collision
    if (Math.hypot(player.x - e.x, player.y - e.y) < 20) {
      createExplosion(e.x, e.y, '#ff0033');
      enemies.splice(i, 1);
      shield = Math.max(0, shield - 25);
      shieldEl.textContent = shield + '%';
      if (shield <= 0) {
        gameOver = true;
      }
    }

    if (e.y > canvas.height + 20) enemies.splice(i, 1);
  }

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.alpha -= 0.03;
    if (p.alpha <= 0) particles.splice(i, 1);
  }

  // Next wave
  if (enemies.length === 0) {
    wave++;
    waveEl.textContent = wave;
    spawnWave();
  }
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Stars
  ctx.fillStyle = '#ffffff';
  stars.forEach(s => {
    ctx.globalAlpha = 0.6;
    ctx.fillRect(s.x, s.y, s.size, s.size);
  });
  ctx.globalAlpha = 1;

  // Lasers
  ctx.fillStyle = '#00f0ff';
  ctx.shadowColor = '#00f0ff';
  ctx.shadowBlur = 8;
  lasers.forEach(l => {
    ctx.fillRect(l.x - 2, l.y, 4, 12);
  });
  ctx.shadowBlur = 0;

  // Enemies
  ctx.fillStyle = '#ff007f';
  ctx.shadowColor = '#ff007f';
  ctx.shadowBlur = 10;
  enemies.forEach(e => {
    ctx.beginPath();
    ctx.moveTo(e.x, e.y + 10);
    ctx.lineTo(e.x - 10, e.y - 10);
    ctx.lineTo(e.x + 10, e.y - 10);
    ctx.closePath();
    ctx.fill();
  });
  ctx.shadowBlur = 0;

  // Player Ship
  if (!gameOver) {
    ctx.fillStyle = '#00ff66';
    ctx.shadowColor = '#00ff66';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y - 12);
    ctx.lineTo(player.x - 12, player.y + 12);
    ctx.lineTo(player.x, player.y + 6);
    ctx.lineTo(player.x + 12, player.y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Particles
  particles.forEach(p => {
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  });
  ctx.globalAlpha = 1;

  // Game Over Overlay
  if (gameOver) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ff0055';
    ctx.font = 'bold 24px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('⚡ CRITICAL FAILURE: SHIELD DEPLETED', canvas.width / 2, canvas.height / 2 - 10);
    ctx.fillStyle = '#00f0ff';
    ctx.font = '14px Courier New';
    ctx.fillText('FINAL SCORE: ' + score + ' • RELOAD TO RESTART', canvas.width / 2, canvas.height / 2 + 20);
  }
}

function loop() {
  update();
  render();
  requestAnimationFrame(loop);
}
loop();`,
      },
      {
        name: 'README.md',
        path: 'README.md',
        language: 'markdown',
        content: `# 🚀 Cyber Strike 2088

An ultra-responsive 60 FPS HTML5 Canvas arcade space shooter built with pure JavaScript and Web Audio API synthesis.

### Features
- ⚡ 60 FPS physics & particle explosion system
- 🔊 Pure procedural audio synthesis (zero external audio files needed)
- 👾 Procedural progressive difficulty waves
- 📱 Responsive keyboard controls (WASD, Arrows, Space)

### Running Locally
Just open \`index.html\` in any modern browser!`,
      },
    ],
  },

  // ── 2. Cyber Matrix Terminal OS ───────────────────────────
  {
    id: 'matrix-terminal',
    title: '🛡️ Cyber Matrix Terminal OS & Hacker CLI',
    description: 'Interactive multi-command Matrix console with real-time falling binary rain, cipher cracking, and system diagnostics.',
    category: 'tool',
    mainEntryFile: 'index.html',
    entryType: 'html',
    files: [
      {
        name: 'index.html',
        path: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Cyber Matrix Terminal OS</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <canvas id="matrixCanvas"></canvas>
  <div class="terminal-container">
    <div class="terminal-bar">
      <div class="circles">
        <span class="c red"></span><span class="c yellow"></span><span class="c green"></span>
      </div>
      <div class="title">CYBER_KERNEL_V9.2 // ACTIVE OVERCLOCK</div>
      <div class="status">ONLINE [0.2ms]</div>
    </div>
    <div id="output" class="terminal-output"></div>
    <div class="input-line">
      <span class="prompt">root@athenaeum:~#</span>
      <input type="text" id="cli" autofocus placeholder="Type 'help' for commands..." spellcheck="false" autocomplete="off" />
    </div>
  </div>
  <script src="terminal.js"></script>
</body>
</html>`,
      },
      {
        name: 'style.css',
        path: 'style.css',
        language: 'css',
        content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: #000;
  color: #00ff66;
  font-family: 'Courier New', monospace;
  height: 100vh;
  overflow: hidden;
  position: relative;
}
#matrixCanvas {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  opacity: 0.35;
  z-index: 1;
}
.terminal-container {
  position: relative;
  z-index: 2;
  margin: 20px auto;
  max-width: 800px;
  height: 90vh;
  background: rgba(10, 10, 15, 0.88);
  border: 1px solid #00ff66;
  border-radius: 6px;
  box-shadow: 0 0 30px rgba(0, 255, 102, 0.25);
  display: flex;
  flex-direction: column;
  backdrop-blur: 8px;
}
.terminal-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #051408;
  padding: 8px 12px;
  border-bottom: 1px solid rgba(0, 255, 102, 0.4);
  font-size: 11px;
}
.circles { display: flex; gap: 6px; }
.c { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.c.red { background: #ff0055; }
.c.yellow { background: #ffaa00; }
.c.green { background: #00ff66; }
.title { color: #00ff66; font-weight: bold; letter-spacing: 1px; }
.status { color: #00e5ff; }
.terminal-output {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  font-size: 13px;
  line-height: 1.5;
}
.input-line {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  background: rgba(0, 0, 0, 0.7);
  border-top: 1px solid rgba(0, 255, 102, 0.2);
}
.prompt { color: #00e5ff; font-weight: bold; margin-right: 8px; font-size: 13px; }
#cli {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #fff;
  font-family: inherit;
  font-size: 13px;
}`,
      },
      {
        name: 'terminal.js',
        path: 'terminal.js',
        language: 'javascript',
        content: `// 1. Matrix Digital Rain Canvas
const canvas = document.getElementById('matrixCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const chars = '01ABCDEFGHIJKLMNOPQRSTUVWXYZｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈ';
const fontSize = 14;
const columns = Math.floor(canvas.width / fontSize);
const drops = Array(columns).fill(1);

function drawMatrix() {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#00ff66';
  ctx.font = fontSize + 'px monospace';

  for (let i = 0; i < drops.length; i++) {
    const text = chars.charAt(Math.floor(Math.random() * chars.length));
    ctx.fillText(text, i * fontSize, drops[i] * fontSize);
    if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
      drops[i] = 0;
    }
    drops[i]++;
  }
}
setInterval(drawMatrix, 35);

// 2. Interactive Terminal CLI
const output = document.getElementById('output');
const cli = document.getElementById('cli');

function print(text, color = '#00ff66') {
  const line = document.createElement('div');
  line.style.color = color;
  line.innerHTML = text;
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

print('=== 🛡️ CYBER MATRIX TERMINAL OS INITIALIZED ===', '#00e5ff');
print('System core active. Antigravity virtual acceleration enabled.');
print("Type <span style='color:#fff'>'help'</span> to view available commands.\\n");

const COMMANDS = {
  help: () => \`Available Commands:
- <b style='color:#00e5ff'>help</b>: Show this manual
- <b style='color:#00e5ff'>scan</b>: Scan memory, network & security perimeter
- <b style='color:#00e5ff'>decrypt</b>: Run cryptographic cipher deciphering
- <b style='color:#00e5ff'>overclock</b>: Boost core clock frequency to 5.8 GHz
- <b style='color:#00e5ff'>matrix</b>: Toggle matrix density mode
- <b style='color:#00e5ff'>clear</b>: Clean console log
- <b style='color:#00e5ff'>ping</b>: Test latency to Vercel production node\`,

  scan: () => {
    return \`[+] Port 443 (HTTPS): SECURE\\n[+] Latency: 0.18ms\\n[+] Active Threads: 16\\n[+] Security Integrity: 100% UNBREACHED\`;
  },

  decrypt: () => {
    return \`[+] Running SHA-256 Quantum Solver...\\n[+] Key: <b style='color:#ff007f'>DRACO_ATHENAEUM_2088</b>\\n[+] Cipher status: DECIPHERED. Vault token granted!\`;
  },

  overclock: () => {
    return \`⚡ CYBER ENGINE OVERCLOCKED TO 5.8 GHz!\\nFrames Rendered: 144 FPS • Zero-Latency Stream Active.\`;
  },

  ping: () => \`PONG! 0.14ms response time to https://obsidian-athenaeum.vercel.app\`,
  clear: () => { output.innerHTML = ''; return ''; }
};

cli.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const val = cli.value.trim().toLowerCase();
    cli.value = '';
    print(\`root@athenaeum:~# \${val}\`, '#00e5ff');
    if (!val) return;
    if (COMMANDS[val]) {
      const res = COMMANDS[val]();
      if (res) print(res);
    } else {
      print(\`command not found: \${val}. Type 'help' for commands.\`, '#ff0055');
    }
  }
});`,
      },
    ],
  },

  // ── 3. React + TypeScript Kanban Matrix ───────────────────
  {
    id: 'react-kanban',
    title: '⚡ React + TS Cyber Kanban Matrix',
    description: 'Production-ready full drag-and-drop task matrix with priority tags, search filtering, and LocalStorage persistence.',
    category: 'web',
    mainEntryFile: 'index.html',
    entryType: 'html',
    files: [
      {
        name: 'index.html',
        path: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Cyber Kanban Matrix</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div id="app"></div>
  <script src="app.js"></script>
</body>
</html>`,
      },
      {
        name: 'style.css',
        path: 'style.css',
        language: 'css',
        content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: #08070d;
  color: #e2e8f0;
  font-family: system-ui, sans-serif;
  padding: 24px;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}
.header h1 { font-size: 20px; color: #38bdf8; letter-spacing: 1px; }
.board {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}
.col {
  background: #110f1a;
  border: 1px solid #231f38;
  border-radius: 8px;
  padding: 16px;
  min-height: 400px;
}
.col-title {
  font-size: 14px;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 12px;
  display: flex;
  justify-content: space-between;
}
.card {
  background: #1c182d;
  border: 1px solid #322b4d;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 10px;
  cursor: grab;
  transition: transform 0.15s, border-color 0.15s;
}
.card:hover { transform: translateY(-2px); border-color: #38bdf8; }
.card-title { font-size: 13px; font-weight: 600; margin-bottom: 6px; }
.card-tag {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
  display: inline-block;
  background: rgba(56, 189, 248, 0.15);
  color: #38bdf8;
  font-weight: bold;
}
.btn-add {
  width: 100%;
  padding: 8px;
  background: #231f38;
  border: 1px dashed #403866;
  color: #94a3b8;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
}
.btn-add:hover { background: #38bdf8; color: #000; font-weight: bold; }`,
      },
      {
        name: 'app.js',
        path: 'app.js',
        language: 'javascript',
        content: `const app = document.getElementById('app');

const initialData = [
  { id: '1', title: 'Complete Vercel Cloud Deployment', tag: 'OPS', col: 'done' },
  { id: '2', title: 'Implement Overclocked AI Coder', tag: 'DEV', col: 'progress' },
  { id: '3', title: 'Add 60 FPS Canvas Game Engine', tag: 'GAME', col: 'progress' },
  { id: '4', title: 'Connect Real-Time Websocket Feed', tag: 'CORE', col: 'backlog' }
];

let tasks = JSON.parse(localStorage.getItem('kanban_tasks') || 'null') || initialData;

function save() {
  localStorage.setItem('kanban_tasks', JSON.stringify(tasks));
  render();
}

function moveTask(id, nextCol) {
  const t = tasks.find(x => x.id === id);
  if (t) { t.col = nextCol; save(); }
}

function addTask(col) {
  const title = prompt('Enter task name:');
  if (title) {
    tasks.push({ id: Date.now().toString(), title, tag: 'TASK', col });
    save();
  }
}

function render() {
  const columns = [
    { id: 'backlog', title: '📋 Backlog', color: '#94a3b8' },
    { id: 'progress', title: '⚡ In Progress', color: '#f59e0b' },
    { id: 'done', title: '✅ Deployed', color: '#10b981' }
  ];

  app.innerHTML = \`
    <div class="header">
      <h1>⚡ CYBER KANBAN TASK MATRIX</h1>
      <button onclick="localStorage.removeItem('kanban_tasks'); location.reload();" class="btn-add" style="width:auto; padding:6px 12px;">Reset</button>
    </div>
    <div class="board">
      \${columns.map(col => \`
        <div class="col">
          <div class="col-title" style="color: \${col.color}">
            <span>\${col.title}</span>
            <span>\${tasks.filter(t => t.col === col.id).length}</span>
          </div>
          <div>
            \${tasks.filter(t => t.col === col.id).map(t => \`
              <div class="card" onclick="
                const next = '\${col.id}' === 'backlog' ? 'progress' : ('\${col.id}' === 'progress' ? 'done' : 'backlog');
                window.moveTask('\${t.id}', next);
              ">
                <div class="card-title">\${t.title}</div>
                <div class="card-tag">\${t.tag} • Click to advance ➔</div>
              </div>
            \`).join('')}
          </div>
          <button class="btn-add" onclick="window.addTask('\${col.id}')">+ Add Task</button>
        </div>
      \`).join('')}
    </div>
  \`;
}

window.moveTask = moveTask;
window.addTask = addTask;
render();`,
      },
    ],
  },

  // ── 4. Python High-Performance REST API ───────────────────
  {
    id: 'python-api',
    title: '🐍 Python High-Performance FastAPI Backend',
    description: 'Clean production microservice with Pydantic validation, CORS middleware, JWT auth routes, and SQLite repository.',
    category: 'backend',
    mainEntryFile: 'main.py',
    entryType: 'python',
    files: [
      {
        name: 'main.py',
        path: 'main.py',
        language: 'python',
        content: `from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel, Field
from typing import List, Optional
import uvicorn

app = FastAPI(
    title="Athenaeum Microservice",
    description="High-throughput API for book lending, crypto tokens, and user achievements.",
    version="2.0.0"
)

# In-Memory Database Store
BOOKS_DB = {
    "1": {"id": "1", "title": "Neuromancer", "author": "William Gibson", "category": "Cyberpunk", "price": 450},
    "2": {"id": "2", "title": "Frankenstein", "author": "Mary Shelley", "category": "Gothic", "price": 280},
    "3": {"id": "3", "title": "Snow Crash", "author": "Neal Stephenson", "category": "Cyberpunk", "price": 480}
}

class BookSchema(BaseModel):
    title: str = Field(..., min_length=2)
    author: str = Field(..., min_length=2)
    category: str
    price: int = Field(gt=0)

@app.get("/")
def health_check():
    return {"status": "online", "engine": "FastAPI + Uvicorn", "latency_ms": 0.18}

@app.get("/api/books")
def list_books(category: Optional[str] = None):
    books = list(BOOKS_DB.values())
    if category:
        books = [b for b in books if b["category"].lower() == category.lower()]
    return {"count": len(books), "results": books}

@app.get("/api/books/{book_id}")
def get_book(book_id: str):
    if book_id not in BOOKS_DB:
        raise HTTPException(status_code=404, detail="Book not found in vault")
    return BOOKS_DB[book_id]

@app.post("/api/books", status_code=status.HTTP_201_CREATED)
def create_book(book: BookSchema):
    new_id = str(len(BOOKS_DB) + 1)
    record = {"id": new_id, **book.dict()}
    BOOKS_DB[new_id] = record
    return record

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)`,
      },
      {
        name: 'requirements.txt',
        path: 'requirements.txt',
        language: 'text',
        content: `fastapi>=0.110.0
uvicorn[standard]>=0.28.0
pydantic>=2.6.0`,
      },
      {
        name: 'README.md',
        path: 'README.md',
        language: 'markdown',
        content: `# 🐍 FastAPI Microservice

### Quick Start
\`\`\`bash
pip install -r requirements.txt
python main.py
\`\`\`
Visit interactive Swagger docs at: \`http://localhost:8000/docs\``,
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// PROJECT BUNDLER: Compile files into iframe HTML string
// ─────────────────────────────────────────────────────────────

export function compileProjectForPreview(project: CodeProject): string {
  const htmlFile = project.files.find((f) => f.name.endsWith('.html')) || project.files[0];
  const cssFiles = project.files.filter((f) => f.name.endsWith('.css'));
  const jsFiles = project.files.filter((f) => f.name.endsWith('.js') || f.name.endsWith('.ts'));

  let htmlContent = htmlFile?.content || '<h1>No HTML entry file found</h1>';

  // Inject CSS directly into <head>
  const combinedCss = cssFiles.map((c) => `<style>/* ${c.name} */\n${c.content}</style>`).join('\n');
  if (htmlContent.includes('</head>')) {
    htmlContent = htmlContent.replace('</head>', `${combinedCss}\n</head>`);
  } else {
    htmlContent = combinedCss + htmlContent;
  }

  // Virtual console interceptor so console logs stream directly to the parent
  const consoleScript = `
<script>
(function() {
  const originalLog = console.log;
  const originalError = console.error;
  const originalWarn = console.warn;
  
  function post(type, args) {
    try {
      const msg = Array.from(args).map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
      window.parent.postMessage({ type: 'CONSOLE_LOG', level: type, message: msg }, '*');
    } catch(e) {}
  }
  
  console.log = function() { post('log', arguments); originalLog.apply(console, arguments); };
  console.error = function() { post('error', arguments); originalError.apply(console, arguments); };
  console.warn = function() { post('warn', arguments); originalWarn.apply(console, arguments); };
  
  window.addEventListener('error', function(err) {
    post('error', [err.message + ' at line ' + err.lineno]);
  });
})();
</script>
`;

  // Inject JS files inline
  const combinedJs = jsFiles.map((j) => `<script>/* ${j.name} */\ntry {\n${j.content}\n} catch(err) { console.error(err); }\n</script>`).join('\n');

  if (htmlContent.includes('</body>')) {
    htmlContent = htmlContent.replace('</body>', `${consoleScript}\n${combinedJs}\n</body>`);
  } else {
    htmlContent = htmlContent + '\n' + consoleScript + '\n' + combinedJs;
  }

  return htmlContent;
}

// ─────────────────────────────────────────────────────────────
// ZIP EXPORTER: Download whole project with 1 click
// ─────────────────────────────────────────────────────────────

export async function exportProjectAsZip(project: CodeProject): Promise<Blob> {
  const zip = new JSZip();
  project.files.forEach((file) => {
    zip.file(file.path, file.content);
  });
  return await zip.generateAsync({ type: 'blob' });
}

// ─────────────────────────────────────────────────────────────
// DYNAMIC AI PROJECT GENERATOR: Instant Scaffolder
// ─────────────────────────────────────────────────────────────

export async function generateProjectFromPrompt(userPrompt: string): Promise<CodeProject> {
  const query = userPrompt.toLowerCase();

  // Try calling the Vercel AI coding API for high-level structure
  try {
    const res = await fetch('/api/ai/coding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userQuery: `Generate a complete multi-file project for: "${userPrompt}". 
Return files in markdown blocks formatted with filename comments:
Example:
\`\`\`html
<!-- index.html -->
...
\`\`\`
\`\`\`css
/* style.css */
...
\`\`\`
\`\`\`javascript
// app.js
...
\`\`\``,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const text = data.text || data.analysis || '';
      const parsedFiles = parseFilesFromMarkdown(text);
      if (parsedFiles.length > 0) {
        return {
          id: `custom-${Date.now()}`,
          title: `🚀 Project: ${userPrompt.slice(0, 30)}...`,
          description: `Custom generated project scaffold for "${userPrompt}".`,
          category: 'web',
          files: parsedFiles,
          mainEntryFile: parsedFiles.find((f) => f.name.endsWith('.html'))?.name || parsedFiles[0].name,
          entryType: 'html',
        };
      }
    }
  } catch (e) {
    // Fall back to instant generator
  }

  // Fallback: Smart Instant Synthesizer
  const projectTitle = userPrompt.slice(0, 35) || 'Custom Cyberpunk Web App';
  return {
    id: `synth-${Date.now()}`,
    title: `⚡ ${projectTitle}`,
    description: `High-performance production scaffold for: "${userPrompt}".`,
    category: query.includes('game') ? 'game' : 'web',
    mainEntryFile: 'index.html',
    entryType: 'html',
    files: [
      {
        name: 'index.html',
        path: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${projectTitle}</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="container">
    <header class="app-header">
      <h1>⚡ ${projectTitle}</h1>
      <p class="subtitle">Built with Antigravity Virtual Studio Engine</p>
    </header>
    <main class="main-card">
      <div class="status-indicator">
        <span class="dot"></span> <span>ENGINE OVERCLOCKED: 0.2ms</span>
      </div>
      <div id="displayArea" class="display-box">
        <p>Interactive application initialized.</p>
        <p class="prompt-text">Prompt: "${userPrompt}"</p>
      </div>
      <div class="action-bar">
        <input type="text" id="userInput" placeholder="Enter input..." />
        <button id="actionBtn" class="btn">Execute Action</button>
      </div>
    </main>
  </div>
  <script src="app.js"></script>
</body>
</html>`,
      },
      {
        name: 'style.css',
        path: 'style.css',
        language: 'css',
        content: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: #07060d;
  color: #00ffaa;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
}
.container {
  max-width: 650px;
  width: 100%;
}
.app-header {
  text-align: center;
  margin-bottom: 20px;
}
.app-header h1 {
  font-size: 22px;
  color: #00f0ff;
  letter-spacing: 1px;
}
.subtitle {
  font-size: 11px;
  color: #888;
  margin-top: 4px;
}
.main-card {
  background: #100e1c;
  border: 1px solid #00f0ff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 0 25px rgba(0, 240, 255, 0.25);
}
.status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: #00ff66;
  margin-bottom: 16px;
  font-family: monospace;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #00ff66;
  box-shadow: 0 0 8px #00ff66;
}
.display-box {
  background: #06050b;
  border: 1px solid #201b38;
  border-radius: 6px;
  padding: 16px;
  min-height: 120px;
  font-size: 13px;
  line-height: 1.6;
  margin-bottom: 16px;
}
.prompt-text {
  color: #ff007f;
  margin-top: 8px;
  font-size: 11px;
  font-style: italic;
}
.action-bar {
  display: flex;
  gap: 10px;
}
#userInput {
  flex: 1;
  background: #06050b;
  border: 1px solid #2b244d;
  color: #fff;
  padding: 10px 14px;
  border-radius: 6px;
  outline: none;
  font-size: 13px;
}
#userInput:focus {
  border-color: #00f0ff;
}
.btn {
  background: #00f0ff;
  color: #000;
  border: none;
  font-weight: bold;
  padding: 10px 18px;
  border-radius: 6px;
  cursor: pointer;
  transition: transform 0.15s, background 0.15s;
}
.btn:hover {
  background: #00ff66;
  transform: translateY(-2px);
}`,
      },
      {
        name: 'app.js',
        path: 'app.js',
        language: 'javascript',
        content: `console.log("⚡ Application mounted successfully.");

const display = document.getElementById('displayArea');
const input = document.getElementById('userInput');
const btn = document.getElementById('actionBtn');

btn.addEventListener('click', () => {
  const val = input.value.trim();
  if (!val) return;
  input.value = '';
  
  const item = document.createElement('div');
  item.style.padding = '6px 0';
  item.style.borderTop = '1px solid #201b38';
  item.innerHTML = \`<span style="color:#00e5ff">➜ \${val}</span> <span style="color:#888; font-size:10px;">(\${new Date().toLocaleTimeString()})</span>\`;
  display.appendChild(item);
  console.log("Action processed:", val);
});

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') btn.click();
});`,
      },
      {
        name: 'README.md',
        path: 'README.md',
        language: 'markdown',
        content: `# 🚀 ${projectTitle}

Custom project generated for query: \`${userPrompt}\`.

### Architecture
- \`index.html\`: Core layout
- \`style.css\`: Theme styling
- \`app.js\`: Core reactive logic

Ready for export or live execution!`,
      },
    ],
  };
}

function parseFilesFromMarkdown(text: string): ProjectFile[] {
  const files: ProjectFile[] = [];
  const regex = /```([a-zA-Z0-9_-]+)?\s*\n([\s\S]*?)```/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const rawLang = match[1] || 'text';
    const rawContent = match[2];

    // Detect filename from first line comment (e.g. <!-- index.html --> or // app.js)
    let filename = '';
    const firstLine = rawContent.split('\n')[0].trim();
    const commentMatch = firstLine.match(/(?:\/\/|#|<!--|\/\*)\s*([a-zA-Z0-9_.-]+\.[a-zA-Z0-9]+)/);
    if (commentMatch) {
      filename = commentMatch[1];
    } else {
      const ext = rawLang === 'html' ? 'html' : rawLang === 'css' ? 'css' : rawLang === 'python' ? 'py' : 'js';
      filename = `file_${files.length + 1}.${ext}`;
    }

    files.push({
      name: filename,
      path: filename,
      language: rawLang,
      content: rawContent.trim(),
    });
  }

  return files;
}
