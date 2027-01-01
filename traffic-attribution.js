/* Yuwang Matrix — AI search referral attribution (no external tracker, no PII). */
(function () {
  var SOURCES = [
    ['chatgpt.com', 'chatgpt'],
    ['perplexity.ai', 'perplexity'],
    ['copilot.microsoft.com', 'copilot'],
    ['claude.ai', 'claude'],
    ['gemini.google.com', 'gemini'],
    ['you.com', 'you']
  ];
  function detect(referrer, utm) {
    var s = ((referrer || '') + ' ' + (utm || '')).toLowerCase();
    for (var i = 0; i < SOURCES.length; i++) {
      if (s.indexOf(SOURCES[i][0]) !== -1) return SOURCES[i][1];
    }
    return utm ? utm.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40) : '';
  }
  try {
    var params = new URLSearchParams(window.location.search);
    var utm = params.get('utm_source') || '';
    var src = detect(document.referrer, utm);
    if (src) {
      document.documentElement.dataset.aiSource = src;
      try { sessionStorage.setItem('yuwang-ai-source', src); } catch (e) {}
      window.dispatchEvent(new CustomEvent('yuwang:ai-referral', { detail: { source: src, path: window.location.pathname } }));
    }
  } catch (e) {}
})();
