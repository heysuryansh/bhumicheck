// Illustrative document specimens.
// EVERY value here is a placeholder — these are layout examples only, NOT real
// or issued documents. Rendered with a SPECIMEN watermark so users can learn
// what each paper looks like without any fabricated statutory value.
// Layouts: 'table' (ledger-style), 'form' (labelled field rows), 'card' (ID card).

export const SPECIMENS = {
  saledeed: {
    title: 'Registered Sale Deed',
    level: 'State',
    authority: 'Executed on stamp paper · Registered with the Sub-Registrar (State Stamps & Registration Dept.)',
    form: 'Deed of Absolute Sale',
    intro: 'The core title document — the registered conveyance transferring ownership to the buyer.',
    layout: 'form',
    fields: [
      { label: 'Stamp duty paid', ph: '₹ ▓▓,▓▓,▓▓▓' },
      { label: 'Registration No. / Year', ph: 'SRO/▓▓▓▓/20▓▓' },
      { label: 'Date of registration', ph: 'DD-MM-20▓▓' },
      { label: 'Vendor (Seller)', ph: '▓▓▓▓▓▓▓▓▓▓▓▓' },
      { label: 'Purchaser (Buyer)', ph: '▓▓▓▓▓▓▓▓▓▓▓▓' },
      { label: 'Schedule of property', ph: 'Survey No. ▓▓/▓ · extent ▓▓▓▓ sq.ft · bounded E/W/N/S' },
      { label: 'Sale consideration', ph: '₹ ▓,▓▓,▓▓,▓▓▓' },
    ],
    checks: [
      'Registered — carries a registration number, SRO seal and date (not merely notarised).',
      'Full stamp duty & registration fee paid at your state’s rate.',
      'Property schedule & boundaries match the survey / khata record.',
      'Vendor’s name traces cleanly from the mother deed and EC.',
    ],
  },

  ec: {
    title: 'Encumbrance Certificate (EC)',
    level: 'State',
    authority: 'Office of the Sub-Registrar · Dept. of Stamps & Registration (State Govt.)',
    form: 'Form No. 15',
    intro: 'A chronological ledger of every registered transaction on the property — used to prove a clear, unmortgaged title.',
    layout: 'table',
    columns: ['Date', 'Nature of deed', 'Executant → Claimant', 'Doc. No / Vol / Pg', 'Consideration'],
    rows: [
      ['DD-MM-20▓▓', 'Sale Deed', '▓▓▓▓ → ▓▓▓▓', '▓▓▓/▓▓/▓▓', '₹ ▓▓,▓▓,▓▓▓'],
      ['DD-MM-20▓▓', 'Mortgage', '▓▓▓▓ → Bank', '▓▓▓/▓▓/▓▓', '₹ ▓▓,▓▓,▓▓▓'],
      ['DD-MM-20▓▓', 'Release', 'Bank → ▓▓▓▓', '▓▓▓/▓▓/▓▓', '—'],
    ],
    checks: [
      'Covers a continuous 30-year (or ≥13-yr) window with no gaps.',
      'No entry shows an undisclosed mortgage, lien or court attachment still open.',
      'The property schedule (survey no., extent) matches your sale deed.',
      'Issued and signed by the jurisdictional Sub-Registrar with office seal.',
    ],
  },

  khata: {
    title: 'Khata Certificate & Extract',
    level: 'State',
    authority: 'Bruhat Bengaluru Mahanagara Palike (BBMP), Karnataka — example municipal record (State)',
    form: 'Khata Certificate / Extract',
    intro: 'The municipal record identifying who holds the property for tax purposes. In Karnataka this is the key mutation document.',
    layout: 'form',
    fields: [
      { label: 'Khata No.', ph: '▓▓▓▓▓▓▓▓▓▓' },
      { label: 'Owner name', ph: '▓▓▓▓▓▓▓▓▓▓▓▓' },
      { label: 'Property No. / PID', ph: '▓▓-▓▓-▓▓▓' },
      { label: 'Ward / location', ph: 'Ward ▓▓, ▓▓▓▓▓▓' },
      { label: 'Dimensions (E-W × N-S)', ph: '▓▓ × ▓▓ ft' },
      { label: 'Built-up / site area', ph: '▓▓▓▓ sq.ft' },
      { label: 'Property tax status', ph: 'Paid up to 20▓▓–▓▓' },
    ],
    checks: [
      'It is Khata “A” — not “B”. A B-khata does not confer clear title in Karnataka.',
      'Owner name matches the seller on the sale deed exactly.',
      'PID / property number matches the property-tax receipts.',
      'Current-year property tax is shown as paid, with no arrears.',
    ],
  },

  oc: {
    title: 'Occupancy Certificate (OC)',
    level: 'State',
    authority: 'Local Planning / Municipal Authority (BDA · BBMP · DTCP · Municipal Corp.)',
    form: 'Occupancy Certificate',
    intro: 'The authority’s certificate that the building was completed per the sanctioned plan and is legally fit to occupy.',
    layout: 'form',
    fields: [
      { label: 'OC No. / Date', ph: 'OC/▓▓▓/20▓▓' },
      { label: 'Sanctioned plan ref.', ph: 'LP/▓▓▓/20▓▓' },
      { label: 'Building / block', ph: 'Block ▓ , Tower ▓' },
      { label: 'Floors & units', ph: 'G+▓ floors, ▓▓ units' },
      { label: 'Built as per plan', ph: 'Yes' },
      { label: 'Fit for occupation', ph: 'Certified' },
    ],
    checks: [
      'An OC actually exists — its absence is a major red flag.',
      'Issued against the same sanctioned-plan number as your project.',
      'Covers your specific block / tower / unit.',
      'Sanctioned floors match reality — no unauthorised extra floors.',
    ],
  },

  rera: {
    title: 'RERA Project Registration Certificate',
    level: 'State',
    authority: 'Real Estate Regulatory Authority (State) — under RERA Act, 2016 (central law, state authority)',
    form: 'Form “C”',
    intro: 'Proof that the project is registered with the state RERA — the number is verifiable live on the state portal.',
    layout: 'form',
    fields: [
      { label: 'RERA Registration No.', ph: 'PRM/KA/RERA/▓▓▓▓/▓▓▓' },
      { label: 'Project name', ph: '▓▓▓▓▓▓▓▓▓▓' },
      { label: 'Promoter', ph: '▓▓▓▓▓▓ Developers Pvt Ltd' },
      { label: 'Registration valid', ph: 'DD-MM-20▓▓ to DD-MM-20▓▓' },
      { label: 'Approved plan ref.', ph: 'LP/▓▓▓/20▓▓' },
      { label: 'Registered land area', ph: '▓▓▓▓ sq.m' },
    ],
    checks: [
      'The registration number is verifiable live on the state RERA portal.',
      'Project name & promoter match the builder’s marketing material.',
      'Registration is still valid (today falls inside the from–to dates).',
      'Approved plan & land extent match what is being sold to you.',
    ],
  },

  pan: {
    title: 'PAN Card',
    level: 'Central',
    authority: 'Income Tax Department · Government of India (Central)',
    form: 'Permanent Account Number',
    intro: 'Mandatory for property registration and any tax filing in India — for resident and NRI buyers alike.',
    layout: 'card',
    fields: [
      { label: 'Permanent Account No.', ph: 'ABCDE▓▓▓▓F' },
      { label: 'Name', ph: '▓▓▓▓▓▓▓▓▓▓' },
      { label: 'Father’s name', ph: '▓▓▓▓▓▓▓▓▓▓' },
      { label: 'Date of birth', ph: 'DD/MM/19▓▓' },
    ],
    checks: [
      'Format is 10 characters: 5 letters, 4 digits, 1 letter.',
      'Name spelling matches the passport and sale deed exactly.',
      'Linked with Aadhaar where the buyer is required to.',
      'Required before registration and for any TDS / tax filing.',
    ],
  },

  oci: {
    title: 'OCI Card',
    level: 'Central',
    authority: 'Ministry of Home Affairs · Government of India (Central)',
    form: 'Overseas Citizen of India',
    intro: 'Establishes NRI/OCI status for KYC and registration — and defines what property an NRI may buy.',
    layout: 'card',
    fields: [
      { label: 'OCI Registration No.', ph: 'A▓▓▓▓▓▓▓' },
      { label: 'Name', ph: '▓▓▓▓▓▓▓▓▓▓' },
      { label: 'Nationality', ph: '▓▓▓▓▓▓' },
      { label: 'Foreign passport No.', ph: '▓▓▓▓▓▓▓▓' },
      { label: 'Visa endorsement', ph: 'Lifelong' },
    ],
    checks: [
      'Confirms NRI/OCI status for KYC, banking and registration.',
      'OCI/NRI may buy residential & commercial — NOT agricultural land, plantation or farmhouse.',
      'Details match the passport used in the transaction.',
      'Re-issue rules apply on new passports (up to age 20, and after 50).',
    ],
  },
};
