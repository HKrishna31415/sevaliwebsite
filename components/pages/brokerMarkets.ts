import { FiCode, FiFileText, FiImage, FiMic, FiVideo } from 'react-icons/fi';

export const root = '/ai-data-brokering';

// Public holder offers, except audio (completed sales). USD quartiles, 22 Dec 2026.
export const markets = [
  {
    name: 'Images', icon: FiImage, unit: 'image', rateUnit: 'image', plural: 'images',
    label: 'How many unique images?', quantity: 10000,
    hint: 'Count original photos or scans once. For example, 500 inspection photos with two copies each still count as 500 images.',
    low: .13, mid: .47, high: 1.5, count: 9,
  },
  {
    name: 'Video', icon: FiVideo, unit: 'video hour', rateUnit: 'hour', plural: 'hours',
    label: 'Total length of footage', quantity: 100,
    hint: 'Add the runtime of all distinct clips. For example, 12 drone flights of 15 minutes each total 180 minutes, or 3 hours.',
    low: 60, mid: 95, high: 134, count: 13,
  },
  {
    name: 'Records', icon: FiFileText, unit: 'whole company', rateUnit: 'archive', plural: 'archives',
    label: 'How many complete company archives?', quantity: 1,
    hint: 'Count one archive per company, not individual files. A single firm’s complete records count as 1, even with thousands of documents. Partial archives are not comparable.',
    low: 131000, mid: 300000, high: 548000, count: 110,
  },
  {
    name: 'Code', icon: FiCode, unit: 'repository', rateUnit: 'repository', plural: 'repositories',
    label: 'How many distinct code repositories?', quantity: 5,
    hint: 'Count independent repositories, not files, branches or mirrors. One app with separate frontend and backend repositories counts as 2.',
    low: 1478, mid: 2121, high: 18000, count: 11,
  },
  {
    name: 'Speech', icon: FiMic, unit: 'audio hour', rateUnit: 'hour', plural: 'hours',
    label: 'Total length of speech recordings', quantity: 50,
    hint: 'Add the runtime of unique recordings, not the time per speaker. A 30-minute interview with two speakers counts as 30 minutes.',
    low: 45, mid: 73, high: 1523, count: 10, sales: true,
  },
];

export type Market = typeof markets[number];
export const marketLink = (market: Market) => root + '?unit=' + encodeURIComponent(market.unit);
export const number = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 15 }).format;
export const usd = (amount: number) =>
  amount > 0 && amount < .005 ? '<$0.01' : '$' + new Intl.NumberFormat('en-US', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2,
  }).format(amount);

// Accept grouped US numbers without silently converting a malformed decimal into thousands.
export function parseAmount(raw: string) {
  const input = raw.trim();
  if (!/^(?:(?:\d{1,3}(?:,\d{3})+|\d+)\.?\d*|\.\d+)$/.test(input)) return NaN;
  return Number(input.replaceAll(',', ''));
}
