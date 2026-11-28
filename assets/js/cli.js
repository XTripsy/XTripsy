document.addEventListener('DOMContentLoaded', () => {
  const baseUrl = /^\/xtripsy(\/|$)/i.test(window.location.pathname) ? '/XTripsy/' : '/';

  // 1. Auto-render code blocks (```) and images (![alt](url)) inside <details>
  document.querySelectorAll('details').forEach(details => {
    let html = details.innerHTML;
    html = html.replace(/```[a-zA-Z0-9_-]*\r?\n([\s\S]*?)```/g, (_, code) => {
      return `<pre><code>${code.trim()}</code></pre>`;
    });
    html = html.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => {
      return `<img src="${src}" alt="${alt}">`;
    });
    details.innerHTML = html;
  });

  // 2. Fallback .md -> .html conversion & hover prefetching
  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (href && !href.startsWith('http') && href.endsWith('.md')) {
      const cleanHref = href.endsWith('README.md') ? baseUrl : href.replace(/\.md$/, '.html');
      link.setAttribute('href', cleanHref);
    }

    link.addEventListener('mouseenter', () => {
      const targetHref = link.getAttribute('href');
      if (targetHref && !targetHref.startsWith('http') && !targetHref.startsWith('mailto:') && !document.querySelector(`link[href="${targetHref}"]`)) {
        const prefetch = document.createElement('link');
        prefetch.rel = 'prefetch';
        prefetch.href = targetHref;
        document.head.appendChild(prefetch);
      }
    }, { once: true });
  });

  // 3. Lazy loading for images & metadata preload for videos
  document.querySelectorAll('img').forEach(img => {
    if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
    img.setAttribute('decoding', 'async');
  });
  document.querySelectorAll('video').forEach(video => {
    if (!video.hasAttribute('preload')) video.setAttribute('preload', 'metadata');
  });

  // 4. Floating Interactive CLI Shell (Persistent Session State)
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

  const CLI_OUT_KEY = 'cli_output_html';
  const CLI_HIST_KEY = 'cli_cmd_history';

  const internalFiles = {
    'home': '',
    'portfolio': '',
    'cv': 'cv.html',
    'unreal': 'pitches/unreal-systems.html',
    'unreal-systems': 'pitches/unreal-systems.html',
    'unity': 'pitches/unity-indie.html',
    'unity-indie': 'pitches/unity-indie.html',
    'fluxprime': 'tools/fluxPrime/fluxPrime.html',
    'flux-prime': 'tools/fluxPrime/fluxPrime.html',
    'andalas': 'games/andalas/andalas.html',
    'triple-shift': 'games/triple-shift/tripleshift.html',
    'tripleshift': 'games/triple-shift/tripleshift.html',
    'neo-strife': 'games/neo-strife/neostrife.html',
    'neostrife': 'games/neo-strife/neostrife.html',
    'indekos': 'games/indekos/indekos.html',
    'fish-and-fish': 'games/fish-and-fish/fish-and-fish.html',
    'shooter': 'games/shooter/shooter.html',
    'dgreek-cook': 'games/dgreek-cook/dgreekcook.html',
    'carnifall': 'games/carnifall/carnifall.html',
    'duck': 'games/duck/duck.html',
    'criminal': 'games/criminal/criminal.html'
  };

  const externalLinks = {
    'github': githubUrl,
    'gh': githubUrl,
    'itch': itchUrl,
    'itch.io': itchUrl,
    'itchio': itchUrl,
    'linkedin': linkedinUrl,
    'li': linkedinUrl,
    'email': gmailUrl,
    'gmail': gmailUrl,
    'mail': gmailUrl
  };

  const allCommands = [
    '/help', '/ls', '/clear', '/chat/discord', '/chat/email',
    ...Object.keys(internalFiles).map(f => '/open/' + f),
    ...Object.keys(externalLinks).map(f => '/open/' + f)
  ];

  let history = [];
  let histIdx = -1;

  function saveCliState() {
    try {
      sessionStorage.setItem(CLI_OUT_KEY, output.innerHTML);
      sessionStorage.setItem(CLI_HIST_KEY, JSON.stringify(history.slice(-50)));
    } catch (_) {}
  }

  function restoreCliState() {
    try {
      const savedOut = sessionStorage.getItem(CLI_OUT_KEY);
      if (savedOut !== null) {
        output.innerHTML = savedOut;
        output.scrollTop = output.scrollHeight;
      }
      const savedHist = JSON.parse(sessionStorage.getItem(CLI_HIST_KEY) || '[]');
      if (Array.isArray(savedHist)) {
        history = savedHist;
        histIdx = history.length;
      }
    } catch (_) {}
  }

  function setMinimized(min) {
    terminal.classList.toggle('minimized', min);
    toggleBtn.textContent = min ? '+' : '_';
    sessionStorage.setItem('cli_minimized', min ? '1' : '0');
    if (!min) input.focus();
  }

  // Pulihkan tampilan output, history, dan status minimize saat halaman dibuka / di-Back
  restoreCliState();
  setMinimized(sessionStorage.getItem('cli_minimized') === '1');

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      restoreCliState();
      setMinimized(sessionStorage.getItem('cli_minimized') === '1');
    }
  });

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setMinimized(!terminal.classList.contains('minimized'));
  });

  // Global shortcut: press ` or ~ anywhere to toggle/focus terminal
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
    output.scrollTop = output.scrollHeight;
    saveCliState();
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
    setTimeout(() => { window.location.href = dest; }, 150);
  }

  function copyDiscord() {
    if (navigator.clipboard) navigator.clipboard.writeText('itsadit');
    printLine(`<span class="t-user">[OK]</span> Discord username <span class="t-hl">itsadit</span> copied to clipboard!`);
  }

  function resolveTarget(rawTarget) {
    const target = rawTarget.replace(/^\/+|\/+$/g, '').replace(/\.md$|\.html$/, '').trim();
    if (!target) return false;

    if (target === 'email' || target === 'gmail' || target === 'mail') {
      openGmail();
      return true;
    }
    if (target === 'discord' || target === 'dc') {
      copyDiscord();
      return true;
    }
    if (target in externalLinks) {
      openExternal(externalLinks[target]);
      return true;
    }
    if (target in internalFiles) {
      openInternal(internalFiles[target]);
      return true;
    }
    printLine(`<span class="t-accent">[404]</span> Target "<b>${target}</b>" not found. Type <span class="t-key">/ls</span> to see available targets.`);
    return true;
  }

  window.runCliCmd = function(raw) {
    const cmd = raw.trim();
    if (!cmd) return;

    if (terminal.classList.contains('minimized')) {
      setMinimized(false);
    }

    history.push(cmd);
    histIdx = history.length;
    saveCliState();
    printLine(`<span class="t-key">$ ${cmd.replace(/</g, '&lt;')}</span>`);

    const norm = cmd.toLowerCase().replace(/^\/+|\/+$/g, '');

    if (norm === 'help') {
      printLine(
        `<span class="t-accent">Available Commands:</span>\n` +
        `  <span class="t-key">/open/&lt;target&gt;</span> Open any page or link (e.g. <b>/open/cv</b>, <b>/open/github</b>, <b>/open/itchio</b>, <b>/open/linkedin</b>, <b>/open/email</b>)\n` +
        `  <span class="t-key">/ls</span>            List all internal pages &amp; external profiles\n` +
        `  <span class="t-key">/chat/discord</span>  Copy Discord username (<b>itsadit</b>) to clipboard\n` +
        `  <span class="t-key">/chat/email</span>    Open Gmail Compose addressed to <b>${emailAddr}</b>\n` +
        `  <span class="t-key">/clear</span>         Clear terminal output`
      );
    } else if (norm === 'ls') {
      printLine(
        `<span class="t-accent">Pages &amp; Pitches :</span> home, cv, unreal, unity\n` +
        `<span class="t-accent">Tools &amp; Games   :</span> fluxprime, andalas, triple-shift, neo-strife, indekos,\n` +
        `                  fish-and-fish, dgreek-cook, carnifall, duck, criminal\n` +
        `<span class="t-accent">Social &amp; Links  :</span> github, itchio (itch.io), linkedin, email, discord`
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
      printLine(`<span class="t-accent">[ERR]</span> Unknown command: "${cmd}". Type <span class="t-key">/help</span> for available commands.`);
    }
  };

  terminal.addEventListener('click', (e) => {
    if (e.target !== toggleBtn && e.target.tagName !== 'A' && !terminal.classList.contains('minimized')) {
      input.focus();
    }
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      runCliCmd(input.value);
      input.value = '';
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const val = input.value.toLowerCase();
      if (!val) return;
      const prefixed = val.startsWith('/') ? val : '/' + val;
      const match = allCommands.find(c => c.startsWith(prefixed));
      if (match) input.value = val.startsWith('/') ? match : match.slice(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (histIdx > 0) input.value = history[--histIdx];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx < history.length - 1) input.value = history[++histIdx];
      else { histIdx = history.length; input.value = ''; }
    }
  });
});
