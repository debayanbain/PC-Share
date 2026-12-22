/** Default name for a saved command, e.g. cmd-20261222-131530.txt */
export function defaultTextName(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return (
    `cmd-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}` +
    `-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.txt`
  );
}

/**
 * Extensions a saved text may keep. Any other ending gets ".txt" added, so Windows never
 * treats a saved text as a program: "me@mail.com" would otherwise be a .com executable.
 */
const TEXT_EXTENSIONS = new Set(['txt', 'sh', 'bat', 'cmd', 'ps1', 'md', 'json', 'csv', 'log']);

/**
 * Makes a file name safe for Windows: removes characters Windows does not allow and
 * trailing dots/spaces. For text (isText = true) the extension must be in TEXT_EXTENSIONS,
 * otherwise ".txt" is added.
 */
export function cleanName(raw: string, fallback: string, isText: boolean): string {
  let name = raw
    .trim()
    .replace(/[\\/:*?"<>|\x00-\x1f]/g, '_')
    .replace(/[. ]+$/, '');
  if (!name) name = fallback;
  if (isText && !TEXT_EXTENSIONS.has(extensionOf(name))) name += '.txt';
  return name;
}

/** "cmd-1.txt" + "sh" -> "cmd-1.sh"; a name without an extension just gets one. */
export function withExtension(name: string, ext: string): string {
  const trimmed = name.trim();
  const dot = trimmed.lastIndexOf('.');
  const base = dot > 0 ? trimmed.slice(0, dot) : trimmed;
  return `${base || 'cmd'}.${ext}`;
}

/** Lower-case extension without the dot; '' when there is none (".bashrc" has none). */
export function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

const MIME: Record<string, string> = {
  txt: 'text/plain',
  md: 'text/markdown',
  csv: 'text/csv',
  json: 'application/json',
  xml: 'text/xml',
  html: 'text/html',
  sh: 'application/x-sh',
  ps1: 'text/plain',
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  zip: 'application/zip',
};

/**
 * Mime type from the file name.
 * Unknown types (like .bat) get octet-stream so Android does not rename the file.
 */
export function mimeFor(name: string): string {
  const ext = name.includes('.') ? name.split('.').pop()!.toLowerCase() : '';
  return MIME[ext] ?? 'application/octet-stream';
}
