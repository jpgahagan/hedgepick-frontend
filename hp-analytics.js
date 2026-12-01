// Lightweight first-party site-visit beacon for HedgePick Ops Dashboard (/admin)
(function () {
  if (window.__hpTracked) return;
  window.__hpTracked = true;
  if (location.pathname.indexOf('/admin') === 0) return;
  var sid = '';
  try {
    sid = sessionStorage.getItem('hp_sid') || '';
    if (!sid) {
      sid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      sessionStorage.setItem('hp_sid', sid);
    }
  } catch (_) {}
  var q = new URLSearchParams(location.search || '');
  var payload = JSON.stringify({
    path: location.pathname || '/',
    ref: document.referrer || '',
    utm_source: q.get('utm_source') || '',
    utm_medium: q.get('utm_medium') || '',
    utm_campaign: q.get('utm_campaign') || '',
    sid: sid
  });
  try {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true
    }).catch(function () {});
  } catch (_) {}
})();
