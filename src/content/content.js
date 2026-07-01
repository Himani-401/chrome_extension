/* content.js – Extract page text for summarisation */

(() => {
  const text = document.body?.innerText?.trim() || '';
  return text.slice(0, 50_000);
})();
