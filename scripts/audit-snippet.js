// Dijalankan di browser lewat devtools untuk memeriksa gulir horizontal,
// jumlah baris heading, dan gambar yang gagal dimuat.
window.__audit = () => {
  const vw = document.documentElement.clientWidth;
  const offenders = [];
  document.querySelectorAll('body *').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed') return;
    if (r.right > vw + 1 || r.left < -1) {
      offenders.push({
        tag: el.tagName.toLowerCase(),
        cls: (el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || '').toString().slice(0, 70),
        left: Math.round(r.left),
        right: Math.round(r.right),
      });
    }
  });
  const headings = [...document.querySelectorAll('h1,h2,h3')].map((h) => ({
    tag: h.tagName,
    lines: h.getClientRects().length,
    text: (h.getAttribute('aria-label') || h.innerText).slice(0, 46),
  }));
  const brokenImgs = [...document.querySelectorAll('img')]
    .filter((i) => i.complete && i.naturalWidth === 0)
    .map((i) => i.currentSrc || i.src);
  return {
    vw,
    docScrollW: document.documentElement.scrollWidth,
    hasHorizontalScroll: document.documentElement.scrollWidth > vw + 1,
    offenders: offenders.slice(0, 12),
    offenderCount: offenders.length,
    maxHeadingLines: headings.reduce((m, h) => Math.max(m, h.lines), 0),
    headingsOver: headings.filter((h) => h.lines > 3),
    brokenImgs,
  };
};
