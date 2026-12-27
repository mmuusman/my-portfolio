import { initialVacuum, stepVacuum, type AgentKind } from "./vacuum";

export type EpisodeSummary = { agent: AgentKind; score: number; steps: number; clean: number };

/** Average result of each agent over the same random starts, with a limit on the number of steps. */
export function compareAgents(episodes: number, maxSteps: number, random: () => number = Math.random): EpisodeSummary[] {
  const starts = Array.from({ length: episodes }, () => initialVacuum({ A: random() < 0.5, B: random() < 0.5 }, random() < 0.5 ? "A" : "B"));
  return (["reflex", "model", "random"] as const).map((agent) => {
    const total = { score: 0, steps: 0, clean: 0 };
    for (const start of starts) {
      let state = start;
      while (!state.done && state.steps < maxSteps) state = stepVacuum(agent, state, random);
      total.score += state.score;
      total.steps += state.steps;
      total.clean += state.dirty.A || state.dirty.B ? 0 : 1;
    }
    return { agent, score: total.score / episodes, steps: total.steps / episodes, clean: total.clean / episodes };
  });
}
