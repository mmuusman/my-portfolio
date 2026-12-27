"use client";

import { Loader2, Table2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { shuffle, solveAStar, solveBfs } from "@/lib/algorithms/puzzle";

type Sample = { depth: number; bfs: number; astar: number };
const SERIES = [
  { id: "bfs", name: "Breadth-first", tone: "var(--series-2)" },
  { id: "astar", name: "A*", tone: "var(--series-1)" },
] as const;
const BOARDS = 60;
const HEIGHT = 300;
const PAD = { left: 58, right: 92, top: 14, bottom: 40 };
const TICKS = [1, 10, 100, 1_000, 10_000, 100_000];
const number = (value: number) => value.toLocaleString("en-US");

function Plot({ samples }: { samples: Sample[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [near, setNear] = useState<{ sample: Sample; series: (typeof SERIES)[number]; x: number; y: number } | null>(null);

  useEffect(() => {
    const element = box.current!;
    const observer = new ResizeObserver(() => setWidth(element.clientWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const deepest = Math.max(10, ...samples.map((item) => item.depth));
  const most = Math.max(100, ...samples.map((item) => item.bfs));
  const top = most * 1.4;
  const x = (depth: number) => PAD.left + (depth / deepest) * (width - PAD.left - PAD.right);
  const y = (count: number) => PAD.top + (1 - Math.log10(Math.max(1, count)) / Math.log10(top)) * (HEIGHT - PAD.top - PAD.bottom);
  const dots = samples.flatMap((sample) => SERIES.map((series) => ({ sample, series, x: x(sample.depth), y: y(sample[series.id]) })));
  // Each series is named where its own boards end up, at the deepest board solved.
  const last = samples.reduce((best, item) => (item.depth > best.depth ? item : best), samples[0]);
  const marks = Array.from({ length: Math.floor(deepest / 4) + 1 }, (_, i) => i * 4);

  return (
    <div
      ref={box}
      className="relative"
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const scale = rect.width / event.currentTarget.offsetWidth;
        const [px, py] = [(event.clientX - rect.left) / scale, (event.clientY - rect.top) / scale];
        const closest = dots.reduce((best, dot) => (Math.hypot(dot.x - px, dot.y - py) < Math.hypot(best.x - px, best.y - py) ? dot : best), dots[0]);
        setNear(Math.hypot(closest.x - px, closest.y - py) < 40 ? closest : null);
      }}
      onPointerLeave={() => setNear(null)}
    >
      <svg width={width} height={HEIGHT} role="img" aria-label={`Boards opened against moves in the shortest solution, for ${samples.length} random boards. Breadth-first search opens up to ${number(most)}. The table has the same numbers.`} className="block">
        {TICKS.filter((tick) => tick <= top).map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke="var(--line)" />
            <text x={PAD.left - 10} y={y(tick) + 4} textAnchor="end" fontSize="12" fill="var(--muted)">
              {number(tick)}
            </text>
          </g>
        ))}
        {marks.map((mark) => (
          <text key={mark} x={x(mark)} y={HEIGHT - 20} textAnchor="middle" fontSize="12" fill="var(--muted)">
            {mark}
          </text>
        ))}
        <text x={(PAD.left + width - PAD.right) / 2} y={HEIGHT - 2} textAnchor="middle" fontSize="12" fill="var(--muted)">
          Moves in the shortest solution
        </text>
        {dots.map((dot, i) =>
          dot.series.id === "bfs" ? (
            <rect key={i} x={dot.x - 4} y={dot.y - 4} width="8" height="8" rx="1.5" fill={dot.series.tone} stroke="var(--surface)" strokeWidth="1.5" />
          ) : (
            <circle key={i} cx={dot.x} cy={dot.y} r="4.5" fill={dot.series.tone} stroke="var(--surface)" strokeWidth="1.5" />
          ),
        )}
        {SERIES.map((series) => (
          <text key={series.id} x={x(last.depth) + 12} y={y(last[series.id]) + 4} fontSize="12.5" fontWeight="550" fill="var(--foreground)">
            {series.name}
          </text>
        ))}
        {near ? <circle cx={near.x} cy={near.y} r="9" fill="none" stroke="var(--foreground)" strokeWidth="1.5" /> : null}
      </svg>
      {near ? (
        <div className="pointer-events-none absolute z-10 w-44 -translate-x-1/2 rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm shadow-(--lift)" style={{ left: Math.min(width - 90, Math.max(90, near.x)), top: near.y > 110 ? near.y - 96 : near.y + 18 }}>
          <p className="text-muted">{near.sample.depth} moves away</p>
          {SERIES.map((series) => (
            <p key={series.id} className="flex items-center gap-2 tabular-nums">
              <span className="h-0.5 w-3 rounded" style={{ background: series.tone }} aria-hidden="true" />
              <strong className="font-medium">{number(near.sample[series.id])}</strong> <span className="text-muted">{series.name}</span>
            </p>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** Solves real random boards, a few at a time so the page stays responsive, and plots how much work each one took. */
export function EffortChart() {
  const [samples, setSamples] = useState<Sample[]>([]);
  const [running, setRunning] = useState(false);
  const [table, setTable] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      const until = performance.now() + 24;
      const next: Sample[] = [];
      do {
        const board = shuffle(3 + Math.floor(Math.random() * 30));
        const bfs = solveBfs(board);
        next.push({ depth: bfs.moves.length, bfs: bfs.expanded, astar: solveAStar(board).expanded });
      } while (performance.now() < until && samples.length + next.length < BOARDS);
      const all = [...samples, ...next];
      setSamples(all);
      if (all.length >= BOARDS) setRunning(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [running, samples]);

  const depths = [...new Set(samples.map((item) => item.depth))].sort((a, b) => a - b);
  const mean = (depth: number, id: "bfs" | "astar") => {
    const group = samples.filter((item) => item.depth === depth);
    return Math.round(group.reduce((sum, item) => sum + item[id], 0) / group.length);
  };

  return (
    <section aria-labelledby="effort-title">
      <h3 id="effort-title" className="title text-xl">
        Depth against effort
      </h3>
      <p className="mt-2 max-w-2xl leading-7 text-muted">How many boards does each search open as the answer gets further away? Your browser shuffles {BOARDS} boards and solves each one both ways. The scale grows tenfold with every line.</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="btn btn-line btn-small"
          disabled={running}
          onClick={() => {
            setSamples([]);
            setRunning(true);
          }}
        >
          {running ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {running ? `Solving board ${samples.length} of ${BOARDS}` : samples.length ? "Solve new boards" : `Solve ${BOARDS} boards`}
        </button>
        {samples.length ? (
          <button type="button" className="choice" aria-pressed={table} onClick={() => setTable(!table)}>
            <Table2 className="size-4" aria-hidden="true" /> Show as a table
          </button>
        ) : null}
        {samples.length && !table ? (
          <p className="ml-2 flex gap-4 text-sm">
            {SERIES.map((series) => (
              <span key={series.id} className="flex items-center gap-1.5">
                <svg width="10" height="10" aria-hidden="true">
                  {series.id === "bfs" ? <rect x="1" y="1" width="8" height="8" rx="1.5" fill={series.tone} /> : <circle cx="5" cy="5" r="4.5" fill={series.tone} />}
                </svg>
                {series.name}
              </span>
            ))}
          </p>
        ) : null}
      </div>
      {samples.length && !table ? (
        <div className="panel mt-4 bg-surface! p-3 @xl:p-5">
          <p className="mb-2 text-[13px] text-muted">Boards opened</p>
          <Plot samples={samples} />
        </div>
      ) : null}
      {samples.length && table ? (
        <div className="panel mt-4 max-h-80 overflow-auto bg-surface! px-5" tabIndex={0} role="group" aria-label="Average boards opened by distance" data-lenis-prevent>
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="text-muted">
              <tr className="border-b border-line-strong">
                <th className="py-2.5 font-normal">Moves in the solution</th>
                <th className="py-2.5 text-right font-normal">Breadth-first, average opened</th>
                <th className="py-2.5 text-right font-normal">A*, average opened</th>
              </tr>
            </thead>
            <tbody>
              {depths.map((depth) => (
                <tr key={depth} className="border-b border-line last:border-0">
                  <th scope="row" className="py-1.5 font-medium">
                    {depth}
                  </th>
                  <td className="py-1.5 text-right">{number(mean(depth, "bfs"))}</td>
                  <td className="py-1.5 text-right">{number(mean(depth, "astar"))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
