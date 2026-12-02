export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Chandigarh', 'Puducherry'
];

/**
 * FRD Sec. 6.1: Exact Centre Category Options
 * School; College; University; Government Institution; Private Educational Institution;
 * IT/Computer Training Institute; Dedicated Examination Centre; Other
 */
export const CENTRE_CATEGORIES = [
  'School',
  'College',
  'University',
  'Government Institution',
  'Private Educational Institution',
  'IT/Computer Training Institute',
  'Dedicated Examination Centre',
  'Other'
];

/**
 * FRD Sec. 8: Centre Legal Structure / Type
 * Proprietorship; Partnership Firm; Trust/Society
 */
export const ORGANIZATION_TYPES = [
  'Proprietorship',
  'Partnership Firm',
  'Trust/Society'
];

export const CENTRE_TYPES = [
  { value: 'TRUST_SOCIETY', label: 'Trust / Society', description: 'Educational Trusts, Societies, Universities & Non-Profit Institutions' },
  { value: 'PARTNERSHIP_FIRM', label: 'Partnership Firm', description: 'Registered Partnership Entities & LLPs' },
  { value: 'PROPRIETORSHIP', label: 'Proprietorship', description: 'Sole Proprietorship & Individual Owned Examination Centres' },
];

export function normalizeCentreType(type) {
  if (!type) return 'TRUST_SOCIETY';
  const upper = String(type).toUpperCase().trim();
  if (upper === 'PARTNERSHIP_FIRM' || upper === 'PARTNERSHIP' || upper === 'PARTNERSHIP FIRM') {
    return 'PARTNERSHIP_FIRM';
  }
  if (upper === 'PROPRIETORSHIP' || upper === 'INDIVIDUAL' || upper === 'SOLE_PROPRIETORSHIP' || upper === 'PROPRIETOR') {
    return 'PROPRIETORSHIP';
  }
  return 'TRUST_SOCIETY';
}

export const CENTRE_DOCUMENTS_MATRIX = {
  COMMON: [
    {
      key: 'mou',
      label: 'MOU - Rs 500 stamp',
      mandatory: true,
      hint: 'Notarized Master Service Agreement on ₹500 non-judicial stamp paper (PDF)',
      mimeType: 'application/pdf',
    },
    {
      key: 'nda',
      label: 'NDA - Rs 100 stamp',
      mandatory: true,
      hint: 'Examination confidentiality undertaking on ₹100 stamp paper (PDF)',
      mimeType: 'application/pdf',
    },
    {
      key: 'rent_agreement',
      label: 'Rent Agreement in English',
      mandatory: false,
      hint: 'Registered lease deed / rent agreement in English (applicable if premises are rented)',
      mimeType: 'application/pdf',
    },
    {
      key: 'registration_certificate',
      label: 'Centre Registration Certificate / Establishment Documents / Shop Act / MSME Certificate (any one)',
      mandatory: true,
      hint: 'Incorporation, Trust, Society, Shop Act, or MSME registration certificate proof (PDF)',
      mimeType: 'application/pdf',
    },
    {
      key: 'electricity_bill',
      label: 'Current Electricity Bill',
      mandatory: true,
      hint: 'Utility power bill showing venue address and sanctioned load (PDF)',
      mimeType: 'application/pdf',
    },
    {
      key: 'notarized_affidavit',
      label: 'Notarized Affidavit',
      mandatory: true,
      hint: 'Stamp paper affidavit regarding examination integrity & infrastructure declaration (PDF)',
      mimeType: 'application/pdf',
    },
    {
      key: 'willingness_letter',
      label: 'Willingness Letter on Centre Letterhead; signed and stamped',
      mandatory: true,
      hint: 'Signed and stamped willingness undertaking on official centre letterhead (PDF)',
      mimeType: 'application/pdf',
    },
    {
      key: 'signature_authorization',
      label: 'Signature Authorization',
      mandatory: true,
      hint: 'Official letter authorizing designated signatory on behalf of the centre (PDF)',
      mimeType: 'application/pdf',
    },
  ],
  TRUST_SOCIETY: [
    {
      key: 'trust_deed_society_certificate',
      label: 'Trust Deed / Society Certificate',
      mandatory: true,
      hint: 'Registered Trust Deed or Society Registration Certificate certified by Sub-Registrar (PDF)',
      mimeType: 'application/pdf',
    },
    {
      key: 'affiliation_letter',
      label: 'Affiliation Letter',
      mandatory: true,
      hint: 'Affiliation letter with University / Board / Regulatory Body (PDF)',
      mimeType: 'application/pdf',
    },
    {
      key: 'members_list',
      label: 'List of Trustees / Members',
      mandatory: true,
      hint: 'Current list of trustees or governing body members with designations and contacts (PDF)',
      mimeType: 'application/pdf',
    },
    {
      key: 'member_kyc',
      label: 'Member KYC / ID Proof',
      mandatory: true,
      hint: 'Aadhaar / Passport / ID proof KYC of key trustee or governing member (PDF)',
      mimeType: 'application/pdf',
    },
    {
      key: 'pan_card',
      label: 'PAN Card of Trust / Society',
      mandatory: true,
      hint: 'Scanned clear PDF copy of Trust or Society PAN card',
      mimeType: 'application/pdf',
    },
  ],
  PARTNERSHIP_FIRM: [
    {
      key: 'partnership_deed',
      label: 'Registered Partnership Deed',
      mandatory: true,
      hint: 'Partnership agreement deed registered with Registrar of Firms (PDF)',
      mimeType: 'application/pdf',
    },
    {
      key: 'partner_kyc',
      label: 'Partner KYC / ID Proofs',
      mandatory: true,
      hint: 'Aadhaar / Passport / ID proofs of all active partners (PDF)',
      mimeType: 'application/pdf',
    },
    {
      key: 'affiliation_letter',
      label: 'Affiliation Letter',
      mandatory: true,
      hint: 'Affiliation or authorization letter for partnership examination venue (PDF)',
      mimeType: 'application/pdf',
    },
    {
      key: 'pan_card',
      label: 'PAN Card of the Partnership Firm',
      mandatory: true,
      hint: 'PAN card of the registered Partnership Firm (PDF)',
      mimeType: 'application/pdf',
    },
  ],
  PROPRIETORSHIP: [
    {
      key: 'pan_card',
      label: 'PAN Card of the Owner',
      mandatory: true,
      hint: 'Personal PAN card of the sole proprietor / owner (PDF)',
      mimeType: 'application/pdf',
    },
  ],
};

/**
 * FRD Sec. 6.1: Region Options
 * NR; SR; ER; WR; CR; NER; NWR; MPR
 */
export const REGIONS = [
  'NR',
  'SR',
  'ER',
  'WR',
  'CR',
  'NER',
  'NWR',
  'MPR'
];

export const REGION_LABELS = {
  NR: 'NR — Northern Region',
  SR: 'SR — Southern Region',
  ER: 'ER — Eastern Region',
  WR: 'WR — Western Region',
  CR: 'CR — Central Region',
  NER: 'NER — North Eastern Region',
  NWR: 'NWR — North Western Region',
  MPR: 'MPR — Madhya Pradesh Region',
};

/**
 * FRD Sec. 10: Electricity Connection Types
 * Domestic; Commercial; Industrial; Other
 */
export const ELECTRICITY_CONNECTION_TYPES = [
  'Domestic',
  'Commercial',
  'Industrial',
  'Other'
];

/**
 * FRD Sec. 10: Generator Fuel Types
 * Diesel; Petrol; CNG; Other
 */
export const GENERATOR_FUEL_TYPES = [
  'Diesel',
  'Petrol',
  'CNG',
  'Other'
];

/**
 * FRD Sec. 10: LAN Types
 * Single LAN; LAN
 */
export const LAN_TYPES = [
  'Single LAN',
  'LAN'
];

export const BANDWIDTH_OPTIONS = [
  '10 Mbps',
  '20 Mbps',
  '50 Mbps',
  '100 Mbps',
  '200 Mbps',
  '500 Mbps',
  '1 Gbps',
  'Other'
];

export const ARRANGEMENT_TIME_OPTIONS = [
  'Within 1 Hour',
  'Within 2 Hours',
  'Within 4 Hours',
  'Same Day',
  'Next Day',
  'Other'
];

export const SPARE_HARDWARE_OPTIONS = [
  'Extra Switch',
  'Patch Cables',
  'Crimping Tool',
  'LAN Cable',
  'Router',
  'Other'
];

export const BUILDING_TYPES = [
  'Independent Building',
  'Commercial Building',
  'Educational Institution Building',
  'Government Building',
  'Mixed-Use Building',
  'Other'
];

export const MAJOR_BANKS = [
  'State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Punjab National Bank',
  'Bank of Baroda', 'Axis Bank', 'Canara Bank', 'Union Bank of India',
  'Bank of India', 'IndusInd Bank', 'Kotak Mahindra Bank', 'Yes Bank',
  'IDBI Bank', 'Central Bank of India', 'Indian Bank', 'Other'
];

/**
 * FRD Sec. 11: Bank Account Types
 * Savings; Current
 */
export const BANK_ACCOUNT_TYPES = [
  'Savings',
  'Current'
];

export const LAB_TYPES = [
  'Computer Lab',
  'Examination Lab',
  'Theory Room',
  'Practical Lab',
  'Server Lab',
  'Other'
];

export const PARTITION_TYPES = [
  'Partition',
  'Canopy',
  'Both'
];

export const SYSTEM_OWNERSHIP_TYPES = [
  'Centre-Owned',
  'Hired / Taken on Rent',
  'Partially Owned and Partially Hired'
];

export const FLOOR_NAME_OPTIONS = [
  'Ground Floor',
  'First Floor',
  'Second Floor',
  'Third Floor',
  'Basement',
  'Other'
];

export const SEATING_TYPES = [
  'Row-wise',
  'Cluster-wise',
  'U-shape',
  'Cabin-wise',
  'Other'
];

export const SUBMODULE_KEYS = {
  BASIC_INFO: 'BASIC_INFO',
  PERSONNEL: 'PERSONNEL',
  DOCUMENTS: 'DOCUMENTS',
  BUILDING_INFRA: 'BUILDING_INFRA',
  POWER_NETWORK: 'POWER_NETWORK',
  BANK_DETAILS: 'BANK_DETAILS',
};
