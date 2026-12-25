(() => {
  const summary = document.querySelector('#visit-summary');
  if (!summary) return;
  const refresh = async () => {
    summary.textContent = 'Loading page views…';
    try {
      const db = window.CREOVATE_AUTH.client();
      const session = await Promise.race([db.auth.getSession(), new Promise((_, reject) => setTimeout(() => reject(new Error('Please log in again to see page views.')), 12000))]);
      const token = session.data?.session?.access_token;
      if (!token) throw new Error('Please log in again to see page views.');
      const response = await fetch('/api/admin/monitoring?view=visits', {headers:{authorization:'Bearer '+token},cache:'no-store'});
      const body = await response.json();
      if (!response.ok || !body.visits) throw new Error('Page views could not be loaded. Try again later.');
      const n = value => Number(value || 0).toLocaleString('en-NG');
      summary.innerHTML = '<p><strong>Today</strong> · '+n(body.visits.today)+' page views</p><p><strong>Last 7 days</strong> · '+n(body.visits.week)+' page views</p><p><strong>Last 30 days</strong> · '+n(body.visits.month)+' page views</p>';
    } catch (error) { summary.textContent = error.message; }
  };
  document.querySelector('#refresh-visits')?.addEventListener('click', refresh);
  refresh();
})();
