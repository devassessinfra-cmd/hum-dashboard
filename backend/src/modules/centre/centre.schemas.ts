import { z } from 'zod';

const nullableNumber = z.preprocess(
  (val) => (val === '' || val === null || val === undefined ? null : val),
  z.coerce.number().nullable().optional()
);

export const SUBMODULE_KEYS = [
  'BASIC_INFO',
  'PERSONNEL',
  'DOCUMENTS',
  'BUILDING_INFRA',
  'POWER_NETWORK',
  'BANK_DETAILS',
] as const;

export const SUBMODULE_STATUSES = [
  'NOT_STARTED',
  'DRAFT',
  'SUBMITTED',
  'UNDER_AUDIT',
  'PM_REVIEW',
  'REWORK_REQUIRED',
  'VERIFIED',
] as const;

export const labDraftSchema = z
  .object({
    id: z.string().optional(),
    labOrder: z.coerce.number().optional().default(1),
    labName: z.string().nullable().optional().default(''),
    labType: z.string().nullable().optional(),
    customLabType: z.string().nullable().optional(),
    totalNodes: nullableNumber,
    examNodes: nullableNumber,
    workingNodes: nullableNumber,
    pwdSuitable: z.boolean().nullable().optional(),
    adjacentComputerDistanceFt: nullableNumber,
    partitionAvailable: z.boolean().nullable().optional(),
    partitionType: z.string().nullable().optional(),
    systemOwnership: z.string().nullable().optional(),
    systemOwnershipRemarks: z.string().nullable().optional(),
    renovationPlanned: z.boolean().nullable().optional(),
    renovationStartDate: z.string().nullable().optional(),
    renovationEndDate: z.string().nullable().optional(),
    renovationRemarks: z.string().nullable().optional(),
    canFormatSystems: z.boolean().nullable().optional(),
    canChangeIp: z.boolean().nullable().optional(),
    canChangeSystemNames: z.boolean().nullable().optional(),
    internetAvailable: z.boolean().nullable().optional(),
    upsAvailable: z.boolean().nullable().optional(),
    upsCapacityKva: nullableNumber,
    printerAvailable: z.boolean().nullable().optional(),
    biometricAvailable: z.boolean().nullable().optional(),
    cctvAvailable: z.boolean().nullable().optional(),
    cctvCount: nullableNumber,
    jammerInstallable: z.boolean().nullable().optional(),
    seatingType: z.string().nullable().optional(),
    candidateDeskAvailable: z.boolean().nullable().optional(),
    candidateChairAvailable: z.boolean().nullable().optional(),
    invigilatorSeatAvailable: z.boolean().nullable().optional(),
    whiteboardAvailable: z.boolean().nullable().optional(),
    fireExtinguisherAvailable: z.boolean().nullable().optional(),
    emergencyExitAvailable: z.boolean().nullable().optional(),
    emergencySignageAvailable: z.boolean().nullable().optional(),
    firstAidAvailable: z.boolean().nullable().optional(),
  })
  .passthrough();

export const floorDraftSchema = z
  .object({
    id: z.string().optional(),
    floorOrder: z.coerce.number().optional().default(1),
    floorName: z.string().nullable().optional().default(''),
    noOfLabs: nullableNumber,
    washroomsAvailable: z.boolean().nullable().optional(),
    totalWashrooms: nullableNumber,
    maleWashrooms: nullableNumber,
    femaleWashrooms: nullableNumber,
    drinkingWaterAvailable: z.boolean().nullable().optional(),
    acAvailable: z.boolean().nullable().optional(),
    sufficientFans: z.boolean().nullable().optional(),
    fireExtinguisherAvailable: z.boolean().nullable().optional(),
    cctvCoverage: z.boolean().nullable().optional(),
    pwdAccessible: z.boolean().nullable().optional(),
    rampOrLiftAccess: z.boolean().nullable().optional(),
    pwdWashroomAvailable: z.boolean().nullable().optional(),
    labs: z.array(labDraftSchema).nullable().optional().default([]),
  })
  .passthrough();

export const buildingDraftSchema = z
  .object({
    id: z.string().optional(),
    buildingOrder: z.coerce.number().optional().default(1),
    buildingName: z.string().nullable().optional().default(''),
    noOfFloors: nullableNumber,
    entryGateCount: nullableNumber,
    exitGateCount: nullableNumber,
    receptionPresent: z.boolean().nullable().optional(),
    waitingAreaPresent: z.boolean().nullable().optional(),
    drinkingWaterAvailable: z.boolean().nullable().optional(),
    liftAvailable: z.boolean().nullable().optional(),
    noOfLifts: nullableNumber,
    floors: z.array(floorDraftSchema).nullable().optional().default([]),
  })
  .passthrough();

export const saveDraftSchema = z
  .object({
    centreName: z.string().nullable().optional(),
    centreCategory: z.string().nullable().optional(),
    customCentreCategory: z.string().nullable().optional(),
    regionId: z.string().nullable().optional(),
    stateId: z.string().nullable().optional(),
    cityId: z.string().nullable().optional(),
    stateName: z.string().nullable().optional(),
    cityName: z.string().nullable().optional(),
    district: z.string().nullable().optional(),
    taluka: z.string().nullable().optional(),
    centreAddress: z.string().nullable().optional(),
    pincode: z.string().nullable().optional(),
    eduCode: z.string().nullable().optional(),
    tcCode: z.string().nullable().optional(),
    venueStatus: z.string().nullable().optional(),
    previousExamConducted: z.boolean().nullable().optional(),
    previousEduExam: z.string().nullable().optional(),
    officialEmail: z.string().nullable().optional(),
    centreOfficialEmail: z.string().nullable().optional(),
    officialMobile: z.string().nullable().optional(),
    centreOfficialMobile: z.string().nullable().optional(),
    whatsappMobile: z.string().nullable().optional(),
    centreWhatsappMobile: z.string().nullable().optional(),
    alternateMobile: z.string().nullable().optional(),
    centreAlternateMobile: z.string().nullable().optional(),
    alternativeEmail: z.string().nullable().optional(),
    centreAlternateEmail: z.string().nullable().optional(),
    phoneStd: z.string().nullable().optional(),
    centrePhoneNumberWithStdCode: z.string().nullable().optional(),
    googleMapLink: z.string().nullable().optional(),
    busStandDistanceKm: nullableNumber,
    busStandName: z.string().nullable().optional(),
    railwayStationDistanceKm: nullableNumber,
    railwayStationName: z.string().nullable().optional(),
    mainRoadDistanceKm: nullableNumber,
    signBoardsAvailable: z.boolean().nullable().optional(),
    remarks: z.string().nullable().optional(),
    organizationType: z.string().nullable().optional(),
    centreType: z.string().nullable().optional(),
    centre_type: z.string().nullable().optional(),
    totalNodes: z.union([z.number(), z.string()]).nullable().optional(),
    actualNodes: nullableNumber,
    examNodes: nullableNumber,
    capacity: z.record(z.unknown()).nullable().optional(),
    contacts: z.array(z.record(z.unknown())).nullable().optional(),
    infrastructure: z.record(z.unknown()).nullable().optional(),
    bankAccount: z.record(z.unknown()).nullable().optional(),
    buildings: z.array(buildingDraftSchema).nullable().optional(),
  })
  .passthrough();

export const uploadChunkSchema = z.object({
  sessionId: z
    .string()
    .regex(/^[a-zA-Z0-9_-]{6,100}$/, 'Invalid upload sessionId format'),
  chunkIndex: z.coerce.number().int().min(0).max(500),
  totalChunks: z.coerce.number().int().min(1).max(500),
  data: z.string().min(1, 'chunk data is required'),
});

export const uploadDocumentSchema = z.object({
  documentType: z.string().min(1, 'Document type is required'),
  documentName: z.string().optional(),
  fileName: z.string().min(1, 'File name is required'),
  fileUrl: z.string().optional(),
  uploadSessionId: z.string().optional(),
  fileSize: z.number().optional(),
  mimeType: z.string().optional(),
  centreType: z.string().optional(),
  centre_type: z.string().optional(),
}).refine((d) => Boolean(d.fileUrl || d.uploadSessionId), {
  message: 'File URL or uploadSessionId is required',
});

export const inviteCentreUserSchema = z
  .object({
    email: z.string().email('Valid official email is required'),
    name: z.string().min(2, 'Name / Centre Name must be at least 2 characters'),
    phoneNumber: z.string().optional(),
    phone: z.string().optional(),
    whatsappNumber: z.string().optional(),
    role: z.string().optional().default('CENTRE'),
    centreId: z.string().optional(),
    scope: z.record(z.unknown()).optional(),
  })
  .refine(
    (data) => Boolean(data.whatsappNumber || data.phoneNumber || data.phone),
    {
      message: 'Centre WhatsApp Mobile Number is required before sending the sign-up link.',
      path: ['whatsappNumber'],
    }
  );

export const followUpInvitationSchema = z.object({
  action: z.enum(['call', 'email', 'CALL', 'EMAIL']),
  notes: z.string().optional(),
});

export const reviewSubmoduleSchema = z.object({
  submoduleKey: z.enum(SUBMODULE_KEYS, {
    errorMap: () => ({ message: `Invalid submodule key. Allowed: ${SUBMODULE_KEYS.join(', ')}` }),
  }),
  sectionKey: z.string().optional().default(''),
  status: z.enum(SUBMODULE_STATUSES, {
    errorMap: () => ({ message: `Invalid status. Allowed: ${SUBMODULE_STATUSES.join(', ')}` }),
  }),
  reworkReason: z.string().optional().nullable(),
  centreId: z.string().optional(),
});

export const uploadMediaAssetSchema = z.object({
  entityType: z.enum([
    'CENTRE',
    'CONTACT',
    'DOCUMENT',
    'BUILDING',
    'FLOOR',
    'LAB',
    'POWER_NETWORK',
    'BANK',
  ]),
  entityId: z.string().min(1, 'entityId is required'),
  fieldKey: z.string().min(1, 'fieldKey is required'),
  assetCategory: z.enum(['PHOTO', 'DOCUMENT']).optional().default('PHOTO'),
  fileName: z.string().min(1, 'fileName is required'),
  fileUrl: z.string().optional(),
  uploadSessionId: z.string().optional(),
  fileSize: z.number().optional(),
  mimeType: z.string().min(1, 'mimeType is required'),
  centreId: z.string().optional(),
  allowMultiple: z.boolean().optional().default(false),
}).refine((d) => Boolean(d.fileUrl || d.uploadSessionId), {
  message: 'fileUrl or uploadSessionId is required',
});

export type SaveDraftInput = z.infer<typeof saveDraftSchema>;
export type UploadDocumentInput = z.infer<typeof uploadDocumentSchema>;
export type InviteCentreUserInput = z.infer<typeof inviteCentreUserSchema>;
export type ReviewSubmoduleInput = z.infer<typeof reviewSubmoduleSchema>;
export type UploadMediaAssetInput = z.infer<typeof uploadMediaAssetSchema>;
