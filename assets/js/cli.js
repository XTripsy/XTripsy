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

  // 4. Floating Interactive CLI Shell
  const scheme = 'https';
  const origin = scheme + ':' + '/' + '/';
  const emailAddr = ['epoch.aditya.flux', 'gmail.com'].join('@');
  const gmailUrl = origin + '[mail.google.com/mail/?view=cm&fs=1&to=](https://mail.google.com/mail/?view=cm&fs=1&to=)' + encodeURIComponent(emailAddr);

  const input = document.getElementById('cli-input');
  const output = document.getElementById('cli-output');
  const terminal = document.getElementById('cli-terminal');
  const toggleBtn = document.getElementById('cli-toggle-btn');

  if (!input || !terminal) return;

  const internalFiles = {
    'home': '',
    'portfolio': '',
    'cv': 'cv.html',
    'unreal': 'pitches/unreal-systems.html',
    'unreal-systems': 'pitches/unreal-systems.html',
    'unity': 'pitches/unity-indie.html',
    'unity-indie': 'pitches/unity-indie.html',
    'fluxprime': 'tools/fluxPrime.html',
    'flux-prime': 'tools/fluxPrime.html',
    'andalas': 'games/andalas/andalas.html',
    'triple-shift': 'games/triple-shift/tripleshift.html',
    'tripleshift': 'games/triple-shift/tripleshift.html',
    'neo-strife': 'games/neo-strife/neostrife.html',
    'neostrife': 'games/neo-strife/neostrife.html',
    'indekos': 'games/indekos/indekos.html',
    'fish-and-fish': 'games/fish-and-fish/fish-and-fish.html',
    'dgreek-cook': 'games/dgreek-cook/dgreekcook.html',
    'carnifall': 'games/carnifall/carnifall.html',
    'duck': 'games/duck/duck.html',
    'criminal': 'games/criminal/criminal.html'
  };

  const externalLinks = {
    'github': origin + 'https://github.com/XTripsy',
    'gh': origin + 'https://github.com/XTripsy',
    'itch': origin + 'aditya-muhammad-ifanrus.itch.io/',
    'itch.io': origin + 'aditya-muhammad-ifanrus.itch.io/',
    'itchio': origin + 'aditya-muhammad-ifanrus.itch.io/',
    'linkedin': origin + 'https://www.linkedin.com/in/aditya-muhammad-ifanrus-a55948332',
    'li': origin + 'https://www.linkedin.com/in/aditya-muhammad-ifanrus-a55948332',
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

  function setMinimized(min) {
    terminal.classList.toggle('minimized', min);
    toggleBtn.textContent = min ? '+' : '_';
    sessionStorage.setItem('cli_minimized', min ? '1' : '0');
    if (!min) input.focus();
  }

  if (sessionStorage.getItem('cli_minimized') === '1') {
    setMinimized(true);
  }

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
  }

  function openExternal(rawUrl) {
    const cleanUrl = rawUrl.replace(/^\[([^\]]+)\]\(([^)]+)\)$/, '$2').trim();
    const win = window.open(cleanUrl, '_blank', 'noopener,noreferrer');
    if (!win) {
      const a = document.createElement('a');
      a.href = cleanUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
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

  function openGmail() {
    const div = document.createElement('div');
    div.innerHTML = `<span class="t-user">[OK]</span> Opening Gmail Compose: <a href="https://mail.google.com/mail/?view=cm&fs=1&to=epoch.aditya.flux@gmail.com" target="_blank">epoch.aditya.flux@gmail.com</a>`;
    output.appendChild(div);
    output.scrollTop = output.scrollHeight;
    div.querySelector('a').click();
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
      const url = externalLinks[target];
      printLine(`<span class="t-user">[EXTERNAL]</span> Opening <a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>...`);
      openExternal(url);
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
    printLine(`<span class="t-key">$ ${cmd.replace(/</g, '&lt;')}</span>`);

    // Normalize leading/trailing slashes so "/chat/email" and "chat/email" both work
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
    if (e.target !== toggleBtn && !terminal.classList.contains('minimized')) {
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
