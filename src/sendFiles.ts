import { copyFile } from './storage';

/** A file to copy: from the Share menu (a path) or from the file chooser (a content:// URI). */
export type IncomingFile = {
  path: string;
  fileName?: string | null;
  mimeType?: string | null;
};

export type SendResult = { ok: boolean; message: string };

/**
 * Copies files one by one into Download/PC-Share. One failed file does not stop the others.
 * Returns the status line to show.
 */
export async function sendFiles(files: IncomingFile[]): Promise<SendResult> {
  let saved = 0;
  let lastName = '';
  for (const f of files) {
    try {
      lastName = await copyFile(f.path, f.fileName, f.mimeType);
      saved++;
    } catch {
      // keep going with the other files
    }
  }

  const total = files.length;
  const failed = total - saved;
  if (saved === 0) return { ok: false, message: total === 1 ? 'Could not copy the file' : 'Could not copy the files' };
  if (failed > 0) return { ok: false, message: `Saved ${saved} of ${total} files. ${failed} could not be copied.` };
  if (saved === 1) return { ok: true, message: `Saved: ${lastName}` };
  return { ok: true, message: `Saved ${saved} files to PC-Share` };
}
