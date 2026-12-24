// Playable circuit drawn in the visual language of the kit modules.
{
  const GATES = {
    AND:  { f: (a, b) => a && b,    how: 'Two normally-open switches in series' },
    OR:   { f: (a, b) => a || b,    how: 'Two normally-open switches in parallel' },
    NAND: { f: (a, b) => !(a && b), how: 'Two normally-closed switches in parallel' },
    NOR:  { f: (a, b) => !(a || b), how: 'Two normally-closed switches in series' },
  };
  const line = d => `<path d="${d}" fill="none" stroke="#fff" stroke-width="4.2" stroke-linejoin="miter"/>`;
  const tile = (x, y, w = 1, h = 1) =>
    `<rect x="${x * 100 + .8}" y="${y * 100 + .8}" width="${w * 100 - 1.6}" height="${h * 100 - 1.6}" rx="2.5" fill="#1c1d1f" stroke="#37393d"/>`;
  const body = {
    AND: 'M174 235h7a15 15 0 0 1 0 30h-7z',
    OR: 'M171 235c12 0 21 5 25 15c-4 10-13 15-25 15c5-9 5-21 0-30z',
  };
  const symbol = g => {
    const base = g.includes('AND') ? 'AND' : 'OR', inv = g[0] === 'N';
    return `<g transform="${inv ? 'translate(-4 0)' : ''}"><path d="${body[base]}" fill="#1c1d1f" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></g>` +
      (inv ? '<circle cx="195.5" cy="250" r="3" fill="#1c1d1f" stroke="#fff" stroke-width="2.4"/>' : '');
  };
  const toggle = (id, y, on) => `<g role="switch" tabindex="0" aria-checked="${on}" aria-label="Input ${id}" data-in="${id}">
      <rect class="hit" x="102" y="${y < 250 ? 196 : 251}" width="96" height="${y < 250 ? 53 : 55}" rx="3" fill="transparent"/>
      <text x="125.5" y="${y < 250 ? 214 : 295}">0</text><text x="159" y="${y < 250 ? 214 : 295}">1</text>
      <path d="M${142 - 10} ${y}l5-8.7h10l5 8.7l-5 8.7h-10z" fill="#c9ccd0"/><circle cx="142" cy="${y}" r="5.5" fill="#77797d"/>
      <g class="lever" style="transform-origin:142px ${y}px"><path d="M142 ${y}h15" stroke="#f3f4f5" stroke-width="6" stroke-linecap="round"/></g></g>`;

  for (const el of document.querySelectorAll('[data-kit]')) {
    const s = { gate: 'AND', a: true, b: true };
    el.innerHTML = `<svg viewBox="-6 -6 412 312" role="group" aria-label="Working circuit: battery, blue LED and a logic gate with two switches">
      <defs><radialGradient id="g"><stop offset="0" stop-color="#5c8dff" stop-opacity=".95"/><stop offset=".35" stop-color="#2f63ff" stop-opacity=".45"/><stop offset="1" stop-color="#2f63ff" stop-opacity="0"/></radialGradient></defs>
      ${tile(0, 0)}${tile(1, 0, 2)}${tile(3, 0)}${tile(0, 1)}${tile(3, 1)}${tile(0, 2)}${tile(1, 2)}${tile(2, 2)}${tile(3, 2)}
      ${line('M50 100V50H178')}${line('M222 50H350V250H200')}${line('M50 200V250H100')}
      ${line('M50 100V128')}${line('M50 172V200')}
      <g fill="#fff"><rect x="178" y="18" width="4.5" height="64"/><rect x="190" y="32" width="9" height="36"/><rect x="206" y="18" width="4.5" height="64"/><rect x="217" y="32" width="9" height="36"/></g>
      <path d="M150 24h14M157 17v14" stroke="#ff4b4b" stroke-width="4"/><path d="M238 24h14" stroke="#4f9bff" stroke-width="4"/>
      <path d="M29 130H71L50 170z" fill="none" stroke="#fff" stroke-width="4.2"/><path d="M28 171H72" stroke="#fff" stroke-width="4.2"/>
      <g stroke="#fff" stroke-width="3" fill="none"><path d="M76 138l13-9m-7-1.5l7.5 1-1.5 7.5"/><path d="M79 152l13-9m-7-1.5l7.5 1-1.5 7.5"/></g>
      <circle cx="50" cy="144" r="7.5" fill="#3d4d78"/>
      <circle class="glow" cx="50" cy="144" r="62" fill="url(#g)"/><circle class="die" cx="50" cy="144" r="7.5" fill="#dfe9ff"/>
      ${line('M100 250H107L130 218')}${line('M107 250L130 282')}${line('M154 218H166V243H174')}${line('M154 282H166V257H174')}${line('M190 250H200')}
      <g class="sym"></g><g fill="#fff" font-family="Archivo,sans-serif" font-size="10" font-weight="600" text-anchor="middle">
        <text class="nm" x="139" y="255.5" font-size="14.5"></text>${toggle('A', 218, true)}${toggle('B', 282, true)}</g></svg>
      <p class="say" aria-live="polite"></p>`;
    const q = c => el.querySelector(c);
    const table = document.querySelector('[data-truth]'), how = document.querySelector('[data-how]');
    const draw = () => {
      const g = GATES[s.gate], y = g.f(s.a, s.b);
      q('.sym').innerHTML = symbol(s.gate); q('.nm').textContent = s.gate;
      for (const [k, v] of [['A', s.a], ['B', s.b]]) {
        const t = q(`[data-in=${k}]`); t.setAttribute('aria-checked', v);
        t.querySelector('.lever').style.transform = v ? 'none' : 'rotate(180deg)';
      }
      q('.glow').style.opacity = q('.die').style.opacity = y ? 1 : 0;
      q('.say').innerHTML = `<b>${y ? 'LED on' : 'LED off'}</b>${y ? 'Flip a switch.' : 'The loop is open.'}`;
      if (how) how.textContent = g.how + '.';
      if (table) table.innerHTML = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) =>
        `<tr${a == s.a && b == s.b ? ' class="now"' : ''}><td>${a}</td><td>${b}</td><td>${+g.f(a, b)}</td></tr>`).join('');
      for (const b of document.querySelectorAll('[data-gate]')) b.setAttribute('aria-pressed', b.dataset.gate === s.gate);
    };
    const flip = t => { const k = t.dataset.in.toLowerCase(); s[k] = !s[k]; draw(); };
    for (const t of el.querySelectorAll('[role=switch]')) {
      t.addEventListener('click', () => flip(t));
      t.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(t); } });
    }
    for (const b of document.querySelectorAll('[data-gate]')) b.addEventListener('click', () => { s.gate = b.dataset.gate; draw(); });
    draw();
  }
}
