/* Where the buyer is. The first sections to read come first in the report; the rest follow in the usual order. */
export const STAGES = [
  { id: 'looking', label: 'Just looking', first: ['risks', 'nearby', 'air'], next: 'Read the risks, then plan a visit' },
  { id: 'booking', label: 'About to pay the booking amount', first: ['rera', 'builder', 'cost'], next: null }, // the next step names the state's RERA portal
  { id: 'signing', label: 'About to sign the agreement', first: ['agreement', 'documents', 'cost'], next: 'Go through the draft agreement with a lawyer' },
  { id: 'booked', label: 'Already booked', first: ['after', 'documents', 'agreement'], next: 'Get the approved plans and the payment schedule' }
];

export const stageOf = id => STAGES.find(s => s.id === id) || STAGES[0];
