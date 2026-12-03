# Shared dictation

`DictationInput` is the canonical dictation composition, used by AI Fill and global search.
It owns microphone access, recording, cancellation, listening animation, and on-device
Whisper transcription. No audio is uploaded; the worker/model loads only after confirmation.

- `variant="composer"` (default): multiline prompt and integrated bottom controls.
- `variant="search"`: single-line input with inline controls; native input attributes and
  ref are forwarded through `inputProps`/`inputRef` to retain combobox keyboard semantics.
- `value`/`onChange`: controlled text; a confirmed transcript appends without rewriting.
- `onBusyChange`: caller locks competing edits/actions while recording or transcribing.
- `inputId`: unique stable ID, also used for focus restoration.
- `lifecycleKey`: cancels/discards recording when the field/context changes.
- `micLabel`: accessible context-specific name; hover tooltip stays “Dictate”.

Unmount on dialog close/workspace change: cleanup stops tracks, terminates the worker,
and discards late microphone/transcription results. Errors retain existing text. The
search variant normalizes transcript whitespace and checks `inputProps.maxLength` before
calling `onChange`. Search dictation never opens a result or executes a command.

Reuse this composition rather than copying its recorder or animation. AI Fill callers
retain `VoiceInstructionInput` as their field-aware compatibility adapter. For search,
Escape during dictation cancels first; the next Escape closes the palette.
