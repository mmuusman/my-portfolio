/** The 8-puzzle, ported from Usman's ai-labs-python notebook. 0 is the blank. */
export type Board = readonly number[];
export type Move = "Up" | "Down" | "Left" | "Right";
export type Search = { path: Board[]; moves: Move[]; expanded: number; frontierPeak: number; solvable: boolean };

export const GOAL: Board = [1, 2, 3, 4, 5, 6, 7, 8, 0];
const OFFSETS: Record<Move, number> = { Up: -3, Down: 3, Left: -1, Right: 1 };

export const isGoal = (board: Board) => board.every((tile, i) => tile === GOAL[i]);

export function legalMoves(board: Board): Move[] {
  const blank = board.indexOf(0);
  const row = Math.floor(blank / 3);
  const col = blank % 3;
  return ([["Up", row > 0], ["Down", row < 2], ["Left", col > 0], ["Right", col < 2]] as const).filter(([, legal]) => legal).map(([move]) => move);
}

/** Slides the blank in the given direction. */
export function applyMove(board: Board, move: Move): Board {
  const from = board.indexOf(0);
  const to = from + OFFSETS[move];
  const next = [...board];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

/** The move that slides the tile at `index` into the blank, if it is next to it. */
export const moveForTile = (board: Board, index: number) => legalMoves(board).find((move) => board.indexOf(0) + OFFSETS[move] === index);

/** On a 3 × 3 board, only an even number of inversions can reach the goal. */
export function isSolvable(board: Board) {
  const tiles = board.filter(Boolean);
  let inversions = 0;
  for (let a = 0; a < tiles.length; a++) for (let b = a + 1; b < tiles.length; b++) if (tiles[a] > tiles[b]) inversions++;
  return inversions % 2 === 0;
}

/** Sum of the distances each tile still has to travel. Never overestimates, so A* stays optimal. */
export const manhattan = (board: Board) =>
  board.reduce((sum, tile, i) => (tile === 0 ? sum : sum + Math.abs(Math.floor(i / 3) - Math.floor((tile - 1) / 3)) + Math.abs((i % 3) - ((tile - 1) % 3))), 0);

type Entry = { board: Board; key: string; cost: number };
type Trail = Map<string, { from: string | null; move: Move | null; board: Board }>;

function finish(trail: Trail, goalKey: string, expanded: number, frontierPeak: number): Search {
  const path: Board[] = [];
  const moves: Move[] = [];
  for (let key: string | null = goalKey; key; ) {
    const node: { from: string | null; move: Move | null; board: Board } = trail.get(key)!;
    path.unshift(node.board);
    if (node.move) moves.unshift(node.move);
    key = node.from;
  }
  return { path, moves, expanded, frontierPeak, solvable: true };
}

const unsolvable: Search = { path: [], moves: [], expanded: 0, frontierPeak: 0, solvable: false };

/** Breadth-first search: explores level by level, so the first solution found is a shortest one. */
export function solveBfs(start: Board): Search {
  if (!isSolvable(start)) return unsolvable;
  const startKey = start.join("");
  const trail: Trail = new Map([[startKey, { from: null, move: null, board: start }]]);
  const queue = [{ board: start, key: startKey }];
  let expanded = 0;
  let peak = 1;
  for (let head = 0; head < queue.length; head++) {
    const { board, key } = queue[head];
    if (isGoal(board)) return finish(trail, key, expanded, peak);
    expanded++;
    for (const move of legalMoves(board)) {
      const next = applyMove(board, move);
      const nextKey = next.join("");
      if (trail.has(nextKey)) continue;
      trail.set(nextKey, { from: key, move, board: next });
      queue.push({ board: next, key: nextKey });
    }
    peak = Math.max(peak, queue.length - head - 1);
  }
  return unsolvable;
}

/** A* search: same answer length as BFS, guided by the Manhattan distance to open fewer states. */
export function solveAStar(start: Board): Search {
  if (!isSolvable(start)) return unsolvable;
  const startKey = start.join("");
  const trail: Trail = new Map([[startKey, { from: null, move: null, board: start }]]);
  const best = new Map([[startKey, 0]]);
  // Estimates are small integers, so one bucket per estimate replaces a priority queue.
  const buckets: Entry[][] = [];
  const push = (entry: Entry) => (buckets[entry.cost + manhattan(entry.board)] ??= []).push(entry);
  push({ board: start, key: startKey, cost: 0 });
  let open = 1;
  let peak = 1;
  let expanded = 0;
  for (let f = 0; f < buckets.length; ) {
    const entry = buckets[f]?.pop();
    if (!entry) {
      f++;
      continue;
    }
    open--;
    if (entry.cost > best.get(entry.key)!) continue;
    if (isGoal(entry.board)) return finish(trail, entry.key, expanded, peak);
    expanded++;
    for (const move of legalMoves(entry.board)) {
      const next = applyMove(entry.board, move);
      const key = next.join("");
      const cost = entry.cost + 1;
      if (cost >= (best.get(key) ?? Infinity)) continue;
      best.set(key, cost);
      trail.set(key, { from: entry.key, move, board: next });
      push({ board: next, key, cost });
      open++;
    }
    peak = Math.max(peak, open);
  }
  return unsolvable;
}

/** Walks backwards from the goal, so the result can always be solved. */
export function shuffle(steps: number, random: () => number = Math.random): Board {
  let board = GOAL;
  let previous = "";
  for (let i = 0; i < steps; i++) {
    const options = legalMoves(board).map((move) => applyMove(board, move)).filter((next) => next.join("") !== previous);
    previous = board.join("");
    board = options[Math.floor(random() * options.length)];
  }
  return isGoal(board) ? shuffle(steps + 1, random) : board;
}
