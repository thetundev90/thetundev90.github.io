// Pulse Chain rules, copied from the game (site/engine.js) for the board on the home page.
//
// A board is {w, h, kind[], val[], dir[]}.
//   kind  0 empty, 1 puffer (tap it), 2 clam (cannot be tapped, only spines open it), 3 urchin (its spines hit its whole row and column)
//   val   taps or hits left before it bursts
//   dir   where a puffer's spines point: 1 up, 2 right, 4 down, 8 left, added together
// When a puffer bursts, each spine flies until it hits the first piece in its way and takes 1 off that piece.
(function (root) {
  const STEPS = [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]];

  // For each cell: the lines of cells its spines travel along.
  function linesOf(b) {
    return b.kind.map((k, i) => {
      if (k !== 1 && k !== 3) return [];
      const out = [];
      for (const [bit, dx, dy] of STEPS) {
        if (k === 1 && !(b.dir[i] & bit)) continue;
        const line = [];
        for (let x = i % b.w + dx, y = ((i / b.w) | 0) + dy; x >= 0 && y >= 0 && x < b.w && y < b.h; x += dx, y += dy) line.push(y * b.w + x);
        out.push(line);
      }
      return out;
    });
  }

  // Every piece in `popped` has just burst (value 0). Returns {next, shots}: who bursts next, and each spine's flight.
  function wave(kind, val, lines, popped) {
    const next = [], shots = [], alive = i => val[i] > 0;
    const targets = [];
    for (const p of popped) for (const line of lines[p]) {
      if (kind[p] === 3) { for (const t of line) if (alive(t)) targets.push(t); shots.push([p, line[line.length - 1] ?? p, true]); }
      else { const t = line.find(alive); if (t !== undefined) targets.push(t); shots.push([p, t ?? line[line.length - 1] ?? p, t !== undefined]); }
    }
    for (const t of targets) if (val[t] > 0 && --val[t] === 0) next.push(t);
    return { next, shots };
  }

  const api = { linesOf, wave };
  if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(globalThis);
