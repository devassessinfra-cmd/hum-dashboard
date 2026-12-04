import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Zap,
  Wifi,
  Upload,
  Eye,
  FileText,
  Camera,
  Trash2,
  Users,
} from 'lucide-react';
import {
  ELECTRICITY_CONNECTION_TYPES,
  GENERATOR_FUEL_TYPES,
  LAN_TYPES,
  BANDWIDTH_OPTIONS,
  ARRANGEMENT_TIME_OPTIONS,
  SPARE_HARDWARE_OPTIONS,
} from './constants';
import { validateDocumentFile, validateAndCompressPhoto, formatBytes } from '@/utils/fileValidation';

const parseBandwidthMbps = (label) => {
  if (!label || label === 'Other') return null;
  if (label === '1 Gbps') return 1000;
  const match = String(label).match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : null;
};

function YesNoField({ label, value, onChange, mandatory = false, disabled = false }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 10,
        flexWrap: 'wrap',
        padding: '10px 12px',
        borderRadius: 8,
        border: '1px solid var(--color-border, #e2e8f0)',
        background: '#ffffff',
      }}
    >
      <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary, #1e293b)' }}>
        {label} {mandatory && <span style={{ color: 'var(--color-danger, #dc2626)' }}>*</span>}
      </span>
      <div style={{ display: 'inline-flex', gap: 6 }}>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(true)}
          style={{
            padding: '4px 12px',
            borderRadius: 6,
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: disabled ? 'default' : 'pointer',
            border: value === true ? '1px solid #16a34a' : '1px solid #cbd5e1',
            background: value === true ? '#dcfce7' : '#f8fafc',
            color: value === true ? '#15803d' : '#475569',
          }}
        >
          Yes
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(false)}
          style={{
            padding: '4px 12px',
            borderRadius: 6,
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: disabled ? 'default' : 'pointer',
            border: value === false ? '1px solid #dc2626' : '1px solid #cbd5e1',
            background: value === false ? '#fee2e2' : '#f8fafc',
            color: value === false ? '#b91c1c' : '#475569',
          }}
        >
          No
        </button>
      </div>
    </div>
  );
}

function MediaUploadBox({
  label,
  mandatory = false,
  multiple = true,
  isDocument = false,
  assets = [],
  uploadingKey,
  fieldKey,
  disabled = false,
  onUploadFiles,
  onDeleteAsset,
  onPreviewAsset,
}) {
  const isUploading = Boolean(
    Array.isArray(uploadingKey)
      ? uploadingKey.some((k) => k === fieldKey || String(k).endsWith(`:${fieldKey}`))
      : uploadingKey &&
          (uploadingKey === fieldKey || String(uploadingKey).endsWith(`:${fieldKey}`))
  );

  return (
    <div
      style={{
        padding: '12px 14px',
        borderRadius: 8,
        border: '1px dashed var(--color-border, #cbd5e1)',
        background: '#f8fafc',
        minWidth: 0,
        maxWidth: '100%',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#334155', display: 'flex', alignItems: 'center', gap: 6 }}>
          {isDocument ? <FileText size={14} color="#2563eb" /> : <Camera size={14} color="#2563eb" />}
          <span>{label}</span>
          {mandatory && <span style={{ color: '#dc2626' }}>*</span>}
          {!mandatory && <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 400 }}>(Optional)</span>}
        </div>

        <label
          className={`btn btn-xs ${assets.length > 0 ? 'btn-secondary' : 'btn-primary'}`}
          style={{
            cursor: disabled || isUploading ? 'not-allowed' : 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            opacity: disabled ? 0.6 : 1,
          }}
        >
          <Upload size={12} />
          {isUploading ? 'Uploading...' : multiple ? 'Upload Photo(s)' : assets.length > 0 ? 'Replace File' : 'Upload File'}
          <input
            type="file"
            accept={isDocument ? 'application/pdf,image/*' : 'image/*'}
            capture={!isDocument ? 'environment' : undefined}
            multiple={multiple}
            disabled={disabled || isUploading}
            style={{ display: 'none' }}
            onChange={(e) => {
              const files = Array.from(e.target.files || []);
              if (files.length > 0) onUploadFiles(files);
              e.target.value = '';
            }}
          />
        </label>
      </div>

      {assets.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8, minWidth: 0, maxWidth: '100%' }}>
          {assets.map((asset) => (
            <div
              key={asset.id}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 8px',
                borderRadius: 6,
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                fontSize: '0.72rem',
                maxWidth: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <CheckCircle2 size={12} color="#16a34a" style={{ flexShrink: 0 }} />
              <span style={{ flex: '1 1 auto', minWidth: 0, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {asset.fileName}
              </span>
              {asset.finalSizeBytes ? (
                <span style={{ color: '#94a3b8' }}>({formatBytes(asset.finalSizeBytes)})</span>
              ) : null}
              {onPreviewAsset && (
                <button
                  type="button"
                  onClick={() => onPreviewAsset(asset)}
                  title="View"
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#2563eb', padding: 2 }}
                >
                  <Eye size={12} />
                </button>
              )}
              {!disabled && onDeleteAsset && asset.status !== 'Verified' && (
                <button
                  type="button"
                  onClick={() => onDeleteAsset(asset.id)}
                  title="Remove"
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#dc2626', padding: 2 }}
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Submodule5PowerNetwork({
  powerNetwork = {},
  setPowerNetwork,
  isReadOnly = false,
  reviewStatus = 'NOT_STARTED',
  reworkReason = '',
  onUploadDocument,
  onDeleteDocument,
  onViewDocument,
  onUploadMedia,
  onDeleteMedia,
  documents = [],
  mediaAssets = [],
}) {
  const isRework = reviewStatus === 'REWORK_REQUIRED';
  const isVerified = reviewStatus === 'VERIFIED';
  const [uploadingKey, setUploadingKey] = useState(null);
  const [uploadError, setUploadError] = useState(null);

  const handleChange = (field, value) => {
    setPowerNetwork((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const getMediaList = (entityId, fieldKey) =>
    mediaAssets.filter(
      (m) =>
        m.isActive !== false &&
        m.entityType === 'POWER_NETWORK' &&
        m.entityId === entityId &&
        m.fieldKey === fieldKey
    );

  const networkDiagramDoc = documents.find((d) => d.documentType === 'network_diagram');

  const handleMediaUpload = async (files, { entityId, fieldKey, isDocument = false, allowMultiple = true }) => {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setUploadingKey(`${entityId}:${fieldKey}`);

    try {
      for (const file of files) {
        const result = isDocument
          ? file.type === 'application/pdf'
            ? await validateDocumentFile(file)
            : await validateAndCompressPhoto(file)
          : await validateAndCompressPhoto(file);

        if (!result.success) {
          setUploadError(result.error);
          return;
        }

        if (onUploadMedia) {
          await onUploadMedia({
            entityType: 'POWER_NETWORK',
            entityId,
            fieldKey,
            assetCategory: isDocument ? 'DOCUMENT' : 'PHOTO',
            fileName: result.fileName,
            fileUrl: result.fileUrl,
            fileSize: result.finalSizeBytes,
            mimeType: result.mimeType,
            allowMultiple,
          });
        }
      }
    } catch (err) {
      setUploadError(err.message || 'Upload failed.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleDiagramUpload = async (files) => {
    const file = files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploadingKey('NETWORK:network_diagram');
    try {
      const result =
        file.type === 'application/pdf'
          ? await validateDocumentFile(file)
          : await validateAndCompressPhoto(file);

      if (!result.success) {
        setUploadError(result.error);
        return;
      }

      if (onUploadDocument) {
        await onUploadDocument({
          documentType: 'network_diagram',
          documentName: 'Network Diagram',
          fileName: result.fileName,
          fileUrl: result.fileUrl,
          fileSize: result.finalSizeBytes,
          mimeType: result.mimeType,
        });
      }
    } catch (err) {
      setUploadError(err.message || 'Failed to upload Network Diagram.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handlePreviewMedia = (asset) => {
    if (onViewDocument && asset) {
      onViewDocument(asset);
    }
  };

  // Repeatable Network Administrators driven by networkAdminsCount
  const adminsCount = Math.max(0, Math.min(20, parseInt(powerNetwork.networkAdminsCount, 10) || 0));
  const rawAdmins = Array.isArray(powerNetwork.networkAdminsDetails)
    ? powerNetwork.networkAdminsDetails
    : [];
  const adminsList = Array.from({ length: adminsCount }, (_, idx) => ({
    name: rawAdmins[idx]?.name || '',
    contactNumber: rawAdmins[idx]?.contactNumber || '',
  }));

  const handleAdminsCountChange = (val) => {
    const num = val === '' ? '' : Math.max(0, Math.min(20, parseInt(val, 10) || 0));
    setPowerNetwork((prev) => {
      const count = num === '' ? 0 : num;
      const existing = Array.isArray(prev.networkAdminsDetails) ? prev.networkAdminsDetails : [];
      const resized = Array.from({ length: count }, (_, idx) => ({
        name: existing[idx]?.name || '',
        contactNumber: existing[idx]?.contactNumber || '',
      }));
      return {
        ...prev,
        networkAdminsCount: num,
        networkAdminsDetails: resized,
      };
    });
  };

  const handleAdminFieldChange = (idx, key, val) => {
    setPowerNetwork((prev) => {
      const existing = Array.isArray(prev.networkAdminsDetails) ? [...prev.networkAdminsDetails] : [];
      while (existing.length <= idx) existing.push({ name: '', contactNumber: '' });
      existing[idx] = { ...existing[idx], [key]: val };
      return { ...prev, networkAdminsDetails: existing };
    });
  };

  const spareItems = Array.isArray(powerNetwork.spareHardwareItems)
    ? powerNetwork.spareHardwareItems
    : [];

  const toggleSpareItem = (item) => {
    if (isReadOnly) return;
    const exists = spareItems.includes(item);
    const next = exists ? spareItems.filter((x) => x !== item) : [...spareItems, item];
    handleChange('spareHardwareItems', next);
  };

  return (
    <div className="submodule-content" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* ── Status / Rework Banners ── */}
      {isRework && (
        <div
          style={{
            padding: '14px 18px',
            borderRadius: 'var(--radius-md, 8px)',
            background: '#fef2f2',
            border: '1px solid #fca5a5',
            color: '#b91c1c',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
          }}
        >
          <AlertCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: 4 }}>
              Rework Required for Power &amp; Network Infrastructure
            </div>
            <div style={{ fontSize: '0.875rem', lineHeight: 1.5 }}>
              {reworkReason || 'Power backup or network connectivity specifications require revision.'}
            </div>
          </div>
        </div>
      )}

      {isVerified && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md, 8px)',
            background: '#f0fdf4',
            border: '1px solid #86efac',
            color: '#15803d',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: '0.875rem',
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={18} />
          Power Backup and Network Infrastructure verified and approved.
        </div>
      )}

      {uploadError && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 6,
            background: '#fef2f2',
            border: '1px solid #fca5a5',
            color: '#b91c1c',
            fontSize: '0.8125rem',
          }}
        >
          {uploadError}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          10.1 Power Backup Facilities
      ═══════════════════════════════════════════════════════════════════════ */}
      <div className="card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <Zap size={20} color="#2563eb" />
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary, #1e293b)' }}>
            10.1 Power Backup Facilities
          </h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Electricity Connection Available? */}
          <YesNoField
            label="Electricity Connection Available?"
            value={powerNetwork.electricityConnectionAvailable}
            onChange={(val) => handleChange('electricityConnectionAvailable', val)}
            mandatory
            disabled={isReadOnly}
          />

          {powerNetwork.electricityConnectionAvailable === true && (
            <div
              style={{
                padding: 14,
                borderRadius: 8,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">
                    Electricity Connection Type <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <select
                    className="form-control"
                    value={powerNetwork.connectionType ?? ''}
                    onChange={(e) => handleChange('connectionType', e.target.value)}
                    disabled={isReadOnly}
                  >
                    <option value="">Select connection type</option>
                    {ELECTRICITY_CONNECTION_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                {powerNetwork.connectionType === 'Other' && (
                  <div className="form-group">
                    <label className="form-label">
                      Specify Electricity Connection Type <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Specify connection type"
                      value={powerNetwork.specifiedConnectionType ?? ''}
                      onChange={(e) => handleChange('specifiedConnectionType', e.target.value)}
                      disabled={isReadOnly}
                    />
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">
                    Electricity Provider / Distribution Company Name <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. BSES Rajdhani / MSEDCL / BESCOM"
                    value={powerNetwork.electricityProvider ?? ''}
                    onChange={(e) => handleChange('electricityProvider', e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Sanctioned / Connected Load (KW) <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    className="form-control"
                    placeholder="Positive decimal value"
                    value={powerNetwork.sanctionedLoadKw ?? ''}
                    onChange={(e) => handleChange('sanctionedLoadKw', e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Average Monthly Electricity Consumption (Units/KWH) <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    className="form-control"
                    placeholder="Non-negative number"
                    value={powerNetwork.avgMonthlyKwh ?? ''}
                    onChange={(e) => handleChange('avgMonthlyKwh', e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>
              </div>

              <YesNoField
                label="Electricity Bill Available?"
                value={powerNetwork.electricityBillAvailable}
                onChange={(val) => handleChange('electricityBillAvailable', val)}
                mandatory
                disabled={isReadOnly}
              />
            </div>
          )}

          {/* UPS Available? */}
          <YesNoField
            label="UPS Available?"
            value={powerNetwork.upsAvailable}
            onChange={(val) => handleChange('upsAvailable', val)}
            mandatory
            disabled={isReadOnly}
          />

          {powerNetwork.upsAvailable === true && (
            <div
              style={{
                padding: 14,
                borderRadius: 8,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">
                    UPS Capacity (KVA) <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.1"
                    className="form-control"
                    placeholder="Enter UPS capacity in KVA"
                    value={powerNetwork.upsCapacityKva ?? ''}
                    onChange={(e) => handleChange('upsCapacityKva', e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    UPS Backup Duration (Minutes) <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    placeholder="Enter backup duration in minutes"
                    value={powerNetwork.upsBackupDurationMins ?? ''}
                    onChange={(e) => handleChange('upsBackupDurationMins', e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    UPS Make / Model <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. APC / Emerson / Luminous"
                    value={powerNetwork.upsModel ?? ''}
                    onChange={(e) => handleChange('upsModel', e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>
              </div>

              <MediaUploadBox
                label="UPS Photos / Invoice"
                mandatory
                multiple
                isDocument
                assets={getMediaList('UPS', 'ups_photos_invoice')}
                uploadingKey={uploadingKey}
                fieldKey="UPS:ups_photos_invoice"
                disabled={isReadOnly}
                onUploadFiles={(files) =>
                  handleMediaUpload(files, {
                    entityId: 'UPS',
                    fieldKey: 'ups_photos_invoice',
                    isDocument: true,
                    allowMultiple: true,
                  })
                }
                onDeleteAsset={onDeleteMedia}
                onPreviewAsset={handlePreviewMedia}
              />
            </div>
          )}

          {/* Generator / Genset Available? */}
          <YesNoField
            label="Generator / Genset Available?"
            value={powerNetwork.gensetAvailable}
            onChange={(val) => handleChange('gensetAvailable', val)}
            mandatory
            disabled={isReadOnly}
          />

          {powerNetwork.gensetAvailable === true && (
            <div
              style={{
                padding: 14,
                borderRadius: 8,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">
                    Generator / Genset Capacity (KVA) <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.1"
                    className="form-control"
                    placeholder="Enter capacity in KVA"
                    value={powerNetwork.gensetCapacityKva ?? ''}
                    onChange={(e) => handleChange('gensetCapacityKva', e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Generator / Genset Fuel Type <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <select
                    className="form-control"
                    value={powerNetwork.generatorFuelType ?? ''}
                    onChange={(e) => handleChange('generatorFuelType', e.target.value)}
                    disabled={isReadOnly}
                  >
                    <option value="">Select fuel type</option>
                    {GENERATOR_FUEL_TYPES.map((ft) => (
                      <option key={ft} value={ft}>{ft}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Generator / Genset Model <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Kirloskar / Cummins"
                    value={powerNetwork.generatorModel ?? ''}
                    onChange={(e) => handleChange('generatorModel', e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>
              </div>

              <MediaUploadBox
                label="Generator / Genset Photos"
                mandatory
                multiple
                isDocument
                assets={getMediaList('GENSET', 'genset_photos')}
                uploadingKey={uploadingKey}
                fieldKey="GENSET:genset_photos"
                disabled={isReadOnly}
                onUploadFiles={(files) =>
                  handleMediaUpload(files, {
                    entityId: 'GENSET',
                    fieldKey: 'genset_photos',
                    isDocument: true,
                    allowMultiple: true,
                  })
                }
                onDeleteAsset={onDeleteMedia}
                onPreviewAsset={handlePreviewMedia}
              />
            </div>
          )}

          {/* Backup Generator / Genset Available? */}
          <YesNoField
            label="Backup Generator / Genset Available?"
            value={powerNetwork.backupGensetAvailable}
            onChange={(val) => handleChange('backupGensetAvailable', val)}
            mandatory
            disabled={isReadOnly}
          />

          {powerNetwork.backupGensetAvailable === true && (
            <div
              style={{
                padding: 14,
                borderRadius: 8,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">
                    Backup Generator / Genset Capacity (KVA) <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.1"
                    className="form-control"
                    placeholder="Enter backup capacity in KVA"
                    value={powerNetwork.backupGensetCapacityKva ?? ''}
                    onChange={(e) => handleChange('backupGensetCapacityKva', e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Backup Generator / Genset Fuel Type <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <select
                    className="form-control"
                    value={powerNetwork.backupGeneratorFuelType ?? ''}
                    onChange={(e) => handleChange('backupGeneratorFuelType', e.target.value)}
                    disabled={isReadOnly}
                  >
                    <option value="">Select fuel type</option>
                    {GENERATOR_FUEL_TYPES.map((ft) => (
                      <option key={ft} value={ft}>{ft}</option>
                    ))}
                  </select>
                </div>
              </div>

              <MediaUploadBox
                label="Backup Generator / Genset Photo"
                mandatory
                multiple
                isDocument
                assets={getMediaList('BACKUP_GENSET', 'backup_genset_photos')}
                uploadingKey={uploadingKey}
                fieldKey="BACKUP_GENSET:backup_genset_photos"
                disabled={isReadOnly}
                onUploadFiles={(files) =>
                  handleMediaUpload(files, {
                    entityId: 'BACKUP_GENSET',
                    fieldKey: 'backup_genset_photos',
                    isDocument: true,
                    allowMultiple: true,
                  })
                }
                onDeleteAsset={onDeleteMedia}
                onPreviewAsset={handlePreviewMedia}
              />
            </div>
          )}

          {/* Power Backup Sufficient & Electrician Availability */}
          <YesNoField
            label="Power Backup Sufficient for Examination Requirements?"
            value={powerNetwork.powerBackupSufficient}
            onChange={(val) => handleChange('powerBackupSufficient', val)}
            mandatory
            disabled={isReadOnly}
          />

          <YesNoField
            label="Will the Electrician Be Available During Exam Time?"
            value={powerNetwork.electricianAvailableOnsite}
            onChange={(val) => handleChange('electricianAvailableOnsite', val)}
            mandatory
            disabled={isReadOnly}
          />

          {powerNetwork.electricianAvailableOnsite === false && (
            <div
              style={{
                padding: 14,
                borderRadius: 8,
                background: '#fffbeb',
                border: '1px solid #fde68a',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div className="form-group">
                <label className="form-label">
                  If Electrician Is Not Available, How Long Will It Take to Arrange an Electrician? <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <select
                  className="form-control"
                  value={powerNetwork.electricianArrangementTime ?? ''}
                  onChange={(e) => handleChange('electricianArrangementTime', e.target.value)}
                  disabled={isReadOnly}
                >
                  <option value="">Select arrangement time</option>
                  {ARRANGEMENT_TIME_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Electrician Arrangement Remarks</label>
                <textarea
                  rows={2}
                  className="form-control"
                  placeholder="Enter electrician arrangement details / on-call vendor remarks"
                  value={powerNetwork.electricianArrangementRemarks ?? ''}
                  onChange={(e) => handleChange('electricianArrangementRemarks', e.target.value)}
                  disabled={isReadOnly}
                />
              </div>
            </div>
          )}

          {/* Network Administrators Count + Repeatable Entries */}
          <div
            style={{
              padding: 14,
              borderRadius: 8,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div className="form-group" style={{ maxWidth: 420 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Users size={15} color="#2563eb" />
                <span>
                  How Many Network Administrators Will Be Assigned to the Centre?{' '}
                  <span style={{ color: '#dc2626' }}>*</span>
                </span>
              </label>
              <input
                type="number"
                min="1"
                max="20"
                className="form-control"
                placeholder="Enter positive integer"
                value={powerNetwork.networkAdminsCount ?? ''}
                onChange={(e) => handleAdminsCountChange(e.target.value)}
                disabled={isReadOnly}
              />
            </div>

            {adminsCount > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {adminsList.map((admin, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: 12,
                      padding: 12,
                      background: '#ffffff',
                      borderRadius: 8,
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <div className="form-group">
                      <label className="form-label">
                        Network Administrator #{idx + 1} Name <span style={{ color: '#dc2626' }}>*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Enter full name"
                        value={admin.name}
                        onChange={(e) => handleAdminFieldChange(idx, 'name', e.target.value)}
                        disabled={isReadOnly}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        Network Administrator #{idx + 1} Contact Number <span style={{ color: '#dc2626' }}>*</span>
                      </label>
                      <input
                        type="tel"
                        maxLength={15}
                        className="form-control"
                        placeholder="Enter 10-digit mobile number"
                        value={admin.contactNumber}
                        onChange={(e) =>
                          handleAdminFieldChange(idx, 'contactNumber', e.target.value.replace(/\D/g, ''))
                        }
                        disabled={isReadOnly}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Power Backup Remarks (Optional)</label>
            <textarea
              rows={2}
              className="form-control"
              placeholder="Enter any additional remarks on power backup infrastructure"
              value={powerNetwork.powerBackupRemarks ?? ''}
              onChange={(e) => handleChange('powerBackupRemarks', e.target.value)}
              disabled={isReadOnly}
            />
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          10.2 Network Infrastructure
      ═══════════════════════════════════════════════════════════════════════ */}
      <div className="card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <Wifi size={20} color="#2563eb" />
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary, #1e293b)' }}>
            10.2 Network Infrastructure
          </h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <YesNoField
            label="1 GBPS Core Switch Available?"
            value={powerNetwork.coreSwitch1Gbps}
            onChange={(val) => handleChange('coreSwitch1Gbps', val)}
            mandatory
            disabled={isReadOnly}
          />

          {/* Primary Internet Available? */}
          <YesNoField
            label="Primary Internet Available?"
            value={powerNetwork.primaryInternet}
            onChange={(val) => handleChange('primaryInternet', val)}
            mandatory
            disabled={isReadOnly}
          />

          {powerNetwork.primaryInternet === true && (
            <div
              style={{
                padding: 14,
                borderRadius: 8,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                gap: 12,
              }}
            >
              <div className="form-group">
                <label className="form-label">
                  Primary ISP Name <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Airtel / Jio / BSNL / Tata Tele"
                  value={powerNetwork.primaryIspName ?? ''}
                  onChange={(e) => handleChange('primaryIspName', e.target.value)}
                  disabled={isReadOnly}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Primary Connection Bandwidth <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <select
                  className="form-control"
                  value={powerNetwork.primaryBandwidthLabel ?? ''}
                  onChange={(e) => {
                    const label = e.target.value;
                    setPowerNetwork((prev) => ({
                      ...prev,
                      primaryBandwidthLabel: label,
                      primaryIspBandwidthMbps: parseBandwidthMbps(label),
                    }));
                  }}
                  disabled={isReadOnly}
                >
                  <option value="">Select bandwidth</option>
                  {BANDWIDTH_OPTIONS.map((bw) => (
                    <option key={bw} value={bw}>{bw}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Backup Internet Available? */}
          <YesNoField
            label="Backup Internet Available?"
            value={powerNetwork.backupInternet}
            onChange={(val) => handleChange('backupInternet', val)}
            mandatory
            disabled={isReadOnly}
          />

          {powerNetwork.backupInternet === true && (
            <div
              style={{
                padding: 14,
                borderRadius: 8,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                gap: 12,
              }}
            >
              <div className="form-group">
                <label className="form-label">
                  Secondary ISP Name <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter secondary ISP name"
                  value={powerNetwork.secondaryIspName ?? ''}
                  onChange={(e) => handleChange('secondaryIspName', e.target.value)}
                  disabled={isReadOnly}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Secondary Connection Bandwidth <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <select
                  className="form-control"
                  value={powerNetwork.secondaryBandwidthLabel ?? ''}
                  onChange={(e) => {
                    const label = e.target.value;
                    setPowerNetwork((prev) => ({
                      ...prev,
                      secondaryBandwidthLabel: label,
                      secondaryIspBandwidthMbps: parseBandwidthMbps(label),
                    }));
                  }}
                  disabled={isReadOnly}
                >
                  <option value="">Select bandwidth</option>
                  {BANDWIDTH_OPTIONS.map((bw) => (
                    <option key={bw} value={bw}>{bw}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Dongle in Case of College Internet Failure */}
          <YesNoField
            label="Will the Institute Provide a Dongle in Case of College Internet Failure?"
            value={powerNetwork.backupDonglesAvailable}
            onChange={(val) => handleChange('backupDonglesAvailable', val)}
            mandatory
            disabled={isReadOnly}
          />

          {powerNetwork.backupDonglesAvailable === true && (
            <div
              style={{
                padding: 14,
                borderRadius: 8,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
              }}
            >
              <div className="form-group">
                <label className="form-label">
                  Dongle Provider / Number <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. JioFi / Airtel 4G (2 units)"
                  value={powerNetwork.backupDonglesDetails ?? ''}
                  onChange={(e) => handleChange('backupDonglesDetails', e.target.value)}
                  disabled={isReadOnly}
                />
              </div>
            </div>
          )}

          {/* Extra Switches, Patch Cables, or Crimping Tools */}
          <YesNoField
            label="Are Extra Switches, Patch Cables, or Crimping Tools Available at the Institute?"
            value={powerNetwork.extraHardwareAvailable}
            onChange={(val) => handleChange('extraHardwareAvailable', val)}
            mandatory
            disabled={isReadOnly}
          />

          {powerNetwork.extraHardwareAvailable === true && (
            <div
              style={{
                padding: 14,
                borderRadius: 8,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
              }}
            >
              <label className="form-label" style={{ marginBottom: 8, display: 'block' }}>
                Available Items (Multi-select) <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {SPARE_HARDWARE_OPTIONS.map((item) => {
                  const checked = spareItems.includes(item);
                  return (
                    <label
                      key={item}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '6px 12px',
                        borderRadius: 6,
                        border: checked ? '1px solid #2563eb' : '1px solid #cbd5e1',
                        background: checked ? '#eff6ff' : '#ffffff',
                        fontSize: '0.8125rem',
                        fontWeight: checked ? 600 : 500,
                        cursor: isReadOnly ? 'default' : 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={isReadOnly}
                        onChange={() => toggleSpareItem(item)}
                      />
                      {item}
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {powerNetwork.extraHardwareAvailable === false && (
            <div
              style={{
                padding: 14,
                borderRadius: 8,
                background: '#fffbeb',
                border: '1px solid #fde68a',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <YesNoField
                label="If Not Available, Can These Be Arranged Within Short Notice?"
                value={powerNetwork.spareArrangeShortNotice}
                onChange={(val) => handleChange('spareArrangeShortNotice', val)}
                disabled={isReadOnly}
              />

              {powerNetwork.spareArrangeShortNotice === true && (
                <div className="form-group">
                  <label className="form-label">Expected Arrangement Time</label>
                  <select
                    className="form-control"
                    value={powerNetwork.spareArrangementTimeLabel ?? ''}
                    onChange={(e) => handleChange('spareArrangementTimeLabel', e.target.value)}
                    disabled={isReadOnly}
                  >
                    <option value="">Select expected arrangement time</option>
                    {ARRANGEMENT_TIME_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* IP Scanning & Network Diagram */}
          <YesNoField
            label="IP Scanning Available?"
            value={powerNetwork.ipScanningAvailable}
            onChange={(val) => handleChange('ipScanningAvailable', val)}
            mandatory
            disabled={isReadOnly}
          />

          <YesNoField
            label="Network Diagram Available?"
            value={powerNetwork.networkDiagramAvailable}
            onChange={(val) => handleChange('networkDiagramAvailable', val)}
            mandatory
            disabled={isReadOnly}
          />

          {powerNetwork.networkDiagramAvailable === true && (
            <MediaUploadBox
              label="Network Diagram (Document Upload)"
              mandatory
              multiple={false}
              isDocument
              assets={
                networkDiagramDoc
                  ? [{ ...networkDiagramDoc, finalSizeBytes: networkDiagramDoc.fileSize }]
                  : []
              }
              uploadingKey={uploadingKey}
              fieldKey="NETWORK:network_diagram"
              disabled={isReadOnly}
              onUploadFiles={handleDiagramUpload}
              onDeleteAsset={onDeleteDocument}
              onPreviewAsset={() => onViewDocument && onViewDocument(networkDiagramDoc)}
            />
          )}

          {/* LAN Type */}
          <div className="form-group" style={{ maxWidth: 340 }}>
            <label className="form-label">
              LAN Type <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <select
              className="form-control"
              value={powerNetwork.lanType ?? ''}
              onChange={(e) => handleChange('lanType', e.target.value)}
              disabled={isReadOnly}
            >
              <option value="">Select LAN type</option>
              {LAN_TYPES.map((lt) => (
                <option key={lt} value={lt}>{lt}</option>
              ))}
            </select>
          </div>

          {/* Network Infrastructure Photos (Multiple Upload, Mandatory: Yes) */}
          <MediaUploadBox
            label="Network Infrastructure Photos (Multiple Upload)"
            mandatory
            multiple
            assets={getMediaList('NETWORK', 'network_infrastructure_photos')}
            uploadingKey={uploadingKey}
            fieldKey="NETWORK:network_infrastructure_photos"
            disabled={isReadOnly}
            onUploadFiles={(files) =>
              handleMediaUpload(files, {
                entityId: 'NETWORK',
                fieldKey: 'network_infrastructure_photos',
                allowMultiple: true,
              })
            }
            onDeleteAsset={onDeleteMedia}
            onPreviewAsset={handlePreviewMedia}
          />
        </div>
      </div>
    </div>
  );
}

export default Submodule5PowerNetwork;
