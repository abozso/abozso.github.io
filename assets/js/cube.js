// Browser simulation of an 8x8x8 LED cube. Not the firmware of the real one.
{
  const N = 8, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PATTERNS = [
    ['Wave', (x, y, z, t) => Math.abs(z - (3.5 + 3.2 * Math.sin(t * 2.2 + Math.hypot(x - 3.5, y - 3.5) * .85))) < .7],
    ['Rain', (x, y, z, t) => { const s = (x * 7 + y * 13 + x * y * 5) % 17; return s < 8 && Math.floor(t * 7 + s * 3) % 12 === 7 - z; }],
    ['Layers', (x, y, z, t) => { const p = Math.floor(t * 8) % 24, k = p % 8; return p < 8 ? z === k : p < 16 ? x === k : y === k; }],
    ['Shell', (x, y, z, t) => { const r = 1 + Math.floor(t * 5) % 4, d = Math.max(Math.abs(x - 3.5), Math.abs(y - 3.5), Math.abs(z - 3.5)); return Math.abs(d - (r - .5)) < .1; }],
  ];
  for (const box of document.querySelectorAll('[data-cube]')) {
    const c = box.querySelector('canvas'), ctx = c.getContext('2d'), btn = box.querySelector('button'), name = box.querySelector('[data-name]');
    let p = 0, seen = false, raf = 0, t = 1.1, last = 0;
    const draw = () => {
      const w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
      if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.fillStyle = '#121314'; ctx.fillRect(0, 0, w, h);
      const a = .62 + t * .13, sa = Math.sin(a), ca = Math.cos(a), sc = Math.min(w, h * 1.05) / 14.5, pts = [];
      for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
        const X = x - 3.5, Y = y - 3.5, rx = X * ca - Y * sa, ry = X * sa + Y * ca, k = 1 / (1 - ry * .035);
        pts.push([w / 2 + rx * sc * k, h / 2 - (z - 3.5) * sc * .93 * k + ry * sc * .34, ry, k, PATTERNS[p][1](x, y, z, t)]);
      }
      pts.sort((m, n) => m[2] - n[2]);
      for (const [X, Y, , k, on] of pts) {
        const r = sc * .15 * k;
        if (on) { ctx.fillStyle = 'rgba(52,220,120,.16)'; ctx.beginPath(); ctx.arc(X, Y, r * 3.4, 0, 7); ctx.fill(); }
        ctx.fillStyle = on ? '#8dffb9' : '#2c4a3a'; ctx.beginPath(); ctx.arc(X, Y, on ? r * 1.35 : r, 0, 7); ctx.fill();
      }
    };
    const loop = now => { t += Math.min(.05, (now - last) / 1000 || 0); last = now; draw(); raf = seen && !still ? requestAnimationFrame(loop) : 0; };
    const vis = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen && !raf) raf = requestAnimationFrame(loop); });
    vis.observe(c);
    const ro = new ResizeObserver(draw); ro.observe(c);
    btn.addEventListener('click', () => { p = (p + 1) % PATTERNS.length; name.textContent = PATTERNS[p][0]; draw(); });
    name.textContent = PATTERNS[0][0]; draw();
  }
}
