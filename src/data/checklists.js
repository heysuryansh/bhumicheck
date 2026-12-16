export const CHECKLIST = {
  resident:[
    {g:"Title & ownership chain",items:[
      {t:"Mother deed / parent documents",d:"Chain of title traced back ≥30 years to establish clear, marketable ownership.",c:true},
      {t:"Current Sale Deed (registered)",d:"Registered conveyance in the seller's name; verify it matches the survey/khata records.",c:true,p:"saledeed"},
      {t:"Encumbrance Certificate (EC)",d:"From Sub-Registrar — 30 yrs (or ≥13 yrs) showing no undisclosed mortgage, lien or litigation.",c:true,p:"ec"},
      {t:"Khata / Property Card / 7-12 / Patta",d:"Mutation record in seller's name (Khata A — not B — in Karnataka; 7/12 in Maharashtra; Patta-Chitta in TN).",c:true,p:"khata"},
      {t:"Survey sketch / Tippani / Akarband",d:"Confirms boundaries and survey-number extent match the physical plot.",c:false}
    ]},
    {g:"Approvals & statutory compliance",items:[
      {t:"Approved layout / building plan",d:"Sanctioned by the competent planning authority (BDA/BMRDA/DTCP/municipal corp).",c:true},
      {t:"Commencement Certificate (CC)",d:"Authority's permission that construction legally began.",c:false},
      {t:"Occupancy Certificate (OC)",d:"Confirms the building is built per sanctioned plan & fit for occupation. Absence is a major red flag.",c:true,p:"oc"},
      {t:"Completion Certificate",d:"Certifies construction completed as approved.",c:false},
      {t:"RERA registration of project",d:"Mandatory for projects >500 sqm or >8 units. Verify number on the state RERA portal.",c:true,p:"rera"},
      {t:"DC / land-use conversion certificate",d:"For plots — agricultural land legally converted to non-agricultural (residential) use.",c:true},
      {t:"NOCs (fire, environment, airport height, pollution)",d:"As applicable to high-rises / large or sensitive-zone projects.",c:false}
    ]},
    {g:"Dues, charges & registration",items:[
      {t:"Latest property-tax paid receipts",d:"Up-to-date municipal tax with no arrears.",c:false},
      {t:"Water / electricity connection & dues cleared",d:"Sanctioned load proof and no pending utility dues.",c:false},
      {t:"Betterment / improvement charges receipts",d:"Authority development charges paid where applicable.",c:false},
      {t:"Bank release / NOC (if previously mortgaged)",d:"Original-deed release and no-dues if the property was under loan.",c:true},
      {t:"Society / association NOC (resale)",d:"No-dues and transfer NOC from the apartment owners' association.",c:false},
      {t:"Registered Sale Agreement & stamp duty",d:"Agreement to sell + correct stamp duty and registration fee paid.",c:false}
    ]}
  ],
  nri:[
    {g:"Eligibility & identity (FEMA)",items:[
      {t:"FEMA eligibility confirmed",d:"NRIs/OCIs may buy residential & commercial property. CANNOT buy agricultural land, plantation or farmhouse (except by inheritance/gift).",c:true},
      {t:"Valid Passport + Visa / OCI / PIO card",d:"Proof of NRI/OCI status for KYC and registration.",c:true,p:"oci"},
      {t:"PAN card",d:"Mandatory for property registration and any tax filing in India.",c:true,p:"pan"},
      {t:"Overseas + Indian address proof",d:"For KYC with bank, builder and registrar.",c:false}
    ]},
    {g:"Funds & banking channel",items:[
      {t:"Payment via NRE / NRO / FCNR account only",d:"Routed through normal banking channels. No foreign-currency cash; no travellers cheques.",c:true},
      {t:"Inward remittance / FIRC proof",d:"Foreign Inward Remittance Certificate if funds come from abroad — needed for future repatriation.",c:false},
      {t:"Home-loan sanction (if financing)",d:"Indian banks lend to NRIs; EMIs payable via NRE/NRO or inward remittance.",c:false}
    ]},
    {g:"Representation & execution",items:[
      {t:"Power of Attorney (if not present in India)",d:"Executed abroad, attested by Indian Embassy/Consulate OR apostilled, then stamped/adjudicated in India. Use a specific (not general) PoA.",c:true},
      {t:"Trusted PoA holder / representative",d:"To sign, register and take possession on your behalf.",c:false}
    ]},
    {g:"Tax & repatriation",items:[
      {t:"TDS if SELLER is an NRI (Sec 195)",d:"Buyer must deduct higher TDS (LTCG ~20%+surcharge/cess, STCG slab) and file Form 27Q. If seller is resident & price >Rs.50L, Sec 194-IA (1%) applies instead.",c:true},
      {t:"Repatriation limits noted",d:"Up to USD 1 million/FY from NRO; sale proceeds of up to 2 residential properties repatriable under conditions. Consult a CA.",c:false},
      {t:"CA / legal advisor engaged",d:"For FEMA compliance, tax planning and repatriation structuring — strongly recommended for NRIs.",c:true}
    ]}
  ]
};
