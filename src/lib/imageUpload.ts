// Rules for photos uploaded to the `images` bucket (logo, cover, service photo, gallery, collection).
// They mirror the bucket settings and the storage policies in
// supabase/migrations/20261211_01_storage_lockdown.sql: 8 MB, images only, and every file goes under
// a folder named after the signed-in user, which is what lets her (and only her) replace or delete it.

export const IMAGE_MAX_BYTES = 8 * 1024 * 1024;

const EXTENSION_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export const IMAGE_MIME_TYPES = Object.keys(EXTENSION_BY_MIME);

export const IMAGE_TOO_LARGE_MESSAGE = 'This photo is over 8 MB. Pick a smaller one.';
export const IMAGE_WRONG_TYPE_MESSAGE = 'This file type is not supported. Use a JPG, PNG, WEBP or GIF photo.';
export const IMAGE_SIGNED_OUT_MESSAGE = 'Your session has expired. Sign in again to upload photos.';

/** An upload refused for a reason the pro can act on. Its message is written to be shown as is. */
export class ImageUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ImageUploadError';
  }
}

/** The reason this file cannot be uploaded, or null when it can. */
export function imageFileProblem(file: { size: number; type: string }): string | null {
  if (!IMAGE_MIME_TYPES.includes(file.type)) return IMAGE_WRONG_TYPE_MESSAGE;
  if (file.size > IMAGE_MAX_BYTES) return IMAGE_TOO_LARGE_MESSAGE;
  return null;
}

/** `<uid>/<folder>/<id>.<ext>`. The extension comes from the MIME type, not from the file name. */
export function imageObjectPath(userId: string, folder: string, mimeType: string, id: string): string {
  return `${userId}/${folder}/${id}.${EXTENSION_BY_MIME[mimeType] ?? 'jpg'}`;
}

/** What to show after a failed upload: the precise reason when there is one, else `fallback`. */
export function uploadErrorMessage(err: unknown, fallback: string): string {
  return err instanceof ImageUploadError ? err.message : fallback;
}
