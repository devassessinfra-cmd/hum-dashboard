import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Building2,
  Users,
  FileText,
  Layers,
  Zap,
  CreditCard,
  Send,
  Loader2,
  Edit,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import {
  CENTRE_TYPES,
  CENTRE_DOCUMENTS_MATRIX,
  SUBMODULE_KEYS,
  normalizeCentreType,
} from './constants';
import { evaluateSubmoduleCompleteness } from './completeness';

const isBlank = (val) => val === null || val === undefined || String(val).trim() === '';

const formatYesNo = (val) => {
  if (val === true) return 'Yes';
  if (val === false) return 'No';
  return null;
};

const formatDate = (val) => {
  if (!val) return null;
  return String(val).slice(0, 10);
};

const maskAadhaar = (val) => {
  if (isBlank(val)) return null;
  const clean = String(val).replace(/\s/g, '');
  if (clean.length <= 4) return clean;
  return `XXXX-XXXX-${clean.slice(-4)}`;
};

function MissingPill({ text = 'Missing' }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 8px',
        borderRadius: 999,
        fontSize: '0.72rem',
        fontWeight: 700,
        background: '#fef2f2',
        color: '#dc2626',
        border: '1px solid #fecaca',
      }}
    >
      <AlertTriangle size={11} />
      {text}
    </span>
  );
}

function SectionCard({
  id,
  title,
  icon: Icon,
  isExpanded,
  onToggle,
  missingCount = 0,
  missingItems = [],
  children,
}) {
  return (
    <div
      id={id}
      style={{
        border: missingCount > 0 ? '1px solid #fecaca' : '1px solid #e2e8f0',
        borderRadius: 10,
        background: '#ffffff',
        marginBottom: 14,
        flexShrink: 0,
      }}
    >
      <button
        type="button"
        onClick={onToggle}
        style={{
          width: '100%',
          padding: '12px 16px',
          background: missingCount > 0 ? '#fff5f5' : '#f8fafc',
          border: 'none',
          borderBottom: isExpanded ? '1px solid #e2e8f0' : 'none',
          borderRadius: isExpanded ? '10px 10px 0 0' : 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {isExpanded ? <ChevronDown size={16} color="#475569" /> : <ChevronRight size={16} color="#475569" />}
          {Icon && <Icon size={16} color="#2563eb" />}
          <span style={{ fontWeight: 700, fontSize: '0.92rem', color: '#1e293b' }}>{title}</span>
        </div>

        {missingCount > 0 ? (
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '2px 9px',
              borderRadius: 999,
              background: '#fee2e2',
              color: '#b91c1c',
              border: '1px solid #fca5a5',
              flexShrink: 0,
            }}
          >
            {missingCount} Missing
          </span>
        ) : (
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '2px 9px',
              borderRadius: 999,
              background: '#dcfce7',
              color: '#15803d',
              border: '1px solid #86efac',
              flexShrink: 0,
            }}
          >
            Complete
          </span>
        )}
      </button>

      {isExpanded && <div style={{ padding: 16 }}>{children}</div>}
    </div>
  );
}

function KeyValueGrid({ items }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '12px 18px',
      }}
    >
      {items.map((item, idx) => {
        const empty = isBlank(item.value);
        return (
          <div
            key={idx}
            style={{
              fontSize: '0.8125rem',
              padding: '8px 10px',
              borderRadius: 6,
              background: item.required && empty ? '#fff5f5' : '#f8fafc',
              border: item.required && empty ? '1px solid #fecaca' : '1px solid #e2e8f0',
            }}
          >
            <div style={{ color: '#64748b', fontSize: '0.73rem', fontWeight: 600, marginBottom: 3 }}>
              {item.label}
              {item.required && <span style={{ color: '#dc2626', marginLeft: 3 }}>*</span>}
            </div>
            <div style={{ color: '#0f172a', fontWeight: 600, wordBreak: 'break-word', lineHeight: 1.4 }}>
              {empty ? (
                item.required ? (
                  <MissingPill text="Not Filled" />
                ) : (
                  <span style={{ color: '#94a3b8', fontWeight: 400 }}>Not Specified</span>
                )
              ) : (
                item.value
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ApplicationPreviewModal({
  isOpen,
  onClose,
  onConfirmSubmit,
  submitting = false,
  submitError = null,
  basicInfo = {},
  personnel = {},
  documents = [],
  infrastructure = {},
  buildings = [],
  powerNetwork = {},
  bank = {},
  mediaAssets = [],
}) {
  const [acknowledged, setAcknowledged] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    1: true,
    2: true,
    3: true,
    4: true,
    5: true,
    6: true,
  });

  if (!isOpen) return null;

  const toggleSection = (secNum) => {
    setExpandedSections((prev) => ({ ...prev, [secNum]: !prev[secNum] }));
  };

  const setAllExpanded = (val) => {
    setExpandedSections({ 1: val, 2: val, 3: val, 4: val, 5: val, 6: val });
  };

  const entityType = normalizeCentreType(basicInfo.centreType || basicInfo.organizationType);
  const entityMeta = CENTRE_TYPES.find((t) => t.value === entityType) || CENTRE_TYPES[0];
  const docChecklist = [
    ...(CENTRE_DOCUMENTS_MATRIX.COMMON || []),
    ...(CENTRE_DOCUMENTS_MATRIX[entityType] || []),
  ];

  const findDoc = (key) => {
    const ik = key.toLowerCase();
    return documents.find((d) => {
      const dt = d.documentType?.toLowerCase();
      if (dt === ik) return true;
      if (ik === 'electricity_bill' && dt === 'current_electricity_bill') return true;
      if (
        ik === 'registration_certificate' &&
        ['shop_act', 'msme_certificate', 'establishment_documents', 'gst_certificate', 'gst_document'].includes(dt)
      )
        return true;
      if (
        ik === 'trust_deed_society_certificate' &&
        ['trust_deed', 'society_certificate', 'trust_society_certificate'].includes(dt)
      )
        return true;
      if (ik === 'members_list' && ['trustee_list', 'trustees_list'].includes(dt)) return true;
      if (ik === 'pan_card' && ['centre_pan', 'proprietor_pan'].includes(dt)) return true;
      return false;
    });
  };

  const countMedia = (entityTypeFilter, entityId, fieldKey) =>
    mediaAssets.filter(
      (m) =>
        m.isActive !== false &&
        m.entityType === entityTypeFilter &&
        (!entityId || m.entityId === entityId) &&
        (!fieldKey || m.fieldKey === fieldKey)
    ).length;

  const fireNocDoc = documents.find((d) => d.documentType === 'fire_noc');
  const networkDiagramDoc = documents.find((d) => d.documentType === 'network_diagram');
  const chequeDoc = documents.find((d) => d.documentType === 'cancelled_cheque');
  const passbookDoc = documents.find((d) => d.documentType === 'bank_passbook');

  const adminsList = Array.isArray(powerNetwork.networkAdminsDetails)
    ? powerNetwork.networkAdminsDetails
    : [];
  const spareItems = Array.isArray(powerNetwork.spareHardwareItems)
    ? powerNetwork.spareHardwareItems
    : [];

  // ── Build Items & Missing Counts per Section ───────────────────────────────
  const basicItems = [
    { label: 'Centre Name', value: basicInfo.centreName, required: true },
    { label: 'Centre Category', value: basicInfo.centreCategory, required: true },
    { label: 'Legal Entity Type', value: entityMeta.label, required: true },
    { label: 'Region', value: basicInfo.regionId, required: true },
    { label: 'Complete Postal Address', value: basicInfo.centreAddress, required: true },
    { label: 'City', value: basicInfo.cityName, required: true },
    { label: 'District', value: basicInfo.district },
    { label: 'State', value: basicInfo.stateName, required: true },
    { label: 'PIN Code', value: basicInfo.pincode, required: true },
    { label: 'Official Email', value: basicInfo.centreOfficialEmail || basicInfo.officialEmail, required: true },
    { label: 'Official Mobile', value: basicInfo.centreOfficialMobile || basicInfo.officialMobile, required: true },
    { label: 'WhatsApp Mobile', value: basicInfo.centreWhatsappMobile || basicInfo.whatsappMobile },
    { label: 'Alternate Mobile', value: basicInfo.centreAlternateMobile || basicInfo.alternateMobile },
    { label: 'Actual Nodes', value: basicInfo.actualNodes, required: true },
    { label: 'Exam Nodes', value: basicInfo.examNodes, required: true },
    { label: 'Venue Status', value: basicInfo.venueStatus },
  ];
  const completenessMap = evaluateSubmoduleCompleteness({
    basicInfo,
    personnel,
    documents,
    infrastructure,
    buildings,
    powerNetwork,
    bank,
    mediaAssets,
  });
  const basicMissing = completenessMap[SUBMODULE_KEYS.BASIC_INFO].missingCount;

  const personnelEntries = [
    { role: 'Owner / Proprietor / Trustee', data: personnel.owner || {}, required: true },
    { role: 'Centre Superintendent (CS / TCA)', data: personnel.cs || {}, required: true },
    { role: 'IT Administrator', data: personnel.it || {}, required: true },
    { role: 'Electrician', data: personnel.electrician || {}, required: false },
  ];
  const personnelMissing = completenessMap[SUBMODULE_KEYS.PERSONNEL].missingCount;

  const docsMissing = completenessMap[SUBMODULE_KEYS.DOCUMENTS].missingCount;

  const infraItems = [
    { label: '9.1.4 Suitable for PWD Candidates?', value: formatYesNo(infrastructure.suitablePwd), required: true },
    { label: 'PWD Facility Photos', value: infrastructure.suitablePwd === true ? `${countMedia('CENTRE', 'PWD')} photo(s)` : 'N/A' },
    { label: '9.1.5 Server Room Available?', value: formatYesNo(infrastructure.serverRoomAvailable), required: true },
    { label: 'Server Room Photos', value: infrastructure.serverRoomAvailable === true ? `${countMedia('CENTRE', 'SERVER_ROOM')} photo(s)` : 'N/A' },
    { label: '9.1.6 No. of Fire Extinguishers', value: infrastructure.noOfFireExtinguishers, required: true },
    { label: 'Fire Clearance Date', value: formatDate(infrastructure.fireSafetyClearanceDate), required: true },
    { label: 'Fire Extinguisher Refill Date', value: formatDate(infrastructure.fireExtinguisherRefillDate), required: true },
    { label: 'Fire NOC (PDF)', value: fireNocDoc ? fireNocDoc.fileName : null, required: true },
    { label: 'Fire Safety Photos', value: countMedia('CENTRE', 'SAFETY', 'fire_safety_photos') > 0 ? `${countMedia('CENTRE', 'SAFETY', 'fire_safety_photos')} photo(s)` : null, required: true },
    { label: 'First Aid Kit Available?', value: formatYesNo(infrastructure.firstAidKit), required: true },
    { label: 'Emergency Exit Available?', value: formatYesNo(infrastructure.fireEmergencyAccessible), required: true },
    { label: 'Emergency Exit Signage Available?', value: formatYesNo(infrastructure.emergencyExitSignage), required: true },
    { label: 'Medical Facility Within Campus?', value: formatYesNo(infrastructure.medicalFacilityNearby), required: true },
  ];
  const buildingMissing = completenessMap[SUBMODULE_KEYS.BUILDING_INFRA].missingCount;

  const powerNetworkItems = [
    { label: 'Electricity Connection Available?', value: formatYesNo(powerNetwork.electricityConnectionAvailable), required: true },
    { label: 'Electricity Connection Type', value: powerNetwork.connectionType },
    { label: 'Electricity Provider', value: powerNetwork.electricityProvider },
    { label: 'Sanctioned Load (KW)', value: powerNetwork.sanctionedLoadKw },
    { label: 'Avg Monthly Consumption (KWH)', value: powerNetwork.avgMonthlyKwh },
    { label: 'Electricity Bill Available?', value: formatYesNo(powerNetwork.electricityBillAvailable) },
    { label: 'UPS Available?', value: formatYesNo(powerNetwork.upsAvailable), required: true },
    { label: 'UPS Capacity (KVA) / Duration (Mins)', value: powerNetwork.upsAvailable === true ? `${powerNetwork.upsCapacityKva ?? '—'} KVA / ${powerNetwork.upsBackupDurationMins ?? '—'} mins` : 'N/A' },
    { label: 'Generator / Genset Available?', value: formatYesNo(powerNetwork.gensetAvailable), required: true },
    { label: 'Backup Genset Available?', value: formatYesNo(powerNetwork.backupGensetAvailable), required: true },
    { label: 'Power Backup Sufficient?', value: formatYesNo(powerNetwork.powerBackupSufficient), required: true },
    { label: 'Electrician Available Onsite?', value: formatYesNo(powerNetwork.electricianAvailableOnsite), required: true },
    { label: 'Network Administrators Count', value: powerNetwork.networkAdminsCount, required: true },
    {
      label: 'Network Administrator(s)',
      value: adminsList.length > 0
        ? adminsList.map((a, idx) => `#${idx + 1} ${a.name || '—'} (${a.contactNumber || '—'})`).join(', ')
        : null,
    },
    { label: '1 GBPS Core Switch Available?', value: formatYesNo(powerNetwork.coreSwitch1Gbps), required: true },
    { label: 'Primary Internet Available?', value: formatYesNo(powerNetwork.primaryInternet), required: true },
    { label: 'Primary ISP / Bandwidth', value: powerNetwork.primaryInternet === true ? `${powerNetwork.primaryIspName || '—'} (${powerNetwork.primaryBandwidthLabel || '—'})` : 'N/A' },
    { label: 'Backup Internet Available?', value: formatYesNo(powerNetwork.backupInternet), required: true },
    { label: 'Secondary ISP / Bandwidth', value: powerNetwork.backupInternet === true ? `${powerNetwork.secondaryIspName || '—'} (${powerNetwork.secondaryBandwidthLabel || '—'})` : 'N/A' },
    { label: 'Dongle Backup Available?', value: formatYesNo(powerNetwork.backupDonglesAvailable), required: true },
    { label: 'Extra Hardware Available?', value: formatYesNo(powerNetwork.extraHardwareAvailable), required: true },
    { label: 'Available Hardware Items', value: spareItems.length > 0 ? spareItems.join(', ') : null },
    { label: 'IP Scanning Available?', value: formatYesNo(powerNetwork.ipScanningAvailable), required: true },
    { label: 'Network Diagram Available?', value: formatYesNo(powerNetwork.networkDiagramAvailable), required: true },
    { label: 'Network Diagram File', value: networkDiagramDoc ? networkDiagramDoc.fileName : null },
    { label: 'LAN Type', value: powerNetwork.lanType, required: true },
    {
      label: 'Network Infrastructure Photos',
      value: countMedia('POWER_NETWORK', 'NETWORK', 'network_infrastructure_photos') > 0
        ? `${countMedia('POWER_NETWORK', 'NETWORK', 'network_infrastructure_photos')} photo(s)`
        : null,
      required: true,
    },
  ];
  const powerNetworkMissing = completenessMap[SUBMODULE_KEYS.POWER_NETWORK].missingCount;

  const bankItems = [
    { label: 'Account Holder Name', value: bank.accountName, required: true },
    { label: 'Bank Name', value: bank.bankName, required: true },
    { label: 'Branch Name', value: bank.branchName, required: true },
    { label: 'Account Type', value: bank.accountType, required: true },
    {
      label: 'Bank Account Number',
      value: !isBlank(bank.accountNumber)
        ? `XXXX XXXX ${String(bank.accountNumber).slice(-4)}`
        : null,
      required: true,
    },
    { label: 'IFSC Code', value: bank.ifscCode, required: true },
    {
      label: 'Cancelled Cheque',
      value: chequeDoc || bank.cancelledChequeUrl
        ? `Uploaded (${chequeDoc?.fileName || bank.proofFileName || 'Attached'})`
        : null,
      required: true,
    },
    {
      label: 'Bank Passbook',
      value: passbookDoc || bank.bankPassbookUrl
        ? `Uploaded (${passbookDoc?.fileName || bank.passbookFileName || 'Attached'})`
        : null,
    },
  ];
  const bankMissing = completenessMap[SUBMODULE_KEYS.BANK_DETAILS].missingCount;

  const totalMissingCount =
    basicMissing + personnelMissing + docsMissing + buildingMissing + powerNetworkMissing + bankMissing;

  const missingBreakdown = [
    { secNum: 1, title: '1. Basic Info', items: completenessMap[SUBMODULE_KEYS.BASIC_INFO].missingItems || [] },
    { secNum: 2, title: '2. Key Personnel', items: completenessMap[SUBMODULE_KEYS.PERSONNEL].missingItems || [] },
    { secNum: 3, title: '3. Documents', items: completenessMap[SUBMODULE_KEYS.DOCUMENTS].missingItems || [] },
    { secNum: 4, title: '4. Building & Labs Infrastructure', items: completenessMap[SUBMODULE_KEYS.BUILDING_INFRA].missingItems || [] },
    { secNum: 5, title: '5. Power Backup & Network Infrastructure', items: completenessMap[SUBMODULE_KEYS.POWER_NETWORK].missingItems || [] },
    { secNum: 6, title: '6. Bank & Commercial Details', items: completenessMap[SUBMODULE_KEYS.BANK_DETAILS].missingItems || [] },
  ].filter((sec) => sec.items.length > 0);

  const jumpToSection = (secNum) => {
    setExpandedSections((prev) => ({ ...prev, [secNum]: true }));
    setTimeout(() => {
      const el = document.getElementById(`preview-section-${secNum}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  return (
    <div
      className="modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.75)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={() => !submitting && onClose()}
    >
      <div
        className="modal"
        style={{
          background: '#f8fafc',
          borderRadius: 'var(--radius-lg, 12px)',
          width: '100%',
          maxWidth: 980,
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Sticky Header ── */}
        <div
          className="modal-header"
          style={{
            padding: '14px 22px',
            background: '#ffffff',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: '#eff6ff',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                Complete Application Preview
              </h3>
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                Review all 6 onboarding sections before locking your submission.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn btn-xs btn-subtle"
              onClick={() => setAllExpanded(true)}
            >
              Expand All
            </button>
            <button
              type="button"
              className="btn btn-xs btn-subtle"
              onClick={() => setAllExpanded(false)}
            >
              Collapse All
            </button>
            <button
              type="button"
              className="btn btn-sm btn-subtle"
              onClick={onClose}
              disabled={submitting}
              title="Close Preview"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* ── Sticky Prominent Notice Banner ── */}
        <div
          style={{
            padding: '10px 22px',
            background: totalMissingCount > 0 ? '#fef2f2' : '#fffbeb',
            borderBottom: totalMissingCount > 0 ? '1px solid #fecaca' : '1px solid #fde68a',
            color: totalMissingCount > 0 ? '#991b1b' : '#92400e',
            fontSize: '0.84rem',
            fontWeight: 600,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>Please preview the form before final submitting.</span>
          </div>
          {totalMissingCount > 0 && (
            <span style={{ fontSize: '0.78rem', fontWeight: 700 }}>
              {totalMissingCount} required field(s) / mandatory document(s) still missing
            </span>
          )}
        </div>

        {/* ── Scrollable 6-Section Read-Only Body ── */}
        <div
          className="modal-body"
          style={{
            padding: '18px 22px',
            overflowY: 'auto',
            flex: '1 1 auto',
            minHeight: 0,
            display: 'block',
          }}
        >
          {missingBreakdown.length > 0 && (
            <div
              role="region"
              aria-label="Missing required items"
              style={{
                marginBottom: 16,
                padding: '12px 16px',
                borderRadius: 10,
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#991b1b',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.84rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertTriangle size={15} />
                <span>Missing Required Fields / Mandatory Documents ({totalMissingCount})</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {missingBreakdown.map((sec) => (
                  <div key={sec.secNum} style={{ fontSize: '0.8rem', lineHeight: 1.45 }}>
                    <button
                      type="button"
                      onClick={() => jumpToSection(sec.secNum)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        color: '#b91c1c',
                        fontWeight: 700,
                        textDecoration: 'underline',
                        cursor: 'pointer',
                        marginRight: 6,
                      }}
                    >
                      {sec.title}:
                    </button>
                    <span>{sec.items.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 1. Basic Info */}
          <SectionCard
            id="preview-section-1"
            title="1. Basic Info"
            icon={Building2}
            isExpanded={expandedSections[1]}
            onToggle={() => toggleSection(1)}
            missingCount={basicMissing}
          >
            <KeyValueGrid items={basicItems} />
          </SectionCard>

          {/* 2. Key Personnel */}
          <SectionCard
            id="preview-section-2"
            title="2. Key Personnel"
            icon={Users}
            isExpanded={expandedSections[2]}
            onToggle={() => toggleSection(2)}
            missingCount={personnelMissing}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
              {personnelEntries.map((p, idx) => {
                const missingPerson = p.required && (isBlank(p.data.fullName) || isBlank(p.data.contactNumber));
                return (
                  <div
                    key={idx}
                    style={{
                      padding: 12,
                      borderRadius: 8,
                      border: missingPerson ? '1px solid #fecaca' : '1px solid #e2e8f0',
                      background: missingPerson ? '#fff5f5' : '#f8fafc',
                      fontSize: '0.8125rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <div style={{ fontWeight: 700, color: '#1e3a8a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{p.role}</span>
                      {missingPerson && <MissingPill text="Incomplete" />}
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Full Name: </span>
                      <strong>{!isBlank(p.data.fullName) ? p.data.fullName : 'Not Filled'}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Contact Number: </span>
                      <strong>{!isBlank(p.data.contactNumber) ? p.data.contactNumber : 'Not Filled'}</strong>
                    </div>
                    {!isBlank(p.data.email) && (
                      <div>
                        <span style={{ color: '#64748b' }}>Email: </span>
                        <strong>{p.data.email}</strong>
                      </div>
                    )}
                    {!isBlank(p.data.designation) && (
                      <div>
                        <span style={{ color: '#64748b' }}>Designation: </span>
                        <strong>{p.data.designation}</strong>
                      </div>
                    )}
                    {!isBlank(p.data.aadhaarNumber) && (
                      <div>
                        <span style={{ color: '#64748b' }}>Aadhaar: </span>
                        <strong>{maskAadhaar(p.data.aadhaarNumber)}</strong>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </SectionCard>

          {/* 3. Documents */}
          <SectionCard
            id="preview-section-3"
            title={`3. Documents (${entityMeta.label})`}
            icon={FileText}
            isExpanded={expandedSections[3]}
            onToggle={() => toggleSection(3)}
            missingCount={docsMissing}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {docChecklist.map((docItem) => {
                const uploaded = findDoc(docItem.key);
                const isMissingMandatory = docItem.mandatory && !uploaded;
                return (
                  <div
                    key={docItem.key}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      padding: '8px 12px',
                      borderRadius: 6,
                      background: isMissingMandatory ? '#fff5f5' : '#f8fafc',
                      border: isMissingMandatory ? '1px solid #fecaca' : '1px solid #e2e8f0',
                      fontSize: '0.8125rem',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600, color: '#0f172a' }}>{docItem.label}</span>
                      <span
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          padding: '1px 6px',
                          borderRadius: 4,
                          background: docItem.mandatory ? '#fee2e2' : '#f1f5f9',
                          color: docItem.mandatory ? '#b91c1c' : '#64748b',
                        }}
                      >
                        {docItem.mandatory ? 'Mandatory' : 'Optional'}
                      </span>
                    </div>

                    <div>
                      {uploaded ? (
                        <span
                          style={{
                            color: '#15803d',
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                          }}
                        >
                          <CheckCircle2 size={14} />
                          <span>{uploaded.fileName}</span>
                          <span style={{ color: '#64748b', fontSize: '0.73rem' }}>
                            ({uploaded.status || 'Pending'})
                          </span>
                        </span>
                      ) : docItem.mandatory ? (
                        <MissingPill text="Missing" />
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>Not Uploaded</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>

          {/* 4. Building & Labs */}
          <SectionCard
            id="preview-section-4"
            title="4. Building & Labs Infrastructure"
            icon={Layers}
            isExpanded={expandedSections[4]}
            onToggle={() => toggleSection(4)}
            missingCount={buildingMissing}
          >
            <KeyValueGrid items={infraItems} />

            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontWeight: 700, fontSize: '0.84rem', color: '#1e293b', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>9.2 Nested Buildings ({buildings.length})</span>
                {buildings.length === 0 && <MissingPill text="At least 1 Building Required" />}
              </div>

              {buildings.map((b, bIdx) => (
                <div
                  key={b.id || bIdx}
                  style={{
                    padding: 12,
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    background: '#f8fafc',
                    fontSize: '0.8125rem',
                  }}
                >
                  <div style={{ fontWeight: 700, color: '#1e3a8a', marginBottom: 6 }}>
                    Building {bIdx + 1}: {b.buildingName || 'Unnamed'} • Floors: {b.floors?.length || 0} • Gates (Entry/Exit): {b.entryGateCount ?? '—'}/{b.exitGateCount ?? '—'} • Lift: {formatYesNo(b.liftAvailable) || 'Not Specified'}
                  </div>

                  {(b.floors || []).map((f, fIdx) => (
                    <div
                      key={f.id || fIdx}
                      style={{
                        marginTop: 6,
                        paddingLeft: 12,
                        borderLeft: '2px solid #93c5fd',
                      }}
                    >
                      <div style={{ fontWeight: 600, color: '#1e293b' }}>
                        Floor {fIdx + 1}: {f.floorName || 'Unnamed'} • Labs: {f.labs?.length || 0} • Washrooms: {formatYesNo(f.washroomsAvailable) || '—'} • PWD Accessible: {formatYesNo(f.pwdAccessible) || '—'}
                      </div>
                      {(f.labs || []).map((l, lIdx) => (
                        <div key={l.id || lIdx} style={{ marginTop: 4, paddingLeft: 10, color: '#475569' }}>
                          • Lab {lIdx + 1}: <strong>{l.labName || 'Unnamed'}</strong> ({l.labType || '—'}) — Total/Exam/Working Nodes: <strong>{l.totalNodes ?? '—'}/{l.examNodes ?? '—'}/{l.workingNodes ?? '—'}</strong>, Ownership: {l.systemOwnership || '—'}, Seating: {l.seatingType || '—'}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </SectionCard>

          {/* 5. Power & Network */}
          <SectionCard
            id="preview-section-5"
            title="5. Power Backup & Network Infrastructure"
            icon={Zap}
            isExpanded={expandedSections[5]}
            onToggle={() => toggleSection(5)}
            missingCount={powerNetworkMissing}
          >
            <KeyValueGrid items={powerNetworkItems} />
          </SectionCard>

          {/* 6. Bank Details */}
          <SectionCard
            id="preview-section-6"
            title="6. Bank & Commercial Details"
            icon={CreditCard}
            isExpanded={expandedSections[6]}
            onToggle={() => toggleSection(6)}
            missingCount={bankMissing}
          >
            <KeyValueGrid items={bankItems} />
          </SectionCard>
        </div>

        {/* ── Sticky Footer Confirmation & Actions ── */}
        <div
          className="modal-footer"
          style={{
            padding: '14px 22px',
            background: '#ffffff',
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            gap: 12,
            flexShrink: 0,
          }}
        >
          {submitError && (
            <div
              role="alert"
              style={{
                padding: '10px 14px',
                borderRadius: 8,
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                fontSize: '0.82rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <AlertTriangle size={15} style={{ flexShrink: 0 }} />
              <span>{submitError}</span>
            </div>
          )}
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: '0.83rem',
              fontWeight: 600,
              color: '#1e293b',
              cursor: submitting ? 'not-allowed' : 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              disabled={submitting}
            />
            <span>
              I confirm that I have previewed all 6 sections above and all entered details and uploaded documents are accurate.
            </span>
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Edit size={14} /> Close / Edit Application
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={onConfirmSubmit}
              disabled={submitting || !acknowledged}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Submitting...
                </>
              ) : (
                <>
                  <Send size={14} /> Confirm &amp; Final Submit
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ApplicationPreviewModal;
