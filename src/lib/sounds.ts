import { useSyncExternalStore } from "react";

/** Sonidos generados en el navegador (sin archivos), con un único ajuste de silencio. */
export type SoundKind = "order" | "delivery" | "success" | "warning" | "error";
/** Eventos cuyo sonido puede elegir cada equipo. */
export type CustomizableSound = "order" | "delivery";
type Note = [number, number];

export const PRESETS: Record<string, { label: string; notes: Note[] }> = {
  campana: { label: "Campana", notes: [[880, 0], [1175, 0.18], [1568, 0.36]] },
  timbre: { label: "Timbre", notes: [[1318, 0], [1046, 0.2], [1318, 0.4], [1046, 0.6]] },
  alegre: { label: "Alegre", notes: [[523, 0], [659, 0.12], [784, 0.24], [1046, 0.36]] },
  suave: { label: "Suave", notes: [[587, 0], [880, 0.22]] },
};
const DEFAULT_PRESET: Record<CustomizableSound, string> = { order: "campana", delivery: "alegre" };
/** Valor de elección cuando se usa un audio propio. */
export const CUSTOM = "propio";
export const MAX_FILE_BYTES = 500 * 1024;

const choiceKey = (kind: CustomizableSound) => `pekao:sound:${kind}`;
const fileKey = (kind: CustomizableSound) => `pekao:sound:${kind}:file`;

const KEY = "pekao:sound";

// Pares [frecuencia Hz, inicio s] de los sonidos fijos.
const FIXED: Record<"success" | "warning" | "error", Note[]> = {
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
  window.addEventListener("pointerdown", () => setTimeout(() => void getContext()?.resume(), 100), {
    once: true,
    passive: true,
  });
}

export function getSoundChoice(kind: CustomizableSound) {
  const choice = localStorage.getItem(choiceKey(kind));
  if (choice === CUSTOM && localStorage.getItem(fileKey(kind))) return CUSTOM;
  return choice && choice in PRESETS ? choice : DEFAULT_PRESET[kind];
}

export function setSoundChoice(kind: CustomizableSound, choice: string) {
  localStorage.setItem(choiceKey(kind), choice);
  listeners.forEach((notify) => notify());
}

/** Guarda un audio propio en este equipo. Falla si es muy pesado o no hay espacio. */
export async function saveCustomSound(kind: CustomizableSound, file: File) {
  if (!file.type.startsWith("audio/")) throw new Error("El archivo debe ser de audio.");
  if (file.size > MAX_FILE_BYTES) throw new Error("El audio debe pesar menos de 500 KB.");
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
    reader.readAsDataURL(file);
  });
  localStorage.setItem(fileKey(kind), dataUrl);
  setSoundChoice(kind, CUSTOM);
}

function playNotes(notes: Note[]) {
  const audio = getContext();
  if (!audio) return;
  void audio.resume();
  for (const [frequency, delay] of notes) {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.value = 0.18;
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(audio.currentTime + delay);
    oscillator.stop(audio.currentTime + delay + 0.14);
  }
}

export function playSound(kind: SoundKind) {
  if (!isSoundOn()) return;
  // En celular, un pedido nuevo o un error además vibran.
  if (kind === "order" || kind === "error") navigator.vibrate?.([120, 60, 120]);
  if (kind !== "order" && kind !== "delivery") return playNotes(FIXED[kind]);

  const choice = getSoundChoice(kind);
  if (choice !== CUSTOM) return playNotes(PRESETS[choice].notes);
  // Si el navegador no puede reproducir el archivo, suena el tono por defecto.
  const fallback = () => playNotes(PRESETS[DEFAULT_PRESET[kind]].notes);
  void new Audio(localStorage.getItem(fileKey(kind)) as string).play()?.catch(fallback);
}

export function toggleSound() {
  const next = !isSoundOn();
  localStorage.setItem(KEY, next ? "on" : "off");
  listeners.forEach((notify) => notify());
  if (next) playSound("success");
}

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
};

export const useSoundEnabled = () => useSyncExternalStore(subscribe, isSoundOn);

export const useSoundChoice = (kind: CustomizableSound) => useSyncExternalStore(subscribe, () => getSoundChoice(kind));
