// Steps through the V2 control table from the project report.
{
  const R = 'r', RY = 'ry', G = 'g', Y = 'y', B = 'b', _ = '';
  const rows = {
    'A':           [R,R,R,R, RY,G,Y,R, R,R,R,R, R,R,R,R],
    'B':           [RY,G,Y,R, R,R,R,R, R,R,R,R, R,R,R,R],
    'B auxiliary': [_,G,_,_, _,_,_,_, _,_,_,_, _,G,_,_],
    'C':           [R,R,R,R, R,R,R,R, RY,G,Y,R, R,R,R,R],
    'D':           [RY,G,Y,R, R,R,R,R, R,R,R,R, R,R,R,R],
    'E':           [R,R,R,R, R,R,R,R, R,R,R,R, RY,G,Y,R],
    'E auxiliary': [_,_,_,_, _,G,_,_, _,G,_,_, _,G,_,_],
    'Pedestrian 1':[R,G,B,R, R,R,R,R, R,R,R,R, R,R,R,R],
    'Pedestrian 2':[R,R,R,R, R,R,R,R, R,G,B,R, R,R,R,R],
  };
  const word = { r: 'red', ry: 'red and yellow', g: 'green', y: 'yellow', b: 'blinking green', '': 'off' };
  const blockedByTrain = ['B', 'E', 'E auxiliary'];
  const hold = i => [1000, 5000, 2000, 1000][i % 4];
  const root = document.querySelector('[data-traffic]');
  const body = root.querySelector('tbody'), out = root.querySelector('output');
  body.innerHTML = Object.entries(rows).map(([n, v]) => `<tr><th scope="row">${n}</th>${v.map(s => `<td><span class="${s || 'off'}">${word[s]}</span></td>`).join('')}</tr>`).join('');
  const st = { i: 0, train: false, by: 0, want: null, night: false, wantNight: null };
  const show = () => {
    [...body.rows].forEach(r => {
      const off = st.train && blockedByTrain.includes(r.cells[0].textContent);
      r.classList.toggle('blocked', off);
      [...r.cells].forEach((c, k) => c.classList.toggle('now', !st.night && k === st.i + 1));
    });
    root.classList.toggle('train', st.train); root.classList.toggle('night', st.night);
    const wait = st.want !== null || st.wantNight !== null ? ' Change requested, waiting for all red.' : '';
    out.textContent = (st.night ? 'Night mode: every yellow pulses.' : `Step ${st.i + 1} of ${st.train ? 12 : 16}.`) +
      (st.train ? ' Train passing: B, E and E auxiliary are blocked.' : '') + wait;
    root.querySelector('[data-night]').setAttribute('aria-pressed', st.wantNight ?? st.night);
  };
  const apply = () => { if (st.want !== null) { st.train = st.want; st.want = null; } if (st.wantNight !== null) { st.night = st.wantNight; st.wantNight = null; if (!st.night) st.i = 0; } };
  const tick = () => {
    if (st.night) { apply(); show(); return setTimeout(tick, 500); }
    if (st.i % 4 === 3) apply();
    if (!st.night) st.i = st.i + 1 >= (st.train ? 12 : 16) ? 0 : st.i + 1;
    show(); setTimeout(tick, st.night ? 500 : hold(st.i));
  };
  root.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => {
    const g = +b.dataset.g, active = st.want ?? st.train;
    if (!active) { st.by = g; st.want = true; } else if (g !== st.by) st.want = false;
    show();
  }));
  root.querySelector('[data-night]').addEventListener('click', () => { st.wantNight = !(st.wantNight ?? st.night); show(); });
  show(); setTimeout(tick, hold(0));
}
