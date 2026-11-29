/**
 * Hand a generated file (a CSV export) to the person.
 *
 * In a browser this is the usual download. Inside the Nelsy app a web download does nothing
 * (the iOS web view has no downloads folder), so the file is written to the app's cache and
 * the system share sheet opens: save to Files, AirDrop, mail it, open it in Numbers.
 *
 * The native plugins are imported only inside the app, so the website bundle does not carry them.
 */

function isNativeApp(): boolean {
  try {
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    return !!cap?.isNativePlatform?.();
  } catch {
    return false;
  }
}

function browserDownload(fileName: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Resolves once the download started or the share sheet closed. Never throws. */
export async function saveTextFile(fileName: string, text: string, mimeType = 'text/csv;charset=utf-8'): Promise<void> {
  const blob = new Blob([text], { type: mimeType });
  if (!isNativeApp()) {
    browserDownload(fileName, blob);
    return;
  }
  try {
    const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
    const written = await Filesystem.writeFile({ path: fileName, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: fileName, files: [written.uri] });
  } catch (err) {
    // Closing the share sheet without choosing anything also lands here: nothing to report.
    console.warn('[saveFile] share did not complete', err);
  }
}
