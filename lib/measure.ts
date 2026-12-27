/**
 * Median time of one call, in milliseconds. Browsers round their clocks, so a
 * short call is repeated until a batch takes long enough to measure.
 */
export function timeCall(call: () => void, samples = 7) {
  const run = (times: number) => {
    const from = performance.now();
    for (let i = 0; i < times; i++) call();
    return performance.now() - from;
  };
  let batch = 1;
  while (run(batch) < 6 && batch < 8192) batch *= 2;
  const taken = Array.from({ length: samples }, () => run(batch) / batch).sort((a, b) => a - b);
  return { ms: taken[Math.floor(samples / 2)], runs: batch * samples };
}

export const milliseconds = (ms: number) => (ms < 1 ? `${(ms * 1000).toFixed(ms < 0.01 ? 1 : 0)} µs` : `${ms.toFixed(ms < 10 ? 2 : 0)} ms`);
