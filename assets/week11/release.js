// Keep the standalone pages in sync with the release date in content/weeks/11.md.
(() => {
  const script = document.currentScript;
  const parameters = new URLSearchParams(location.search);
  if (script.dataset.deck && parameters.get('deck') !== script.dataset.deck) return;
  if (parameters.has('p') || parameters.has('planning')) {
    document.addEventListener('DOMContentLoaded', () => {
      document.querySelectorAll('a[data-keep-preview]').forEach(link => {
        const url = new URL(link.href);
        url.searchParams.set('p', '');
        link.href = url;
      });
    });
    return;
  }
  if (Date.now() >= Date.parse('2026-12-10T14:46:00+09:00')) return;
  document.documentElement.hidden = true;
  location.replace(new URL('../../agenda.html#week-11', script.src));
})();
