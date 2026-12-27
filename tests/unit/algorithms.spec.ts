import { expect, test } from "@playwright/test";
import { describe as explain, linked, presets, review, toggleLink, togglePart } from "@/lib/algorithms/builder";
import { createNetwork, dataset, evaluate, trainEpoch, type DatasetId } from "@/lib/algorithms/mlp";
import { applyMove, GOAL, isGoal, isSolvable, legalMoves, shuffle, solveAStar, solveBfs } from "@/lib/algorithms/puzzle";
import { defaultRequest, simulateRequest } from "@/lib/algorithms/request";
import { initialVacuum, stepVacuum, type AgentKind } from "@/lib/algorithms/vacuum";
import { seededRandom } from "@/lib/random";

test.describe("8-puzzle", () => {
  test("A* finds answers as short as BFS while expanding no more states", () => {
    const random = seededRandom(11);
    for (let i = 0; i < 20; i++) {
      const start = shuffle(6 + i, random);
      const bfs = solveBfs(start);
      const astar = solveAStar(start);
      expect(astar.moves).toHaveLength(bfs.moves.length);
      expect(astar.expanded).toBeLessThanOrEqual(bfs.expanded);
      // Replaying the moves must reach the goal, not only report it.
      expect(isGoal(bfs.moves.reduce(applyMove, start))).toBe(true);
      expect(isGoal(astar.moves.reduce(applyMove, start))).toBe(true);
    }
  });

  test("a board with two tiles swapped is recognised as impossible without searching", () => {
    const board = [2, 1, 3, 4, 5, 6, 7, 8, 0];
    expect(isSolvable(board)).toBe(false);
    expect(solveBfs(board)).toMatchObject({ solvable: false, expanded: 0 });
    expect(solveAStar(board)).toMatchObject({ solvable: false, expanded: 0 });
  });

  test("a solved board needs no moves", () => {
    expect(solveBfs(GOAL).moves).toEqual([]);
    expect(legalMoves(GOAL)).toEqual(["Up", "Left"]);
  });
});

test.describe("vacuum world", () => {
  const run = (kind: AgentKind, steps: number) => Array.from({ length: steps }).reduce<ReturnType<typeof initialVacuum>>((state) => stepVacuum(kind, state, seededRandom(4)), initialVacuum());

  test("the model-based agent stops when both rooms are clean", () => {
    const end = run("model", 10);
    expect(end.done).toBe(true);
    expect(end.dirty).toEqual({ A: false, B: false });
    expect(end.score).toBe(19);
  });

  test("the reflex agent keeps paying to move, so it scores lower", () => {
    const end = run("reflex", 10);
    expect(end.done).toBe(false);
    expect(end.score).toBeLessThan(19);
  });
});

test.describe("neural network", () => {
  for (const [id, epochs] of [["diagonal", 400], ["xor", 2500], ["ring", 2500]] as [DatasetId, number][]) {
    test(`learns the ${id} pattern`, () => {
      const samples = dataset(id);
      let net = createNetwork([2, 5, 5, 1]);
      const before = evaluate(net, samples);
      for (let i = 0; i < epochs; i++) net = trainEpoch(net, samples, 0.9);
      const after = evaluate(net, samples);
      expect(after.loss).toBeLessThan(before.loss);
      expect(after.accuracy).toBeGreaterThan(0.93);
    });
  }
});

test.describe("request simulator", () => {
  test("stops at the first failing check and never reaches the model", () => {
    const cases = [
      [{ payload: "large" }, 413],
      [{ payload: "empty" }, 400],
      [{ token: "missing" }, 401],
      [{ traffic: "burst" }, 429],
      [{ database: "down" }, 503],
    ] as const;
    for (const [change, status] of cases) {
      const journey = simulateRequest({ ...defaultRequest, ...change });
      expect(journey.status).toBe(status);
      expect(journey.steps.some((step) => step.node === "model")).toBe(false);
    }
  });

  test("a missing model still produces a useful answer", () => {
    expect(simulateRequest({ ...defaultRequest, model: "off" })).toMatchObject({ status: 200, body: { source: "fallback" } });
  });
});

test.describe("architecture builder", () => {
  test("the RAG preset has no problems and the risky one does", () => {
    const [, rag, risky] = presets;
    expect(review(rag.design).filter((item) => item.level === "problem")).toEqual([]);
    expect(review(risky.design).filter((item) => item.level === "problem").length).toBeGreaterThan(2);
    expect(explain(rag.design)).toContain("retrieval finds matching records");
  });

  test("links toggle in either direction, and removing a part removes its links", () => {
    let design = toggleLink(presets[0].design, "frontend", "client");
    expect(linked(design, "client", "frontend")).toBe(false);
    design = toggleLink(design, "client", "frontend");
    expect(linked(design, "frontend", "client")).toBe(true);
    expect(togglePart(design, "client").links).toEqual([]);
  });
});
