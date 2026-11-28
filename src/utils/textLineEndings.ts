const LINE_BREAK_PATTERN = /\r\n?/g;

/** Normalize CRLF and lone CR to the LF representation CodeMirror keeps in memory. */
export function normalizeLineEndings(text: string): string {
  return text.replace(LINE_BREAK_PATTERN, '\n');
}

/** Compare document text independent of the file's on-disk newline convention. */
export function documentTextsEqual(left: string, right: string): boolean {
  return left === right || normalizeLineEndings(left) === normalizeLineEndings(right);
}

/** True when the payload carries a real text change rather than a newline-only representation difference. */
export function documentTextChanged(previous: string, next: string): boolean {
  return !documentTextsEqual(previous, next);
}
