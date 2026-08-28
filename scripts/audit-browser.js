/* Audit cepat di browser: gulir horizontal, jumlah baris heading, gambar rusak.
   Tempel isi file ini ke konsol devtools pada tiap halaman dan tiap lebar layar
   yang mau diperiksa (375, 768, 1440). Hasil yang benar adalah nol offender dan
   maxHeadingLines tidak lebih dari 3. */
(() => {
  const L = (el) => {
    const cs = getComputedStyle(el);
    let lh = parseFloat(cs.lineHeight);
    if (!lh || Number.isNaN(lh)) lh = parseFloat(cs.fontSize) * 1.2;
    return Math.max(1, Math.round(el.getBoundingClientRect().height / lh));
  };
  const vw = document.documentElement.clientWidth;
  const offenders = [];
  document.querySelectorAll("body *").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    if (getComputedStyle(el).position === "fixed") return;
    if (r.right > vw + 1 || r.left < -1) {
      let clipped = false;
      let p = el.parentElement;
      while (p) {
        if (["hidden", "clip", "auto", "scroll"].includes(getComputedStyle(p).overflowX)) {
          clipped = true;
          break;
        }
        p = p.parentElement;
      }
      if (!clipped) {
        offenders.push({
          tag: el.tagName.toLowerCase(),
          cls: (el.getAttribute("class") || "").slice(0, 60),
          left: Math.round(r.left),
          right: Math.round(r.right),
        });
      }
    }
  });
  const headings = [...document.querySelectorAll("h1,h2,h3")].map((h) => ({
    tag: h.tagName,
    lines: L(h),
    text: (h.getAttribute("aria-label") || h.innerText).replace(/\s+/g, " ").slice(0, 44),
  }));
  return {
    path: location.pathname,
    vw,
    hScroll: document.documentElement.scrollWidth > vw + 1,
    offenders,
    maxHeadingLines: Math.max(...headings.map((h) => h.lines)),
    over3: headings.filter((h) => h.lines > 3),
    brokenImgs: [...document.querySelectorAll("img")]
      .filter((i) => i.complete && i.naturalWidth === 0)
      .map((i) => i.currentSrc || i.src),
  };
})();
