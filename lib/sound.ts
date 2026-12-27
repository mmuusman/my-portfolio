import { settings } from "@/lib/settings";

let context: AudioContext | null = null;

function tone(from: number, to: number, length: number, level: number) {
  if (!context) return;
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(from, now);
  oscillator.frequency.exponentialRampToValueAtTime(to, now + length);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(level, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + length + 0.02);
}

const CONTROL = "button, a[href], select, [role=switch], input[type=radio]";

/** Synthesised interface sounds. No audio context exists until a visitor turns sound on. */
export function attachSound() {
  let last: Element | null = null;
  const press = (event: Event) => {
    if ((event.target as Element).closest?.(CONTROL)) tone(520, 760, 0.09, 0.045);
  };
  const hover = (event: PointerEvent) => {
    const label = (event.target as Element).closest?.(".node-label") ?? null;
    if (label && label !== last) tone(880, 940, 0.06, 0.014);
    last = label;
  };
  const listen = (on: boolean) => {
    const method = on ? "addEventListener" : "removeEventListener";
    document[method]("click", press);
    document[method]("pointerover", hover as EventListener);
  };
  const apply = () => {
    const { sound } = settings.get();
    if (sound && !context) {
      context = new AudioContext();
      tone(392, 784, 0.35, 0.05);
      listen(true);
    } else if (!sound && context) {
      listen(false);
      void context.close();
      context = null;
    }
  };
  const stop = settings.subscribe(apply);
  return () => {
    stop();
    listen(false);
    void context?.close();
    context = null;
  };
}
