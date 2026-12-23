import assert from 'node:assert/strict';
import test from 'node:test';
import { usd } from '../components/pages/brokerMarkets.ts';
import { categories, validate, type Category } from '../components/pages/valuationQuestions.ts';
import { valuationReport } from '../components/pages/valuationReport.ts';

const dataset = (id: Category) => categories.find(d => d.id === id)!;
const company = { scope: 'Company-wide archive', peak: '45', sensitive: 'None identified after review' };

test('every interview has unique answer keys and requires licensing checks', () => {
  assert.equal(categories.length, 10);
  for (const { questions } of categories) {
    assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
    for (const id of ['sensitive', 'owner', 'role', 'terms']) {
      assert.ok(validate(questions.find(q => q.id === id)!, {}));
    }
    for (const q of questions.filter(q => q.optional)) assert.equal(validate(q, {}), '');
  }
});

test('peak workforce selects one valuation cohort, not a per-employee rate', () => {
  for (const [peak, expected] of [[1, 14000], [9, 14000], [10, 37000], [49, 37000], [50, 150000], [199, 150000], [200, 230000]]) {
    const r = valuationReport(dataset('whole company'), { ...company, peak: String(peak) });
    assert.equal(r.rates.mid, expected);
    assert.equal(r.count, 1);
  }
});

test('a partial archive, missing consent or other restrictions hold the estimate', () => {
  const held = (id: Category, input: Record<string, string>) =>
    assert.ok(valuationReport(dataset(id), { ...company, quantity: '500', ...input }).holds.length, id);
  held('engineering', { scope: 'One department or collection' });
  held('engineering', { controls: 'Not checked' });
  held('audio hour', { consent: 'Partial or limited permission' });
  held('image', { people: 'Permission missing or unknown' });
  held('whole company', { owner: 'Not established' });
  held('robot hour', { format: 'Sensor logs without video' });
  held('repository', { secrets: 'Issues remain' });
  held('task', { grading: 'No grading method' });
  held('video hour', { sensitive: 'Not reviewed' });
  held('word', { authors: 'Additional permission needed' });
});

test('minutes, fractional coverage, author splits and sub-cent rates', () => {
  const video = valuationReport(dataset('video hour'), { quantity: '150', duration: 'minutes', usable: '80' });
  assert.equal(video.count, 2);
  assert.equal(valuationReport(dataset('image'), { quantity: '101', usable: '50' }).count, 50);
  const text = valuationReport(dataset('word'), { quantity: '1,000,000', royalty: '30' });
  assert.equal(usd(text.rates.mid), '$0.0011');
  assert.match(text.notes.join(' '), /\$330.*\$770/);
  assert.equal(usd(8.88 * 1600), '$14,208');
});

test('offer and sale comparisons stay separate and use the same usable quantity', () => {
  const images = valuationReport(dataset('image'), { quantity: '2,000', usable: '80' });
  assert.equal(images.count * images.rates.mid, 752);
  assert.equal(usd(images.context[0].median), '$0.014');
  assert.equal(usd(images.context[0].total), '$22.40');
});

test('rejects malformed quantities and inconsistent staffing, including after editing earlier answers', () => {
  const q = dataset('image').questions[0];
  for (const quantity of ['', '0', '-1', '2.5', '1,00', '1e3']) assert.ok(validate(q, { quantity }));
  assert.equal(validate(q, { quantity: '1,000' }), '');
  const staff = dataset('whole company').questions.find(field => field.id === 'now')!;
  assert.ok(validate(staff, { now: '10', peak: '9' }));
  assert.ok(validate(staff, { now: '5', peak: '10', status: 'Closed' }));
  assert.equal(validate(staff, { now: '0', peak: '10', status: 'Closed' }), '');
});
