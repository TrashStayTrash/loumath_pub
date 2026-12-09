const SKIP_KEY = " ";
const BLOCKING_SELECTOR = "input, textarea, select, button, a, [contenteditable='true'], [role='dialog'], [role='button']";

/** True for the Space key when no text field, button or dialog has the focus. */
export function isSkipVoiceKeyAllowed(event: KeyboardEvent): boolean {
  if (event.key !== SKIP_KEY || event.repeat) return false;
  const target = event.target instanceof Element ? event.target : null;
  return target === null || target.closest(BLOCKING_SELECTOR) === null;
}
