/**
 * The text of an OSC 52 clipboard write, `Pc;Pd` with `Pd` the text in
 * base64. Gives undefined for a query (`?`), an empty text, which clears
 * the clipboard in some terminals, and data that is not base64.
 */
export function parseOsc52(data: string): string | undefined {
  const separator = data.indexOf(';');
  if (separator === -1) {
    return undefined;
  }
  const encoded = data.slice(separator + 1);
  if (encoded === '' || encoded === '?') {
    return undefined;
  }
  try {
    const bytes = Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return undefined;
  }
}
