export const tdsNumberShortcutHint = "Press the number key shown beside the option you want.";

export function selectTdsOptionByNumber(event: KeyboardEvent, container: HTMLElement) {
  if (
    event.defaultPrevented ||
    event.isComposing ||
    event.repeat ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return;

  const number = /^Numpad([1-9])$/.exec(event.code)?.[1] ?? event.key;
  if (!/^[1-9]$/.test(number)) return;

  const target = event.target;
  if (!(target instanceof Element)) return;
  if (!container.contains(target) && !target.contains(container)) return;
  if (target.closest('input, textarea, select, [contenteditable], [role="textbox"]')) return;

  const option = container.querySelector<HTMLElement>(`[aria-keyshortcuts="${number}"]`);
  if (!option || option.matches(":disabled")) return;
  event.preventDefault();
  option.focus();
  if (option instanceof HTMLButtonElement) option.click();
}
