// First-party visit beacon for the HedgePick Ops Dashboard (/admin).
// Sends a raw hit on load, then upgrades it to a "real visitor" only after
// 10 seconds of visible time or a genuine click, tap or keypress.
(function () {
  if (window.__hpTracked) return;
  window.__hpTracked = true;
  if (location.pathname.indexOf('/admin') === 0) return;
  var wd = !!(navigator && navigator.webdriver);
  var sid = '';
  try {
    sid = sessionStorage.getItem('hp_sid') || '';
    if (!sid) {
      sid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      sessionStorage.setItem('hp_sid', sid);
    }
  } catch (_) {}
  var q = new URLSearchParams(location.search || '');
  function send(engaged) {
    var payload = JSON.stringify({
      path: location.pathname || '/',
      ref: document.referrer || '',
      utm_source: q.get('utm_source') || '',
      utm_medium: q.get('utm_medium') || '',
      utm_campaign: q.get('utm_campaign') || '',
      sid: sid,
      engaged: !!engaged,
      wd: wd
    });
    try {
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true
      }).catch(function () {});
    } catch (_) {}
  }
  send(false);
  if (wd) return;

  var done = false, visibleMs = 0, last = Date.now(), timer = null;
  function engage() {
    if (done) return;
    done = true;
    if (timer) clearInterval(timer);
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
      document.removeEventListener(ev, onAct, true);
    });
    send(true);
  }
  function onAct(e) { if (e && e.isTrusted === false) return; engage(); }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, onAct, { capture: true, passive: true });
  });
  timer = setInterval(function () {
    var now = Date.now();
    if (document.visibilityState === 'visible') visibleMs += now - last;
    last = now;
    if (visibleMs >= 10000) engage();
  }, 1000);
})();
