import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Upload,
  Eye,
  Trash2,
  Clock,
  Check,
  X,
} from 'lucide-react';
import { validateDocumentFile, formatBytes } from '@/utils/fileValidation';
import {
  CENTRE_TYPES,
  CENTRE_DOCUMENTS_MATRIX,
  normalizeCentreType,
} from './constants';

export function Submodule3Documents({
  documents = [],
  centreType,
  organizationType = 'Trust',
  isReadOnly = false,
  reviewStatus = 'NOT_STARTED',
  reworkReason = '',
  onUploadDocument,
  onDeleteDocument,
  onViewDocument,
  uploadingDocType = null,
  uploadingDocTypes = [],
}) {
  const isRework = reviewStatus === 'REWORK_REQUIRED';
  const isVerified = reviewStatus === 'VERIFIED';

  // Selected Centre Type: driven dynamically from Submodule 1 ("Centre Type / Legal Entity" dropdown)
  const hasEntityType = Boolean(centreType || organizationType);
  const selectedType = hasEntityType ? normalizeCentreType(centreType || organizationType) : '';
  const [localError, setLocalError] = useState(null);

  // Generate dynamic checklist: Common 8 Legal Docs + Entity Specific Docs
  const commonDocs = CENTRE_DOCUMENTS_MATRIX.COMMON || [];
  const specificDocs = selectedType ? (CENTRE_DOCUMENTS_MATRIX[selectedType] || []) : [];
  const checklist = [...commonDocs, ...specificDocs];

  // Helper to match uploaded documents with checklist items (including legacy aliases)
  const findUploadedDoc = (itemKey) => {
    const ik = itemKey.toLowerCase();
    return documents.find((d) => {
      const dt = d.documentType?.toLowerCase();
      if (dt === ik) return true;
      if (ik === 'electricity_bill' && dt === 'current_electricity_bill') return true;
      if (ik === 'current_electricity_bill' && dt === 'electricity_bill') return true;
      if (
        ik === 'registration_certificate' &&
        (dt === 'shop_act' || dt === 'msme_certificate' || dt === 'establishment_documents' || dt === 'gst_certificate' || dt === 'gst_document')
      ) {
        return true;
      }
      if (
        ik === 'trust_deed_society_certificate' &&
        (dt === 'trust_deed' || dt === 'society_certificate' || dt === 'trust_society_certificate')
      ) {
        return true;
      }
      if (ik === 'members_list' && (dt === 'trustee_list' || dt === 'trustees_list')) {
        return true;
      }
      if (ik === 'pan_card' && (dt === 'centre_pan' || dt === 'proprietor_pan')) {
        return true;
      }
      return false;
    });
  };

  const handleFileChange = async (item, file) => {
    if (!file) return;
    setLocalError(null);

    // PDF format requirement validation
    if (file.type && file.type !== 'application/pdf') {
      setLocalError(`[${item.label}] Only PDF format is accepted. Please upload a valid .pdf file.`);
      return;
    }

    const validation = await validateDocumentFile(file);
    if (!validation.success) {
      setLocalError(`[${item.label}] ${validation.error}`);
      return;
    }

    if (onUploadDocument) {
      try {
        await onUploadDocument({
          documentType: item.key,
          documentName: item.label,
          fileName: validation.fileName,
          fileUrl: validation.fileUrl,
          fileSize: validation.finalSizeBytes,
          mimeType: 'application/pdf',
          centreType: selectedType,
        });
      } catch (err) {
        setLocalError(err.message || 'Failed to upload document.');
      }
    }
  };

  // Calculate uploaded count for current checklist
  const uploadedCount = checklist.filter((item) => Boolean(findUploadedDoc(item.key))).length;
  const mandatoryCount = checklist.filter((item) => item.mandatory).length;
  const uploadedMandatoryCount = checklist.filter(
    (item) => item.mandatory && Boolean(findUploadedDoc(item.key))
  ).length;

  const currentTypeMeta =
    CENTRE_TYPES.find((t) => t.value === selectedType) || { label: 'Not Selected' };

  return (
    <div className="submodule-content" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* ── Status / Rework Banner ── */}
      {isRework && (
        <div
          style={{
            padding: '14px 18px',
            borderRadius: 'var(--radius-md, 8px)',
            background: 'var(--color-danger-bg, #fef2f2)',
            border: '1px solid var(--color-danger-border, #fca5a5)',
            color: 'var(--color-danger, #b91c1c)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
          }}
        >
          <AlertCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: 4 }}>
              Rework Required for Compliance Documents
            </div>
            <div style={{ fontSize: '0.875rem', lineHeight: 1.5 }}>
              {reworkReason ||
                'One or more mandatory compliance documents have been rejected or require re-upload.'}
            </div>
          </div>
        </div>
      )}

      {isVerified && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md, 8px)',
            background: 'var(--color-success-bg, #f0fdf4)',
            border: '1px solid var(--color-success-border, #86efac)',
            color: 'var(--color-success, #15803d)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: '0.875rem',
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={18} />
          All mandatory compliance documents verified and approved.
        </div>
      )}

      {localError && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 'var(--radius-md, 6px)',
            background: 'var(--color-danger-bg, #fef2f2)',
            border: '1px solid var(--color-danger-border, #fca5a5)',
            color: 'var(--color-danger, #b91c1c)',
            fontSize: '0.8125rem',
          }}
        >
          {localError}
        </div>
      )}

      {/* ── Dynamic Document Dossier (Driven by Submodule 1 Legal Entity) ── */}
      <div className="card" style={{ padding: 24 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <FileText size={20} color="var(--color-primary, #2563eb)" />
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary, #1e293b)' }}>
                Compliance & Legal Document Dossier
              </h3>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '0.8125rem', color: 'var(--text-secondary, #64748b)' }}>
              Showing <strong>8 Common Legal Documents</strong> + <strong>{specificDocs.length} Entity-Specific Documents</strong> for{' '}
              <strong style={{ color: 'var(--color-primary, #2563eb)' }}>{currentTypeMeta.label}</strong> (as configured in Basic Information). All files must be in <strong>PDF format</strong> (Max 10 MB).
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span
              className="badge"
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                padding: '5px 10px',
                background: '#eff6ff',
                color: '#1d4ed8',
                border: '1px solid #bfdbfe',
              }}
            >
              Entity: {currentTypeMeta.label}
            </span>
            <span
              className="badge"
              style={{
                fontSize: '0.75rem',
                background: uploadedMandatoryCount === mandatoryCount ? '#f0fdf4' : '#fffbeb',
                color: uploadedMandatoryCount === mandatoryCount ? '#16a34a' : '#d97706',
                border: uploadedMandatoryCount === mandatoryCount ? '1px solid #bbf7d0' : '1px solid #fde68a',
                padding: '5px 10px',
                fontWeight: 600,
              }}
            >
              Mandatory: {uploadedMandatoryCount} / {mandatoryCount}
            </span>
            <span className="badge badge-subtle" style={{ fontSize: '0.75rem', padding: '5px 10px' }}>
              Total: {uploadedCount} / {checklist.length} Uploaded
            </span>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th style={{ width: '45%' }}>Document Name & Description</th>
                <th style={{ width: '15%' }}>Requirement</th>
                <th style={{ width: '16%' }}>Audit Status</th>
                <th style={{ width: '16%' }}>Upload / Replace</th>
                <th style={{ width: '8%', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {checklist.map((item) => {
                const uploaded = findUploadedDoc(item.key);
                const isUploadingThis =
                  uploadingDocTypes.includes(item.key) || uploadingDocType === item.key;
                const isDocVerified = uploaded?.status === 'Verified' || uploaded?.status === 'VERIFIED';
                const isDocRejected = uploaded?.status === 'Rejected' || uploaded?.status === 'REWORK_REQUIRED';

                return (
                  <tr key={item.key}>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary, #1e293b)' }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary, #64748b)', marginTop: 2 }}>
                        {item.hint}
                      </div>
                      {uploaded && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted, #94a3b8)', marginTop: 3 }}>
                          File: {uploaded.fileName} ({formatBytes(uploaded.fileSize)}) • v{uploaded.version || 1}
                        </div>
                      )}
                    </td>

                    <td>
                      {item.mandatory ? (
                        <span style={{ color: 'var(--color-danger, #dc2626)', fontWeight: 600, fontSize: '0.8125rem' }}>
                          Mandatory *
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted, #94a3b8)', fontSize: '0.8125rem' }}>
                          Optional (if rented)
                        </span>
                      )}
                    </td>

                    <td>
                      {uploaded ? (
                        <span
                          className={`badge ${
                            isDocVerified
                              ? 'badge-success'
                              : isDocRejected
                              ? 'badge-danger'
                              : 'badge-warning'
                          }`}
                        >
                          {uploaded.status}
                        </span>
                      ) : (
                        <span className="badge badge-subtle">Pending Upload</span>
                      )}
                      {uploaded?.rejectionReason && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--color-danger, #dc2626)', marginTop: 4 }}>
                          Reason: {uploaded.rejectionReason}
                        </div>
                      )}
                    </td>

                    <td>
                      {!isReadOnly && (
                        <label
                          className={`btn btn-xs ${uploaded ? 'btn-secondary' : 'btn-primary'}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            cursor: isUploadingThis ? 'not-allowed' : 'pointer',
                          }}
                        >
                          <Upload size={12} className={isUploadingThis ? 'animate-spin' : ''} />
                          {isUploadingThis ? 'Uploading...' : uploaded ? 'Replace PDF' : 'Upload PDF'}
                          <input
                            type="file"
                            accept=".pdf,application/pdf"
                            style={{ display: 'none' }}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (file) {
                                handleFileChange(item, file);
                              }
                            }}
                            disabled={isUploadingThis}
                          />
                        </label>
                      )}
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                        {uploaded && (
                          <button
                            type="button"
                            className="btn btn-xs btn-secondary"
                            onClick={() => onViewDocument && onViewDocument(uploaded)}
                            title="View / Download Document"
                          >
                            <Eye size={12} />
                          </button>
                        )}
                        {uploaded && !isReadOnly && !isDocVerified && (
                          <button
                            type="button"
                            className="btn btn-xs btn-danger"
                            onClick={() => onDeleteDocument && onDeleteDocument(uploaded.id)}
                            title="Delete Document"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Submodule3Documents;