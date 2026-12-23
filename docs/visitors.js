// Only the hosted pages load this file. Bookmarks and search terms stay on the device.
(() => {
  const output = document.getElementById('visitors');
  const key = 'jobwatch.presence.v1';
  const site = 671;
  const endpoint = 'wss://usessps.com/ws?site-id=' + site;
  const format = new Intl.NumberFormat('en-IN');
  const channel = navigator.locks && window.BroadcastChannel ? new BroadcastChannel(key) : null;
  let session;
  let latest; // Only the tab that holds the lock answers other tabs.
  const offline = 'Visitor counts temporarily unavailable';

  function browserId() {
    let id = localStorage.getItem(key);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(key, id);
    }
    return id;
  }

  function show(message) {
    output.textContent = message;
    output.hidden = false;
  }

  function publish(message) {
    latest = message;
    show(message);
    channel?.postMessage({ message });
  }

  if (channel) channel.onmessage = ({ data }) => {
    if (data?.request && latest) channel.postMessage({ message: latest });
    if (typeof data?.message === 'string') show(data.message);
  };

  // Release the lock and socket as soon as the page is hidden or navigated away from.
  // Other visible windows queue for the lock and receive updates over the channel.
  function lead(signal) {
    if (signal.aborted) return;
    const id = browserId();
    return new Promise(resolve => {
      let socket, retry, deadline, keepAlive, refresh;
      let backoff = 1000;
      function clearSocketTimers() {
        clearTimeout(deadline);
        clearInterval(keepAlive);
        clearTimeout(refresh);
      }
      function connect() {
        let renew = false;
        socket = new WebSocket(endpoint + '&visitor-id=' + encodeURIComponent(id));
        deadline = setTimeout(() => socket.close(), 12000);
        socket.onopen = () => {
          if (signal.aborted) return;
          // Idle connections may close before the service sends updated counts.
          keepAlive = setInterval(() => {
            if (socket.readyState === WebSocket.OPEN) socket.send('ping');
          }, 15000);
          // The service returns a fresh snapshot on connect. Stagger refreshes across viewers.
          refresh = setTimeout(() => { renew = true; socket.close(); }, 35000 + Math.random() * 15000);
        };
        socket.onmessage = ({ data }) => {
          let stats;
          try { stats = JSON.parse(data); } catch { return; }
          if (signal.aborted || stats?.siteId !== site ||
              ![stats.live, stats.uniqueVisitors].every(n => Number.isSafeInteger(n) && n >= 0)) return;
          clearTimeout(deadline);
          backoff = 1000;
          const total = format.format(stats.uniqueVisitors);
          publish(total + (stats.uniqueVisitors === 1 ? ' visitor' : ' visitors') + ' since Dec 23, 2026 · ' +
            format.format(stats.live) + ' viewing now');
        };
        socket.onclose = () => {
          clearSocketTimers();
          if (signal.aborted) return;
          if (renew) return connect();
          publish(offline);
          retry = setTimeout(connect, backoff + Math.random() * 500);
          backoff = Math.min(backoff * 2, 60000);
        };
      }
      signal.addEventListener('abort', () => {
        clearTimeout(retry);
        clearSocketTimers();
        socket?.close();
        latest = undefined;
        resolve();
      }, { once: true });
      connect();
    });
  }

  function stop() {
    session?.abort();
    session = undefined;
  }

  function start() {
    if (document.visibilityState !== 'visible') return stop();
    if (session) return;
    session = new AbortController();
    const { signal } = session;
    show('Connecting visitor counter…');
    channel?.postMessage({ request: true });
    const run = channel ? navigator.locks.request(key, { signal }, () => lead(signal)) :
      Promise.resolve().then(() => lead(signal));
    run.catch(() => { if (!signal.aborted) show(offline); });
  }

  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', start);
  document.addEventListener('visibilitychange', start);
  start();
})();
