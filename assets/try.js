// The playable Pulse Chain boards on the home page. The rules are in engine.js.
{
  const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const BOARDS = [ // the first three levels of the game: kinds, values, spine directions (hex), taps allowed
    { w: 3, h: 3, k: '000010110', v: '000020120', d: '0000c0b10', limit: 6 },
    { w: 3, h: 3, k: '111100000', v: '221200000', d: 'e61200000', limit: 5 },
    { w: 3, h: 3, k: '111010000', v: '221010000', d: '9aa080000', limit: 4 }];
  const FILL = ['', '#ff6f5e', '#ffa040', '#ffd548'], TURN = { 1: 0, 2: 90, 4: 180, 8: 270 };
  let n = 0, b, lines, left, busy, round = 0;

  function puffer(v, dir) {
    const r = [0, 36, 33, 30][v];
    const spines = [1, 2, 4, 8].filter(s => dir & s).map(s => `<path d="M38 ${54 - r}L50 2l12 ${52 - r}z" transform="rotate(${TURN[s]} 50 50)" fill="#fffdf6" stroke="#2a1238" stroke-width="2.500" stroke-linejoin="round"/>`).join('');
    const eye = x => `<circle cx="${x}" cy="${50 - r * .56}" r="${r * .23}" fill="#fff"/><circle cx="${x}" cy="${50 - r * .54}" r="${r * .12}" fill="#2a1238"/>`;
    return `<svg viewBox="-4 -4 108 108" aria-hidden="true">${spines}<circle cx="50" cy="50" r="${r}" fill="${FILL[v]}"/><ellipse cx="50" cy="${50 + r * .36}" rx="${r * .68}" ry="${r * .55}" fill="#fff" opacity=".42"/>${eye(50 - r * .42)}${eye(50 + r * .42)}<text x="50" y="${50 + r * .36 + 13}" text-anchor="middle">${v}</text></svg>`;
  }
  const cell = i => $('board').children[i], say = t => { $('status').textContent = t; };
  const taps = () => `Board ${n + 1} of 3. ${left} ${left === 1 ? 'tap' : 'taps'} left.`;

  function paint(i, bump) {
    const v = b.val[i], e = cell(i), dirs = ['up', 'right', 'down', 'left'].filter((_, q) => b.dir[i] & (1 << q)).join(' and ');
    e.innerHTML = v > 0 ? puffer(v, b.dir[i]) : ''; e.disabled = !(v > 0);
    e.setAttribute('aria-label', v > 0 ? `Puffer ${v}, spines ${dirs}` : 'Empty');
    if (bump && v > 0 && !calm) e.firstChild.animate([{ transform: 'scale(.8)' }, { transform: 'scale(1.12)' }, { transform: 'none' }], 170);
  }
  function start() {
    const B = BOARDS[n], hex = s => [...s].map(x => parseInt(x, 16));
    b = { w: B.w, h: B.h, kind: hex(B.k), val: hex(B.v), dir: hex(B.d) }; lines = Engine.linesOf(b); left = B.limit; busy = false; round++;
    $('board').replaceChildren(...b.val.map(() => Object.assign(document.createElement('button'), { type: 'button' })));
    b.val.forEach((_, i) => paint(i)); $('restart').textContent = 'Start this board again'; $('restart').onclick = start; say(taps());
  }
  function shoot(from, to) {
    if (calm || from === to) return;
    const pool = $('board').getBoundingClientRect(), mid = i => { const r = cell(i).getBoundingClientRect(); return [r.left - pool.left + r.width / 2, r.top - pool.top + r.height / 2]; };
    const [x, y] = mid(from), [X, Y] = mid(to), turn = Math.atan2(Y - y, X - x), s = document.createElement('i');
    $('board').parentNode.append(s); s.style.cssText = `left:${x + $('board').offsetLeft}px;top:${y + $('board').offsetTop}px`;
    s.animate([{ transform: `rotate(${turn}rad)` }, { transform: `translate(${X - x}px,${Y - y}px) rotate(${turn}rad)` }], 150).onfinish = () => s.remove();
  }
  async function tap(i) {
    if (busy || left < 1 || !(b.val[i] > 0)) return;
    const mine = round; left--;
    if (--b.val[i] > 0) paint(i, true);
    else {
      busy = true;
      for (let wave = [i]; wave.length;) {
        wave.forEach(p => paint(p));
        const r = Engine.wave(b.kind, b.val, lines, wave);
        r.shots.forEach(s => shoot(s[0], s[1]));
        await wait(calm ? 40 : 150); if (mine !== round) return;
        r.shots.forEach(s => paint(s[1], true)); wave = r.next;
      }
      busy = false;
    }
    if (b.val.every(v => v <= 0)) {
      const last = n === BOARDS.length - 1; n = last ? 0 : n + 1;
      say(last ? 'All three cleared. The game has 40 free levels, and they get much trickier.' : 'Cleared.');
      $('restart').textContent = last ? 'Play them again' : 'Next board'; $('restart').focus({ preventScroll: true });
    } else if (left < 1) { say('Out of taps. A different order will save you some.'); $('restart').focus({ preventScroll: true }); }
    else say(taps());
  }
  $('board').onclick = e => { const c = e.target.closest('button'); if (c) tap([...$('board').children].indexOf(c)); };
  $('restart').hidden = false; start();
}
