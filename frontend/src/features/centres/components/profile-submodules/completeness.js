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
    basicInfo.centreName,
    basicInfo.centreCategory,
    basicInfo.centreType || basicInfo.organizationType,
    basicInfo.regionId,
    basicInfo.centreAddress,
    basicInfo.cityName,
    basicInfo.stateName,
    basicInfo.pincode,
    basicInfo.centreOfficialEmail || basicInfo.officialEmail,
    basicInfo.centreOfficialMobile || basicInfo.officialMobile,
    basicInfo.actualNodes,
    basicInfo.examNodes,
  ];
  const basicMissing = basicRequiredFields.filter((v) => !hasValue(v)).length;
  const basicAny = Object.entries(basicInfo).some(([, v]) =>
    typeof v === 'boolean' ? true : hasValue(v)
  );
  const basicStatus =
    basicMissing === 0 ? 'COMPLETED' : basicAny ? 'IN_PROGRESS' : 'NOT_STARTED';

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

  const requiredRoles = [personnel.owner || {}, personnel.cs || {}, personnel.it || {}];
  const personnelMissing = requiredRoles.filter(
    (p) => !hasValue(p.fullName) || !hasValue(p.contactNumber)
  ).length;
  const personnelStatus =
    personnelMissing === 0 ? 'COMPLETED' : personnelAny ? 'IN_PROGRESS' : 'NOT_STARTED';

  // ── 3. DOCUMENTS ─────────────────────────────────────────────────────────
  const docChecklist = [
    ...(CENTRE_DOCUMENTS_MATRIX.COMMON || []),
    ...(CENTRE_DOCUMENTS_MATRIX[entityType] || []),
  ];
  const docsMissing = docChecklist.filter(
    (d) => d.mandatory && !findUploadedDocument(documents, d.key)
  ).length;
  const docsAny = (documents || []).length > 0;
  const docsStatus =
    docsMissing === 0 ? 'COMPLETED' : docsAny ? 'IN_PROGRESS' : 'NOT_STARTED';

  // ── 4. BUILDING_INFRA ────────────────────────────────────────────────────
  const fireNocDoc = (documents || []).find((d) => d.documentType === 'fire_noc');
  const buildingRequiredValues = [
    infrastructure.suitablePwd,
    infrastructure.serverRoomAvailable,
    infrastructure.noOfFireExtinguishers,
    infrastructure.fireSafetyClearanceDate,
    infrastructure.fireExtinguisherRefillDate,
    fireNocDoc?.fileName,
    countActiveMedia(mediaAssets, 'CENTRE', 'SAFETY', 'fire_safety_photos') > 0 ? 'ok' : null,
    infrastructure.firstAidKit,
    infrastructure.fireEmergencyAccessible,
    infrastructure.emergencyExitSignage,
    infrastructure.medicalFacilityNearby,
  ];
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
  const totalLabSystems = (buildings || []).reduce(
    (sum, b) =>
      sum +
      (Array.isArray(b.floors)
        ? b.floors.reduce(
            (fSum, f) =>
              fSum +
              (Array.isArray(f.labs)
                ? f.labs.reduce((lSum, l) => lSum + (Number(l.totalSystems) || 0), 0)
                : 0),
            0
          )
        : 0),
    0
  );

  const buildingMissing =
    buildingRequiredValues.filter((v) =>
      typeof v === 'boolean' ? false : !hasValue(v)
    ).length +
    ((buildings || []).length === 0 ? 1 : 0) +
    (totalFloors === 0 ? 1 : 0) +
    (totalLabs === 0 ? 1 : 0) +
    (totalLabSystems <= 0 ? 1 : 0);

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
    buildingMissing === 0 ? 'COMPLETED' : buildingAny ? 'IN_PROGRESS' : 'NOT_STARTED';

  // ── 5. POWER_NETWORK ─────────────────────────────────────────────────────
  const networkDiagramDoc = (documents || []).find((d) => d.documentType === 'network_diagram');
  const powerNetworkRequiredValues = [
    powerNetwork.electricityConnectionAvailable,
    powerNetwork.upsAvailable,
    powerNetwork.gensetAvailable,
    powerNetwork.backupGensetAvailable,
    powerNetwork.powerBackupSufficient,
    powerNetwork.electricianAvailableOnsite,
    powerNetwork.networkAdminsCount,
    powerNetwork.coreSwitch1Gbps,
    powerNetwork.primaryInternet,
    powerNetwork.backupInternet,
    powerNetwork.backupDonglesAvailable,
    powerNetwork.extraHardwareAvailable,
    powerNetwork.ipScanningAvailable,
    powerNetwork.networkDiagramAvailable,
    powerNetwork.lanType,
    countActiveMedia(mediaAssets, 'POWER_NETWORK', 'NETWORK', 'network_infrastructure_photos') > 0
      ? 'ok'
      : null,
  ];
  const powerNetworkMissing = powerNetworkRequiredValues.filter((v) =>
    typeof v === 'boolean' ? false : !hasValue(v)
  ).length;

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
    powerNetworkMissing === 0 ? 'COMPLETED' : powerAny ? 'IN_PROGRESS' : 'NOT_STARTED';

  // ── 6. BANK_DETAILS ──────────────────────────────────────────────────────
  const chequeDoc = (documents || []).find((d) => d.documentType === 'cancelled_cheque');
  const bankRequiredValues = [
    bank.accountName,
    bank.bankName,
    bank.branchName,
    bank.accountType,
    bank.accountNumber,
    bank.ifscCode && String(bank.ifscCode).trim().length === 11 ? bank.ifscCode : null,
    chequeDoc?.fileName || bank.cancelledChequeUrl,
  ];
  const bankMissing = bankRequiredValues.filter((v) => !hasValue(v)).length;
  const bankAny = [
    'accountName', 'bankName', 'branchName', 'accountNumber',
    'ifscCode', 'accountType', 'cancelledChequeUrl', 'proofFileName',
    'passbookUrl', 'bankPassbookUrl', 'passbookFileName',
  ].some((k) => hasValue(bank[k]));

  const bankStatus =
    bankMissing === 0 ? 'COMPLETED' : bankAny ? 'IN_PROGRESS' : 'NOT_STARTED';

  return {
    [SUBMODULE_KEYS.BASIC_INFO]: { status: basicStatus, missingCount: basicMissing, hasAny: basicAny },
    [SUBMODULE_KEYS.PERSONNEL]: { status: personnelStatus, missingCount: personnelMissing, hasAny: personnelAny },
    [SUBMODULE_KEYS.DOCUMENTS]: { status: docsStatus, missingCount: docsMissing, hasAny: docsAny },
    [SUBMODULE_KEYS.BUILDING_INFRA]: { status: buildingStatus, missingCount: buildingMissing, hasAny: buildingAny },
    [SUBMODULE_KEYS.POWER_NETWORK]: { status: powerStatus, missingCount: powerNetworkMissing, hasAny: powerAny },
    [SUBMODULE_KEYS.BANK_DETAILS]: { status: bankStatus, missingCount: bankMissing, hasAny: bankAny },
  };
}
