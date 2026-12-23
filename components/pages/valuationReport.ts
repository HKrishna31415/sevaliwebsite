import { type Market, number, parseAmount, usd } from './brokerMarkets.ts';
import type { AnswerBook, Dataset } from './valuationQuestions.ts';

// Whole-archive *valuations*, not offers: aidata.broker/valuation-findings, 22 Dec 2026.
const cohorts = [
  { min: 200, label: '200 or more', low: 120000, mid: 230000, high: 350000 },
  { min: 50, label: '50 to 199', low: 99000, mid: 150000, high: 240000 },
  { min: 10, label: '10 to 49', low: 18000, mid: 37000, high: 68000 },
  { min: 1, label: '1 to 9', low: 8700, mid: 14000, high: 19000 },
];

// Additional medians from the same /rates snapshot. Never blend different deal types.
const comparisons: Partial<Record<Market['unit'], [string, number, number][]>> = {
  'whole company': [['Sales', 120000, 5], ['Offers', 300000, 110]],
  repository: [['Sales', 1000, 3]],
  'video hour': [['Sales', 33, 5], ['Asking prices', 78, 20]],
  'audio hour': [['Asking prices', 178, 98]],
  image: [['Sales', .014, 12], ['Asking prices', 1.19, 26]],
  task: [['Custom orders', 2000, 9]],
  environment: [['Custom orders', 35400, 5]],
  'robot hour': [['Custom orders', 38, 20]],
};

export function valuationReport(dataset: Dataset, a: AnswerBook) {
  const { market } = dataset;
  const archive = market.unit === 'whole company';
  const cohort = archive ? cohorts.find(c => c.min <= parseAmount(a.peak)) : undefined;
  const rates = cohort ? { ...market, ...cohort } : market;
  const quantity = archive ? 1 : parseAmount(a.quantity) / (a.duration === 'minutes' ? 60 : 1);
  const share = a.usable?.trim() ? parseAmount(a.usable) : 100;
  const included = quantity * share / 100;
  const count = market.plural === 'hours' ? included : Math.floor(included);
  const offer = a.offer?.trim() ? parseAmount(a.offer) : null;
  const authorShare = a.royalty?.trim() ? parseAmount(a.royalty) : null;
  const holds: string[] = [];
  const notes: string[] = [];
  const actions: string[] = [];

  if (archive && a.scope !== 'Company-wide archive') {
    holds.push('The team-size comparison requires a company-wide archive. Request a separate review for individual collections.');
  }
  if (dataset.id === 'robot hour' && a.format === 'Sensor logs without video') {
    holds.push('The hourly rate covers video demonstrations. Sensor-only logs need a comparison based on their channels, sampling rates and coverage.');
  }
  if (a.grading === 'No grading method') holds.push('Add a repeatable grading method before comparing these problems to graded tasks.');
  if (a.owner === 'A third party or client' || a.owner === 'Not established' || (a.authors && a.authors !== 'Yes, documented')) {
    holds.push('Confirm AI licensing permission with the rights holders before pricing this collection.');
  }
  if (a.sensitive === 'Still present' || a.sensitive === 'Not reviewed') {
    holds.push('Review the material and remove or isolate sensitive content before including it in a valuation.');
  }
  if (a.people === 'Permission missing or unknown' || (a.consent && a.consent !== 'Documented for all speakers')) {
    holds.push('Confirm permission for identifiable people or speakers, or exclude the affected recordings and images.');
  }
  if (a.controls && a.controls !== 'Reviewed with no outstanding restrictions') {
    holds.push('Have a qualified reviewer check restrictions on sharing designs and test results.');
  }
  if (a.secrets && a.secrets !== 'Checked and clear') holds.push('Resolve credential risks across the full code history before sharing any sample.');
  if (count < (market.plural === 'hours' ? 1 / 3600 : 1)) holds.push('The usable share leaves less than one complete item or one second of recording.');

  if (cohort) {
    notes.push('A peak team of ' + number(parseAmount(a.peak)) + ' selects companies with ' + cohort.label +
      ' people. These are estimates for one whole archive, not the general buyer offers in Quick estimate.');
    if (dataset.id === 'engineering') notes.push('The comparison includes the company archive. No separate value is assigned to drawings or test data.');
  } else {
    notes.push((a.duration === 'minutes' ? a.quantity + ' minutes converted to ' : '') +
      quantity.toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' ' + (quantity === 1 ? market.rateUnit : market.plural) +
      ' at ' + share + '% usable' + (included !== count ? ', rounded down to whole units.' : '.') +
      (a.usable?.trim() ? '' : ' No exclusions were entered.'));
  }
  if (market.basis === 'creator payments') notes.push('The comparison is what creators were paid to build comparable work. It is not a resale or licensing price.');
  if (market.basis === 'asking prices') notes.push('These are advertised prices. Buyers may negotiate different rates.');
  if (authorShare !== null && !holds.length) {
    notes.push('At the median, the ' + authorShare + '% author share is ' + usd(count * rates.mid * authorShare / 100) +
      ', leaving ' + usd(count * rates.mid * (100 - authorShare) / 100) + ' before other costs.');
  }
  if (a.terms === 'Exclusive training') actions.push('Price exclusivity separately. Define the term, territory and competing uses you would give up.');
  if (a.terms === 'Evaluation only') actions.push('Agree on a limited evaluation sample, a deletion date and whether any model training is permitted.');
  if (a.role === 'Advisor or researcher' || a.role === 'Employee or contributor') actions.push('Identify the person who can approve a license and review any sample.');
  if (a.status && a.status !== 'Operating') actions.push('Confirm who controls the archive after the change in business status.');
  if (a.years && parseAmount(a.years) < 2) actions.push('Document gaps and capture dates. A short history may not cover a full operating cycle.');
  if (a.linkage) actions.push(a.linkage === 'Yes, across systems'
    ? 'Prepare a redacted example showing one request, its linked work and the final outcome.'
    : 'Map IDs across systems so a reviewer can trace a request through to its outcome.');
  if (a.design) actions.push(a.design === 'Revision IDs link designs to tests'
    ? 'Include one approved revision with its matching test report.' : 'Document which revisions have supporting tests and which are drawings only.');
  if (a.tests) actions.push(a.tests === 'No repeatable tests' ? 'Add a reproducible check for one representative example.' : 'Include a test case and the expected output in the technical brief.');
  if (a.reviews && a.reviews !== 'Peer-reviewed pull requests') actions.push('Separate reviewed changes from direct commits and identify changes linked to tests.');
  if (a.public && a.public !== 'Kept private') actions.push('Separate publicly available material from private additions before negotiating access.');
  if (a.labels) actions.push(a.labels === 'Expert-verified labels' ? 'Document how experts verified labels and include a checked example.' : 'Set aside a small sample for expert labeling and document the error rate.');
  if (a.transcripts) actions.push(a.transcripts === 'Checked and time-aligned' ? 'Include a short, cleared excerpt with matching timestamps.' : 'Check a transcript sample against the recording and document timing errors.');
  if (a.reset && a.reset !== 'Automatic reset') actions.push('Write down the reset steps so another operator can reproduce a trial.');
  if (a.models && a.models !== 'Results recorded by model') actions.push('Save baseline scores by model and test date to demonstrate task difficulty.');
  if (a.sync) actions.push('Document sensor timestamps, units and missing channels alongside a recorded action.');
  if (a.creator && a.creator !== 'Our staff or me') actions.push('Keep contributor agreements with the inventory and record any limits on reuse.');
  if (a.language) actions.push('Break down volume by language so a buyer can check coverage against their project.');
  if (a.topic) actions.push('Choose a representative example of ' + a.topic.toLowerCase() + ' and describe what an AI model could learn from it.');
  actions.push('Confirm the proposed use, access period and payment terms before comparing offers. Share a description first, not raw files.');
  const context = (comparisons[market.unit] ?? []).map(([name, median, sample]) => ({
    name, median, sample, total: count * median,
  }));
  return {
    context,
    rates, count, offer, notes, holds, actions,
    title: cohort ? 'Comparable archive valuation' : market.basis === 'creator payments' ? 'Creator payment comparison' :
      market.basis === 'sales' ? 'Comparable sales' : market.basis === 'offers' ? 'Comparable offers' : 'Comparable asking prices',
    evidence: cohort ? 'Based on reported valuations in the same team-size group.' :
      'Based on ' + market.count + ' published ' + market.basis + '.',
    source: cohort ? 'https://aidata.broker/valuation-findings' : 'https://aidata.broker/rates',
  };
}
