import { apiClient } from '@/services/apiClient';

/**
 * Converts a data: URI or raw base64 string into a browser Blob URL.
 * Prevents Chrome's `about:blank#blocked` and data-URI length limits.
 */
export function dataUrlToBlobUrl(dataUrl, fallbackMimeType = 'application/pdf') {
  if (!dataUrl || typeof dataUrl !== 'string') return null;

  let mimeType = fallbackMimeType;
  let base64Payload = dataUrl;

  if (dataUrl.startsWith('data:')) {
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) return null;
    const header = dataUrl.slice(5, commaIdx);
    const mimePart = header.split(';')[0];
    if (mimePart) mimeType = mimePart;
    base64Payload = dataUrl.slice(commaIdx + 1);
  }

  try {
    const cleanBase64 = base64Payload.replace(/\s/g, '');
    const binaryStr = atob(cleanBase64);
    const len = binaryStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    return {
      url: URL.createObjectURL(blob),
      mimeType,
      isBlob: true,
    };
  } catch {
    return null;
  }
}

/**
 * Resolves any document/media URL (API path, data URI, raw base64, http(s), or blob)
 * into a safe in-app preview object `{ url, mimeType, isBlob }`.
 */
export async function resolvePreviewResource(doc = {}) {
  const fallbackMime =
    doc.mimeType ||
    (doc.fileName && /\.(png|jpe?g|webp|gif)$/i.test(doc.fileName)
      ? 'image/jpeg'
      : 'application/pdf');

  let rawUrl = doc.fileUrl || doc.downloadUrl || '';

  // If URL points to an authenticated API download endpoint (e.g. /api/v1/centre/media/:id/download)
  if (rawUrl && rawUrl.startsWith('/api/v1/')) {
    const endpoint = rawUrl.replace(/^\/api\/v1/, '').replace(/\/download$/, '');
    const res = await apiClient.get(endpoint);
    if (res && res.success && (res.data?.fileUrl || res.data?.downloadUrl)) {
      rawUrl = res.data.fileUrl || res.data.downloadUrl;
    } else {
      rawUrl = '';
    }
  }

  if (!rawUrl || typeof rawUrl !== 'string') {
    return null;
  }

  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://') || rawUrl.startsWith('blob:')) {
    return { url: rawUrl, mimeType: fallbackMime, isBlob: false };
  }

  // Convert data: URI or raw base64 string into a Blob URL
  return dataUrlToBlobUrl(rawUrl, fallbackMime);
}
