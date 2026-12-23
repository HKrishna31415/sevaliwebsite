import { FiBookOpen, FiBox, FiCheckSquare, FiCode, FiCpu, FiFileText, FiImage, FiMic, FiVideo } from 'react-icons/fi';

export const root = '/ai-data-brokering';

// AIData.Broker /rates, 22 Dec 2026. Keep the evidence type with each USD series.
export const markets = [
  {
    name: 'Images', icon: FiImage, unit: 'image', rateUnit: 'image', plural: 'images',
    label: 'How many unique images?', quantity: 10000,
    hint: 'Count original photos or scans once. For example, 500 inspection photos with two copies each still count as 500 images.',
    low: .13, mid: .47, high: 1.5, count: 9, basis: 'offers',
  },
  {
    name: 'Video', icon: FiVideo, unit: 'video hour', rateUnit: 'hour', plural: 'hours',
    label: 'Total length of footage', quantity: 100,
    hint: 'Add the runtime of all distinct clips. For example, 12 drone flights of 15 minutes each total 180 minutes, or 3 hours.',
    low: 60, mid: 95, high: 134, count: 13, basis: 'offers',
  },
  {
    name: 'Records', icon: FiFileText, unit: 'whole company', rateUnit: 'archive', plural: 'archives',
    label: 'How many complete company archives?', quantity: 1,
    hint: 'Count one archive per company, not individual files. A single firm’s complete records count as 1, even with thousands of documents. Partial archives are not comparable.',
    low: 131000, mid: 300000, high: 548000, count: 110, basis: 'offers',
  },
  {
    name: 'Code', icon: FiCode, unit: 'repository', rateUnit: 'repository', plural: 'repositories',
    label: 'How many distinct code repositories?', quantity: 5,
    hint: 'Count independent repositories, not files, branches or mirrors. One app with separate frontend and backend repositories counts as 2.',
    low: 1478, mid: 2121, high: 18000, count: 11, basis: 'offers',
  },
  {
    name: 'Speech', icon: FiMic, unit: 'audio hour', rateUnit: 'hour', plural: 'hours',
    label: 'Total length of speech recordings', quantity: 50,
    hint: 'Add the runtime of unique recordings, not the time per speaker. A 30-minute interview with two speakers counts as 30 minutes.',
    low: 45, mid: 73, high: 1523, count: 10, basis: 'sales',
  },
  {
    name: 'Text', icon: FiBookOpen, unit: 'word', rateUnit: 'word', plural: 'words',
    label: 'How many original words?', quantity: 1000000,
    hint: 'Add the word counts of distinct works. For example, 200 manuals of 5,000 words each total 1,000,000 words. Omit repeated templates.',
    low: .00031, mid: .0011, high: .0022, count: 10, basis: 'asking prices',
  },
  {
    name: 'Tasks', icon: FiCheckSquare, unit: 'task', rateUnit: 'task', plural: 'tasks',
    label: 'How many graded tasks?', quantity: 100,
    hint: 'Count problems with a checkable solution. Three runs of one test are still one task. These rates reflect payments to task creators.',
    low: 110, mid: 255, high: 300, count: 19, basis: 'creator payments',
  },
  {
    name: 'Simulations', icon: FiBox, unit: 'environment', rateUnit: 'environment', plural: 'environments',
    label: 'How many runnable environments?', quantity: 3,
    hint: 'Count independent replicas, not scenarios. A single dispatch simulator with 50 routes counts as one environment. Rates reflect payments to builders.',
    low: 512, mid: 1200, high: 2000, count: 23, basis: 'creator payments',
  },
  {
    name: 'Robotics', icon: FiCpu, unit: 'robot hour', rateUnit: 'hour', plural: 'hours',
    label: 'How much physical activity was filmed?', quantity: 80,
    hint: 'Count the runtime of distinct demonstrations, not camera angles. This comparison covers recorded video, not standalone sensor logs.',
    low: 4.48, mid: 8.88, high: 25, count: 16, basis: 'asking prices',
  },
] as const;

export type Market = typeof markets[number];
export const marketLink = (market: Market) => root + '/quick?unit=' + encodeURIComponent(market.unit);
export const number = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 15 }).format;
export const usd = (amount: number) =>
  amount > 0 && amount < .00001 ? '<$0.00001' : '$' + new Intl.NumberFormat('en-US', {
    minimumFractionDigits: Number.isInteger(Math.round(amount * 100) / 100) ? 0 : 2,
    maximumFractionDigits: amount < .1 ? 5 : 2,
  }).format(amount);

// Accept grouped US numbers without silently converting a malformed decimal into thousands.
export function parseAmount(raw: string) {
  const input = raw.trim();
  if (!/^(?:(?:\d{1,3}(?:,\d{3})+|\d+)\.?\d*|\.\d+)$/.test(input)) return NaN;
  return Number(input.replaceAll(',', ''));
}
