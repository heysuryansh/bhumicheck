/* Stamp duty and registration on the sale deed of a home, for cities and towns. Checked on 25 December 2026.
   Official sources: Haryana, Tamil Nadu, West Bengal, Delhi, and part of the others. The rest is two or more guides that agree.
   Where sources disagree (Madhya Pradesh, Telangana, new flats in Kerala) we use the best supported figure and the note says so.
   A state that is not here asks the buyer to type the rates.
   rates(price, women, building, place) -> {duty, reg} in %, plus regCap (most it can be, in rupees) or regFee (a fixed fee, in rupees).
   women = every owner is a woman. byBuyer = that changes the rate. */
const LAKH = 1e5, CRORE = 1e7;

/* Haryana's registration fee: [up to this price, fee] */
const HARYANA_FEE = [[0.5, 100], [1, 500], [5, 1000], [10, 5000], [20, 10000], [25, 12500], [30, 15000], [40, 20000], [50, 25000], [60, 30000], [70, 35000], [80, 40000], [90, 45000], [Infinity, 50000]];

const DUTY = {
  'Delhi': {
    byBuyer: true, note: 'For MCD areas. If a man and a woman own it together, stamp duty is 1% less than for a man. NDMC and Cantonment areas charge less.',
    rates: (p, women) => ({ duty: (women ? 5 : 7) - (p <= 25 * LAKH ? 1 : 0), reg: 1 })
  },
  'Gujarat': { byBuyer: true, note: 'Registration is free when every owner is a woman.', rates: (p, women) => ({ duty: 4.9, reg: women ? 0 : 1 }) },
  'Haryana': {
    byBuyer: true, note: 'For towns and cities. Villages pay 2% less. If a man and a woman own it together, stamp duty is about 6%. The registration fee is fixed by price.',
    rates: (p, women) => ({ duty: women ? 5 : 7, regFee: HARYANA_FEE.find(([max]) => p <= max * LAKH)[1] })
  },
  'Karnataka': { note: 'Includes cess and surcharge in cities. A new flat of Rs 45 lakh or less may pay less.', rates: () => ({ duty: 5.6, reg: 2 }) },
  'Kerala': { note: 'A new flat may pay less if it is sold soon after it is finished. Sources disagree on that rate, so ask.', rates: () => ({ duty: 8, reg: 2 }) },
  'Madhya Pradesh': {
    byBuyer: true, note: 'For towns and cities. Sources disagree here: the total with registration is quoted from 10.5% to 12.5%. We use the higher one.',
    rates: (p, women) => ({ duty: 9.5, reg: women ? 1 : 3 })
  },
  'Maharashtra': {
    byBuyer: true, note: 'Includes metro and local taxes, so a smaller town may pay less. If a man is one of the owners, the full rate applies.',
    rates: (p, women, building, place) => ({ duty: (/^mumbai/i.test(place.city) ? 6 : 7) - (women ? 1 : 0), reg: 1, regCap: 30000 })
  },
  'Rajasthan': {
    byBuyer: true, note: 'Includes the surcharge raised in February 2026. If a man is one of the owners, the full rate applies.',
    rates: (p, women) => ({ duty: p > 10 * LAKH ? (women ? 6.65 : 7.98) : (women ? 6.5 : 7.8), reg: 1 })
  },
  'Tamil Nadu': {
    note: 'A new flat bought from the builder pays less than a resale home, even when it is ready.',
    rates: (p, women, building) => ({ duty: !building || p > 3 * CRORE ? 7 : p > 50 * LAKH ? 5 : 4, reg: 2 })
  },
  'Telangana': { note: 'Some guides still show 6% in all, which is the rate from before July 2021.', rates: () => ({ duty: 7, reg: 0.5 }) },
  'Uttar Pradesh': {
    byBuyer: true, note: 'Women pay 1% less up to Rs 1 crore. Above that sources disagree, so we use the full rate.',
    rates: (p, women) => ({ duty: women && p <= CRORE ? 6 : 7, reg: 1 })
  },
  'West Bengal': { note: 'For towns and cities. Panchayat areas pay 1% less.', rates: p => ({ duty: p > CRORE ? 7 : 6, reg: 1 }) }
};
export const dutyFor = state => DUTY[state] || null;

/* Where each state publishes its official property rates. Links opened in December 2026.
   Maharashtra's site was slow or down on some tries. Delhi and Rajasthan had no page that opened. */
const RATE = 'Look up the government rate for this area. Stamp duty is charged on that rate or your price, whichever is higher.';
export const PRICES = {
  'Gujarat': { u: 'https://garvi.gujarat.gov.in/ViewJantri_New.aspx', d: RATE },
  'Haryana': { u: 'https://jamabandi.nic.in/HARIS/Collector1New.aspx', d: RATE },
  'Karnataka': { u: 'https://igr.karnataka.gov.in/72/revised-guidelines-value/en', d: RATE },
  'Madhya Pradesh': { u: 'https://www.mpigr.gov.in/', d: RATE },
  'Maharashtra': { u: 'https://easr.igrmaharashtra.gov.in/', d: RATE, slow: 'If the site does not open, try again later.' },
  'Tamil Nadu': { u: 'https://tnreginet.gov.in/portal/', d: RATE },
  'Telangana': { u: 'https://registration.telangana.gov.in/UnitRateMV/getDistrictList.htm', d: RATE },
  'Uttar Pradesh': { u: 'https://igrsup.gov.in/igrsup/getUploadedRateList', d: RATE }
};
