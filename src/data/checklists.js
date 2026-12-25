/* storage key for one tick; shared by the page and the PDF */
export const clKey = (list, gi, ii) => `${list}-${gi}-${ii}`;
/* A list with some items left out keeps the numbers of the full list, so a tick stays with its item */
export const keyOf = (list, grp, gi, it, ii) => clKey(list, grp.gi ?? gi, it.ii ?? ii);

export const CHECKLIST = {
  resident:[
    {g:"Ownership",items:[
      {t:"Mother deed and parent documents",d:"They show who owned the land over the last 30 years or more, with no gaps.",c:true},
      {t:"Current sale deed (registered)",d:"It must be in the seller's name and match the survey and khata records.",c:true,p:"saledeed"},
      {t:"Encumbrance certificate (EC)",d:"From the Sub-Registrar, for 30 years or at least 13. It shows loans, claims and past sales on the property.",c:true,p:"ec"},
      {t:"Khata, property card, 7/12 or patta",d:"The local record in the seller's name. It is Khata A (not B) in Karnataka, 7/12 in Maharashtra and patta-chitta in Tamil Nadu.",c:true,p:"khata"},
      {t:"Survey sketch",d:"The boundaries and size on paper should match the plot on the ground. Also called tippani or akarband.",c:false}
    ]},
    {g:"Approvals",items:[
      {t:"Approved layout or building plan",d:"Passed by the planning authority, such as BDA, DTCP or the municipal corporation.",c:true},
      {t:"Commencement certificate (CC)",d:"Permission to start building.",c:false},
      {t:"Occupancy certificate (OC)",d:"Says the building follows the approved plan and is fit to live in. Do not ignore a missing one.",c:true,p:"oc"},
      {t:"Completion certificate",d:"Says the construction was finished as approved.",c:false},
      {t:"RERA registration",d:"Needed for projects above 500 sq m or 8 flats. Check the number on the state portal.",c:true,p:"rera"},
      {t:"Land conversion certificate (plots)",d:"Shows that farm land was legally changed to residential use.",c:true},
      {t:"No-objection certificates",d:"Fire, environment, airport height and pollution, for tall buildings and large projects.",c:false}
    ]},
    {g:"Dues and registration",items:[
      {t:"Property tax receipts",d:"Paid up to date, with nothing pending.",c:false},
      {t:"Water and electricity",d:"Proof of the connection, and no unpaid bills.",c:false},
      {t:"Betterment charges receipt",d:"The development fee paid to the authority, where it applies.",c:false},
      {t:"Bank release letter",d:"If the property had a loan, get the bank's no-dues letter and the original deeds.",c:true},
      {t:"Society no-objection letter (resale)",d:"From the residents' association, with no dues pending.",c:false},
      {t:"Sale agreement and stamp duty",d:"The registered agreement, with the correct stamp duty and registration fee paid.",c:false},
      {t:"Tax to hold back from the seller (TDS)",d:"If the seller lives in India, deduct 1% when the price is Rs 50 lakh or more. If the seller is an NRI the rate is much higher and has no minimum price. Ask a CA before you pay anything.",c:true}
    ]}
  ],
  nri:[
    {g:"Can you buy?",items:[
      {t:"The property type is allowed",d:"NRIs and OCIs may buy homes and commercial property. They cannot buy farm land, a plantation or a farmhouse, except by gift or inheritance.",c:true},
      {t:"Passport with visa or OCI card",d:"Proves your status to the bank and the registrar.",c:true,p:"oci"},
      {t:"PAN card",d:"Needed to register the property and to file tax in India.",c:true,p:"pan"},
      {t:"Address proof, overseas and Indian",d:"For the bank, the builder and the registrar.",c:false}
    ]},
    {g:"Paying for it",items:[
      {t:"Pay only from an NRE, NRO or FCNR account",d:"Money must move through a bank. Foreign cash and traveller's cheques are not allowed.",c:true},
      {t:"Proof of money sent from abroad (FIRC)",d:"Keep it. You will need it to take the money back out of India later.",c:false},
      {t:"Home loan approval",d:"Indian banks lend to NRIs. You repay from an NRE or NRO account, or by transfer from abroad.",c:false}
    ]},
    {g:"Someone to act for you",items:[
      {t:"Power of attorney, if you cannot be in India",d:"Sign it at the Indian embassy or get it apostilled, then have it stamped in India. Limit it to this one purchase.",c:true},
      {t:"A person you trust to hold it",d:"They can sign, register and take possession for you.",c:false}
    ]},
    {g:"Tax and taking money out",items:[
      {t:"Tax to hold back from the seller (TDS)",d:"If the seller is also an NRI, deduct tax before you pay: 12.5% plus surcharge and cess when the gain is long-term (Section 393(2), Income-tax Act 2025). Deduct it on the full price, unless the tax office has given a certificate for less (Section 395). You will probably need a TAN. If the seller lives in India, it is 1% when the price is Rs 50 lakh or more. Ask a CA for the exact amount and form.",c:true},
      {t:"Limits on taking money out",d:"Up to USD 1 million a year from an NRO account. Sale money from up to two homes can be sent abroad, with conditions.",c:false},
      {t:"A CA or legal adviser",d:"For FEMA rules, tax and sending money abroad.",c:true}
    ]}
  ]
};

/* What to look for on the state RERA portal */
export const RERA_CHECKS = [
  {g:"Check on the portal",items:[
    {t:"The project is registered",d:"If it should be registered and is not, walk away.",c:true},
    {t:"The number is valid today",d:"Compare the number the builder gave you with the portal, and look at the end date.",c:true},
    {t:"The approved plans are uploaded",d:"You should be able to open the layout, the approvals and the land title papers.",c:false},
    {t:"The builder's record",d:"Look at their other projects, delays and complaints.",c:false},
    {t:"Carpet area and possession date",d:"Both should match what the builder told you. Carpet area is not the super built-up area.",c:true}
  ]}
];

/* What to check in person. Section numbers refer to the RERA Act, 2016. b = for buyers only. */
export const SITE_VISIT = [
  {g:"Before you go",items:[
    {b:1,t:"Carry the floor plan, RERA number and a tape measure",d:"You will compare the flat with the paper, not with the brochure.",c:false},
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
    {b:1,t:"Carpet area matches the papers",d:"Measure the rooms. Compare with the carpet area in the agreement, not the super built-up area.",c:true},
    {b:1,t:"Construction stage matches the RERA portal",d:"If it is still being built, compare what you see with the progress the builder has declared.",c:true},
    {t:"Damp, cracks and hollow tiles",d:"Look at ceilings, outer walls and bathrooms. Fresh paint in one patch can hide seepage.",c:false},
    {t:"Taps, drains, switches, doors and windows",d:"Try all of them. Check water pressure with two taps open.",c:false},
    {t:"Light, air and the empty plot next door",d:"Open the windows. Ask what can be built beside you, because it may block the view and the light.",c:false},
    {t:"Lifts, power backup and fire exits",d:"See them working. Check that the stairs are clear and the extinguishers are in date.",c:false},
    {t:"Your parking space",d:"Ask to be shown the exact slot, and check that a car fits.",c:false}
  ]},
  {g:"Ask people who live there",items:[
    {b:1,t:"Was possession on time, and as promised?",d:"Speak to at least three residents without the sales staff. For a new project, visit one the builder has finished.",c:true},
    {t:"Water, power and maintenance charges",d:"Ask how many hours water comes, how often tankers are called, and what they pay each month.",c:true},
    {b:1,t:"Repairs and disputes",d:"Ask if the builder fixes defects, if the residents' association runs the building, and if there is any case against the builder.",c:false}
  ]},
  {g:"Ask the builder or seller",b:1,items:[
    {t:"The full price in writing",d:"Every charge: parking, floor rise, club, deposits, maintenance, GST, stamp duty and registration.",c:true},
    {t:"Copies of the approvals and title papers",d:"RERA certificate, sanctioned plan, title documents and the commencement or occupancy certificate. Use the Documents checklist.",c:true},
    {t:"The draft agreement, before you pay more than 10%",d:"A builder cannot take more than 10% of the cost before a written agreement for sale (RERA Section 13). Go through the draft with the Builder's agreement checklist, then show it to your lawyer.",c:true},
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

/* Who is selling. u and l are the link and its label. Links opened in December 2026. */
export const BUILDER_CHECKS = [
  {g:"Look up the builder",items:[
    {t:"Every company name",d:"Take the exact name from the RERA portal or the draft agreement. Builders often use a separate company for each project, so search for all of them.",c:true},
    {t:"Insolvency",d:"Search the company law tribunal (NCLT) by party name. If an insolvency case is open, see a lawyer before you pay anything.",c:true,u:"https://nclt.gov.in/party-name-wise",l:"Search NCLT"},
    {t:"Court cases",d:"Search eCourts by party name, in the district of the project. Read what each case is about, not only how many there are.",c:false,u:"https://services.ecourts.gov.in/ecourtindia_v6/?p=casestatus/index",l:"Search eCourts"},
    {t:"Consumer complaints",d:"Look for cases from home buyers about delay, refunds or defects. The site asks for the commission and the filing dates.",c:false,u:"https://e-jagriti.gov.in/advance-case-search",l:"Search e-Jagriti"}
  ]}
];

/* After booking a new home. Section numbers refer to the RERA Act, 2016, and were checked against its text in December 2026. */
export const AFTER_BOOKING = [
  {g:"While it is being built",items:[
    {t:"Get the plans and the schedule",d:"The builder must give you the approved plans and the stage-by-stage schedule when you book (Section 11(3)).",c:true},
    {t:"Keep every paper",d:"Receipts, the brochure, the agreement and all messages. If a false advertisement cost you money, you can claim it back (Section 12).",c:true},
    {t:"Pay each stage on time",d:"First check that the stage is really finished. You owe interest if you pay late (Section 19(6) and (7)).",c:false},
    {t:"Say no to changes you do not want",d:"The builder needs your consent to change your flat, and two-thirds of the buyers for changes to the building. Small changes are excepted (Section 14(2)).",c:false}
  ]},
  {g:"If it is late",items:[
    {t:"Write to the builder",d:"Quote the possession date in your agreement and ask for a new date in writing.",c:true},
    {t:"Choose to stay or leave",d:"Stay, and you get interest for every month of delay. Leave, and you get your money back with interest (Section 18(1)). Your state's RERA rules set the rate.",c:true},
    {t:"Complain to RERA",d:"You or the buyers' association can file on the state's RERA portal (Section 31). If you lose, you have 60 days from getting the order to appeal (Section 44).",c:false}
  ]},
  {g:"When you get the keys",items:[
    {t:"Ask for the occupancy certificate",d:"The builder must get it and make it available to you (Section 11(4)(b)). You then have two months to take possession (Section 19(10)).",c:true},
    {t:"List every defect",d:"Go through the home before you sign, and give the builder the list in writing.",c:false},
    {t:"Register the sale deed",d:"Without it the home is not yet in your name. The limit is three months from the occupancy certificate, unless state law says otherwise (Section 17(1)).",c:true}
  ]},
  {g:"After you move in",items:[
    {t:"Report defects within five years",d:"The builder must fix them free within 30 days, or pay you compensation (Section 14(3)). Write, and keep a copy.",c:true},
    {t:"Join the residents' association",d:"The builder must help set it up, within three months of most homes being booked unless state law says otherwise (Section 11(4)(e)).",c:false},
    {t:"Get the building's papers",d:"The association should receive the plans and documents for the building and common areas (Section 17(2)).",c:false}
  ]}
];

/* The site visit without the buyers' items */
const VISIT_RENT = SITE_VISIT.map((g, gi) => ({ ...g, gi, items: g.items.map((it, ii) => ({ ...it, ii })).filter(it => !it.b) })).filter(g => !g.b);
export const visitFor = purpose => (purpose === 'renting' ? VISIT_RENT : SITE_VISIT);

/* Before renting a home for a long stay. Checked on 25 December 2026: registration against Section 17(1)(d) of the
   Registration Act, 1908, and tax on rent against incometaxindia.gov.in. Deposits, notice, police forms and stamp duty
   differ by state, so those items say what to ask and give no figure. */
export const RENT_CHECKS = [
  {g:"The owner and the home",items:[
    {t:"The person letting it owns it",d:"Ask for the sale deed or the latest property tax receipt. The name should match the owner's photo ID.",c:true},
    {t:"Written authority, if it is not the owner",d:"An agent, a relative or a tenant who sublets needs the owner's permission in writing. Speak to the owner yourself before you pay.",c:true},
    {t:"Any loan on the home",d:"Ask if the bank has agreed to the letting. If the owner stops paying the loan, the bank can act against the home while you live in it.",c:false},
    {t:"Rules of the society or residents' association",d:"Ask about pets, guests, parking, move-in charges, and whether it needs a form or a no-objection letter from the owner.",c:false},
    {t:"Old bills are paid",d:"See the last electricity, water and maintenance bills. Agree that dues up to your first day are the owner's.",c:false}
  ]},
  {g:"Rent and deposit",items:[
    {t:"Nothing paid before you see the home and the papers",d:"Do not send a token or a gate-pass fee to someone you have not met. It is a common fraud.",c:true},
    {t:"Deposit, cuts and refund date in writing",d:"Write the amount, what may be cut from it, and how many days after you leave it comes back. The usual amount and any limit differ by state.",c:true},
    {t:"How much the rent goes up, and when",d:"Get a figure and a date. \"As per the market\" can mean anything.",c:true},
    {t:"What the rent covers",d:"Ask who pays maintenance, water, parking, power backup and property tax.",c:false},
    {t:"Payments you can prove",d:"Pay the owner's bank account, not in cash, and ask for rent receipts. You may need them for a tax claim or a dispute.",c:false},
    {t:"Tax, if the rent is above ₹50,000 a month",d:"You usually have to deduct 2% of the rent as tax and deposit it for the owner. If the owner lives outside India, other rules apply, so ask a tax adviser.",c:false,u:"https://www.incometaxindia.gov.in/w/tds-on-rent-by-certain-individual-or-huf",l:"Income Tax Department page"}
  ]},
  {g:"The agreement",items:[
    {t:"Lock-in and notice period",d:"See what you pay if you leave early, and how much warning the owner must give you. Ask for the same notice on both sides.",c:true},
    {t:"Registration",d:"A lease for more than one year has to be registered (Registration Act, Section 17). Some states ask for shorter ones too, such as Maharashtra. Ask the sub-registrar.",c:true},
    {t:"Who does repairs",d:"Write who pays for big repairs, such as seepage, wiring and the water pump, and who pays for small ones.",c:false},
    {t:"Visits by the owner, and renewal",d:"The owner should tell you before coming. Write how and when you both decide on renewing.",c:false},
    {t:"Stamp duty, and a signed copy for you",d:"Agree who pays the duty and the fee. Keep a full signed copy, not only a photo of the last page.",c:false},
    {t:"Police verification",d:"Many places ask for a tenant's details to be given to the police. Ask the local police station what is needed and who files it.",c:false}
  ]},
  {g:"Moving in and out",items:[
    {t:"Photos and a video on the first day",d:"Record every room, damp patches, fittings and the meter readings. Send them to the owner the same day.",c:true},
    {t:"A signed list of what is in the home",d:"Fans, lights, geyser, air conditioners, furniture and keys, with their condition.",c:false},
    {t:"A joint check before you leave",d:"Walk through with the owner, settle the bills and get the refund date in writing before you hand over the keys.",c:false}
  ]}
];

/* The checklists for the report sections that are showing: [section, tick list, groups] */
export const listsFor = (ids, buyer, purpose) => [
  ['documents', buyer, CHECKLIST[buyer]], ['rera', 'rera', RERA_CHECKS], ['builder', 'builder', BUILDER_CHECKS],
  ['rent', 'rent', RENT_CHECKS], ['visit', 'visit', visitFor(purpose)], ['agreement', 'agreement', AGREEMENT], ['after', 'after', AFTER_BOOKING]
].filter(([id]) => ids.includes(id));
