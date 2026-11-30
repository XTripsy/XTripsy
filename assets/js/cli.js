document.addEventListener('DOMContentLoaded', () => {
  const baseUrl = /^\/xtripsy(\/|$)/i.test(window.location.pathname) ? '/XTripsy/' : '/';

  // 1. Auto-render code blocks & images inside <details> ONLY when needed
  document.querySelectorAll('details').forEach(details => {
    const raw = details.innerHTML;
    if (!raw.includes('```') && !raw.includes('![')) return;
    details.innerHTML = raw
      .replace(/```[a-zA-Z0-9_-]*\r?\n([\s\S]*?)```/g, (_, code) => `<pre><code>${code.trim()}</code></pre>`)
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => `<img src="${src}" alt="${alt}" loading="lazy" decoding="async">`);
  });

  // 2. Single delegated hover prefetch (max 3 pages)
  const prefetched = new Set();
  document.addEventListener('mouseover', (e) => {
    const link = e.target.closest('a[href]');
    if (!link || prefetched.size >= 3) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('#') || prefetched.has(href)) return;
    prefetched.add(href);
    const prefetch = document.createElement('link');
    prefetch.rel = 'prefetch';
    prefetch.href = href;
    document.head.appendChild(prefetch);
  }, { passive: true });

  // 3. Lazy loading for images & metadata-only preload for videos
  document.querySelectorAll('img').forEach(img => {
    if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
    img.setAttribute('decoding', 'async');
  });
  document.querySelectorAll('video').forEach(video => {
    if (!video.hasAttribute('preload')) video.setAttribute('preload', 'metadata');
  });

  // 3.5. Auto Zebra-Striping & Hanging Indent for YAML specs, whoami, pitches, CV, & all trees
  document.querySelectorAll('pre').forEach(pre => {
    const codeEl = pre.querySelector('code');
    const isSpecBlock = codeEl !== null;
    const isTerminalTree = !isSpecBlock && (
      pre.querySelector('.t-key') !== null ||
      pre.querySelector('.t-user') !== null ||
      pre.querySelector('.t-dim') !== null
    );

    if (!isSpecBlock && !isTerminalTree) return;

    const target = isSpecBlock ? codeEl : pre;
    const rawLines = target.innerHTML.split(/\r?\n/);

    while (rawLines.length && rawLines[0].trim() === '') rawLines.shift();
    while (rawLines.length && rawLines[rawLines.length - 1].trim() === '') rawLines.pop();

    if (rawLines.length < 2) return;

    let rowIdx = 0;
    let openTags = [];

    const stripedHtml = rawLines.map(line => {
      const prefix = openTags.join('');
      const tagMatches = line.match(/<\/?span\b[^>]*>/gi) || [];
      tagMatches.forEach(tag => {
        if (tag.startsWith('</')) openTags.pop();
        else openTags.push(tag);
      });
      const suffix = '</span>'.repeat(openTags.length);
      const balancedLine = prefix + line + suffix;

      const plain = balancedLine.replace(/<[^>]+>/g, '').trim();
      if (!plain || plain === '.' || plain === '│' || plain === '├──' || plain === '└──' || plain.includes('$ ')) {
        return `<span class="spec-line">${balancedLine || ' '}</span>`;
      }

      const rawPlain = balancedLine
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');

      const emDashPos = rawPlain.indexOf('— ');
      const colonPos = rawPlain.indexOf(': ');
      const treeMatch = rawPlain.match(/^[\s│├└─]+/);
      let indentCols = 0;

      if (emDashPos !== -1 && emDashPos + 2 <= 20) {
        indentCols = emDashPos + 2; // Sejajar setelah '— ' (whoami, Candidate, Role Pitch)
      } else if (colonPos !== -1 && colonPos + 2 <= 20) {
        indentCols = colonPos + 2;  // Sejajar setelah ': ' (Studio Pain, My Proof, YAML specs)
      } else if (treeMatch && /[│├└─]/.test(treeMatch[0])) {
        indentCols = treeMatch[0].length; // Sejajar setelah seluruh simbol tree (├──, └──, │) dengan/tanpa spasi
      }

      const indentStyle = indentCols > 0 ? ` style="--indent: ${indentCols}ch;"` : '';
      const cls = rowIdx % 2 === 0 ? 'odd' : 'even';
      rowIdx++;
      return `<span class="spec-line ${cls}"${indentStyle}>${balancedLine}</span>`;
    }).join('');

    target.innerHTML = `<span class="zebra-wrap">${stripedHtml}</span>`;
    pre.classList.add('zebra-enabled');
  });

  // 4. Lightweight Persistent CLI Shell + Slash Suggestion Popup
  const emailAddr = ['epoch.aditya.flux', 'gmail.com'].join('@');
  const githubUrl = ['https:', '', 'github.com', 'XTripsy'].join('/');
  const itchUrl = ['https:', '', 'aditya-muhammad-ifanrus.itch.io', ''].join('/');
  const linkedinUrl = ['https:', '', 'www' + '.linkedin.com', 'in', 'aditya-muhammad-ifanrus-a55948332'].join('/');
  const gmailUrl = ['https:', '', 'mail.google.com', 'mail', '?view=cm&fs=1&to=' + emailAddr].join('/');

  const input = document.getElementById('cli-input');
  const output = document.getElementById('cli-output');
  const terminal = document.getElementById('cli-terminal');
  const toggleBtn = document.getElementById('cli-toggle-btn');

  if (!input || !terminal) return;

  // Create suggestion popup box right above the input row
  const suggestBox = document.createElement('div');
  suggestBox.className = 'cli-suggest';
  suggestBox.id = 'cli-suggest';
  const inputRow = input.closest('.cli-input-row');
  inputRow.parentNode.insertBefore(suggestBox, inputRow);

  const CLI_OUT_KEY = 'cli_output_html';
  const CLI_HIST_KEY = 'cli_cmd_history';
  const MAX_ITEMS = 5;

  const internalFiles = {
    'home': '', 'portfolio': '', 'cv': 'cv.html',
    'unreal': 'pitches/unreal.html', 'unreal-systems': 'pitches/unreal.html',
    'unity': 'pitches/unity.html', 'unity-indie': 'pitches/unity.html',
    'fluxprime': 'tools/fluxPrime/fluxPrime.html', 'flux-prime': 'tools/fluxPrime/fluxPrime.html',
    'andalas': 'games/andalas/andalas.html',
    'triple-shift': 'games/triple-shift/tripleshift.html', 'tripleshift': 'games/triple-shift/tripleshift.html',
    'neo-strife': 'games/neo-strife/neostrife.html', 'neostrife': 'games/neo-strife/neostrife.html',
    'indekos': 'games/indekos/indekos.html',
    'fish-and-fish': 'games/fish-and-fish/fishandfish.html',
    'dgreek-cook': 'games/dgreek-cook/dgreekcook.html',
    'carnifall': 'games/carnifall/carnifall.html',
    'duck': 'games/duck/duck.html',
    'criminal': 'games/criminal/criminal.html'
  };

  const externalLinks = {
    'github': githubUrl, 'gh': githubUrl,
    'itch': itchUrl, 'itch.io': itchUrl, 'itchio': itchUrl,
    'linkedin': linkedinUrl, 'li': linkedinUrl,
    'email': gmailUrl, 'gmail': gmailUrl, 'mail': gmailUrl
  };

  const commandCatalog = [
    { cmd: '/help', desc: 'Show command guide' },
    { cmd: '/ls', desc: 'List all pages & links' },
    { cmd: '/clear', desc: 'Clear terminal screen' },
    { cmd: '/chat/discord', desc: 'Copy Discord (itsadit)' },
    { cmd: '/chat/email', desc: 'Compose Gmail message' },
    { cmd: '/open/home', desc: 'Main portfolio page' },
    { cmd: '/open/cv', desc: 'Curriculum Vitae (ATS print-ready)' },
    { cmd: '/open/unreal', desc: 'Unreal Engine systems pitch' },
    { cmd: '/open/unity', desc: 'Unity indie systems pitch' },
    { cmd: '/open/fluxprime', desc: 'UE5 DOD/SoA crowd plugin' },
    { cmd: '/open/andalas', desc: 'UE5 C++ commercial intern project' },
    { cmd: '/open/triple-shift', desc: 'Custom OpenGL C++ 2D ECS engine' },
    { cmd: '/open/neo-strife', desc: 'Pure C++ FPS & card CC system' },
    { cmd: '/open/indekos', desc: 'Unity commercial life-sim lead dev' },
    { cmd: '/open/fish-and-fish', desc: 'OpenGL C++ custom loop & ECS' },
    { cmd: '/open/dgreek-cook', desc: 'Co-op cooking FSM (UE & Unity)' },
    { cmd: '/open/carnifall', desc: 'Tower defense FSM & pooling' },
    { cmd: '/open/duck', desc: 'UE 3D platformer & Behavior Tree' },
    { cmd: '/open/criminal', desc: 'Modular weapons, NavMesh & IK' },
    { cmd: '/open/github', desc: 'GitHub profile (XTripsy)' },
    { cmd: '/open/itchio', desc: 'Itch.io game releases' },
    { cmd: '/open/linkedin', desc: 'LinkedIn profile' },
    { cmd: '/open/email', desc: 'Open Gmail Compose' }
  ];

  const allCommands = [
    ...commandCatalog.map(c => c.cmd),
    ...Object.keys(internalFiles).map(f => '/open/' + f),
    ...Object.keys(externalLinks).map(f => '/open/' + f)
  ];

  let history = [];
  let histIdx = -1;
  let filteredSuggest = [];
  let activeSuggestIdx = -1;

  function saveCliState() {
    try {
      while (output.children.length > MAX_ITEMS) {
        output.removeChild(output.firstElementChild);
      }
      sessionStorage.setItem(CLI_OUT_KEY, output.innerHTML);
      sessionStorage.setItem(CLI_HIST_KEY, JSON.stringify(history.slice(-MAX_ITEMS)));
    } catch (_) {}
  }

  function restoreCliState() {
    try {
      const savedOut = sessionStorage.getItem(CLI_OUT_KEY);
      if (savedOut !== null) {
        output.innerHTML = savedOut;
        while (output.children.length > MAX_ITEMS) {
          output.removeChild(output.firstElementChild);
        }
        output.scrollTop = output.scrollHeight;
      }
      const savedHist = JSON.parse(sessionStorage.getItem(CLI_HIST_KEY) || '[]');
      if (Array.isArray(savedHist)) {
        history = savedHist.slice(-MAX_ITEMS);
        histIdx = history.length;
      }
    } catch (_) {}
  }

  function hideSuggestions() {
    suggestBox.classList.remove('open');
    suggestBox.innerHTML = '';
    filteredSuggest = [];
    activeSuggestIdx = -1;
  }

  function renderSuggestions(query) {
    const val = query.trim().toLowerCase();
    if (!val.startsWith('/')) {
      hideSuggestions();
      return;
    }

    filteredSuggest = commandCatalog.filter(item =>
      item.cmd.toLowerCase().includes(val) || item.desc.toLowerCase().includes(val.slice(1))
    );

    if (filteredSuggest.length === 0) {
      hideSuggestions();
      return;
    }

    activeSuggestIdx = -1;
    suggestBox.innerHTML = filteredSuggest.map((item, idx) =>
      `<div class="cli-suggest-item" data-idx="${idx}">` +
        `<span class="cli-suggest-cmd">${item.cmd}</span>` +
        `<span class="cli-suggest-desc">${item.desc}</span>` +
      `</div>`
    ).join('');
    suggestBox.classList.add('open');
  }

  function highlightSuggestion(newIdx) {
    const items = suggestBox.querySelectorAll('.cli-suggest-item');
    if (!items.length) return;
    items.forEach(el => el.classList.remove('active'));
    activeSuggestIdx = (newIdx + items.length) % items.length;
    items[activeSuggestIdx].classList.add('active');
    items[activeSuggestIdx].scrollIntoView({ block: 'nearest' });
  }

  suggestBox.addEventListener('mousedown', (e) => {
    const itemEl = e.target.closest('.cli-suggest-item');
    if (!itemEl) return;
    e.preventDefault();
    const chosen = filteredSuggest[Number(itemEl.dataset.idx)];
    if (chosen) {
      input.value = '';
      hideSuggestions();
      runCliCmd(chosen.cmd);
    }
  });

  const isMobileView = window.matchMedia('(max-width: 640px)').matches;

  function shouldMinimizeOnLoad() {
    const saved = sessionStorage.getItem('cli_minimized');
    return saved === '1' || (saved === null && isMobileView);
  }

  function applyMinimizeVisual(min) {
    terminal.classList.toggle('minimized', min);
    toggleBtn.textContent = min ? '+' : '_';
    if (min) hideSuggestions();
  }

  function setMinimized(min) {
    applyMinimizeVisual(min);
    sessionStorage.setItem('cli_minimized', min ? '1' : '0');
    if (!min) input.focus();
  }

  restoreCliState();
  applyMinimizeVisual(shouldMinimizeOnLoad());

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      restoreCliState();
      applyMinimizeVisual(shouldMinimizeOnLoad());
    }
  });

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setMinimized(!terminal.classList.contains('minimized'));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '`' || e.key === '~') {
      const activeTag = document.activeElement ? document.activeElement.tagName : '';
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
        if (document.activeElement === input && input.value === '') {
          e.preventDefault();
          setMinimized(true);
          input.blur();
        }
        return;
      }
      e.preventDefault();
      setMinimized(false);
    }
  });

  function printLine(html) {
    const div = document.createElement('div');
    div.innerHTML = html;
    output.appendChild(div);
    saveCliState();
    output.scrollTop = output.scrollHeight;
    return div;
  }

  function openGmail() {
    const div = printLine(`<span class="t-user">[OK]</span> Opening Gmail Compose: <a href="${gmailUrl}" target="_blank" rel="noopener noreferrer">${emailAddr}</a>`);
    div.querySelector('a').click();
  }

  function openExternal(url) {
    const div = printLine(`<span class="t-user">[EXTERNAL]</span> Opening <a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`);
    div.querySelector('a').click();
  }

  function openInternal(relPath) {
    const dest = baseUrl + relPath;
    printLine(`<span class="t-user">[OPENING]</span> Navigating to <span class="t-path">${dest}</span>...`);
    setTimeout(() => { window.location.href = dest; }, 120);
  }

  function copyDiscord() {
    if (navigator.clipboard) navigator.clipboard.writeText('itsadit');
    printLine(`<span class="t-user">[OK]</span> Discord username <span class="t-hl">itsadit</span> copied to clipboard!`);
  }

  function resolveTarget(rawTarget) {
    const target = rawTarget.replace(/^\/+|\/+$/g, '').replace(/\.md$|\.html$/, '').trim();
    if (!target) return false;
    if (target === 'email' || target === 'gmail' || target === 'mail') { openGmail(); return true; }
    if (target === 'discord' || target === 'dc') { copyDiscord(); return true; }
    if (target in externalLinks) { openExternal(externalLinks[target]); return true; }
    if (target in internalFiles) { openInternal(internalFiles[target]); return true; }
    printLine(`<span class="t-accent">[404]</span> Target "<b>${target}</b>" not found. Type <span class="t-key">/ls</span>.`);
    return true;
  }

  window.runCliCmd = function(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    hideSuggestions();
    if (terminal.classList.contains('minimized')) setMinimized(false);

    history.push(cmd);
    if (history.length > MAX_ITEMS) history = history.slice(-MAX_ITEMS);
    histIdx = history.length;
    printLine(`<span class="t-key">$ ${cmd.replace(/</g, '&lt;')}</span>`);

    const norm = cmd.toLowerCase().replace(/^\/+|\/+$/g, '');
    if (norm === 'help') {
      printLine(
        `<span class="t-accent">Commands:</span> <span class="t-key">/open/&lt;target&gt;</span>, <span class="t-key">/ls</span>, <span class="t-key">/chat/discord</span>, <span class="t-key">/chat/email</span>, <span class="t-key">/clear</span>`
      );
    } else if (norm === 'ls') {
      printLine(
        `<span class="t-accent">Pages :</span> home, cv, unreal, unity\n` +
        `<span class="t-accent">Work  :</span> fluxprime, andalas, triple-shift, neo-strife, indekos, fish-and-fish, shooter, dgreek-cook, carnifall, duck, criminal\n` +
        `<span class="t-accent">Links :</span> github, itchio, linkedin, email, discord`
      );
    } else if (norm === 'clear') {
      output.innerHTML = '';
      saveCliState();
    } else if (norm === 'chat/discord' || norm === 'discord') {
      copyDiscord();
    } else if (norm === 'chat/email' || norm === 'email' || norm === 'gmail') {
      openGmail();
    } else if (norm.startsWith('open/') || norm.startsWith('open ')) {
      resolveTarget(norm.replace(/^open[\/\s]+/, ''));
    } else if (norm in externalLinks || norm in internalFiles) {
      resolveTarget(norm);
    } else {
      printLine(`<span class="t-accent">[ERR]</span> Unknown command: "${cmd}". Type <span class="t-key">/help</span>.`);
    }
  };

  terminal.addEventListener('click', (e) => {
    if (e.target !== toggleBtn && e.target.tagName !== 'A' && !terminal.classList.contains('minimized')) {
      input.focus();
    }
  });

  input.addEventListener('input', () => {
    renderSuggestions(input.value);
  });

  input.addEventListener('keydown', (e) => {
    const suggestOpen = suggestBox.classList.contains('open');

    if (e.key === 'Escape' && suggestOpen) {
      e.preventDefault();
      hideSuggestions();
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (suggestOpen) {
        highlightSuggestion(activeSuggestIdx <= 0 ? filteredSuggest.length - 1 : activeSuggestIdx - 1);
      } else if (histIdx > 0) {
        input.value = history[--histIdx];
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (suggestOpen) {
        highlightSuggestion(activeSuggestIdx + 1);
      } else if (histIdx < history.length - 1) {
        input.value = history[++histIdx];
      } else {
        histIdx = history.length;
        input.value = '';
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      if (suggestOpen && filteredSuggest.length > 0) {
        const pick = filteredSuggest[activeSuggestIdx >= 0 ? activeSuggestIdx : 0];
        input.value = pick.cmd;
        renderSuggestions(input.value);
        return;
      }
      const val = input.value.toLowerCase();
      if (!val) return;
      const prefixed = val.startsWith('/') ? val : '/' + val;
      const match = allCommands.find(c => c.startsWith(prefixed));
      if (match) input.value = val.startsWith('/') ? match : match.slice(1);
      return;
    }

    if (e.key === 'Enter') {
      if (suggestOpen && activeSuggestIdx >= 0 && filteredSuggest[activeSuggestIdx]) {
        const chosen = filteredSuggest[activeSuggestIdx].cmd;
        input.value = '';
        hideSuggestions();
        runCliCmd(chosen);
      } else {
        runCliCmd(input.value);
        input.value = '';
        hideSuggestions();
      }
    }
  });
});
