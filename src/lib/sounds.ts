import { useSyncExternalStore } from "react";

/** Sonidos generados en el navegador (sin archivos), con un único ajuste de silencio. */
export type SoundKind = "order" | "success" | "warning" | "error";

const KEY = "pekao:sound";

// Pares [frecuencia Hz, inicio s]. Cada evento suena distinto.
const PATTERNS: Record<SoundKind, [number, number][]> = {
  order: [[880, 0], [1175, 0.18], [1568, 0.36]],
  success: [[660, 0], [990, 0.12]],
  warning: [[520, 0], [520, 0.22]],
  error: [[330, 0], [220, 0.2]],
};

const listeners = new Set<() => void>();
let context: AudioContext | null = null;

export const isSoundOn = () => localStorage.getItem(KEY) !== "off";

const getContext = () => {
  if (typeof AudioContext === "undefined") return null;
  context ??= new AudioContext();
  return context;
};

// El navegador solo deja sonar después de un gesto del usuario.
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", () => void getContext()?.resume(), { once: true });
}

export function playSound(kind: SoundKind) {
  if (!isSoundOn()) return;
  // En celular, un pedido nuevo o un error además vibran.
  if (kind === "order" || kind === "error") navigator.vibrate?.([120, 60, 120]);
  const audio = getContext();
  if (!audio) return;
  void audio.resume();
  for (const [frequency, delay] of PATTERNS[kind]) {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.value = 0.18;
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(audio.currentTime + delay);
    oscillator.stop(audio.currentTime + delay + 0.14);
  }
}

export function toggleSound() {
  const next = !isSoundOn();
  localStorage.setItem(KEY, next ? "on" : "off");
  listeners.forEach((notify) => notify());
  if (next) playSound("success");
}

export function useSoundEnabled() {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    isSoundOn,
  );
}
