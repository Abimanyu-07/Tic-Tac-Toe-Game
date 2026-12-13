/* Game logic: board rules and the bot. No React in this file. */

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function getWinner(b) {
  for (const [a, c, d] of LINES) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { player: b[a], line: [a, c, d] };
  }
  return null;
}

const emptyCells = (b) => b.map((v, i) => (v ? null : i)).filter((i) => i !== null);

// Returns a cell index where `player` wins immediately, or -1
function findWinningMove(b, player) {
  for (const i of emptyCells(b)) {
    const n = b.slice();
    n[i] = player;
    if (getWinner(n)) return i;
  }
  return -1;
}

// Minimax: bot is "O" (maximiser), human is "X" (minimiser)
function minimax(b, botTurn, depth) {
  const w = getWinner(b);
  if (w) return w.player === "O" ? 10 - depth : depth - 10;
  if (b.every(Boolean)) return 0;
  const scores = emptyCells(b).map((i) => {
    const n = b.slice();
    n[i] = botTurn ? "O" : "X";
    return minimax(n, !botTurn, depth + 1);
  });
  return botTurn ? Math.max(...scores) : Math.min(...scores);
}

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function getBotMove(b, level) {
  const free = emptyCells(b);

  if (level === "easy") return pick(free);

  if (level === "medium") {
    const win = findWinningMove(b, "O");
    if (win !== -1) return win;
    const block = findWinningMove(b, "X");
    if (block !== -1) return block;
    if (b[4] === null) return 4;
    return pick(free);
  }

  // hard: perfect play (cannot be beaten)
  let best = -Infinity;
  let moves = [];
  for (const i of free) {
    const n = b.slice();
    n[i] = "O";
    const score = minimax(n, false, 1);
    if (score > best) { best = score; moves = [i]; }
    else if (score === best) moves.push(i);
  }
  return pick(moves);
}
