/* storage key for one tick; shared by the page and the PDF */
export const clKey = (list, gi, ii) => `${list}-${gi}-${ii}`;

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

/* What to check in person. Section numbers refer to the RERA Act, 2016. */
export const SITE_VISIT = [
  {g:"Before you go",items:[
    {t:"Carry the floor plan, RERA number and a tape measure",d:"You will compare the flat with the paper, not with the brochure.",c:false},
    {t:"Plan two visits at different times",d:"One at weekday rush hour, one in the evening or at the weekend. Traffic, noise and water supply change through the day.",c:false},
    {t:"Go once during or just after rain, if you can",d:"Seepage, blocked drains and waterlogged roads show up then.",c:false}
  ]},
  {g:"The area",items:[
    {t:"Low ground, drains and lakes nearby",d:"Walk around the plot. Ask neighbours how high the water came in the last few monsoons.",c:true},
    {t:"Approach road",d:"Check its width, and whether there is only one way in. A fire engine should be able to reach the building.",c:false},
    {t:"Noise, smell and power lines",d:"Stand still for ten minutes. Look for railway lines, highways, factories, garbage dumps and overhead high-tension lines.",c:false},
    {t:"The walk home after dark",d:"Check street lights, how busy the road is, and phone signal to the nearest bus stop, metro or shop.",c:false}
  ]},
  {g:"The building and the flat",items:[
    {t:"Carpet area matches the papers",d:"Measure the rooms. Compare with the carpet area in the agreement, not the super built-up area.",c:true},
    {t:"Construction stage matches the RERA portal",d:"If it is still being built, compare what you see with the progress the builder has declared.",c:true},
    {t:"Damp, cracks and hollow tiles",d:"Look at ceilings, outer walls and bathrooms. Fresh paint in one patch can hide seepage.",c:false},
    {t:"Taps, drains, switches, doors and windows",d:"Try all of them. Check water pressure with two taps open.",c:false},
    {t:"Light, air and the empty plot next door",d:"Open the windows. Ask what can be built beside you, because it may block the view and the light.",c:false},
    {t:"Lifts, power backup and fire exits",d:"See them working. Check that the stairs are clear and the extinguishers are in date.",c:false},
    {t:"Your parking space",d:"Ask to be shown the exact slot, and check that a car fits.",c:false}
  ]},
  {g:"Ask people who live there",items:[
    {t:"Was possession on time, and as promised?",d:"Speak to at least three residents without the sales staff. For a new project, visit one the builder has finished.",c:true},
    {t:"Water, power and maintenance charges",d:"Ask how many hours water comes, how often tankers are called, and what they pay each month.",c:true},
    {t:"Repairs and disputes",d:"Ask if the builder fixes defects, if the residents' association runs the building, and if there is any case against the builder.",c:false}
  ]},
  {g:"Ask the builder or seller",items:[
    {t:"The full price in writing",d:"Every charge: parking, floor rise, club, deposits, maintenance, GST, stamp duty and registration.",c:true},
    {t:"Copies of the approvals and title papers",d:"RERA certificate, sanctioned plan, title documents and the commencement or occupancy certificate. Use the checklist in section 07.",c:true},
    {t:"The draft agreement, before you pay more than 10%",d:"A builder cannot take more than 10% of the cost before a written agreement for sale (RERA Section 13). Go through the draft with section 09, then show it to your lawyer.",c:true},
    {t:"Possession date, delay interest and repairs",d:"Get the date in writing. RERA gives you interest for delay (Section 18) and free repair of defects reported within five years of possession (Section 14(3)).",c:false}
  ]}
];

/* Clauses to compare in a builder's agreement for sale. r = red flag, d = what to ask for.
   Section numbers were checked against the RERA Act, 2016. */
export const AGREEMENT = [
  {g:"Money",items:[
    {t:"Payment stages",r:"Big instalments tied to calendar dates, or more than 10% asked for before the agreement is signed.",d:"Payments tied to finished construction stages, each listed with its amount. The 10% limit is in Section 13(1).",c:true},
    {t:"Price changes",r:"The price can go up for material costs or “other charges”, with no limit.",d:"One fixed total, with every extra charge listed.",c:false},
    {t:"Interest for being late",r:"You pay 18% for a late instalment, but the builder pays 2% for late possession.",d:"The same rate for both sides. The Act says they must be equal (Section 2(za)).",c:true},
    {t:"Cancellation and refund",r:"The builder can cancel after one late payment and keep a large share. Your own right to leave is missing.",d:"Written notice, time to pay, a low cap on deductions and a refund date. The builder can cancel only on the terms written here (Section 11(5)).",c:false}
  ]},
  {g:"Time",items:[
    {t:"Possession date",r:"“Approximately”, “expected”, or a date counted from some future approval.",d:"A calendar date, no later than the one on the RERA portal. The agreement must state it (Section 13(2)).",c:true},
    {t:"What you get for delay",r:"The builder can extend the date again and again, or you give up your claim for delay.",d:"Interest for every month of delay if you stay, or your money back with interest if you leave (Section 18(1)).",c:true},
    {t:"Force majeure (events nobody controls)",r:"The list includes labour shortage, material prices or slow approvals.",d:"Only war and natural calamities such as flood, drought, fire, cyclone and earthquake. The Act uses that list when a builder asks to extend a project (Section 6).",c:false}
  ]},
  {g:"What you are buying",items:[
    {t:"Area",r:"The price is based on super built-up area, or the area can shrink with no refund.",d:"Carpet area in figures, as the Act defines it (Section 2(k)), and a refund if the flat turns out smaller.",c:true},
    {t:"Plans, fittings and amenities",r:"“Or equivalent”, or “at the builder’s discretion”. Things shown in the brochure are missing.",d:"Brand and grade for each fitting, and a date for each amenity. Changes to your flat need your consent, apart from small ones an architect or engineer certifies (Section 14(2)).",c:false},
    {t:"Parking",r:"You are charged separately to buy an open parking space.",d:"The slot number and type in writing. The Act counts open parking as a common area (Section 2(n)).",c:false}
  ]},
  {g:"After you move in",items:[
    {t:"Repairs",r:"The builder’s duty ends after a year or two, or covers only the structure.",d:"Free repair of defects in structure, workmanship, quality and services reported within five years of possession (Section 14(3)).",c:false},
    {t:"Title to the land",r:"You accept the title as it is, or promise to cover the builder if someone claims the land.",d:"The builder confirms clear title, and compensates you if it proves defective (Section 18(2)).",c:true},
    {t:"Common areas and maintenance money",r:"The builder keeps the terrace, clubhouse or maintenance deposit.",d:"Handover of common areas to the residents’ association (Section 17), and of the unspent deposit, with dates.",c:false},
    {t:"Disputes",r:"You must use an arbitrator the builder picks, or you agree not to complain to RERA.",d:"Your right to file a RERA complaint stays open (Section 31).",c:false}
  ]}
];
