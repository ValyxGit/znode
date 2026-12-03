export async function decodeDictationAudio(recording: Blob): Promise<Float32Array> {
  const context = new AudioContext();
  try {
    const decoded = await context.decodeAudioData(await recording.arrayBuffer());
    if (!decoded.length || decoded.duration > 30)
      throw new Error("Use a recording under 30 seconds and try again.");
    const resampler = new OfflineAudioContext(1, Math.ceil(decoded.duration * 16000), 16000);
    const source = resampler.createBufferSource();
    source.buffer = decoded;
    source.connect(resampler.destination);
    source.start();
    const samples = (await resampler.startRendering()).getChannelData(0).slice();
    const energy = samples.reduce((sum, value) => sum + value * value, 0) / samples.length;
    if (energy < 0.000001)
      throw new Error("No speech was detected. Speak closer to the microphone and try again.");
    return samples;
  } finally {
    await context.close();
  }
}

export function appendDictation(prompt: string, transcript: string, separator = "\n\n"): string {
  const text = separator === " " ? transcript.trim().replace(/\s+/g, " ") : transcript.trim();
  if (!text || text.length > 6000)
    throw new Error("Couldn’t understand that recording. Please try again.");
  return prompt.trim() ? prompt.trimEnd() + separator + text : text;
}

export function createBrowserDictation() {
  let worker: Worker | null = null;
  let rejectPending: ((reason: Error) => void) | null = null;
  const cancel = () => {
    worker?.terminate();
    worker = null;
    rejectPending?.(new DOMException("Dictation cancelled", "AbortError"));
    rejectPending = null;
  };
  const transcribe = (audio: Float32Array, signal: AbortSignal, onStatus: (text: string) => void) =>
    new Promise<string>((resolve, reject) => {
      if (signal.aborted) return reject(new DOMException("Dictation cancelled", "AbortError"));
      worker ??= new Worker(new URL("./browserDictation.worker.ts", import.meta.url), {
        type: "module",
      });
      const active = worker;
      const timeout = setTimeout(() => {
        rejectPending?.(
          new Error("Dictation took too long. Please try again or type your instruction."),
        );
        active.terminate();
        worker = null;
      }, 180_000);
      const cleanup = () => {
        clearTimeout(timeout);
        signal.removeEventListener("abort", cancel);
        rejectPending = null;
        active.onmessage = null;
        active.onerror = null;
      };
      rejectPending = (error) => {
        cleanup();
        reject(error);
      };
      signal.addEventListener("abort", cancel, { once: true });
      active.onmessage = (event: MessageEvent) => {
        const message = event.data;
        if (message.type === "progress") {
          const progress = message.progress;
          onStatus(
            progress.status === "progress" && Number.isFinite(progress.progress)
              ? `Downloading dictation files… ${Math.round(progress.progress)}%`
              : "Loading dictation model…",
          );
        } else if (message.type === "transcribing") {
          onStatus("Transcribing on your device…");
        } else if (message.type === "result") {
          cleanup();
          resolve(message.text);
        } else if (message.type === "error") {
          cleanup();
          active.terminate();
          worker = null;
          reject(new Error(message.error));
        }
      };
      active.onerror = () => {
        cleanup();
        active.terminate();
        worker = null;
        reject(
          new Error(
            "Dictation couldn’t start on this device. Please try again or type your instruction.",
          ),
        );
      };
      onStatus("Loading dictation model…");
      try {
        active.postMessage({ audio }, [audio.buffer]);
      } catch {
        cleanup();
        active.terminate();
        worker = null;
        reject(new Error("Dictation couldn’t start. Please try again or type your instruction."));
      }
    });
  return { transcribe, cancel };
}
