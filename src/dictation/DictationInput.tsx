import AiSearch01Icon from "@/icons/AiSearch01Icon";
import { useEffect, useRef, useState, type ComponentProps, type Ref, type ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { VoiceBeam } from "voice-glow";
import { StopIcon } from "@hugeicons-pro/core-solid-standard";
import { Mic01Icon, Cancel01Icon, Loading03Icon } from "@hugeicons-pro/core-stroke-standard";
import { Button } from "@/primitives/button";
import { Textarea } from "@/primitives/textarea";
import { cn } from "@/primitives/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/primitives/tooltip";
import { appendDictation, createBrowserDictation, decodeDictationAudio } from "./browserDictation";
import { useSound } from "@/context/SoundContext";
import { playDictationSound, waitForDictationStartSound } from "./dictationSound";
import { MicrophoneAccessModal } from "./MicrophoneAccessModal";

export function DictationTranscribingState({
  status,
  compact = false,
}: {
  status: string;
  compact?: boolean;
}) {
  return (
    <div
      role="status"
      title={status}
      className={
        compact
          ? "absolute inset-0 flex items-center gap-2 text-p-sm text-muted-foreground"
          : "absolute inset-0 flex items-start justify-start gap-2 px-3 pt-3 text-p-sm text-muted-foreground"
      }
    >
      <HugeiconsIcon
        icon={Loading03Icon}
        size={20}
        aria-hidden="true"
        className="animate-spin text-brand-600 motion-reduce:animate-none"
      />
      <span className="t-think">
        <span className="t-think-sizer" aria-hidden="true">
          Transcribing…
        </span>
        <span className="t-think-text" data-text="Transcribing…">
          Transcribing…
        </span>
      </span>
      <span className="sr-only">{status}</span>
    </div>
  );
}

/** Audio stays on the device; confirmed recordings are transcribed in a worker. */
export function DictationInput({
  value,
  onChange,
  onBusyChange,
  disabled,
  inputId,
  placeholder,
  rows = 3,
  lifecycleKey,
  variant = "composer",
  inputProps,
  textareaProps,
  inputRef,
  micLabel = "Dictate instruction",
  micIcon,
  composerClassName,
  beamClassName,
  afterMic,
  beforeMic,
  beforeText,
  searchHint,
}: {
  value: string;
  onChange: (value: string) => void;
  onBusyChange: (busy: boolean) => void;
  disabled?: boolean;
  inputId: string;
  placeholder?: string;
  rows?: number;
  lifecycleKey?: string;
  variant?: "composer" | "search";
  inputProps?: Omit<
    ComponentProps<typeof Textarea>,
    "value" | "onChange" | "disabled" | "id" | "ref"
  >;
  textareaProps?: Omit<ComponentProps<typeof Textarea>, "value" | "onChange" | "disabled" | "id">;
  inputRef?: Ref<HTMLTextAreaElement>;
  micLabel?: string;
  micIcon?: ReactNode;
  composerClassName?: string;
  beamClassName?: string;
  afterMic?: ReactNode;
  beforeMic?: ReactNode;
  beforeText?: ReactNode;
  searchHint?: ReactNode;
}) {
  const { play } = useSound();
  const [phase, setPhase] = useState<
    "idle" | "permission" | "recording" | "stopping" | "recorded" | "processing"
  >("idle");
  const [error, setError] = useState("");
  const [accessModalOpen, setAccessModalOpen] = useState(false);
  const accessCheck = useRef(0);
  const [processingStatus, setProcessingStatus] = useState("");
  const dictation = useRef<ReturnType<typeof createBrowserDictation> | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const request = useRef<AbortController | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const confirmed = useRef(false);
  const finishRecording = useRef<(() => Promise<void>) | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [brandColors, setBrandColors] = useState<string[]>([]);
  const generation = useRef(0);
  const recordingActionRef = useRef<HTMLButtonElement>(null);
  const recordingActionAvailable = phase === "recording" || phase === "recorded";
  useEffect(() => {
    if (variant === "search" && recordingActionAvailable) {
      recordingActionRef.current?.focus();
    }
  }, [variant, recordingActionAvailable]);
  const currentValue = useRef(value);
  currentValue.current = value;
  const busyCallback = useRef(onBusyChange);
  const ownsBusyState = useRef(false);
  busyCallback.current = onBusyChange;
  const setBusy = (busy: boolean) => {
    ownsBusyState.current = busy;
    busyCallback.current(busy);
  };
  const release = () => {
    finishRecording.current = null;
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    const active = recorder.current;
    if (active?.state === "recording") {
      active.onstop = null;
      active.stop();
    }
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    recorder.current = null;
    request.current?.abort();
    request.current = null;
    dictation.current?.cancel();
  };
  useEffect(() => {
    // VoiceBeam parses literal colors, so resolve the shared theme tokens first.
    const theme = getComputedStyle(document.documentElement);
    setBrandColors(
      [500, 400, 600, 300, 500, 400, 600].map((shade) =>
        theme.getPropertyValue(`--color-brand-${shade}`).trim(),
      ),
    );
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    setPhase("idle");
    setError("");
    setAccessModalOpen(false);
    const lifecycleGeneration = generation;
    const permissionGeneration = accessCheck;
    return () => {
      lifecycleGeneration.current++;
      permissionGeneration.current++;
      release();
      if (ownsBusyState.current) setBusy(false);
    };
  }, [lifecycleKey, inputId]);

  const cancel = () => {
    generation.current++;
    release();
    setPhase("idle");
    setBusy(false);
    requestAnimationFrame(() => document.getElementById(inputId + "-mic")?.focus());
  };
  const cancelWithSound = () => {
    cancel();
    playDictationSound(play, "cancel");
  };
  const start = async () => {
    if (phase !== "idle" || disabled) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Voice input isn’t supported in this browser. Please type your instruction.");
      return;
    }
    const id = ++generation.current;
    confirmed.current = false;
    const prompt = value;
    setError("");
    setPhase("permission");
    setBusy(true);
    const controller = new AbortController();
    request.current = controller;
    try {
      await waitForDictationStartSound(play);
      if (id !== generation.current) return;
      const media = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      if (id !== generation.current) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = media;
      const mimeType = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"].find(
        (mime) => MediaRecorder.isTypeSupported(mime),
      );
      if (!mimeType)
        throw new Error("Recording format isn’t supported. Please type your instruction.");
      const active = new MediaRecorder(media, { mimeType });
      recorder.current = active;
      const chunks: Blob[] = [];
      let bytes = 0;
      let sendSoundPlayed = false;
      const started = Date.now();
      active.ondataavailable = (event) => {
        bytes += event.data.size;
        if (bytes > 2_000_000) {
          cancel();
          setError("Recording is too large. Please try a shorter instruction.");
        } else chunks.push(event.data);
      };
      active.onerror = () => {
        cancel();
        setError("Recording stopped unexpectedly. Please try again.");
      };
      const finish = async () => {
        media.getTracks().forEach((track) => track.stop());
        if (timer.current) clearInterval(timer.current);
        timer.current = null;
        if (id !== generation.current) return;
        if (!confirmed.current) {
          setPhase("recorded");
          return;
        }
        // onstop has delivered the final audio chunk and tracks are now closed.
        if (!sendSoundPlayed) {
          sendSoundPlayed = true;
          playDictationSound(play, "send");
        }
        setPhase("processing");
        setProcessingStatus("Preparing recording…");
        try {
          const audio = await decodeDictationAudio(new Blob(chunks, { type: mimeType }));
          if (id !== generation.current) return;
          dictation.current ??= createBrowserDictation();
          const transcript = await dictation.current.transcribe(
            audio,
            controller.signal,
            (status) => {
              if (id === generation.current) setProcessingStatus(status);
            },
          );
          if (id !== generation.current) return;
          if (currentValue.current !== prompt)
            throw new Error("Your prompt changed during recording. Please record again.");
          const nextValue = appendDictation(
            prompt,
            transcript,
            variant === "search" ? " " : "\n\n",
          );
          if (inputProps?.maxLength && nextValue.length > inputProps.maxLength)
            throw new Error(
              `Keep your search under ${inputProps.maxLength} characters. Please try a shorter recording.`,
            );
          onChange(nextValue);
          setPhase("idle");
          setBusy(false);
          requestAnimationFrame(() => document.getElementById(inputId)?.focus());
        } catch (cause) {
          if (id !== generation.current) return;
          setError(cause instanceof Error ? cause.message : "Couldn’t process the recording.");
          setPhase("idle");
          setBusy(false);
        } finally {
          if (id === generation.current) {
            finishRecording.current = null;
            recorder.current = null;
            stream.current = null;
            request.current = null;
          }
        }
      };
      finishRecording.current = finish;
      active.onstop = () => void finish();
      active.start(250);
      setPhase("recording");
      timer.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - started) / 1000);
        if (elapsed >= 28) {
          // Stop locally and retain the recording until the user clicks the tick.
          if (active.state === "recording") {
            setPhase("stopping");
            active.stop();
          }
        }
      }, 250);
    } catch (cause) {
      if (id !== generation.current) return;
      release();
      setPhase("idle");
      setBusy(false);
      setError(
        cause instanceof DOMException && cause.name === "NotAllowedError"
          ? "Microphone permission was denied. Allow access or type your instruction."
          : cause instanceof Error
            ? cause.message
            : "Couldn’t access the microphone.",
      );
    }
  };
  const requestDictation = async () => {
    if (disabled || phase !== "idle") return;
    if (
      variant !== "search" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      await start();
      return;
    }
    const check = ++accessCheck.current;
    let permission: PermissionState = "prompt";
    try {
      const result = await navigator.permissions?.query({ name: "microphone" as PermissionName });
      permission = result?.state ?? "prompt";
    } catch {
      // Some browsers support recording but cannot query microphone permission.
    }
    if (check !== accessCheck.current) return;
    if (permission === "granted") {
      await start();
    } else if (permission === "denied") {
      setError(
        "Microphone permission was denied. Allow access in your browser settings or type your search.",
      );
    } else {
      setError("");
      setAccessModalOpen(true);
    }
  };
  return (
    <div className={variant === "search" ? "min-w-0 flex-1" : "space-y-1"}>
      {variant === "search" && (
        <MicrophoneAccessModal
          open={accessModalOpen}
          onOpenChange={setAccessModalOpen}
          micId={inputId + "-mic"}
          onEnable={() => {
            setAccessModalOpen(false);
            void start();
          }}
        />
      )}
      <VoiceBeam
        borderRadius={variant === "search" ? 0 : undefined}
        active={(phase === "permission" || phase === "recording") && !reducedMotion}
        paused={reducedMotion}
        stream={phase === "recording" && !reducedMotion ? stream.current : null}
        theme="auto"
        colors={brandColors}
        bandColors={{
          core: brandColors[0],
          above: brandColors[1],
          mid: brandColors[2],
          below: brandColors[3],
        }}
        staticColors
        distortion={0}
        strength={0.8}
        idle={0.5}
        breatheDuration={2.4}
        className={cn("block w-full", beamClassName)}
      >
        <div
          className={
            variant === "search"
              ? "flex min-h-12 min-w-0 items-center gap-3 bg-background px-5"
              : cn(
                  "overflow-hidden rounded-tile border border-neutral-200 bg-background transition-[border-color,box-shadow] duration-150 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20 motion-reduce:transition-none",
                  composerClassName,
                )
          }
          aria-busy={phase !== "idle"}
        >
          {variant === "composer" && beforeText}
          {variant === "search" &&
            (phase === "idle" ? (
              <HugeiconsIcon
                icon={AiSearch01Icon}
                size={16}
                className="shrink-0 text-muted-foreground"
              />
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    size="icon-sm"
                    className="-ml-1 shrink-0"
                    aria-label="Cancel dictation"
                    aria-keyshortcuts="Escape"
                    onClick={cancelWithSound}
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent shortcut="Esc" onEscapeKeyDown={cancelWithSound}>
                  Cancel dictation
                </TooltipContent>
              </Tooltip>
            ))}
          <div
            className={
              variant === "search"
                ? "relative flex min-w-0 flex-1 flex-col items-stretch"
                : "relative"
            }
          >
            {variant === "search" ? (
              <Textarea
                rows={1}
                {...inputProps}
                ref={inputRef}
                id={inputId}
                aria-describedby={
                  [
                    inputProps?.["aria-describedby"],
                    error ? `${inputId}-dictation-error` : undefined,
                  ]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                disabled={disabled || phase !== "idle"}
                className={
                  "h-auto min-h-10 max-h-32 min-w-0 flex-1 resize-none overflow-y-auto rounded-none border-0 bg-transparent px-0 py-2.5 text-neutral-700 outline-none placeholder:text-neutral-400 text-l-md leading-5 [field-sizing:content] shadow-none focus-visible:border-transparent focus-visible:ring-0 disabled:bg-transparent" +
                  (phase !== "idle" ? " invisible" : "")
                }
              />
            ) : (
              <Textarea
                {...textareaProps}
                id={inputId}
                aria-label={textareaProps?.["aria-label"] ?? "AI Fill instructions"}
                aria-describedby={
                  [
                    textareaProps?.["aria-describedby"],
                    error ? `${inputId}-dictation-error` : undefined,
                  ]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                rows={rows}
                disabled={disabled || phase !== "idle"}
                className={cn(
                  "min-h-20 resize-none rounded-none border-0 bg-transparent px-3 pt-3 pb-1 shadow-none focus-visible:border-transparent focus-visible:ring-0 disabled:bg-transparent",
                  textareaProps?.className,
                  phase === "processing" && "invisible",
                )}
              />
            )}
            {variant === "search" && phase === "idle" && searchHint && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre-wrap break-words py-2.5 text-l-md leading-5">
                <span className="invisible" aria-hidden="true">
                  {value}
                </span>
                {searchHint}
              </div>
            )}
            {variant === "search" && phase !== "idle" && phase !== "processing" && (
              <span
                role="status"
                className="absolute inset-0 flex items-center text-l-md text-foreground"
              >
                {phase === "permission"
                  ? "Connecting microphone…"
                  : phase === "recorded"
                    ? "Recording ready"
                    : phase === "stopping"
                      ? "Finishing recording…"
                      : "Listening…"}
              </span>
            )}
            {phase === "processing" && (
              <DictationTranscribingState
                status={processingStatus}
                compact={variant === "search"}
              />
            )}
          </div>
          <div
            className={
              variant === "search"
                ? "flex shrink-0 items-center gap-2"
                : "flex min-h-12 items-center gap-3 px-3 pb-3"
            }
          >
            {(variant !== "search" || phase === "idle") && beforeMic}
            {variant !== "search" && phase !== "idle" && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    className="shrink-0 rounded-full"
                    aria-label="Cancel dictation"
                    onClick={() => {
                      cancel();
                      playDictationSound(play, "cancel");
                    }}
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Cancel dictation</TooltipContent>
              </Tooltip>
            )}
            <div
              className={
                variant === "search"
                  ? "flex min-w-0 items-center"
                  : "mr-auto flex h-8 min-w-0 flex-1 items-center gap-3"
              }
            >
              <span
                role={
                  variant !== "search" && phase !== "idle" && phase !== "processing"
                    ? "status"
                    : undefined
                }
                aria-hidden={variant === "search" || undefined}
                className={
                  variant === "search" ||
                  phase === "recorded" ||
                  phase === "permission" ||
                  phase === "processing"
                    ? "sr-only"
                    : "truncate text-p-sm text-muted-foreground"
                }
              >
                {phase === "permission"
                  ? "Microphone access requested"
                  : phase === "stopping"
                    ? "Finishing recording…"
                    : phase === "recorded"
                      ? "Recording ready"
                      : phase === "recording"
                        ? "Listening…"
                        : ""}
              </span>
            </div>
            {phase === "idle" || phase === "permission" || phase === "processing" ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    id={inputId + "-mic"}
                    type="button"
                    size={variant === "search" ? "icon-sm" : "icon"}
                    variant="ghost"
                    disabled={disabled || phase !== "idle"}
                    aria-label={micLabel}
                    aria-keyshortcuts={variant === "search" ? "Control+Shift+D" : undefined}
                    className={variant === "search" ? "rounded-full" : undefined}
                    onClick={() => {
                      void requestDictation();
                    }}
                  >
                    {micIcon ?? <HugeiconsIcon icon={Mic01Icon} size={20} />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent shortcut={variant === "search" ? "Ctrl+Shift+D" : undefined}>
                  Dictate
                </TooltipContent>
              </Tooltip>
            ) : recordingActionAvailable ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    ref={recordingActionRef}
                    type="button"
                    size={variant === "search" ? "icon-sm" : "icon"}
                    variant="primary"
                    aria-label={phase === "recording" ? "Stop recording" : "Use recording"}
                    className="shrink-0 rounded-full"
                    onClick={() => {
                      confirmed.current = true;
                      setPhase("processing");
                      if (recorder.current?.state === "recording") recorder.current.stop();
                      else void finishRecording.current?.();
                    }}
                  >
                    <HugeiconsIcon icon={StopIcon} size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent
                  shortcut={variant === "search" ? "Enter" : undefined}
                  onEscapeKeyDown={variant === "search" ? cancelWithSound : undefined}
                >
                  {phase === "recording" ? "Stop recording" : "Use recording"}
                </TooltipContent>
              </Tooltip>
            ) : null}
            {afterMic}
          </div>
        </div>
      </VoiceBeam>
      {error && (
        <p id={`${inputId}-dictation-error`} role="alert" className="text-p-sm text-danger-700">
          {error}
        </p>
      )}
    </div>
  );
}
