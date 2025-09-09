// ---- Mini-Replit (client-only) ----

// ---- Virtual File System (3 files) ----
const vfs = {
  "index.html": "",
  "style.css": "",
  "script.js": ""
};

const DEFAULTS = {
  blank: {
    "index.html":
`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Hello mini‑replit</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <main class="container">
      <h1>Xin chào 👋</h1>
      <p>Đây là bản mẫu trống. Sửa code ở panel trái rồi bấm <strong>Run</strong>.</p>
      <button onclick="sayHi()">Click me</button>
    </main>
    <script src="script.js"></script>
  </body>
</html>`,
    "style.css":
`body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial; margin: 0; padding: 20px; background: #0b1020; color: #e5e7eb; }
.container { max-width: 800px; margin: 0 auto; }
h1 { color: #60a5fa; }`,
    "script.js":
`function sayHi(){ console.log("Xin chào từ script.js"); alert("Hi!"); }`
  },
  landing: {
    "index.html":
`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Landing</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <header class="nav">
      <div class="logo">MySite</div>
      <nav>
        <a href="#">Home</a>
        <a href="#">Features</a>
        <a href="#">Pricing</a>
      </nav>
    </header>

    <section class="hero">
      <h1>Xây website trong vài giây</h1>
      <p>Soạn HTML/CSS/JS và xem kết quả ngay.</p>
      <button onclick="ping()">Bắt đầu</button>
    </section>

    <section class="features">
      <div class="card">Nhanh</div>
      <div class="card">Gọn</div>
      <div class="card">Không backend</div>
    </section>

    <footer class="foot">© 2025</footer>
    <script src="script.js"></script>
  </body>
</html>`,
    "style.css":
`*{box-sizing:border-box}body{margin:0;font-family:system-ui;background:#0b1020;color:#e5e7eb}
.nav{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;background:#0e1523;border-bottom:1px solid #1f2937}
.nav .logo{font-weight:700;color:#22d3ee}
.nav a{color:#9ca3af;margin-left:12px;text-decoration:none}
.hero{padding:80px 20px;text-align:center;background:radial-gradient(600px 300px at 50% 0%, rgba(96,165,250,.15), transparent 60%)}
.hero h1{font-size:40px;margin:0 0 12px;color:#60a5fa}
.hero p{color:#9ca3af;margin:0 0 20px}
.hero button{background:#1f2937;color:#e5e7eb;border:1px solid #2b3546;padding:10px 16px;border-radius:10px;cursor:pointer}
.features{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:20px;max-width:900px;margin:0 auto}
.card{background:#0e1523;border:1px solid #1f2937;border-radius:10px;padding:24px;text-align:center}
.foot{padding:20px;text-align:center;color:#9ca3af;border-top:1px solid #1f2937;background:#0e1523}`,
    "script.js":
`function ping(){ console.log("Run!"); alert("Let's go!"); }`
  }
};

// ---- Elements ----
const fileListEl = document.getElementById('fileList');
const tabs = Array.from(document.querySelectorAll('.tab'));
const codeArea = document.getElementById('codeArea');
const runBtn = document.getElementById('runBtn');
const shareBtn = document.getElementById('shareBtn');
const newBtn = document.getElementById('newBtn');
const previewFrame = document.getElementById('previewFrame');
const statusEl = document.getElementById('status');
const charCountEl = document.getElementById('charCount');
const autoRunToggle = document.getElementById('autoRunToggle');
const consoleOutput = document.getElementById('consoleOutput');
const clearConsoleBtn = document.getElementById('clearConsole');
const blankTplBtn = document.getElementById('blankTpl');
const landingTplBtn = document.getElementById('landingTpl');

let activeFile = 'index.html';
let autosaveTimer = null;

// ---- Utils ----
function setStatus(msg) { statusEl.textContent = msg; }
function setCharCount() {
  const len = codeArea.value.length;
  charCountEl.textContent = `${activeFile} • ${len} chars`;
}
function saveLocal() {
  const data = JSON.stringify(vfs);
  localStorage.setItem('mini_replit_vfs', data);
  setStatus('Saved');
}
function loadLocal() {
  const data = localStorage.getItem('mini_replit_vfs');
  if (!data) return false;
  try {
    const obj = JSON.parse(data);
    if (obj && typeof obj === 'object') {
      for (const k of Object.keys(vfs)) vfs[k] = obj[k] ?? vfs[k];
      return true;
    }
  } catch {}
  return false;
}
function encodeProjectToHash() {
  const json = JSON.stringify(vfs);
  const encoded = btoa(unescape(encodeURIComponent(json))); // UTF-8 safe
  return `#p=${encoded}`;
}
function tryLoadFromHash() {
  const hash = location.hash || '';
  const m = hash.match(/#p=([^&]+)/);
  if (!m) return false;
  try {
    const json = decodeURIComponent(escape(atob(m[1])));
    const obj = JSON.parse(json);
    for (const k of Object.keys(vfs)) {
      if (k in obj) vfs[k] = obj[k];
    }
    setStatus('Loaded from URL');
    return true;
  } catch (e) {
    console.error('Failed to parse project from hash', e);
    setStatus('Invalid share link');
    return false;
  }
}
function resetConsole() { consoleOutput.innerHTML = ''; }
function pushConsole(type, args) {
  const div = document.createElement('div');
  div.className = `console-line ${type}`;
  const text = args.map(a => {
    try {
      if (typeof a === 'object') return JSON.stringify(a);
      return String(a);
    } catch { return String(a); }
  }).join(' ');
  div.textContent = `[${type}] ${text}`;
  consoleOutput.appendChild(div);
  consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

// ---- File/Tabs handling ----
function setActiveFile(name) {
  activeFile = name;
  codeArea.value = vfs[name];
  tabs.forEach(t => t.classList.toggle('active', t.dataset.file === name));
  Array.from(fileListEl.children).forEach(li => li.classList.toggle('active', li.dataset.file === name));
  setCharCount();
}

tabs.forEach(t => t.addEventListener('click', () => setActiveFile(t.dataset.file)));
fileListEl.addEventListener('click', (e) => {
  if (e.target && e.target.matches('li[data-file]')) setActiveFile(e.target.dataset.file);
});

codeArea.addEventListener('input', () => {
  vfs[activeFile] = codeArea.value;
  setCharCount();
  if (autosaveTimer) clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(saveLocal, 400);
  if (autoRunToggle.checked) debounceRun();
});

// ---- Runner ----
let runTimer = null;
function debounceRun() {
  if (runTimer) clearTimeout(runTimer);
  runTimer = setTimeout(run, 500);
}
function buildHTMLDoc() {
  const headTag = `
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>${vfs['style.css'] ?? ''}</style>
    <script>
      (function(){
        const send = (type, ...args) => parent.postMessage({__miniReplit:true, type, args}, '*');
        ['log','warn','error','info'].forEach(fn => {
          const orig = console[fn];
          console[fn] = function(...a){ try{ send(fn, ...a); }catch(e){}; orig.apply(console, a); };
        });
        window.addEventListener('error', function(e){
          try{ send('error', e.message + ' @ ' + (e.filename||'') + ':' + (e.lineno||'') ); }catch(_){}
        });
      })();
    </script>
  `;
  // Inject JS at end of body to ensure DOM available
  const jsTag = `<script>${vfs['script.js'] ?? ''}<\/script>`;
  // If index.html already has <html> structure, we try to inject headTag.
  const raw = vfs['index.html'] || '';
  if (raw.toLowerCase().includes('<html')) {
    // naïve injection: add headTag before closing </head> or at top of <head>
    if (raw.toLowerCase().includes('</head>')) {
      return raw.replace(/<\/head>/i, headTag + '\n</head>').replace(/<\/body>/i, jsTag + '\n</body>');
    }
    // If no head, append our headTag after <html> start
    return raw.replace(/<html[^>]*>/i, (m)=> m + '\n<head>\n' + headTag + '\n</head>')
              .replace(/<\/body>/i, jsTag + '\n</body>');
  }
  // Else, wrap minimal
  return `<!doctype html>
<html>
<head>${headTag}</head>
<body>
${raw}
${jsTag}
</body>
</html>`;
}

function run() {
  resetConsole();
  setStatus('Running…');
  const html = buildHTMLDoc();
  const blob = new Blob([html], {type: 'text/html'});
  const url = URL.createObjectURL(blob);
  previewFrame.src = url;
  // Revoke old blob after a delay
  setTimeout(()=> URL.revokeObjectURL(url), 10000);
  setStatus('Rendered');
}

window.addEventListener('message', (ev) => {
  const data = ev.data || {};
  if (!data.__miniReplit) return;
  pushConsole(data.type || 'log', data.args || []);
});

runBtn.addEventListener('click', run);
clearConsoleBtn.addEventListener('click', resetConsole);

// ---- Share ----
shareBtn.addEventListener('click', () => {
  const hash = encodeProjectToHash();
  const base = location.href.split('#')[0];
  const link = base + hash;
  navigator.clipboard?.writeText(link).catch(()=>{});
  setStatus('Share link copied');
  alert('Đã copy link chia sẻ vào clipboard!\n\n' + link);
});

// ---- New / Templates ----
function loadTemplate(name) {
  const tpl = DEFAULTS[name];
  if (!tpl) return;
  for (const k of Object.keys(vfs)) vfs[k] = tpl[k];
  setActiveFile(activeFile); // refresh editor content for current tab
  saveLocal();
  if (autoRunToggle.checked) run();
}
newBtn.addEventListener('click', () => loadTemplate('blank'));
blankTplBtn.addEventListener('click', () => loadTemplate('blank'));
landingTplBtn.addEventListener('click', () => loadTemplate('landing'));

// ---- Init ----
(function init(){
  // restore from URL hash or local
  const okHash = tryLoadFromHash();
  if (!okHash) {
    const okLocal = loadLocal();
    if (!okLocal) {
      loadTemplate('landing');
    }
  }
  // default active file
  setActiveFile('index.html');
  // autorun first paint
  if (autoRunToggle.checked) run();

  // shortcuts
  document.addEventListener('keydown', (e)=>{
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='enter') {
      e.preventDefault(); run();
    }
  });
})();
