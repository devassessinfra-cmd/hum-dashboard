import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Building2,
  Layers,
  Monitor,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Shield,
  Upload,
  Eye,
  FileText,
  Camera,
  Server,
  Accessibility,
} from 'lucide-react';
import {
  LAB_TYPES,
  PARTITION_TYPES,
  SYSTEM_OWNERSHIP_TYPES,
  FLOOR_NAME_OPTIONS,
  SEATING_TYPES,
} from './constants';
import { validateDocumentFile, validateAndCompressPhoto, formatBytes } from '@/utils/fileValidation';

// ── Blank Factory Helpers (Strict Zero Dummy Data Rule) ─────────────────────
const createEmptyLab = (labOrder = 1) => ({
  labOrder,
  labName: '',
  labType: '',
  customLabType: '',
  totalNodes: '',
  examNodes: '',
  workingNodes: '',
  pwdSuitable: null,
  adjacentComputerDistanceFt: '',
  partitionAvailable: null,
  partitionType: '',
  systemOwnership: '',
  systemOwnershipRemarks: '',
  renovationPlanned: null,
  renovationStartDate: '',
  renovationEndDate: '',
  renovationRemarks: '',
  canFormatSystems: null,
  canChangeIp: null,
  canChangeSystemNames: null,
  internetAvailable: null,
  upsAvailable: null,
  upsCapacityKva: '',
  printerAvailable: null,
  biometricAvailable: null,
  cctvAvailable: null,
  cctvCount: '',
  jammerInstallable: null,
  seatingType: '',
  candidateDeskAvailable: null,
  candidateChairAvailable: null,
  invigilatorSeatAvailable: null,
  whiteboardAvailable: null,
  fireExtinguisherAvailable: null,
  emergencyExitAvailable: null,
  emergencySignageAvailable: null,
  firstAidAvailable: null,
});

const createEmptyFloor = (floorOrder = 1) => ({
  floorOrder,
  floorName: '',
  noOfLabs: '',
  washroomsAvailable: null,
  totalWashrooms: '',
  maleWashrooms: '',
  femaleWashrooms: '',
  drinkingWaterAvailable: null,
  acAvailable: null,
  sufficientFans: null,
  fireExtinguisherAvailable: null,
  cctvCoverage: null,
  pwdAccessible: null,
  rampOrLiftAccess: null,
  pwdWashroomAvailable: null,
  labs: [],
});

const createEmptyBuilding = (buildingOrder = 1) => ({
  buildingOrder,
  buildingName: '',
  noOfFloors: '',
  entryGateCount: '',
  exitGateCount: '',
  receptionPresent: null,
  waitingAreaPresent: null,
  drinkingWaterAvailable: null,
  liftAvailable: null,
  noOfLifts: '',
  floors: [],
});

const formatDateInput = (val) => {
  if (!val) return '';
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val)) {
    return val.slice(0, 10);
  }
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
};

// ── Reusable Yes/No Control (Starts Unselected = null) ──────────────────────
function YesNoField({
  label,
  value,
  onChange,
  mandatory = false,
  disabled = false,
  inlineUpload = null,
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        padding: '10px 12px',
        borderRadius: 8,
        border: '1px solid var(--color-border, #e2e8f0)',
        background: '#ffffff',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary, #1e293b)' }}>
          {label}{' '}
          {mandatory && <span style={{ color: 'var(--color-danger, #dc2626)' }}>*</span>}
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
      {value === true && inlineUpload}
    </div>
  );
}

// ── Reusable Photo / Document Uploader ──────────────────────────────────────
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
  compact = false,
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
        padding: compact ? '8px 10px' : '12px 14px',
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
        <div style={{ fontSize: compact ? '0.75rem' : '0.8125rem', fontWeight: 600, color: '#334155', display: 'flex', alignItems: 'center', gap: 6 }}>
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

export function Submodule4BuildingInfra({
  infrastructure = {},
  setInfrastructure,
  buildings = [],
  setBuildings,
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

  const [activeBuildingIndex, setActiveBuildingIndex] = useState(0);
  const [expandedFloors, setExpandedFloors] = useState({ '0-0': true });
  const [uploadingKey, setUploadingKey] = useState(null);
  const [uploadError, setUploadError] = useState(null);

  const handleInfraChange = (field, value) => {
    setInfrastructure((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Helper to get active media assets for an entity & fieldKey
  const getMediaList = (entityType, entityId, fieldKey) =>
    mediaAssets.filter(
      (m) =>
        m.isActive !== false &&
        m.entityType === entityType &&
        m.entityId === entityId &&
        m.fieldKey === fieldKey
    );

  const getFireNocDoc = () =>
    documents.find((d) => d.documentType === 'fire_noc');

  const handleMediaUpload = async (files, { entityType, entityId, fieldKey, isDocument = false, allowMultiple = true }) => {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setUploadingKey(`${entityType}:${entityId}:${fieldKey}`);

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
            entityType,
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

  const handleFireNocUpload = async (files) => {
    const file = files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploadingKey('CENTRE:SAFETY:fire_noc');
    try {
      if (file.type && file.type !== 'application/pdf') {
        setUploadError('Fire NOC must be uploaded in PDF format.');
        return;
      }
      const result = await validateDocumentFile(file);
      if (!result.success) {
        setUploadError(result.error);
        return;
      }
      if (onUploadDocument) {
        await onUploadDocument({
          documentType: 'fire_noc',
          documentName: 'Fire NOC',
          fileName: result.fileName,
          fileUrl: result.fileUrl,
          fileSize: result.finalSizeBytes,
          mimeType: 'application/pdf',
        });
      }
    } catch (err) {
      setUploadError(err.message || 'Failed to upload Fire NOC.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handlePreviewMedia = (asset) => {
    if (onViewDocument && asset) {
      onViewDocument(asset);
    }
  };

  // ── Building / Floor / Lab Hierarchy Handlers ─────────────────────────────
  const handleAddBuilding = () => {
    const nextOrder = buildings.length + 1;
    setBuildings((prev) => [...prev, createEmptyBuilding(nextOrder)]);
    setActiveBuildingIndex(buildings.length);
  };

  const handleDeleteBuilding = (bIndex) => {
    setBuildings((prev) => prev.filter((_, idx) => idx !== bIndex));
    if (activeBuildingIndex >= bIndex && activeBuildingIndex > 0) {
      setActiveBuildingIndex(activeBuildingIndex - 1);
    }
  };

  const handleUpdateBuilding = (bIndex, field, value) => {
    setBuildings((prev) => {
      const copy = [...prev];
      const b = { ...copy[bIndex], [field]: value };

      // 9.2.1: No. of Floors drives Floor 1 to Floor N
      if (field === 'noOfFloors') {
        const count = value === '' ? 0 : Math.max(0, Math.min(25, parseInt(value, 10) || 0));
        const currentFloors = [...(b.floors || [])];
        if (count > currentFloors.length) {
          for (let i = currentFloors.length; i < count; i++) {
            currentFloors.push(createEmptyFloor(i + 1));
          }
          b.floors = currentFloors;
        } else if (count < currentFloors.length && count >= 0) {
          b.floors = currentFloors.slice(0, count);
        }
      }

      if (field === 'liftAvailable' && value === false) {
        b.noOfLifts = '';
      }

      copy[bIndex] = b;
      return copy;
    });
  };

  const handleAddFloor = (bIndex) => {
    setBuildings((prev) => {
      const copy = [...prev];
      const currentB = copy[bIndex];
      const floorOrder = (currentB.floors?.length || 0) + 1;
      copy[bIndex] = {
        ...currentB,
        noOfFloors: floorOrder,
        floors: [...(currentB.floors || []), createEmptyFloor(floorOrder)],
      };
      return copy;
    });
    setExpandedFloors((prev) => ({
      ...prev,
      [`${bIndex}-${buildings[bIndex]?.floors?.length || 0}`]: true,
    }));
  };

  const handleDeleteFloor = (bIndex, fIndex) => {
    setBuildings((prev) => {
      const copy = [...prev];
      const currentB = copy[bIndex];
      const nextFloors = (currentB.floors || []).filter((_, idx) => idx !== fIndex);
      copy[bIndex] = {
        ...currentB,
        noOfFloors: nextFloors.length || '',
        floors: nextFloors,
      };
      return copy;
    });
  };

  const handleUpdateFloor = (bIndex, fIndex, field, value) => {
    setBuildings((prev) => {
      const copy = [...prev];
      const currentB = copy[bIndex];
      const floors = [...(currentB.floors || [])];
      const f = { ...floors[fIndex], [field]: value };

      // 9.2.3: No. of Labs on This Floor drives Lab 1 to Lab N
      if (field === 'noOfLabs') {
        const count = value === '' ? 0 : Math.max(0, Math.min(30, parseInt(value, 10) || 0));
        const currentLabs = [...(f.labs || [])];
        if (count > currentLabs.length) {
          for (let i = currentLabs.length; i < count; i++) {
            currentLabs.push(createEmptyLab(i + 1));
          }
          f.labs = currentLabs;
        } else if (count < currentLabs.length && count >= 0) {
          f.labs = currentLabs.slice(0, count);
        }
      }

      floors[fIndex] = f;
      copy[bIndex] = { ...currentB, floors };
      return copy;
    });
  };

  const handleAddLab = (bIndex, fIndex) => {
    setBuildings((prev) => {
      const copy = [...prev];
      const currentB = copy[bIndex];
      const floors = [...(currentB.floors || [])];
      const currentF = floors[fIndex];
      const labOrder = (currentF.labs?.length || 0) + 1;

      floors[fIndex] = {
        ...currentF,
        noOfLabs: labOrder,
        labs: [...(currentF.labs || []), createEmptyLab(labOrder)],
      };
      copy[bIndex] = { ...currentB, floors };
      return copy;
    });
  };

  const handleDeleteLab = (bIndex, fIndex, lIndex) => {
    setBuildings((prev) => {
      const copy = [...prev];
      const currentB = copy[bIndex];
      const floors = [...(currentB.floors || [])];
      const currentF = floors[fIndex];
      const nextLabs = (currentF.labs || []).filter((_, idx) => idx !== lIndex);
      floors[fIndex] = {
        ...currentF,
        noOfLabs: nextLabs.length || '',
        labs: nextLabs,
      };
      copy[bIndex] = { ...currentB, floors };
      return copy;
    });
  };

  const handleUpdateLab = (bIndex, fIndex, lIndex, field, value) => {
    setBuildings((prev) => {
      const copy = [...prev];
      const currentB = copy[bIndex];
      const floors = [...(currentB.floors || [])];
      const currentF = floors[fIndex];
      const labs = [...(currentF.labs || [])];
      labs[lIndex] = { ...labs[lIndex], [field]: value };
      floors[fIndex] = { ...currentF, labs };
      copy[bIndex] = { ...currentB, floors };
      return copy;
    });
  };

  const toggleFloorExpand = (bIndex, fIndex) => {
    const key = `${bIndex}-${fIndex}`;
    setExpandedFloors((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Summary counts
  let totalFloorsCount = 0;
  let totalLabsCount = 0;
  let totalExamNodesCount = 0;
  buildings.forEach((b) => {
    (b.floors || []).forEach((f) => {
      totalFloorsCount++;
      (f.labs || []).forEach((l) => {
        totalLabsCount++;
        totalExamNodesCount += parseInt(l.examNodes, 10) || 0;
      });
    });
  });

  const currentBuilding = buildings[activeBuildingIndex];
  const buildingEntityId = currentBuilding?.id || `BUILDING_${activeBuildingIndex + 1}`;
  const fireNocDoc = getFireNocDoc();

  const renderInlinePhotoUpload = (entityType, entityId, fieldKey, label) => (
    <MediaUploadBox
      compact
      label={`Upload Photo: ${label}`}
      multiple
      assets={getMediaList(entityType, entityId, fieldKey)}
      uploadingKey={uploadingKey}
      fieldKey={`${entityType}:${entityId}:${fieldKey}`}
      disabled={isReadOnly}
      onUploadFiles={(files) =>
        handleMediaUpload(files, { entityType, entityId, fieldKey, allowMultiple: true })
      }
      onDeleteAsset={onDeleteMedia}
      onPreviewAsset={handlePreviewMedia}
    />
  );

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
              Rework Required for Building &amp; Labs Infrastructure
            </div>
            <div style={{ fontSize: '0.875rem' }}>
              {reworkReason || 'Auditor flagged building, floor, lab, or safety details for correction.'}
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
          Building, Floor, Lab &amp; Safety Infrastructure verified and approved.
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

      {/* ── Hierarchy Summary Bar ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 12,
        }}
      >
        <div className="card" style={{ padding: '12px 16px', background: '#eff6ff', border: '1px solid #bfdbfe' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#1d4ed8', textTransform: 'uppercase' }}>Buildings</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1e3a8a' }}>{buildings.length}</div>
        </div>
        <div className="card" style={{ padding: '12px 16px', background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#15803d', textTransform: 'uppercase' }}>Floors</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#14532d' }}>{totalFloorsCount}</div>
        </div>
        <div className="card" style={{ padding: '12px 16px', background: '#faf5ff', border: '1px solid #e9d5ff' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#7e22ce', textTransform: 'uppercase' }}>Labs</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#581c87' }}>{totalLabsCount}</div>
        </div>
        <div className="card" style={{ padding: '12px 16px', background: '#fffbeb', border: '1px solid #fde68a' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#b45309', textTransform: 'uppercase' }}>Total Exam Nodes</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#78350f' }}>{totalExamNodesCount}</div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          9.1.4 Accessibility and PWD Facilities
      ═══════════════════════════════════════════════════════════════════════ */}
      <div className="card" style={{ padding: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <Accessibility size={20} color="var(--color-primary, #2563eb)" />
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
            9.1.4 Accessibility and PWD Facilities
          </h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <YesNoField
            label="Suitable for PWD Candidates?"
            value={infrastructure.suitablePwd}
            onChange={(val) => handleInfraChange('suitablePwd', val)}
            mandatory
            disabled={isReadOnly}
            inlineUpload={renderInlinePhotoUpload('CENTRE', 'PWD', 'suitable_pwd_photo', 'Suitable for PWD Candidates')}
          />

          {infrastructure.suitablePwd === true && (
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
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                <YesNoField
                  label="Ramp Facility for PWD Candidates?"
                  value={infrastructure.rampFacility}
                  onChange={(val) => handleInfraChange('rampFacility', val)}
                  disabled={isReadOnly}
                  inlineUpload={renderInlinePhotoUpload('CENTRE', 'PWD', 'ramp_facility_photo', 'Ramp Facility')}
                />
                <YesNoField
                  label="Railing Support for PWD Candidates?"
                  value={infrastructure.railingSupport}
                  onChange={(val) => handleInfraChange('railingSupport', val)}
                  disabled={isReadOnly}
                  inlineUpload={renderInlinePhotoUpload('CENTRE', 'PWD', 'railing_support_photo', 'Railing Support')}
                />
                <YesNoField
                  label="Wheelchair Support / Availability?"
                  value={infrastructure.wheelchairAvailable}
                  onChange={(val) => handleInfraChange('wheelchairAvailable', val)}
                  disabled={isReadOnly}
                  inlineUpload={renderInlinePhotoUpload('CENTRE', 'PWD', 'wheelchair_support_photo', 'Wheelchair Support')}
                />
              </div>

              <MediaUploadBox
                label="PWD Facility Photos (Multiple Upload)"
                multiple
                assets={getMediaList('CENTRE', 'PWD', 'pwd_facility_photos')}
                uploadingKey={uploadingKey}
                fieldKey="CENTRE:PWD:pwd_facility_photos"
                disabled={isReadOnly}
                onUploadFiles={(files) =>
                  handleMediaUpload(files, {
                    entityType: 'CENTRE',
                    entityId: 'PWD',
                    fieldKey: 'pwd_facility_photos',
                    allowMultiple: true,
                  })
                }
                onDeleteAsset={onDeleteMedia}
                onPreviewAsset={handlePreviewMedia}
              />
            </div>
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          9.1.5 Server Room Facilities
      ═══════════════════════════════════════════════════════════════════════ */}
      <div className="card" style={{ padding: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <Server size={20} color="var(--color-primary, #2563eb)" />
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
            9.1.5 Server Room Facilities
          </h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <YesNoField
            label="Server Room Available?"
            value={infrastructure.serverRoomAvailable}
            onChange={(val) => handleInfraChange('serverRoomAvailable', val)}
            mandatory
            disabled={isReadOnly}
          />

          {infrastructure.serverRoomAvailable === true && (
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
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                <YesNoField
                  label="AC Available in Server Room?"
                  value={infrastructure.acInServerRoom}
                  onChange={(val) => handleInfraChange('acInServerRoom', val)}
                  disabled={isReadOnly}
                  inlineUpload={renderInlinePhotoUpload('CENTRE', 'SERVER_ROOM', 'server_room_ac_photo', 'Server Room AC')}
                />
                <YesNoField
                  label="UPS Power Points / Network Points Available?"
                  value={infrastructure.serverRoomUpsNetwork}
                  onChange={(val) => handleInfraChange('serverRoomUpsNetwork', val)}
                  disabled={isReadOnly}
                  inlineUpload={renderInlinePhotoUpload('CENTRE', 'SERVER_ROOM', 'server_room_ups_photo', 'UPS / Network Points')}
                />
                <YesNoField
                  label="Dedicated Server Room with Access Control?"
                  value={infrastructure.dedicatedServerRoom}
                  onChange={(val) => handleInfraChange('dedicatedServerRoom', val)}
                  disabled={isReadOnly}
                  inlineUpload={renderInlinePhotoUpload('CENTRE', 'SERVER_ROOM', 'server_room_access_photo', 'Access Control')}
                />
                <YesNoField
                  label="CCTV Available?"
                  value={infrastructure.serverRoomCctvAvailable}
                  onChange={(val) => handleInfraChange('serverRoomCctvAvailable', val)}
                  disabled={isReadOnly}
                  inlineUpload={renderInlinePhotoUpload('CENTRE', 'SERVER_ROOM', 'server_room_cctv_photo', 'Server Room CCTV')}
                />
              </div>

              {infrastructure.serverRoomCctvAvailable === true && (
                <div className="form-group" style={{ maxWidth: 280 }}>
                  <label className="form-label">
                    No. of CCTV <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    placeholder="Enter no. of CCTV cameras"
                    value={infrastructure.serverRoomCctvCount ?? ''}
                    onChange={(e) => handleInfraChange('serverRoomCctvCount', e.target.value)}
                    disabled={isReadOnly}
                  />
                </div>
              )}

              <MediaUploadBox
                label="Server Room Photos (Multiple Upload)"
                mandatory
                multiple
                assets={getMediaList('CENTRE', 'SERVER_ROOM', 'server_room_photos')}
                uploadingKey={uploadingKey}
                fieldKey="CENTRE:SERVER_ROOM:server_room_photos"
                disabled={isReadOnly}
                onUploadFiles={(files) =>
                  handleMediaUpload(files, {
                    entityType: 'CENTRE',
                    entityId: 'SERVER_ROOM',
                    fieldKey: 'server_room_photos',
                    allowMultiple: true,
                  })
                }
                onDeleteAsset={onDeleteMedia}
                onPreviewAsset={handlePreviewMedia}
              />
            </div>
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          9.1.6 Safety and Security
      ═══════════════════════════════════════════════════════════════════════ */}
      <div className="card" style={{ padding: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <Shield size={20} color="#dc2626" />
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
            9.1.6 Safety and Security
          </h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">
                No. of Fire Extinguishers <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                type="number"
                min="0"
                step="1"
                className="form-control"
                placeholder="Enter non-negative integer"
                value={infrastructure.noOfFireExtinguishers ?? ''}
                onChange={(e) => handleInfraChange('noOfFireExtinguishers', e.target.value)}
                disabled={isReadOnly}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Fire Safety Clearance – Last Clearance Date <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                type="date"
                className="form-control"
                value={formatDateInput(infrastructure.fireSafetyClearanceDate)}
                onChange={(e) => handleInfraChange('fireSafetyClearanceDate', e.target.value)}
                disabled={isReadOnly}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Fire Extinguisher – Last Refill Date <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                type="date"
                className="form-control"
                value={formatDateInput(infrastructure.fireExtinguisherRefillDate)}
                onChange={(e) => handleInfraChange('fireExtinguisherRefillDate', e.target.value)}
                disabled={isReadOnly}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
            <MediaUploadBox
              label="Fire Safety Photos"
              mandatory
              multiple
              assets={getMediaList('CENTRE', 'SAFETY', 'fire_safety_photos')}
              uploadingKey={uploadingKey}
              fieldKey="CENTRE:SAFETY:fire_safety_photos"
              disabled={isReadOnly}
              onUploadFiles={(files) =>
                handleMediaUpload(files, {
                  entityType: 'CENTRE',
                  entityId: 'SAFETY',
                  fieldKey: 'fire_safety_photos',
                  allowMultiple: true,
                })
              }
              onDeleteAsset={onDeleteMedia}
              onPreviewAsset={handlePreviewMedia}
            />

            <MediaUploadBox
              label="Upload Fire NOC (PDF)"
              mandatory
              multiple={false}
              isDocument
              assets={fireNocDoc ? [{ ...fireNocDoc, finalSizeBytes: fireNocDoc.fileSize }] : []}
              uploadingKey={uploadingKey}
              fieldKey="CENTRE:SAFETY:fire_noc"
              disabled={isReadOnly}
              onUploadFiles={handleFireNocUpload}
              onDeleteAsset={onDeleteDocument}
              onPreviewAsset={() => onViewDocument && onViewDocument(fireNocDoc)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
            <YesNoField
              label="Fire Extinguisher Available on Each Floor?"
              value={infrastructure.fireExtinguisherEachFloor}
              onChange={(val) => handleInfraChange('fireExtinguisherEachFloor', val)}
              mandatory
              disabled={isReadOnly}
            />

            <YesNoField
              label="First Aid Kit Available?"
              value={infrastructure.firstAidKit}
              onChange={(val) => handleInfraChange('firstAidKit', val)}
              mandatory
              disabled={isReadOnly}
              inlineUpload={
                <MediaUploadBox
                  compact
                  label="First Aid Kit Photo"
                  mandatory
                  multiple
                  assets={getMediaList('CENTRE', 'SAFETY', 'first_aid_kit_photo')}
                  uploadingKey={uploadingKey}
                  fieldKey="CENTRE:SAFETY:first_aid_kit_photo"
                  disabled={isReadOnly}
                  onUploadFiles={(files) =>
                    handleMediaUpload(files, {
                      entityType: 'CENTRE',
                      entityId: 'SAFETY',
                      fieldKey: 'first_aid_kit_photo',
                      allowMultiple: true,
                    })
                  }
                  onDeleteAsset={onDeleteMedia}
                  onPreviewAsset={handlePreviewMedia}
                />
              }
            />

            <YesNoField
              label="Emergency Exit Available?"
              value={infrastructure.fireEmergencyAccessible}
              onChange={(val) => handleInfraChange('fireEmergencyAccessible', val)}
              mandatory
              disabled={isReadOnly}
            />

            <YesNoField
              label="Emergency Exit Signage Available?"
              value={infrastructure.emergencyExitSignage}
              onChange={(val) => handleInfraChange('emergencyExitSignage', val)}
              mandatory
              disabled={isReadOnly}
            />

            <YesNoField
              label="Assembly Area Available?"
              value={infrastructure.assemblyArea}
              onChange={(val) => handleInfraChange('assemblyArea', val)}
              mandatory
              disabled={isReadOnly}
            />

            <YesNoField
              label="Safety Signage Available?"
              value={infrastructure.safetySignage}
              onChange={(val) => handleInfraChange('safetySignage', val)}
              mandatory
              disabled={isReadOnly}
            />

            <YesNoField
              label="Centre Located in Safe Area?"
              value={infrastructure.safeArea}
              onChange={(val) => handleInfraChange('safeArea', val)}
              mandatory
              disabled={isReadOnly}
            />

            <YesNoField
              label="Safe During Early and Late Hours?"
              value={infrastructure.safeLateHours}
              onChange={(val) => handleInfraChange('safeLateHours', val)}
              mandatory
              disabled={isReadOnly}
            />

            <YesNoField
              label="Adequate Hygiene Maintained?"
              value={infrastructure.adequateHygiene}
              onChange={(val) => handleInfraChange('adequateHygiene', val)}
              mandatory
              disabled={isReadOnly}
            />

            <YesNoField
              label="Insurance Cover Available?"
              value={infrastructure.insuranceCoverage}
              onChange={(val) => handleInfraChange('insuranceCoverage', val)}
              mandatory
              disabled={isReadOnly}
            />

            <YesNoField
              label="Is Medical Facility / Hospital / Doctor Available Within Campus?"
              value={infrastructure.medicalFacilityNearby}
              onChange={(val) => handleInfraChange('medicalFacilityNearby', val)}
              mandatory
              disabled={isReadOnly}
            />
          </div>

          {infrastructure.medicalFacilityNearby === false && (
            <div
              style={{
                padding: 14,
                borderRadius: 8,
                background: '#fffbeb',
                border: '1px solid #fde68a',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 12,
              }}
            >
              <div className="form-group">
                <label className="form-label">
                  Nearest Medical Facility / Hospital / Doctor Distance (KM) <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  className="form-control"
                  placeholder="e.g. 1.5"
                  value={infrastructure.nearestHospitalDistanceKm ?? ''}
                  onChange={(e) => handleInfraChange('nearestHospitalDistanceKm', e.target.value)}
                  disabled={isReadOnly}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Nearest Medical Facility / Hospital / Doctor Name <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter hospital / clinic / doctor name"
                  value={infrastructure.nearestMedicalFacilityName ?? ''}
                  onChange={(e) => handleInfraChange('nearestMedicalFacilityName', e.target.value)}
                  disabled={isReadOnly}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Nearest Medical Facility / Hospital / Doctor Contact Number <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="tel"
                  maxLength={15}
                  className="form-control"
                  placeholder="Enter 10-digit mobile / emergency number"
                  value={infrastructure.ambulanceContactNumber ?? ''}
                  onChange={(e) => handleInfraChange('ambulanceContactNumber', e.target.value)}
                  disabled={isReadOnly}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          9.2 Building-wise Infrastructure (Repeats per Building)
      ═══════════════════════════════════════════════════════════════════════ */}
      <div className="card" style={{ padding: 22 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Building2 size={20} color="#2563eb" />
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
              9.2 Building-wise Infrastructure
            </h3>
          </div>

          {!isReadOnly && (
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={handleAddBuilding}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Plus size={14} /> Add Building
            </button>
          )}
        </div>

        {/* Building Tabs */}
        {buildings.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            {buildings.map((b, bIdx) => {
              const isAct = bIdx === activeBuildingIndex;
              return (
                <button
                  key={b.id || bIdx}
                  type="button"
                  onClick={() => setActiveBuildingIndex(bIdx)}
                  className={`btn btn-sm ${isAct ? 'btn-primary' : 'btn-subtle'}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Building2 size={14} />
                  {b.buildingName?.trim() ? b.buildingName : `Building ${bIdx + 1}`}
                </button>
              );
            })}
          </div>
        )}

        {buildings.length === 0 ? (
          <div
            style={{
              padding: '32px 20px',
              textAlign: 'center',
              border: '1px dashed #cbd5e1',
              borderRadius: 8,
              background: '#f8fafc',
              color: '#64748b',
            }}
          >
            <Building2 size={32} style={{ margin: '0 auto 10px', opacity: 0.6 }} />
            <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: '#334155', marginBottom: 4 }}>
              No Buildings Added Yet
            </div>
            <p style={{ fontSize: '0.8125rem', margin: '0 0 14px' }}>
              Click &ldquo;Add Building&rdquo; to enter Building Details (9.2.1), Floors (9.2.3–9.2.5), and Labs (9.2.6–9.2.9).
            </p>
            {!isReadOnly && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={handleAddBuilding}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Plus size={14} /> Add Building 1
              </button>
            )}
          </div>
        ) : (
          currentBuilding && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* ── 9.2.1 Building Details ── */}
              <div style={{ padding: 16, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#1e293b' }}>
                    9.2.1 Building Details — {currentBuilding.buildingName?.trim() || `Building ${activeBuildingIndex + 1}`}
                  </h4>
                  {!isReadOnly && buildings.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-xs btn-subtle"
                      style={{ color: '#dc2626' }}
                      onClick={() => handleDeleteBuilding(activeBuildingIndex)}
                    >
                      <Trash2 size={13} /> Remove Building
                    </button>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, marginBottom: 14 }}>
                  <div className="form-group">
                    <label className="form-label">
                      Building Name / Wing <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter building name or wing"
                      value={currentBuilding.buildingName ?? ''}
                      onChange={(e) => handleUpdateBuilding(activeBuildingIndex, 'buildingName', e.target.value)}
                      disabled={isReadOnly}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      No. of Floors <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="25"
                      className="form-control"
                      placeholder="Enter positive integer (drives Floor 1..N)"
                      value={currentBuilding.noOfFloors ?? ''}
                      onChange={(e) => handleUpdateBuilding(activeBuildingIndex, 'noOfFloors', e.target.value)}
                      disabled={isReadOnly}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Building Entry Gate Count <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <select
                      className="form-control"
                      value={currentBuilding.entryGateCount ?? ''}
                      onChange={(e) =>
                        handleUpdateBuilding(
                          activeBuildingIndex,
                          'entryGateCount',
                          e.target.value === '' ? '' : Number(e.target.value)
                        )
                      }
                      disabled={isReadOnly}
                    >
                      <option value="">Select count (1–10)</option>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Building Exit Gate Count <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <select
                      className="form-control"
                      value={currentBuilding.exitGateCount ?? ''}
                      onChange={(e) =>
                        handleUpdateBuilding(
                          activeBuildingIndex,
                          'exitGateCount',
                          e.target.value === '' ? '' : Number(e.target.value)
                        )
                      }
                      disabled={isReadOnly}
                    >
                      <option value="">Select count (1–10)</option>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                  <MediaUploadBox
                    label="Building Exterior Photos"
                    mandatory
                    multiple
                    assets={getMediaList('BUILDING', buildingEntityId, 'building_exterior_photos')}
                    uploadingKey={uploadingKey}
                    fieldKey={`BUILDING:${buildingEntityId}:building_exterior_photos`}
                    disabled={isReadOnly}
                    onUploadFiles={(files) =>
                      handleMediaUpload(files, {
                        entityType: 'BUILDING',
                        entityId: buildingEntityId,
                        fieldKey: 'building_exterior_photos',
                        allowMultiple: true,
                      })
                    }
                    onDeleteAsset={onDeleteMedia}
                    onPreviewAsset={handlePreviewMedia}
                  />

                  <MediaUploadBox
                    label="Building Layout / Floor Plan"
                    mandatory={false}
                    multiple={false}
                    isDocument
                    assets={getMediaList('BUILDING', buildingEntityId, 'building_layout_plan')}
                    uploadingKey={uploadingKey}
                    fieldKey={`BUILDING:${buildingEntityId}:building_layout_plan`}
                    disabled={isReadOnly}
                    onUploadFiles={(files) =>
                      handleMediaUpload(files, {
                        entityType: 'BUILDING',
                        entityId: buildingEntityId,
                        fieldKey: 'building_layout_plan',
                        isDocument: true,
                        allowMultiple: false,
                      })
                    }
                    onDeleteAsset={onDeleteMedia}
                    onPreviewAsset={handlePreviewMedia}
                  />
                </div>
              </div>

              {/* ── 9.2.2 Building Facilities ── */}
              <div style={{ padding: 16, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <h4 style={{ margin: '0 0 12px', fontSize: '0.95rem', fontWeight: 700, color: '#1e293b' }}>
                  9.2.2 Building Facilities
                </h4>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12, marginBottom: 12 }}>
                  <YesNoField
                    label="Reception Area Present?"
                    value={currentBuilding.receptionPresent}
                    onChange={(val) => handleUpdateBuilding(activeBuildingIndex, 'receptionPresent', val)}
                    mandatory
                    disabled={isReadOnly}
                    inlineUpload={renderInlinePhotoUpload('BUILDING', buildingEntityId, 'reception_photo', 'Reception Area')}
                  />
                  <YesNoField
                    label="Waiting Area Present?"
                    value={currentBuilding.waitingAreaPresent}
                    onChange={(val) => handleUpdateBuilding(activeBuildingIndex, 'waitingAreaPresent', val)}
                    mandatory
                    disabled={isReadOnly}
                    inlineUpload={renderInlinePhotoUpload('BUILDING', buildingEntityId, 'waiting_area_photo', 'Waiting Area')}
                  />
                  <YesNoField
                    label="Drinking Water Available?"
                    value={currentBuilding.drinkingWaterAvailable}
                    onChange={(val) => handleUpdateBuilding(activeBuildingIndex, 'drinkingWaterAvailable', val)}
                    mandatory
                    disabled={isReadOnly}
                    inlineUpload={renderInlinePhotoUpload('BUILDING', buildingEntityId, 'drinking_water_photo', 'Drinking Water')}
                  />
                  <YesNoField
                    label="Lift Available?"
                    value={currentBuilding.liftAvailable}
                    onChange={(val) => handleUpdateBuilding(activeBuildingIndex, 'liftAvailable', val)}
                    mandatory
                    disabled={isReadOnly}
                    inlineUpload={renderInlinePhotoUpload('BUILDING', buildingEntityId, 'lift_yes_photo', 'Lift Available')}
                  />
                </div>

                {currentBuilding.liftAvailable === true && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginBottom: 12 }}>
                    <div className="form-group">
                      <label className="form-label">
                        No. of Lifts <span style={{ color: '#dc2626' }}>*</span>
                      </label>
                      <select
                        className="form-control"
                        value={currentBuilding.noOfLifts ?? ''}
                        onChange={(e) =>
                          handleUpdateBuilding(
                            activeBuildingIndex,
                            'noOfLifts',
                            e.target.value === '' ? '' : Number(e.target.value)
                          )
                        }
                        disabled={isReadOnly}
                      >
                        <option value="">Select no. of lifts (1–10)</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </div>

                    {Number(currentBuilding.noOfLifts || 0) > 0 && (
                      <MediaUploadBox
                        label="Lift Photos"
                        mandatory
                        multiple
                        assets={getMediaList('BUILDING', buildingEntityId, 'lift_photos')}
                        uploadingKey={uploadingKey}
                        fieldKey={`BUILDING:${buildingEntityId}:lift_photos`}
                        disabled={isReadOnly}
                        onUploadFiles={(files) =>
                          handleMediaUpload(files, {
                            entityType: 'BUILDING',
                            entityId: buildingEntityId,
                            fieldKey: 'lift_photos',
                            allowMultiple: true,
                          })
                        }
                        onDeleteAsset={onDeleteMedia}
                        onPreviewAsset={handlePreviewMedia}
                      />
                    )}
                  </div>
                )}

                <MediaUploadBox
                  label="Building Facility Photos"
                  mandatory
                  multiple
                  assets={getMediaList('BUILDING', buildingEntityId, 'building_facility_photos')}
                  uploadingKey={uploadingKey}
                  fieldKey={`BUILDING:${buildingEntityId}:building_facility_photos`}
                  disabled={isReadOnly}
                  onUploadFiles={(files) =>
                    handleMediaUpload(files, {
                      entityType: 'BUILDING',
                      entityId: buildingEntityId,
                      fieldKey: 'building_facility_photos',
                      allowMultiple: true,
                    })
                  }
                  onDeleteAsset={onDeleteMedia}
                  onPreviewAsset={handlePreviewMedia}
                />
              </div>

              {/* ── 9.2.3 – 9.2.5 Floors & Nested 9.2.6 – 9.2.9 Labs ── */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Layers size={18} color="#2563eb" />
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700 }}>
                    9.2.3 – 9.2.5 Floors in {currentBuilding.buildingName?.trim() || `Building ${activeBuildingIndex + 1}`} ({currentBuilding.floors?.length || 0})
                  </h4>
                </div>
                {!isReadOnly && (
                  <button
                    type="button"
                    className="btn btn-xs btn-secondary"
                    onClick={() => handleAddFloor(activeBuildingIndex)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    <Plus size={13} /> Add New Floor
                  </button>
                )}
              </div>

              {(currentBuilding.floors || []).map((floor, fIdx) => {
                const floorKey = `${activeBuildingIndex}-${fIdx}`;
                const isExpanded = expandedFloors[floorKey] !== false;
                const floorEntityId = floor.id || `${buildingEntityId}_FLOOR_${fIdx + 1}`;
                const isCustomFloor =
                  floor.floorName &&
                  !FLOOR_NAME_OPTIONS.slice(0, -1).includes(floor.floorName);

                return (
                  <div
                    key={floor.id || fIdx}
                    style={{
                      border: '1px solid #cbd5e1',
                      borderRadius: 10,
                      overflow: 'hidden',
                      background: '#ffffff',
                    }}
                  >
                    {/* Floor Accordion Header */}
                    <div
                      onClick={() => toggleFloorExpand(activeBuildingIndex, fIdx)}
                      style={{
                        padding: '12px 16px',
                        background: '#f1f5f9',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                          Floor {fIdx + 1}: {floor.floorName?.trim() || '(Not named yet)'}
                        </span>
                        <span className="badge badge-subtle" style={{ fontSize: '0.72rem' }}>
                          {(floor.labs || []).length} Lab(s)
                        </span>
                      </div>

                      {!isReadOnly && (
                        <button
                          type="button"
                          className="btn btn-xs btn-subtle"
                          style={{ color: '#dc2626' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteFloor(activeBuildingIndex, fIdx);
                          }}
                        >
                          <Trash2 size={13} /> Remove Floor
                        </button>
                      )}
                    </div>

                    {isExpanded && (
                      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {/* ── 9.2.3 Floor Details ── */}
                        <div style={{ padding: 14, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                          <h5 style={{ margin: '0 0 12px', fontSize: '0.875rem', fontWeight: 700 }}>
                            9.2.3 Floor Details
                          </h5>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
                            <div className="form-group">
                              <label className="form-label">
                                Floor Name / Number <span style={{ color: '#dc2626' }}>*</span>
                              </label>
                              <select
                                className="form-control"
                                value={isCustomFloor ? 'Other' : floor.floorName || ''}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  handleUpdateFloor(
                                    activeBuildingIndex,
                                    fIdx,
                                    'floorName',
                                    v === 'Other' ? 'Custom Floor' : v
                                  );
                                }}
                                disabled={isReadOnly}
                              >
                                <option value="">Select floor</option>
                                {FLOOR_NAME_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>{opt}</option>
                                ))}
                              </select>
                            </div>

                            {isCustomFloor && (
                              <div className="form-group">
                                <label className="form-label">
                                  Custom Floor Name <span style={{ color: '#dc2626' }}>*</span>
                                </label>
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="Enter custom floor name"
                                  value={floor.floorName === 'Custom Floor' ? '' : floor.floorName}
                                  onChange={(e) => handleUpdateFloor(activeBuildingIndex, fIdx, 'floorName', e.target.value)}
                                  disabled={isReadOnly}
                                />
                              </div>
                            )}

                            <div className="form-group">
                              <label className="form-label">
                                No. of Labs on This Floor <span style={{ color: '#dc2626' }}>*</span>
                              </label>
                              <input
                                type="number"
                                min="1"
                                max="30"
                                className="form-control"
                                placeholder="Enter positive integer (drives Lab 1..N)"
                                value={floor.noOfLabs ?? ''}
                                onChange={(e) => handleUpdateFloor(activeBuildingIndex, fIdx, 'noOfLabs', e.target.value)}
                                disabled={isReadOnly}
                              />
                            </div>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12 }}>
                            <MediaUploadBox
                              label="Floor Plan / Layout"
                              mandatory={false}
                              multiple={false}
                              isDocument
                              assets={getMediaList('FLOOR', floorEntityId, 'floor_plan_layout')}
                              uploadingKey={uploadingKey}
                              fieldKey={`FLOOR:${floorEntityId}:floor_plan_layout`}
                              disabled={isReadOnly}
                              onUploadFiles={(files) =>
                                handleMediaUpload(files, {
                                  entityType: 'FLOOR',
                                  entityId: floorEntityId,
                                  fieldKey: 'floor_plan_layout',
                                  isDocument: true,
                                  allowMultiple: false,
                                })
                              }
                              onDeleteAsset={onDeleteMedia}
                              onPreviewAsset={handlePreviewMedia}
                            />

                            <MediaUploadBox
                              label="Floor Photos"
                              mandatory
                              multiple
                              assets={getMediaList('FLOOR', floorEntityId, 'floor_photos')}
                              uploadingKey={uploadingKey}
                              fieldKey={`FLOOR:${floorEntityId}:floor_photos`}
                              disabled={isReadOnly}
                              onUploadFiles={(files) =>
                                handleMediaUpload(files, {
                                  entityType: 'FLOOR',
                                  entityId: floorEntityId,
                                  fieldKey: 'floor_photos',
                                  allowMultiple: true,
                                })
                              }
                              onDeleteAsset={onDeleteMedia}
                              onPreviewAsset={handlePreviewMedia}
                            />
                          </div>
                        </div>

                        {/* ── 9.2.4 Floor Facilities ── */}
                        <div style={{ padding: 14, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                          <h5 style={{ margin: '0 0 12px', fontSize: '0.875rem', fontWeight: 700 }}>
                            9.2.4 Floor Facilities
                          </h5>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12, marginBottom: 12 }}>
                            <YesNoField
                              label="Washrooms Available on This Floor?"
                              value={floor.washroomsAvailable}
                              onChange={(val) => handleUpdateFloor(activeBuildingIndex, fIdx, 'washroomsAvailable', val)}
                              mandatory
                              disabled={isReadOnly}
                              inlineUpload={renderInlinePhotoUpload('FLOOR', floorEntityId, 'floor_washrooms_photo', 'Floor Washrooms')}
                            />
                            <YesNoField
                              label="Drinking Water Available on This Floor?"
                              value={floor.drinkingWaterAvailable}
                              onChange={(val) => handleUpdateFloor(activeBuildingIndex, fIdx, 'drinkingWaterAvailable', val)}
                              mandatory
                              disabled={isReadOnly}
                              inlineUpload={renderInlinePhotoUpload('FLOOR', floorEntityId, 'floor_water_photo', 'Floor Drinking Water')}
                            />
                            <YesNoField
                              label="AC Available on This Floor?"
                              value={floor.acAvailable}
                              onChange={(val) => handleUpdateFloor(activeBuildingIndex, fIdx, 'acAvailable', val)}
                              mandatory
                              disabled={isReadOnly}
                              inlineUpload={renderInlinePhotoUpload('FLOOR', floorEntityId, 'floor_ac_photo', 'Floor AC')}
                            />
                            <YesNoField
                              label="Are Sufficient Fans Available on This Floor?"
                              value={floor.sufficientFans}
                              onChange={(val) => handleUpdateFloor(activeBuildingIndex, fIdx, 'sufficientFans', val)}
                              mandatory
                              disabled={isReadOnly}
                              inlineUpload={renderInlinePhotoUpload('FLOOR', floorEntityId, 'floor_fans_photo', 'Floor Fans')}
                            />
                            <YesNoField
                              label="Fire Extinguisher Available on This Floor?"
                              value={floor.fireExtinguisherAvailable}
                              onChange={(val) => handleUpdateFloor(activeBuildingIndex, fIdx, 'fireExtinguisherAvailable', val)}
                              mandatory
                              disabled={isReadOnly}
                              inlineUpload={renderInlinePhotoUpload('FLOOR', floorEntityId, 'floor_fire_ext_photo', 'Floor Fire Extinguisher')}
                            />
                            <YesNoField
                              label="CCTV Coverage on This Floor?"
                              value={floor.cctvCoverage}
                              onChange={(val) => handleUpdateFloor(activeBuildingIndex, fIdx, 'cctvCoverage', val)}
                              mandatory
                              disabled={isReadOnly}
                              inlineUpload={renderInlinePhotoUpload('FLOOR', floorEntityId, 'floor_cctv_photo', 'Floor CCTV')}
                            />
                          </div>

                          {floor.washroomsAvailable === true && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12, marginBottom: 12 }}>
                              <div className="form-group">
                                <label className="form-label">
                                  No. of Washrooms on This Floor <span style={{ color: '#dc2626' }}>*</span>
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  className="form-control"
                                  placeholder="Enter total count"
                                  value={floor.totalWashrooms ?? ''}
                                  onChange={(e) => handleUpdateFloor(activeBuildingIndex, fIdx, 'totalWashrooms', e.target.value)}
                                  disabled={isReadOnly}
                                />
                              </div>
                              <div className="form-group">
                                <label className="form-label">
                                  No. of Male Washrooms on This Floor <span style={{ color: '#dc2626' }}>*</span>
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  className="form-control"
                                  placeholder="Enter male count"
                                  value={floor.maleWashrooms ?? ''}
                                  onChange={(e) => handleUpdateFloor(activeBuildingIndex, fIdx, 'maleWashrooms', e.target.value)}
                                  disabled={isReadOnly}
                                />
                              </div>
                              <div className="form-group">
                                <label className="form-label">
                                  No. of Female Washrooms on This Floor <span style={{ color: '#dc2626' }}>*</span>
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  className="form-control"
                                  placeholder="Enter female count"
                                  value={floor.femaleWashrooms ?? ''}
                                  onChange={(e) => handleUpdateFloor(activeBuildingIndex, fIdx, 'femaleWashrooms', e.target.value)}
                                  disabled={isReadOnly}
                                />
                              </div>
                            </div>
                          )}

                          <MediaUploadBox
                            label="Floor Facility Photos"
                            mandatory
                            multiple
                            assets={getMediaList('FLOOR', floorEntityId, 'floor_facility_photos')}
                            uploadingKey={uploadingKey}
                            fieldKey={`FLOOR:${floorEntityId}:floor_facility_photos`}
                            disabled={isReadOnly}
                            onUploadFiles={(files) =>
                              handleMediaUpload(files, {
                                entityType: 'FLOOR',
                                entityId: floorEntityId,
                                fieldKey: 'floor_facility_photos',
                                allowMultiple: true,
                              })
                            }
                            onDeleteAsset={onDeleteMedia}
                            onPreviewAsset={handlePreviewMedia}
                          />
                        </div>

                        {/* ── 9.2.5 Floor Accessibility ── */}
                        <div style={{ padding: 14, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                          <h5 style={{ margin: '0 0 12px', fontSize: '0.875rem', fontWeight: 700 }}>
                            9.2.5 Floor Accessibility
                          </h5>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12, marginBottom: 12 }}>
                            <YesNoField
                              label="Floor Accessible for PWD Candidates?"
                              value={floor.pwdAccessible}
                              onChange={(val) => handleUpdateFloor(activeBuildingIndex, fIdx, 'pwdAccessible', val)}
                              mandatory
                              disabled={isReadOnly}
                              inlineUpload={renderInlinePhotoUpload('FLOOR', floorEntityId, 'floor_pwd_accessible_photo', 'PWD Accessible Floor')}
                            />

                            {floor.pwdAccessible === true && (
                              <YesNoField
                                label="Ramp / Lift Access Available to This Floor?"
                                value={floor.rampOrLiftAccess}
                                onChange={(val) => handleUpdateFloor(activeBuildingIndex, fIdx, 'rampOrLiftAccess', val)}
                                mandatory
                                disabled={isReadOnly}
                                inlineUpload={renderInlinePhotoUpload('FLOOR', floorEntityId, 'floor_ramp_lift_photo', 'Ramp / Lift Access')}
                              />
                            )}

                            <YesNoField
                              label="PWD Washroom Available on This Floor?"
                              value={floor.pwdWashroomAvailable}
                              onChange={(val) => handleUpdateFloor(activeBuildingIndex, fIdx, 'pwdWashroomAvailable', val)}
                              mandatory={false}
                              disabled={isReadOnly}
                              inlineUpload={renderInlinePhotoUpload('FLOOR', floorEntityId, 'floor_pwd_washroom_photo', 'PWD Washroom')}
                            />
                          </div>

                          {floor.pwdAccessible === true && (
                            <MediaUploadBox
                              label="Floor Accessibility Photos"
                              mandatory
                              multiple
                              assets={getMediaList('FLOOR', floorEntityId, 'floor_accessibility_photos')}
                              uploadingKey={uploadingKey}
                              fieldKey={`FLOOR:${floorEntityId}:floor_accessibility_photos`}
                              disabled={isReadOnly}
                              onUploadFiles={(files) =>
                                handleMediaUpload(files, {
                                  entityType: 'FLOOR',
                                  entityId: floorEntityId,
                                  fieldKey: 'floor_accessibility_photos',
                                  allowMultiple: true,
                                })
                              }
                              onDeleteAsset={onDeleteMedia}
                              onPreviewAsset={handlePreviewMedia}
                            />
                          )}
                        </div>

                        {/* ── 9.2.6 – 9.2.9 Labs on this Floor ── */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Monitor size={16} color="#2563eb" />
                            <h5 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700 }}>
                              Labs on {floor.floorName?.trim() || `Floor ${fIdx + 1}`} ({(floor.labs || []).length})
                            </h5>
                          </div>
                          {!isReadOnly && (
                            <button
                              type="button"
                              className="btn btn-xs btn-primary"
                              onClick={() => handleAddLab(activeBuildingIndex, fIdx)}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                            >
                              <Plus size={12} /> Add New Lab
                            </button>
                          )}
                        </div>

                        {(floor.labs || []).map((lab, lIdx) => {
                          const labEntityId = lab.id || `${floorEntityId}_LAB_${lIdx + 1}`;
                          const totalN = Number(lab.totalNodes || 0);
                          const examN = Number(lab.examNodes || 0);
                          const workingN = Number(lab.workingNodes || 0);
                          const examExceedsTotal = lab.totalNodes !== '' && lab.examNodes !== '' && examN > totalN;
                          const workingExceedsExam = lab.examNodes !== '' && lab.workingNodes !== '' && workingN > examN;
                          const isHired =
                            lab.systemOwnership === 'Hired / Taken on Rent' ||
                            lab.systemOwnership === 'Partially Owned and Partially Hired';

                          return (
                            <div
                              key={lab.id || lIdx}
                              style={{
                                padding: 16,
                                borderRadius: 8,
                                border: '1px solid #cbd5e1',
                                background: '#ffffff',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 16,
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: 10 }}>
                                <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: '#1e3a8a', display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <Monitor size={16} />
                                  Lab {lIdx + 1}: {lab.labName?.trim() || '(Not named yet)'}
                                </div>
                                {!isReadOnly && (
                                  <button
                                    type="button"
                                    className="btn btn-xs btn-subtle"
                                    style={{ color: '#dc2626' }}
                                    onClick={() => handleDeleteLab(activeBuildingIndex, fIdx, lIdx)}
                                  >
                                    <Trash2 size={12} /> Remove Lab
                                  </button>
                                )}
                              </div>

                              {/* ── 9.2.6 Lab Details ── */}
                              <div>
                                <h6 style={{ margin: '0 0 10px', fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>
                                  9.2.6 Lab Details
                                </h6>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 12 }}>
                                  <div className="form-group">
                                    <label className="form-label">
                                      Lab Name / Number <span style={{ color: '#dc2626' }}>*</span>
                                    </label>
                                    <input
                                      type="text"
                                      className="form-control"
                                      placeholder="e.g. Lab 101"
                                      value={lab.labName ?? ''}
                                      onChange={(e) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'labName', e.target.value)}
                                      disabled={isReadOnly}
                                    />
                                  </div>

                                  <div className="form-group">
                                    <label className="form-label">
                                      Lab Type <span style={{ color: '#dc2626' }}>*</span>
                                    </label>
                                    <select
                                      className="form-control"
                                      value={lab.labType ?? ''}
                                      onChange={(e) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'labType', e.target.value)}
                                      disabled={isReadOnly}
                                    >
                                      <option value="">Select lab type</option>
                                      {LAB_TYPES.map((lt) => (
                                        <option key={lt} value={lt}>{lt}</option>
                                      ))}
                                    </select>
                                  </div>

                                  {lab.labType === 'Other' && (
                                    <div className="form-group">
                                      <label className="form-label">
                                        Specify Lab Type <span style={{ color: '#dc2626' }}>*</span>
                                      </label>
                                      <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Specify lab type"
                                        value={lab.customLabType ?? ''}
                                        onChange={(e) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'customLabType', e.target.value)}
                                        disabled={isReadOnly}
                                      />
                                    </div>
                                  )}

                                  <div className="form-group">
                                    <label className="form-label">
                                      Lab Capacity – Total Nodes <span style={{ color: '#dc2626' }}>*</span>
                                    </label>
                                    <input
                                      type="number"
                                      min="1"
                                      className="form-control"
                                      placeholder="Positive integer"
                                      value={lab.totalNodes ?? ''}
                                      onChange={(e) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'totalNodes', e.target.value)}
                                      disabled={isReadOnly}
                                    />
                                  </div>

                                  <div className="form-group">
                                    <label className="form-label">
                                      Lab Capacity – Exam Nodes <span style={{ color: '#dc2626' }}>*</span>
                                    </label>
                                    <input
                                      type="number"
                                      min="0"
                                      className={`form-control ${examExceedsTotal ? 'is-invalid' : ''}`}
                                      placeholder="<= Total Nodes"
                                      value={lab.examNodes ?? ''}
                                      onChange={(e) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'examNodes', e.target.value)}
                                      disabled={isReadOnly}
                                    />
                                    {examExceedsTotal && (
                                      <span style={{ color: '#dc2626', fontSize: '0.72rem' }}>
                                        Exam Nodes cannot exceed Total Nodes ({totalN}).
                                      </span>
                                    )}
                                  </div>

                                  <div className="form-group">
                                    <label className="form-label">
                                      Number of Working Nodes <span style={{ color: '#dc2626' }}>*</span>
                                    </label>
                                    <input
                                      type="number"
                                      min="0"
                                      className={`form-control ${workingExceedsExam ? 'is-invalid' : ''}`}
                                      placeholder="<= Exam Nodes"
                                      value={lab.workingNodes ?? ''}
                                      onChange={(e) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'workingNodes', e.target.value)}
                                      disabled={isReadOnly}
                                    />
                                    {workingExceedsExam && (
                                      <span style={{ color: '#dc2626', fontSize: '0.72rem' }}>
                                        Working Nodes cannot exceed Exam Nodes ({examN}).
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                                  <YesNoField
                                    label="Lab Suitable for PWD Candidates?"
                                    value={lab.pwdSuitable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'pwdSuitable', val)}
                                    mandatory
                                    disabled={isReadOnly}
                                    inlineUpload={renderInlinePhotoUpload('LAB', labEntityId, 'lab_pwd_photo', 'Lab PWD Suitability')}
                                  />

                                  <MediaUploadBox
                                    label="Lab Photos"
                                    mandatory
                                    multiple
                                    assets={getMediaList('LAB', labEntityId, 'lab_photos')}
                                    uploadingKey={uploadingKey}
                                    fieldKey={`LAB:${labEntityId}:lab_photos`}
                                    disabled={isReadOnly}
                                    onUploadFiles={(files) =>
                                      handleMediaUpload(files, {
                                        entityType: 'LAB',
                                        entityId: labEntityId,
                                        fieldKey: 'lab_photos',
                                        allowMultiple: true,
                                      })
                                    }
                                    onDeleteAsset={onDeleteMedia}
                                    onPreviewAsset={handlePreviewMedia}
                                  />
                                </div>
                              </div>

                              {/* ── 9.2.7 Lab Infrastructure ── */}
                              <div>
                                <h6 style={{ margin: '0 0 10px', fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>
                                  9.2.7 Lab Infrastructure
                                </h6>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
                                  <div className="form-group">
                                    <label className="form-label">
                                      Adjacent Distance Between Two Computers (Feet) <span style={{ color: '#dc2626' }}>*</span>
                                    </label>
                                    <input
                                      type="number"
                                      step="0.1"
                                      min="0.1"
                                      className="form-control"
                                      placeholder="e.g. 2.5"
                                      value={lab.adjacentComputerDistanceFt ?? ''}
                                      onChange={(e) =>
                                        handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'adjacentComputerDistanceFt', e.target.value)
                                      }
                                      disabled={isReadOnly}
                                    />
                                  </div>

                                  <div className="form-group">
                                    <label className="form-label">
                                      Do All Systems Belong to the Centre or Are They Hired / Taken on Rent? <span style={{ color: '#dc2626' }}>*</span>
                                    </label>
                                    <select
                                      className="form-control"
                                      value={lab.systemOwnership ?? ''}
                                      onChange={(e) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'systemOwnership', e.target.value)}
                                      disabled={isReadOnly}
                                    >
                                      <option value="">Select ownership</option>
                                      {SYSTEM_OWNERSHIP_TYPES.map((so) => (
                                        <option key={so} value={so}>{so}</option>
                                      ))}
                                    </select>
                                  </div>
                                </div>

                                {isHired && (
                                  <div className="form-group" style={{ marginBottom: 12 }}>
                                    <label className="form-label">
                                      System Ownership Remarks <span style={{ color: '#dc2626' }}>*</span>
                                    </label>
                                    <textarea
                                      rows={2}
                                      className="form-control"
                                      placeholder="Enter rental / vendor / lease arrangement details"
                                      value={lab.systemOwnershipRemarks ?? ''}
                                      onChange={(e) =>
                                        handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'systemOwnershipRemarks', e.target.value)
                                      }
                                      disabled={isReadOnly}
                                    />
                                  </div>
                                )}

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12, marginBottom: 12 }}>
                                  <YesNoField
                                    label="Is Partition / Canopy Available for Testing Nodes?"
                                    value={lab.partitionAvailable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'partitionAvailable', val)}
                                    mandatory
                                    disabled={isReadOnly}
                                  />

                                  <YesNoField
                                    label="Is Any Repair or Renovation Work Planned in the Labs?"
                                    value={lab.renovationPlanned}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'renovationPlanned', val)}
                                    mandatory
                                    disabled={isReadOnly}
                                  />
                                </div>

                                {lab.partitionAvailable === true && (
                                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginBottom: 12, padding: 12, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                                    <div className="form-group">
                                      <label className="form-label">
                                        Partition / Canopy Type <span style={{ color: '#dc2626' }}>*</span>
                                      </label>
                                      <select
                                        className="form-control"
                                        value={lab.partitionType ?? ''}
                                        onChange={(e) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'partitionType', e.target.value)}
                                        disabled={isReadOnly}
                                      >
                                        <option value="">Select type</option>
                                        {PARTITION_TYPES.map((pt) => (
                                          <option key={pt} value={pt}>{pt}</option>
                                        ))}
                                      </select>
                                    </div>

                                    <MediaUploadBox
                                      label="Partition / Canopy Photos"
                                      mandatory
                                      multiple
                                      assets={getMediaList('LAB', labEntityId, 'partition_canopy_photos')}
                                      uploadingKey={uploadingKey}
                                      fieldKey={`LAB:${labEntityId}:partition_canopy_photos`}
                                      disabled={isReadOnly}
                                      onUploadFiles={(files) =>
                                        handleMediaUpload(files, {
                                          entityType: 'LAB',
                                          entityId: labEntityId,
                                          fieldKey: 'partition_canopy_photos',
                                          allowMultiple: true,
                                        })
                                      }
                                      onDeleteAsset={onDeleteMedia}
                                      onPreviewAsset={handlePreviewMedia}
                                    />
                                  </div>
                                )}

                                {lab.renovationPlanned === true && (
                                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12, padding: 12, background: '#fffbeb', borderRadius: 8, border: '1px solid #fde68a' }}>
                                    <div className="form-group">
                                      <label className="form-label">Repair / Renovation Planned Start Date</label>
                                      <input
                                        type="date"
                                        className="form-control"
                                        value={formatDateInput(lab.renovationStartDate)}
                                        onChange={(e) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'renovationStartDate', e.target.value)}
                                        disabled={isReadOnly}
                                      />
                                    </div>
                                    <div className="form-group">
                                      <label className="form-label">Repair / Renovation Planned Completion Date</label>
                                      <input
                                        type="date"
                                        className="form-control"
                                        value={formatDateInput(lab.renovationEndDate)}
                                        onChange={(e) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'renovationEndDate', e.target.value)}
                                        disabled={isReadOnly}
                                      />
                                    </div>
                                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                                      <label className="form-label">Repair / Renovation Remarks</label>
                                      <textarea
                                        rows={2}
                                        className="form-control"
                                        placeholder="Describe planned repair or renovation scope"
                                        value={lab.renovationRemarks ?? ''}
                                        onChange={(e) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'renovationRemarks', e.target.value)}
                                        disabled={isReadOnly}
                                      />
                                    </div>
                                  </div>
                                )}

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12, marginBottom: 12 }}>
                                  <YesNoField
                                    label="Can the Systems Be Formatted, If Necessary?"
                                    value={lab.canFormatSystems}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'canFormatSystems', val)}
                                    mandatory
                                    disabled={isReadOnly}
                                  />
                                  <YesNoField
                                    label="Can the IP Address Be Changed?"
                                    value={lab.canChangeIp}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'canChangeIp', val)}
                                    mandatory
                                    disabled={isReadOnly}
                                  />
                                  <YesNoField
                                    label="Can the System Names Be Changed?"
                                    value={lab.canChangeSystemNames}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'canChangeSystemNames', val)}
                                    mandatory
                                    disabled={isReadOnly}
                                  />
                                  <YesNoField
                                    label="Internet Connectivity Available in Lab?"
                                    value={lab.internetAvailable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'internetAvailable', val)}
                                    mandatory
                                    disabled={isReadOnly}
                                  />
                                  <YesNoField
                                    label="UPS Available in Lab?"
                                    value={lab.upsAvailable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'upsAvailable', val)}
                                    mandatory
                                    disabled={isReadOnly}
                                  />
                                  <YesNoField
                                    label="Printer Available in Lab?"
                                    value={lab.printerAvailable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'printerAvailable', val)}
                                    mandatory
                                    disabled={isReadOnly}
                                  />
                                  <YesNoField
                                    label="Biometric / Attendance Device Available?"
                                    value={lab.biometricAvailable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'biometricAvailable', val)}
                                    mandatory={false}
                                    disabled={isReadOnly}
                                  />
                                  <YesNoField
                                    label="CCTV Camera Available in Lab?"
                                    value={lab.cctvAvailable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'cctvAvailable', val)}
                                    mandatory
                                    disabled={isReadOnly}
                                  />
                                  <YesNoField
                                    label="Mobile Jammer Can Be Installed?"
                                    value={lab.jammerInstallable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'jammerInstallable', val)}
                                    mandatory
                                    disabled={isReadOnly}
                                  />
                                </div>

                                {(lab.upsAvailable === true || lab.cctvAvailable === true) && (
                                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
                                    {lab.upsAvailable === true && (
                                      <div className="form-group">
                                        <label className="form-label">
                                          UPS Capacity (KVA) <span style={{ color: '#dc2626' }}>*</span>
                                        </label>
                                        <input
                                          type="number"
                                          step="0.5"
                                          min="0.1"
                                          className="form-control"
                                          placeholder="e.g. 10"
                                          value={lab.upsCapacityKva ?? ''}
                                          onChange={(e) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'upsCapacityKva', e.target.value)}
                                          disabled={isReadOnly}
                                        />
                                      </div>
                                    )}

                                    {lab.cctvAvailable === true && (
                                      <div className="form-group">
                                        <label className="form-label">
                                          No. of CCTV Cameras in Lab <span style={{ color: '#dc2626' }}>*</span>
                                        </label>
                                        <input
                                          type="number"
                                          min="1"
                                          className="form-control"
                                          placeholder="Enter CCTV count"
                                          value={lab.cctvCount ?? ''}
                                          onChange={(e) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'cctvCount', e.target.value)}
                                          disabled={isReadOnly}
                                        />
                                      </div>
                                    )}
                                  </div>
                                )}

                                <MediaUploadBox
                                  label="Lab Infrastructure Photos"
                                  mandatory
                                  multiple
                                  assets={getMediaList('LAB', labEntityId, 'lab_infrastructure_photos')}
                                  uploadingKey={uploadingKey}
                                  fieldKey={`LAB:${labEntityId}:lab_infrastructure_photos`}
                                  disabled={isReadOnly}
                                  onUploadFiles={(files) =>
                                    handleMediaUpload(files, {
                                      entityType: 'LAB',
                                      entityId: labEntityId,
                                      fieldKey: 'lab_infrastructure_photos',
                                      allowMultiple: true,
                                    })
                                  }
                                  onDeleteAsset={onDeleteMedia}
                                  onPreviewAsset={handlePreviewMedia}
                                />
                              </div>

                              {/* ── 9.2.8 Lab Seating and Layout ── */}
                              <div>
                                <h6 style={{ margin: '0 0 10px', fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>
                                  9.2.8 Lab Seating and Layout
                                </h6>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
                                  <div className="form-group">
                                    <label className="form-label">
                                      Seating Arrangement Type <span style={{ color: '#dc2626' }}>*</span>
                                    </label>
                                    <select
                                      className="form-control"
                                      value={lab.seatingType ?? ''}
                                      onChange={(e) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'seatingType', e.target.value)}
                                      disabled={isReadOnly}
                                    >
                                      <option value="">Select arrangement</option>
                                      {SEATING_TYPES.map((st) => (
                                        <option key={st} value={st}>{st}</option>
                                      ))}
                                    </select>
                                  </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12, marginBottom: 12 }}>
                                  <YesNoField
                                    label="Candidate Desk Available?"
                                    value={lab.candidateDeskAvailable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'candidateDeskAvailable', val)}
                                    mandatory
                                    disabled={isReadOnly}
                                  />
                                  <YesNoField
                                    label="Candidate Chair Available?"
                                    value={lab.candidateChairAvailable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'candidateChairAvailable', val)}
                                    mandatory
                                    disabled={isReadOnly}
                                  />
                                  <YesNoField
                                    label="Invigilator Seat Available?"
                                    value={lab.invigilatorSeatAvailable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'invigilatorSeatAvailable', val)}
                                    mandatory
                                    disabled={isReadOnly}
                                  />
                                  <YesNoField
                                    label="Whiteboard / Display Board Available?"
                                    value={lab.whiteboardAvailable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'whiteboardAvailable', val)}
                                    mandatory={false}
                                    disabled={isReadOnly}
                                  />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12 }}>
                                  <MediaUploadBox
                                    label="Lab Layout Diagram"
                                    mandatory={false}
                                    multiple={false}
                                    isDocument
                                    assets={getMediaList('LAB', labEntityId, 'lab_layout_diagram')}
                                    uploadingKey={uploadingKey}
                                    fieldKey={`LAB:${labEntityId}:lab_layout_diagram`}
                                    disabled={isReadOnly}
                                    onUploadFiles={(files) =>
                                      handleMediaUpload(files, {
                                        entityType: 'LAB',
                                        entityId: labEntityId,
                                        fieldKey: 'lab_layout_diagram',
                                        isDocument: true,
                                        allowMultiple: false,
                                      })
                                    }
                                    onDeleteAsset={onDeleteMedia}
                                    onPreviewAsset={handlePreviewMedia}
                                  />

                                  <MediaUploadBox
                                    label="Lab Seating Photos"
                                    mandatory
                                    multiple
                                    assets={getMediaList('LAB', labEntityId, 'lab_seating_photos')}
                                    uploadingKey={uploadingKey}
                                    fieldKey={`LAB:${labEntityId}:lab_seating_photos`}
                                    disabled={isReadOnly}
                                    onUploadFiles={(files) =>
                                      handleMediaUpload(files, {
                                        entityType: 'LAB',
                                        entityId: labEntityId,
                                        fieldKey: 'lab_seating_photos',
                                        allowMultiple: true,
                                      })
                                    }
                                    onDeleteAsset={onDeleteMedia}
                                    onPreviewAsset={handlePreviewMedia}
                                  />
                                </div>
                              </div>

                              {/* ── 9.2.9 Lab Safety and Compliance (Optional) ── */}
                              <div>
                                <h6 style={{ margin: '0 0 10px', fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>
                                  9.2.9 Lab Safety and Compliance (Optional)
                                </h6>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12, marginBottom: 12 }}>
                                  <YesNoField
                                    label="Fire Extinguisher Available in Lab?"
                                    value={lab.fireExtinguisherAvailable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'fireExtinguisherAvailable', val)}
                                    mandatory={false}
                                    disabled={isReadOnly}
                                  />
                                  <YesNoField
                                    label="Emergency Exit Available from Lab?"
                                    value={lab.emergencyExitAvailable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'emergencyExitAvailable', val)}
                                    mandatory={false}
                                    disabled={isReadOnly}
                                  />
                                  <YesNoField
                                    label="Emergency Signage Available in Lab?"
                                    value={lab.emergencySignageAvailable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'emergencySignageAvailable', val)}
                                    mandatory={false}
                                    disabled={isReadOnly}
                                  />
                                  <YesNoField
                                    label="First Aid Kit Available in Lab?"
                                    value={lab.firstAidAvailable}
                                    onChange={(val) => handleUpdateLab(activeBuildingIndex, fIdx, lIdx, 'firstAidAvailable', val)}
                                    mandatory={false}
                                    disabled={isReadOnly}
                                  />
                                </div>

                                <MediaUploadBox
                                  label="Lab Safety Photos"
                                  mandatory={false}
                                  multiple
                                  assets={getMediaList('LAB', labEntityId, 'lab_safety_photos')}
                                  uploadingKey={uploadingKey}
                                  fieldKey={`LAB:${labEntityId}:lab_safety_photos`}
                                  disabled={isReadOnly}
                                  onUploadFiles={(files) =>
                                    handleMediaUpload(files, {
                                      entityType: 'LAB',
                                      entityId: labEntityId,
                                      fieldKey: 'lab_safety_photos',
                                      allowMultiple: true,
                                    })
                                  }
                                  onDeleteAsset={onDeleteMedia}
                                  onPreviewAsset={handlePreviewMedia}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default Submodule4BuildingInfra;
