/**
 * Password masking for NitroUI 0.4.
 *
 * NitroUI's TextInput has no `secureTextEntry` prop yet, so the native field
 * only ever holds bullets. `onBeforeTextChange` receives the native proposal
 * (previous bullets + the characters just typed), and we rebuild the real
 * password from it. The native view never stores the plain password.
 *
 * Selection is tracked separately (onSelectionChanged) so edits in the middle
 * of the field are attributed to the right indexes even though every display
 * character is identical.
 */

export type TextSelection = { start: number; end: number }

export type MaskedEdit = {
  /** Text that should be displayed in the native field (always bullets). */
  display: string
  /** Real password after applying the edit. */
  password: string
  /** Expected caret/selection after the edit, in display coordinates. */
  selection: TextSelection
}

export const PASSWORD_MASK = '•'
export const MAX_PASSWORD_LENGTH = 128

type Edit = { password: string; caret: number }

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/**
 * Apply the edit using the last known selection. Returns null when the proposed
 * text does not match that selection, which means the tracked selection is stale
 * and the caller must fall back to a diff.
 */
function applySelectionEdit(
  previousDisplay: string,
  password: string,
  selection: TextSelection,
  proposedText: string,
): Edit | null {
  const start = clamp(selection.start, 0, previousDisplay.length)
  const end = clamp(selection.end, start, previousDisplay.length)
  const suffixLength = previousDisplay.length - end

  if (suffixLength > proposedText.length) return null
  if (previousDisplay.slice(0, start) !== proposedText.slice(0, start)) return null
  if (previousDisplay.slice(end) !== proposedText.slice(proposedText.length - suffixLength)) {
    return null
  }

  const insertedLength = proposedText.length - start - suffixLength
  // A selection replacement never has a negative insertion length. Backspace
  // and forward-delete at a collapsed caret are handled separately below.
  if (insertedLength < 0) return null

  const inserted = proposedText.slice(start, start + insertedLength)
  return {
    password: password.slice(0, start) + inserted + password.slice(end),
    caret: start + inserted.length,
  }
}

/**
 * Handle a backspace or forward-delete at a collapsed caret. The direction is
 * inferred by which side still matches the previous display.
 */
function applyCaretDeletion(
  previousDisplay: string,
  password: string,
  caret: number,
  proposedText: string,
): Edit | null {
  const removed = previousDisplay.length - proposedText.length
  if (removed <= 0) return null

  const position = clamp(caret, 0, previousDisplay.length)

  const backspaceStart = position - removed
  if (
    backspaceStart >= 0 &&
    previousDisplay.slice(0, backspaceStart) === proposedText.slice(0, backspaceStart) &&
    previousDisplay.slice(position) === proposedText.slice(backspaceStart)
  ) {
    return {
      password: password.slice(0, backspaceStart) + password.slice(position),
      caret: backspaceStart,
    }
  }

  if (
    previousDisplay.slice(0, position) === proposedText.slice(0, position) &&
    previousDisplay.slice(position + removed) === proposedText.slice(position)
  ) {
    return {
      password: password.slice(0, position) + password.slice(position + removed),
      caret: position,
    }
  }

  return null
}

/**
 * Last resort: locate the changed span by comparing the two texts. Works for
 * insertions and selection replacements; only ambiguous when the track of
 * identical mask characters makes the deleted position unknowable.
 */
function applyDiffEdit(
  previousDisplay: string,
  password: string,
  proposedText: string,
): Edit {
  let start = 0
  const limit = Math.min(previousDisplay.length, proposedText.length)
  while (start < limit && previousDisplay[start] === proposedText[start]) {
    start++
  }

  let previousEnd = previousDisplay.length
  let proposedEnd = proposedText.length
  while (
    previousEnd > start &&
    proposedEnd > start &&
    previousDisplay[previousEnd - 1] === proposedText[proposedEnd - 1]
  ) {
    previousEnd--
    proposedEnd--
  }

  const removed = previousEnd - start
  const inserted = proposedText.slice(start, proposedEnd)
  return {
    password: password.slice(0, start) + inserted + password.slice(start + removed),
    caret: start + inserted.length,
  }
}

/**
 * Rebuild the password after a native edit and return the masked display text.
 * Rejected edits (too long, inconsistent state) return the previous display and
 * leave the password untouched.
 */
export function maskPasswordEdit(
  previousDisplay: string,
  password: string,
  selection: TextSelection,
  proposedText: string,
): MaskedEdit {
  const edit =
    applySelectionEdit(previousDisplay, password, selection, proposedText) ??
    applyCaretDeletion(previousDisplay, password, selection.start, proposedText) ??
    applyDiffEdit(previousDisplay, password, proposedText)

  if (edit.password.length > MAX_PASSWORD_LENGTH) {
    return {
      display: previousDisplay,
      password,
      selection: { start: selection.start, end: selection.end },
    }
  }

  const display = PASSWORD_MASK.repeat(edit.password.length)
  const caret = clamp(edit.caret, 0, display.length)
  return { display, password: edit.password, selection: { start: caret, end: caret } }
}
