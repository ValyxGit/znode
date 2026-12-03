import { env, pipeline, type AutomaticSpeechRecognitionPipeline } from "@huggingface/transformers";

// Single-thread WASM works without cross-origin isolation or experimental GPU flags.
env.allowLocalModels = false;
env.backends.onnx.wasm!.numThreads = 1;
const MODEL = "onnx-community/whisper-base";
const REVISION = "1846881b6b3a3024392c1eea3ad983695bc23925";
let transcriber: Promise<AutomaticSpeechRecognitionPipeline> | null = null;

self.onmessage = async (event: MessageEvent<{ audio: Float32Array }>) => {
  try {
    transcriber ??= pipeline<"automatic-speech-recognition">(
      "automatic-speech-recognition",
      MODEL,
      {
        device: "wasm",
        dtype: "q8",
        revision: REVISION,
        progress_callback: (progress) => {
          self.postMessage({ type: "progress", progress });
        },
      },
    );
    const pipe = await transcriber;
    self.postMessage({ type: "transcribing" });
    const output = await pipe(event.data.audio, { task: "transcribe" });
    const result = Array.isArray(output) ? output[0] : output;
    self.postMessage({ type: "result", text: result.text });
  } catch {
    transcriber = null;
    self.postMessage({
      type: "error",
      error:
        "Couldn’t load or run dictation on this device. Check your connection and try again, or type your instruction.",
    });
  }
};
