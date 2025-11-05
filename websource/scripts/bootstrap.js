(function initWebApp() {
  const statusEl = document.getElementById('status');
  const logEl = document.getElementById('log');
  const launchButton = document.getElementById('launch-button');
  const statusPanel = document.getElementById('status-panel');
  const canvas = document.getElementById('game-canvas');

  const logMessages = [];
  const MAX_LOG_LINES = 50;

  function setStatus(text) {
    if (statusEl) {
      statusEl.textContent = text;
    }
  }

  function appendLog(text, isError = false) {
    if (!logEl || !text) {
      return;
    }

    const entry = document.createElement('div');
    entry.textContent = text;
    if (isError) {
      entry.classList.add('error');
    }

    logEl.appendChild(entry);
    logMessages.push(entry);

    while (logMessages.length > MAX_LOG_LINES) {
      const first = logMessages.shift();
      if (first && first.parentNode) {
        first.parentNode.removeChild(first);
      }
    }

    logEl.scrollTop = logEl.scrollHeight;
  }

  function showGame() {
    document.body.classList.add('game-active');
    if (statusPanel) {
      statusPanel.classList.add('hidden');
    }
    canvas.focus({ preventScroll: true });
  }

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (typeof Module !== 'undefined' && Module.ccall) {
      Module.ccall('resize_from_js', null, ['number', 'number'], [canvas.width, canvas.height]);
    }
  }

  function injectRuntimeScript() {
    const script = document.createElement('script');
    script.src = 'build/reminecraftpe.js';
    script.async = true;
    script.onerror = () => {
      setStatus('Failed to load reminecraftpe.js. Check the console for details.');
      if (launchButton) {
        launchButton.disabled = false;
      }
    };

    script.onload = () => {
      setStatus('Runtime downloaded, starting…');
    };

    document.body.appendChild(script);
  }

  window.Module = {
    arguments: [String(window.innerWidth), String(window.innerHeight)],
    canvas,
    locateFile(path) {
      return `build/${path}`;
    },
    preRun: [function () {
      const urlParams = new URLSearchParams(window.location.search);
      const env = (this.ENV = this.ENV || {});
      env.MCPE_INPUT_MODE = urlParams.get('inputMode');
    }],
    print: (text) => appendLog(text, false),
    printErr: (text) => appendLog(text, true),
    setStatus: (text) => setStatus(text),
    monitorRunDependencies(left) {
      const statusMessage = left > 0 ? `Preparing runtime… (${left} files remaining)` : 'All files downloaded.';
      setStatus(statusMessage);
    },
    onRuntimeInitialized() {
      setStatus('Initialising game…');
      showGame();
      resizeCanvas();
    },
  };

  window.addEventListener('resize', resizeCanvas);

  if (launchButton) {
    launchButton.addEventListener('click', () => {
      launchButton.disabled = true;
      setStatus('Fetching WebAssembly build…');
      injectRuntimeScript();
    });
  }
})();
