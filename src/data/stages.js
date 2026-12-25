/* Why the reader is checking a place. It decides which sections the report shows, in this order.
   Someone who has not said sees them all. */
export const PURPOSES = [
  { id: 'buying', label: 'Buying', show: ['risks', 'nearby', 'air', 'zoning', 'rera', 'builder', 'cost', 'documents', 'visit', 'agreement', 'after'] },
  { id: 'renting', label: 'Renting', show: ['risks', 'nearby', 'rent', 'visit', 'air'], next: 'Visit twice, and ask neighbours about water and power', to: 'visit' },
  { id: 'verifying', label: 'Verifying details', show: ['zoning', 'rera', 'builder', 'documents', 'risks'], next: null, to: 'rera' }, // null = look up the state's RERA portal
  { id: 'exploring', label: 'Just exploring', show: ['risks', 'nearby', 'air', 'zoning'], next: 'Read the risks, then plan a visit', to: 'risks' }
];
export const purposeOf = id => PURPOSES.find(p => p.id === id);

/* How far a buyer is. The first sections to read come first in the report and start open; the rest follow in the usual order, folded. */
export const STAGES = [
  { id: 'looking', label: 'Still looking', first: ['risks', 'nearby', 'air'], next: 'Read the risks, then plan a visit', to: 'risks' },
  { id: 'booking', label: 'About to pay the booking amount', first: ['rera', 'builder', 'cost'], next: null, to: 'rera' },
  { id: 'signing', label: 'About to sign the agreement', first: ['agreement', 'documents', 'cost'], next: 'Go through the draft agreement with a lawyer', to: 'agreement' },
  { id: 'booked', label: 'Already booked', first: ['after', 'documents', 'agreement'], next: 'Get the approved plans and the payment schedule', to: 'documents' }
];
export const stageOf = id => STAGES.find(s => s.id === id) || STAGES[0];

/* The sections to show, in order, which of them start open, and the next step with the section it is in */
export function planFor(purpose, stage, all) {
  const p = purposeOf(purpose), s = stageOf(stage), buying = purpose === 'buying';
  const everything = [...PURPOSES[0].show, 'rent'];
  const base = p ? p.show : everything;
  const ids = buying ? [...s.first, ...base.filter(id => !s.first.includes(id))] : base;
  const rest = everything.filter(id => !ids.includes(id));
  const { next, to } = p && !buying ? p : s;
  return { ids: all ? [...ids, ...rest] : ids, open: p && !buying ? ids : s.first, shown: ids.length, total: everything.length, next, to };
}
