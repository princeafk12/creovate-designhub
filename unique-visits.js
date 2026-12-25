// Count each browser once per Lagos calendar day, without using names or IP addresses.
(() => {
  try {
    const day = new Date(Date.now() + 3600000).toISOString().slice(0, 10);
    const key = 'creovate-daily-visit';
    let visit = JSON.parse(localStorage.getItem(key) || 'null');
    if (!visit || visit.day !== day || !visit.id) {
      visit = {day, id: crypto.randomUUID(), sent: false};
      localStorage.setItem(key, JSON.stringify(visit));
    }
    if (visit.sent) return;
    fetch('/api/visit', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify({visitorId: visit.id}),
      keepalive: true,
      credentials: 'omit'
    }).then(response => {
      if (!response.ok) return;
      const current = JSON.parse(localStorage.getItem(key) || 'null');
      if (current?.id === visit.id) {
        current.sent = true;
        localStorage.setItem(key, JSON.stringify(current));
      }
    }).catch(() => {});
  } catch {
    // If browser storage is unavailable, skip counting to avoid repeated visits.
  }
})();
