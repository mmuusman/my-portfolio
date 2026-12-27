/** Vacuum world, ported from Usman's ai-labs-python notebook: +10 for cleaning a room, −1 for each move. */
export type AgentKind = "reflex" | "model" | "random";
export type VacuumAction = "Suck" | "Right" | "Left" | "NoOp";
export type Room = "A" | "B";
export type VacuumState = {
  dirty: Record<Room, boolean>;
  at: Room;
  score: number;
  steps: number;
  /** What a model-based agent remembers. null means not visited yet. */
  memory: Record<Room, "clean" | "dirty" | null>;
  log: string[];
  done: boolean;
};

export const initialVacuum = (dirty: Record<Room, boolean> = { A: true, B: true }, at: Room = "A"): VacuumState => ({
  dirty,
  at,
  score: 0,
  steps: 0,
  memory: { A: null, B: null },
  log: [],
  done: false,
});

function decide(kind: AgentKind, state: VacuumState, memory: VacuumState["memory"], random: () => number): VacuumAction {
  if (kind === "random") return (["Left", "Right", "Suck"] as const)[Math.floor(random() * 3)];
  if (kind === "model" && memory.A === "clean" && memory.B === "clean") return "NoOp";
  if (state.dirty[state.at]) return "Suck";
  return state.at === "A" ? "Right" : "Left";
}

export function stepVacuum(kind: AgentKind, state: VacuumState, random: () => number = Math.random): VacuumState {
  if (state.done) return state;
  const memory = { ...state.memory, [state.at]: state.dirty[state.at] ? "dirty" : "clean" } as VacuumState["memory"];
  const action = decide(kind, state, memory, random);
  const next: VacuumState = { ...state, memory, steps: state.steps + 1 };
  let entry: string;
  if (action === "NoOp") {
    next.done = true;
    entry = "Both rooms remembered as clean. The agent stops.";
  } else if (action === "Suck") {
    const wasDirty = state.dirty[state.at];
    next.dirty = { ...state.dirty, [state.at]: false };
    next.memory = { ...memory, [state.at]: "clean" };
    next.score += wasDirty ? 10 : 0;
    entry = wasDirty ? `Cleaned room ${state.at}: +10` : `Tried to clean room ${state.at}, already clean: 0`;
  } else {
    next.at = action === "Right" ? "B" : "A";
    next.score -= 1;
    entry = next.at === state.at ? `Moved ${action.toLowerCase()} into the wall: −1` : `Moved to room ${next.at}: −1`;
  }
  next.log = [`${next.steps}. ${entry}`, ...state.log].slice(0, 30);
  return next;
}
