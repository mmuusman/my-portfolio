import type { ReactNode } from "react";
import { GOAL, moveForTile, type Board } from "@/lib/algorithms/puzzle";
import type { Room, VacuumState } from "@/lib/algorithms/vacuum";

/** The 8-puzzle. Without `onSlide` it only shows a board. */
export function PuzzleBoard({ board, onSlide, label = "8-puzzle board" }: { board: Board; onSlide?: (index: number) => void; label?: string }) {
  return (
    <div className="relative aspect-square w-full max-w-[17rem] rounded-xl border border-line-strong bg-surface-2" role="group" aria-label={label}>
      {GOAL.filter(Boolean).map((tile) => {
        const index = board.indexOf(tile);
        const movable = Boolean(onSlide && moveForTile(board, index));
        return (
          <button
            key={tile}
            type="button"
            disabled={!onSlide}
            onClick={() => onSlide?.(index)}
            aria-label={`Tile ${tile}, row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}${movable ? ", can move" : ""}`}
            className={`absolute grid size-[29.5%] place-items-center rounded-lg border font-display text-2xl font-semibold transition-[left,top,border-color] duration-300 ease-out-expo ${tile === GOAL[index] ? "border-accent/60 bg-surface text-accent" : "border-line-strong bg-surface"} ${movable ? "hover:border-accent" : "cursor-default!"}`}
            style={{ left: `${2.7 + (index % 3) * 32.5}%`, top: `${2.7 + Math.floor(index / 3) * 32.5}%` }}
          >
            {tile}
          </button>
        );
      })}
    </div>
  );
}

/** Both rooms of the vacuum world. Pressing one changes whether it is dirty. */
export function Rooms({ state, onToggle, className = "", children }: { state: VacuumState; onToggle: (room: Room) => void; className?: string; children?: (room: Room) => ReactNode }) {
  return (
    <div className={`grid grid-cols-2 gap-2 ${className}`}>
      {(["A", "B"] as Room[]).map((room) => (
        <button
          key={room}
          type="button"
          className={`relative grid aspect-[3/4] place-items-center rounded-xl border transition-colors ${state.dirty[room] ? "border-violet bg-violet-soft" : "border-line-strong bg-surface-2"}`}
          onClick={() => onToggle(room)}
        >
          <span className="absolute left-3 top-2.5 text-sm font-medium">
            <span className="sr-only">Room </span>
            {room}
          </span>{" "}
          <span className="absolute bottom-2.5 text-sm text-muted">{state.dirty[room] ? "Dirty" : "Clean"}</span> {children?.(room)}
          <span className="sr-only">{state.at === room ? "The agent is here. " : ""}Press to change.</span>
          {state.at === room ? (
            <span className="grid size-14 place-items-center rounded-full border-4 border-accent bg-background" aria-hidden="true">
              <span className="size-3 rounded-full bg-accent" />
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
}

/** The state after someone tips dirt into a room, or cleans it by hand. The agent has to look again. */
export const toggleDirt = (state: VacuumState, room: Room): VacuumState => ({ ...state, done: false, memory: { ...state.memory, [room]: null }, dirty: { ...state.dirty, [room]: !state.dirty[room] } });
