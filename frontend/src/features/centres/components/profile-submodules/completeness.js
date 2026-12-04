import {
  SUBMODULE_KEYS,
  CENTRE_DOCUMENTS_MATRIX,
  normalizeCentreType,
} from './constants';

export const hasValue = (v) =>
  v !== undefined && v !== null && String(v).trim() !== '';

export function findUploadedDocument(documents = [], key) {
  const ik = String(key || '').toLowerCase();
  return (documents || []).find((d) => {
    const dt = String(d.documentType || '').toLowerCase();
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
}

export function countActiveMedia(mediaAssets = [], entityType, entityId, fieldKey) {
  return (mediaAssets || []).filter(
    (m) =>
      m.isActive !== false &&
      m.entityType === entityType &&
      (!entityId || m.entityId === entityId) &&
      (!fieldKey || m.fieldKey === fieldKey)
  ).length;
}

/**
 * Single source of truth for submodule completeness & status across
 * MyCentreProfilePage tabs and ApplicationPreviewModal section cards.
 * missingCount === missingItems.length by construction.
 */
export function evaluateSubmoduleCompleteness({
  basicInfo = {},
  personnel = {},
  documents = [],
  infrastructure = {},
  buildings = [],
  powerNetwork = {},
  bank = {},
  mediaAssets = [],
}) {
  const entityType = normalizeCentreType(basicInfo.centreType || basicInfo.organizationType);

  // ── 1. BASIC_INFO ────────────────────────────────────────────────────────
  const basicRequiredFields = [
    { label: 'Centre Name', value: basicInfo.centreName },
    { label: 'Centre Category', value: basicInfo.centreCategory },
    { label: 'Legal Entity Type', value: basicInfo.centreType || basicInfo.organizationType },
    { label: 'Region', value: basicInfo.regionId },
    { label: 'Complete Postal Address', value: basicInfo.centreAddress },
    { label: 'City', value: basicInfo.cityName },
    { label: 'State', value: basicInfo.stateName },
    { label: 'PIN Code', value: basicInfo.pincode },
    { label: 'Official Email', value: basicInfo.centreOfficialEmail || basicInfo.officialEmail },
    { label: 'Official Mobile', value: basicInfo.centreOfficialMobile || basicInfo.officialMobile },
    { label: 'Actual Nodes', value: basicInfo.actualNodes },
    { label: 'Exam Nodes', value: basicInfo.examNodes },
  ];
  const basicMissingItems = basicRequiredFields
    .filter((f) => !hasValue(f.value))
    .map((f) => f.label);
  const basicAny = Object.entries(basicInfo).some(([, v]) =>
    typeof v === 'boolean' ? true : hasValue(v)
  );
  const basicStatus =
    basicMissingItems.length === 0 ? 'COMPLETED' : basicAny ? 'IN_PROGRESS' : 'NOT_STARTED';

  // ── 2. PERSONNEL ─────────────────────────────────────────────────────────
  const pFields = [
    'fullName', 'designation', 'contactNumber', 'email', 'aadhaarNumber',
    'fatherName', 'motherName', 'permanentAddress', 'currentAddress',
    'photoUrl', 'idProofUrl', 'policeVerificationUrl', 'tcaLetterUrl',
  ];
  const personnelAny =
    ['owner', 'cs', 'it', 'electrician'].some((role) =>
      pFields.some((f) => hasValue(personnel[role]?.[f]))
    ) ||
    (mediaAssets || []).some(
      (m) =>
        m.isActive !== false &&
        (['PERSONNEL', 'CentreContact', 'CONTACT'].includes(m.entityType) ||
          /owner|electrician|cs_|it_/i.test(m.fieldKey || ''))
    );

  const requiredRoles = [
    { label: 'Owner / Proprietor / Trustee (Name & Mobile)', data: personnel.owner || {} },
    { label: 'Centre Superintendent (CS / TCA) (Name & Mobile)', data: personnel.cs || {} },
    { label: 'IT Administrator (Name & Mobile)', data: personnel.it || {} },
  ];
  const personnelMissingItems = requiredRoles
    .filter((r) => !hasValue(r.data.fullName) || !hasValue(r.data.contactNumber))
    .map((r) => r.label);
  const personnelStatus =
    personnelMissingItems.length === 0
      ? 'COMPLETED'
      : personnelAny
        ? 'IN_PROGRESS'
        : 'NOT_STARTED';

  // ── 3. DOCUMENTS ─────────────────────────────────────────────────────────
  const docChecklist = [
    ...(CENTRE_DOCUMENTS_MATRIX.COMMON || []),
    ...(CENTRE_DOCUMENTS_MATRIX[entityType] || []),
  ];
  const docsMissingItems = docChecklist
    .filter((d) => d.mandatory && !findUploadedDocument(documents, d.key))
    .map((d) => d.label);
  const docsAny = (documents || []).length > 0;
  const docsStatus =
    docsMissingItems.length === 0 ? 'COMPLETED' : docsAny ? 'IN_PROGRESS' : 'NOT_STARTED';

  // ── 4. BUILDING_INFRA ────────────────────────────────────────────────────
  const fireNocDoc = (documents || []).find((d) => d.documentType === 'fire_noc');
  const fireSafetyPhotosCount = countActiveMedia(
    mediaAssets,
    'CENTRE',
    'SAFETY',
    'fire_safety_photos'
  );
  const buildingRequiredFields = [
    { label: '9.1.4 Suitable for PWD Candidates?', value: infrastructure.suitablePwd },
    { label: '9.1.5 Server Room Available?', value: infrastructure.serverRoomAvailable },
    { label: '9.1.6 No. of Fire Extinguishers', value: infrastructure.noOfFireExtinguishers },
    { label: 'Fire Clearance Date', value: infrastructure.fireSafetyClearanceDate },
    { label: 'Fire Extinguisher Refill Date', value: infrastructure.fireExtinguisherRefillDate },
    { label: 'Fire NOC (PDF)', value: fireNocDoc?.fileName },
    { label: 'Fire Safety Photos', value: fireSafetyPhotosCount > 0 ? 'ok' : null },
    { label: 'First Aid Kit Available?', value: infrastructure.firstAidKit },
    { label: 'Emergency Exit Available?', value: infrastructure.fireEmergencyAccessible },
    { label: 'Emergency Exit Signage Available?', value: infrastructure.emergencyExitSignage },
    { label: 'Medical Facility Within Campus?', value: infrastructure.medicalFacilityNearby },
  ];

  const buildingMissingItems = buildingRequiredFields
    .filter((f) => (typeof f.value === 'boolean' ? false : !hasValue(f.value)))
    .map((f) => f.label);

  const totalFloors = (buildings || []).reduce(
    (sum, b) => sum + (Array.isArray(b.floors) ? b.floors.length : 0),
    0
  );
  const totalLabs = (buildings || []).reduce(
    (sum, b) =>
      sum +
      (Array.isArray(b.floors)
        ? b.floors.reduce((fSum, f) => fSum + (Array.isArray(f.labs) ? f.labs.length : 0), 0)
        : 0),
    0
  );
  const totalLabExamNodes = (buildings || []).reduce(
    (sum, b) =>
      sum +
      (Array.isArray(b.floors)
        ? b.floors.reduce(
            (fSum, f) =>
              fSum +
              (Array.isArray(f.labs)
                ? f.labs.reduce(
                    (lSum, l) =>
                      lSum + (Number(l.examNodes ?? l.totalNodes ?? l.totalSystems ?? 0) || 0),
                    0
                  )
                : 0),
            0
          )
        : 0),
    0
  );

  if ((buildings || []).length === 0) {
    buildingMissingItems.push('At least 1 Building');
  }
  if (totalFloors === 0) {
    buildingMissingItems.push('At least 1 Floor');
  }
  if (totalLabs === 0) {
    buildingMissingItems.push('At least 1 Lab');
  }
  if (totalLabExamNodes <= 0) {
    buildingMissingItems.push('Lab Exam Nodes (> 0)');
  }

  const buildingTriKeys = [
    'elevatorAvailable', 'wheelchairAvailable', 'suitablePwd', 'rampFacility',
    'railingSupport', 'serverRoomAvailable', 'acInServerRoom', 'serverRoomUpsNetwork',
    'dedicatedServerRoom', 'serverRoomCctvAvailable', 'firstAidKit',
    'fireEmergencyAccessible', 'emergencyExitSignage', 'medicalFacilityNearby',
  ];
  const buildingStrNumKeys = [
    'buildingType', 'specifiedBuildingType', 'noOfFloors', 'noOfLifts',
    'noOfEntryGates', 'noOfExitGates', 'buildingNameWing', 'floorBuildingDetails',
    'washroomsEachFloor', 'maleWashroomsEachFloor', 'femaleWashroomsEachFloor',
    'noOfCctvCameras', 'cctvAreas', 'drinkingWaterArea', 'serverRoomCctvCount',
    'noOfFireExtinguishers', 'fireSafetyClearanceDate', 'fireExtinguisherRefillDate',
    'nearestMedicalFacilityName', 'nearestHospitalDistanceKm',
  ];
  const buildingAny =
    (buildings || []).length > 0 ||
    Boolean(fireNocDoc) ||
    buildingTriKeys.some((k) => typeof infrastructure[k] === 'boolean') ||
    buildingStrNumKeys.some((k) => hasValue(infrastructure[k])) ||
    (mediaAssets || []).some(
      (m) =>
        m.isActive !== false &&
        ['BUILDING', 'FLOOR', 'LAB', 'INFRASTRUCTURE', 'CENTRE'].includes(
          String(m.entityType || '').toUpperCase()
        ) &&
        !/ups|generator|genset|isp|network|electricity/i.test(m.fieldKey || '')
    );

  const buildingStatus =
    buildingMissingItems.length === 0
      ? 'COMPLETED'
      : buildingAny
        ? 'IN_PROGRESS'
        : 'NOT_STARTED';

  // ── 5. POWER_NETWORK ─────────────────────────────────────────────────────
  const networkDiagramDoc = (documents || []).find((d) => d.documentType === 'network_diagram');
  const networkPhotosCount = countActiveMedia(
    mediaAssets,
    'POWER_NETWORK',
    'NETWORK',
    'network_infrastructure_photos'
  );
  const powerNetworkRequiredFields = [
    { label: 'Electricity Connection Available?', value: powerNetwork.electricityConnectionAvailable },
    { label: 'UPS Available?', value: powerNetwork.upsAvailable },
    { label: 'Generator / Genset Available?', value: powerNetwork.gensetAvailable },
    { label: 'Backup Genset Available?', value: powerNetwork.backupGensetAvailable },
    { label: 'Power Backup Sufficient?', value: powerNetwork.powerBackupSufficient },
    { label: 'Electrician Available Onsite?', value: powerNetwork.electricianAvailableOnsite },
    { label: 'Network Administrators Count', value: powerNetwork.networkAdminsCount },
    { label: '1 GBPS Core Switch Available?', value: powerNetwork.coreSwitch1Gbps },
    { label: 'Primary Internet Available?', value: powerNetwork.primaryInternet },
    { label: 'Backup Internet Available?', value: powerNetwork.backupInternet },
    { label: 'Dongle Backup Available?', value: powerNetwork.backupDonglesAvailable },
    { label: 'Extra Hardware Available?', value: powerNetwork.extraHardwareAvailable },
    { label: 'IP Scanning Available?', value: powerNetwork.ipScanningAvailable },
    { label: 'Network Diagram Available?', value: powerNetwork.networkDiagramAvailable },
    { label: 'LAN Type', value: powerNetwork.lanType },
    { label: 'Network Infrastructure Photos', value: networkPhotosCount > 0 ? 'ok' : null },
  ];
  const powerMissingItems = powerNetworkRequiredFields
    .filter((f) => (typeof f.value === 'boolean' ? false : !hasValue(f.value)))
    .map((f) => f.label);

  const powerTriKeys = [
    'electricityConnectionAvailable', 'electricityBillAvailable', 'upsAvailable',
    'gensetAvailable', 'backupGensetAvailable', 'powerBackupSufficient',
    'electricianAvailableOnsite', 'coreSwitch1Gbps', 'primaryInternet',
    'backupInternet', 'backupDonglesAvailable', 'extraHardwareAvailable',
    'ipScanningAvailable', 'networkDiagramAvailable',
  ];
  const powerStrNumKeys = [
    'electricityProvider', 'connectionType', 'specifiedConnectionType',
    'sanctionedLoadKw', 'avgMonthlyKwh', 'upsCapacityKva', 'upsModel',
    'upsBackupDurationMins', 'gensetCapacityKva', 'generatorFuelType',
    'generatorModel', 'primaryIspName', 'primaryBandwidthLabel',
    'secondaryIspName', 'secondaryBandwidthLabel', 'networkAdminsCount',
    'lanType', 'lanSpeed',
  ];
  const powerAny =
    Boolean(networkDiagramDoc) ||
    powerTriKeys.some((k) => typeof powerNetwork[k] === 'boolean') ||
    powerStrNumKeys.some((k) => hasValue(powerNetwork[k])) ||
    (mediaAssets || []).some(
      (m) =>
        m.isActive !== false &&
        (String(m.entityType || '').toUpperCase() === 'POWER_NETWORK' ||
          /ups|generator|genset|isp|network|electricity/i.test(m.fieldKey || ''))
    );

  const powerStatus =
    powerMissingItems.length === 0 ? 'COMPLETED' : powerAny ? 'IN_PROGRESS' : 'NOT_STARTED';

  // ── 6. BANK_DETAILS ──────────────────────────────────────────────────────
  const chequeDoc = (documents || []).find((d) => d.documentType === 'cancelled_cheque');
  const bankRequiredFields = [
    { label: 'Account Holder Name', value: bank.accountName },
    { label: 'Bank Name', value: bank.bankName },
    { label: 'Branch Name', value: bank.branchName },
    { label: 'Account Type', value: bank.accountType },
    { label: 'Bank Account Number', value: bank.accountNumber },
    {
      label: 'IFSC Code (11 chars)',
      value: bank.ifscCode && String(bank.ifscCode).trim().length === 11 ? bank.ifscCode : null,
    },
    { label: 'Cancelled Cheque', value: chequeDoc?.fileName || bank.cancelledChequeUrl },
  ];
  const bankMissingItems = bankRequiredFields
    .filter((f) => !hasValue(f.value))
    .map((f) => f.label);
  const bankAny = [
    'accountName', 'bankName', 'branchName', 'accountNumber',
    'ifscCode', 'accountType', 'cancelledChequeUrl', 'proofFileName',
    'passbookUrl', 'bankPassbookUrl', 'passbookFileName',
  ].some((k) => hasValue(bank[k]));

  const bankStatus =
    bankMissingItems.length === 0 ? 'COMPLETED' : bankAny ? 'IN_PROGRESS' : 'NOT_STARTED';

  return {
    [SUBMODULE_KEYS.BASIC_INFO]: {
      status: basicStatus,
      missingCount: basicMissingItems.length,
      missingItems: basicMissingItems,
      hasAny: basicAny,
    },
    [SUBMODULE_KEYS.PERSONNEL]: {
      status: personnelStatus,
      missingCount: personnelMissingItems.length,
      missingItems: personnelMissingItems,
      hasAny: personnelAny,
    },
    [SUBMODULE_KEYS.DOCUMENTS]: {
      status: docsStatus,
      missingCount: docsMissingItems.length,
      missingItems: docsMissingItems,
      hasAny: docsAny,
    },
    [SUBMODULE_KEYS.BUILDING_INFRA]: {
      status: buildingStatus,
      missingCount: buildingMissingItems.length,
      missingItems: buildingMissingItems,
      hasAny: buildingAny,
    },
    [SUBMODULE_KEYS.POWER_NETWORK]: {
      status: powerStatus,
      missingCount: powerMissingItems.length,
      missingItems: powerMissingItems,
      hasAny: powerAny,
    },
    [SUBMODULE_KEYS.BANK_DETAILS]: {
      status: bankStatus,
      missingCount: bankMissingItems.length,
      missingItems: bankMissingItems,
      hasAny: bankAny,
    },
  };
}
