import React, { useEffect, useState } from 'react';
import { X, Download, Loader2, AlertCircle } from 'lucide-react';
import { apiClient } from '@/services/apiClient';
import { ENDPOINTS } from '@/services/endpoints';
import { resolvePreviewResource } from '@/utils/documentPreview';

export function DocPreviewModal({ previewUrl, onClose }) {
  const [resolved, setResolved] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!previewUrl) {
      setResolved(null);
      setError(null);
      return;
    }

    let cancelled = false;
    let activeBlobUrl = null;

    const loadPreview = async () => {
      setLoading(true);
      setError(null);
      try {
        const input =
          typeof previewUrl === 'string'
            ? { fileUrl: previewUrl, fileName: 'document' }
            : previewUrl;

        let candidateUrl = input.fileUrl || input.downloadUrl || '';
        let mimeType = input.mimeType;

        if (input.assetId || candidateUrl.includes('/api/v1/storage/') || candidateUrl.includes('/api/v1/centre/media/')) {
          const mediaMatch = candidateUrl.match(/\/api\/v1\/centre\/media\/([^/?]+)/);
          const assetId = input.assetId || input.id || mediaMatch?.[1];
          if (assetId) {
            const res = await apiClient.get(`/centre/media/${assetId}`);
            if (res && res.success && res.data?.downloadUrl) {
              candidateUrl = res.data.downloadUrl;
              mimeType = res.data.mimeType || mimeType;
            }
          }
        } else if (input.docId || candidateUrl.includes('/api/v1/centre/documents/')) {
          const docMatch = candidateUrl.match(/\/api\/v1\/centre\/documents\/([^/?]+)/);
          const docId = input.docId || docMatch?.[1];
          if (docId) {
            const res = await apiClient.get(ENDPOINTS.CENTRE_PORTAL.DOC_DOWNLOAD(docId));
            if (res && res.success && res.data?.fileUrl) {
              candidateUrl = res.data.fileUrl;
              mimeType = res.data.mimeType || mimeType;
            }
          }
        }

        const out = await resolvePreviewResource({
          fileUrl: candidateUrl,
          fileName: input.fileName || 'document',
          mimeType,
        });

        if (cancelled) {
          if (out?.isBlob && out?.url) URL.revokeObjectURL(out.url);
          return;
        }

        if (!out?.url) {
          setError('No valid file source found for preview.');
          setResolved(null);
        } else {
          if (out.isBlob) activeBlobUrl = out.url;
          setResolved({
            url: out.url,
            mimeType: out.mimeType || mimeType || '',
            title: input.title || input.fileName || 'Document Preview',
            fileName: input.fileName || 'document',
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || 'Failed to load document preview.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadPreview();

    return () => {
      cancelled = true;
      if (activeBlobUrl) URL.revokeObjectURL(activeBlobUrl);
    };
  }, [previewUrl]);

  if (!previewUrl) return null;

  const isImage =
    resolved?.mimeType?.startsWith('image/') ||
    resolved?.url?.startsWith('data:image/') ||
    /\.(jpeg|jpg|png|gif|webp)$/i.test(resolved?.fileName || '');

  return (
    <div className="modal-backdrop" style={{ zIndex: 1300 }} onClick={onClose}>
      <div
        className="modal modal-lg"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 860, height: '82vh', display: 'flex', flexDirection: 'column', background: '#ffffff' }}
      >
        <div className="modal-header" style={{ background: '#ffffff' }}>
          <h3 className="modal-title">{resolved?.title || 'Document Preview'}</h3>
          <button className="btn-ghost" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body" style={{ flex: 1, padding: 0, overflow: 'hidden', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#64748b' }}>
              <Loader2 size={18} className="animate-spin" /> Loading preview...
            </div>
          ) : error ? (
            <div style={{ padding: 24, textAlign: 'center', color: '#dc2626', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <AlertCircle size={28} />
              <span>{error}</span>
            </div>
          ) : resolved?.url ? (
            isImage ? (
              <img src={resolved.url} alt={resolved.title} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            ) : (
              <iframe src={resolved.url} title={resolved.title} style={{ width: '100%', height: '100%', border: 'none', background: '#ffffff' }} />
            )
          ) : null}
        </div>
        <div className="modal-footer" style={{ background: '#ffffff' }}>
          {resolved?.url && (
            <a href={resolved.url} download={resolved.fileName || 'document'} className="btn btn-sm btn-secondary">
              <Download size={14} /> Download
            </a>
          )}
          <button className="btn btn-sm btn-primary" onClick={onClose}>Close Preview</button>
        </div>
      </div>
    </div>
  );
}
