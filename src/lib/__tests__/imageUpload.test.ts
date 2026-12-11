/**
 * Photo upload rules for the `images` bucket. They mirror the bucket limits and the storage policies
 * of supabase/migrations/20261211_01_storage_lockdown.sql.
 */
import { describe, it, expect } from 'vitest';
import sql from '../../../supabase/migrations/20261211_01_storage_lockdown.sql?raw';
import {
  IMAGE_MAX_BYTES,
  IMAGE_MIME_TYPES,
  IMAGE_TOO_LARGE_MESSAGE,
  IMAGE_WRONG_TYPE_MESSAGE,
  ImageUploadError,
  imageFileProblem,
  imageObjectPath,
  uploadErrorMessage,
} from '../imageUpload';

const UID = '0b6e5773-60c8-4d9f-8336-2fc55f40f2f1';

describe('imageFileProblem', () => {
  it('accepts the formats the buckets allow, up to 5 MB', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp', 'image/gif']) {
      expect(imageFileProblem({ size: IMAGE_MAX_BYTES, type })).toBeNull();
    }
  });

  it('rejects a file over 5 MB with a message to show', () => {
    expect(imageFileProblem({ size: IMAGE_MAX_BYTES + 1, type: 'image/jpeg' })).toBe(IMAGE_TOO_LARGE_MESSAGE);
  });

  it('rejects anything that is not one of the allowed images', () => {
    for (const type of ['image/heic', 'image/svg+xml', 'application/pdf', 'text/html', '']) {
      expect(imageFileProblem({ size: 10, type })).toBe(IMAGE_WRONG_TYPE_MESSAGE);
    }
  });
});

describe('imageObjectPath', () => {
  it('puts the user id first, which is what the storage policy checks', () => {
    const path = imageObjectPath(UID, 'services', 'image/png', 'abc');
    expect(path).toBe(`${UID}/services/abc.png`);
    expect(path.split('/')[0]).toBe(UID);
  });

  it('takes the extension from the MIME type', () => {
    expect(imageObjectPath(UID, 'covers', 'image/jpeg', 'x')).toBe(`${UID}/covers/x.jpg`);
    expect(imageObjectPath(UID, 'covers', 'image/webp', 'x')).toBe(`${UID}/covers/x.webp`);
  });
});

describe('uploadErrorMessage', () => {
  it('shows the precise reason for a refused file and the fallback for anything else', () => {
    expect(uploadErrorMessage(new ImageUploadError(IMAGE_TOO_LARGE_MESSAGE), 'Upload failed')).toBe(IMAGE_TOO_LARGE_MESSAGE);
    expect(uploadErrorMessage(new Error('new row violates row-level security policy'), 'Upload failed')).toBe('Upload failed');
    expect(uploadErrorMessage(null, 'Upload failed')).toBe('Upload failed');
  });
});

describe('the migration and the client agree', () => {
  it('same size limit and same MIME types', () => {
    expect(sql).toContain(`file_size_limit = ${IMAGE_MAX_BYTES}`);
    const list = /allowed_mime_types = ARRAY\[([^\]]+)\]/.exec(sql)?.[1] ?? '';
    const inSql = list.split(',').map((s) => s.trim().replace(/'/g, '')).sort();
    expect(inSql).toEqual([...IMAGE_MIME_TYPES].sort());
  });

  it('no write policy is open to anonymous visitors', () => {
    const body = sql.slice(sql.indexOf('\nBEGIN;'));
    const writes = body.match(/CREATE POLICY[^;]+FOR (INSERT|UPDATE|DELETE)[^;]+;/g) ?? [];
    expect(writes.length).toBeGreaterThan(0);
    for (const policy of writes) expect(policy).toContain('TO authenticated');
  });
});
