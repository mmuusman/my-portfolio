import { Compass, MonitorPlay, Radio, Unplug } from "lucide-react";
import { stateNames, type ExperienceState } from "@/data/studios";

const LOOK = {
  live: { icon: Radio, tone: "border-good/50 text-good" },
  local: { icon: MonitorPlay, tone: "border-accent/50 text-accent" },
  guided: { icon: Compass, tone: "border-violet/50 text-violet" },
  unavailable: { icon: Unplug, tone: "border-bad/50 text-bad" },
};

/** Says plainly what kind of thing is running. */
export function StateBadge({ state, className = "" }: { state: ExperienceState | "unavailable"; className?: string }) {
  const { icon: Icon, tone } = LOOK[state];
  return (
    <span className={`inline-flex min-h-7 items-center gap-1.5 rounded-md border bg-surface px-2.5 text-[13px] font-medium ${tone} ${className}`}>
      <Icon className="size-3.5" aria-hidden="true" /> {stateNames[state]}
    </span>
  );
}
