import { FiTool } from 'react-icons/fi';
import { type Market, markets, parseAmount } from './brokerMarkets.ts';

export type AnswerBook = Record<string, string>;
export type Question = {
  id: string;
  short: string;
  title: string;
  help: string;
  options?: string[];
  multi?: boolean;
  optional?: boolean;
  example?: string;
  unit?: string;
  min?: number;
  max?: number;
  decimal?: boolean;
};

function choice(id: string, short: string, title: string, help: string, ...options: string[]): Question {
  return { id, short, title, help, options };
}

function amount(id: string, short: string, title: string, help: string, unit: string, example: string,
  min = 1, max = 1e9): Question {
  return { id, short, title, help, unit, example, min, max };
}

const status = choice('status', 'Company status', 'Is the company still operating?',
  'Use the status of the business that produced the data, even if another company now holds it.',
  'Operating', 'Winding down', 'Closed', 'Acquired or merged');
const company: Question = { id: 'company', short: 'Organization', title: 'What should we call this organization?',
  help: 'A short alias is enough for your report. Leave out confidential names and contact details.',
  example: 'Example: Delta Engineering', optional: true };
const country: Question = { id: 'country', short: 'Location', title: 'Where is the data holder based?',
  help: 'Enter the country or region of the organization or person who can approve a license. No street address needed.',
  example: 'Example: Azerbaijan' };
const sector = { ...choice('sector', 'Industry', 'Which industry best describes the work?',
  'Choose the field a buyer would need to understand to use these records.',
  'Oil and gas', 'Agriculture', 'Water and wastewater', 'Engineering and manufacturing', 'Infrastructure',
  'Software and services', 'Other'), optional: true };
const peak = amount('peak', 'Peak team size', 'How large was the team at its peak?',
  'Count the most people working at the same time, not everyone ever employed. For a company-wide archive this selects the comparison group.',
  'people', '45');
const now = amount('now', 'Current team', 'How many full-time staff work there now?',
  'Include current employees, not former staff or contractors. Enter 0 for a closed company.', 'people', '18', 0);
const years = { ...amount('years', 'Years of records', 'How many years of work do the files cover?',
  'Use the actual retained history. If a ten-year business kept only its last 18 months, enter 1.5.', 'years', '6', 0.01, 500), decimal: true };
const language: Question = { id: 'language', short: 'Languages', title: 'Which languages are present?',
  help: 'List the main languages, with approximate shares if known. For example, English 70%, Arabic 30%.',
  example: 'English, Arabic' };
const size = { ...amount('size', 'Storage volume', 'How large is the collection after export?',
  'Use the size before compression and exclude backups. For 1.5 TB enter approximately 1,500 GB.',
  'GB', '250', 0.001), decimal: true, optional: true };
const systems = { ...choice('systems', 'Record systems', 'Where is the work documented?',
  'Select all sources that can be exported together. Do not enter account details.',
  'Email and calendars', 'Chat or call transcripts', 'Documents and wikis', 'Project tickets', 'CRM and support',
  'Accounting and ERP', 'Source control', 'CAD or design vaults', 'Field sensors and logs', 'Other'),
  optional: true, multi: true };
const linkage = choice('linkage', 'Linked outcomes', 'Can you follow a job from request to outcome?',
  'For example, a work order, an inspection report and a repair record may share a single equipment ID.',
  'Yes, across systems', 'Only within individual systems', 'No shared identifiers', 'Not checked');
const scope = choice('scope', 'Archive scope', 'How much of the company is represented?',
  'The company-size benchmarks cover a business archive. They cannot price a single design library or department.',
  'Company-wide archive', 'One department or collection', 'Not sure yet');
const sensitivity = choice('sensitive', 'Sensitive content', 'Does the material contain restricted information?',
  'Consider faces, names, private conversations, medical or financial information and confidential site details. Do not provide examples here.',
  'None identified after review', 'Removed or masked and checked', 'Still present', 'Not reviewed');
const owner = choice('owner', 'Licensing rights', 'Who controls the rights to license this data for AI?',
  'Consider contributors, clients and the original employer. Having a copy is different from having licensing rights.',
  'I own the rights', 'My organization owns the rights', 'We have written permission', 'A third party or client', 'Not established');
const role = choice('role', 'Your role', 'What is your role in a licensing decision?',
  'This identifies whose approval would be needed before a buyer could receive a sample.',
  'Owner or authorized signer', 'Authorized representative', 'Employee or contributor', 'Advisor or researcher');
const terms = choice('terms', 'License terms', 'What use are you considering?',
  'A training license and a restricted evaluation are different agreements. The report flags terms to confirm separately.',
  'Non-exclusive training', 'Exclusive training', 'Evaluation only', 'Open to proposals');
const offer = { ...amount('offer', 'Buyer’s offer', 'Do you have an offer to compare?',
  'Enter the total in US dollars for the same material, before fees or revenue sharing. Skip this if you have no offer.',
  'USD', '5,000', 0, 1e12), decimal: true, optional: true };
const usable = { ...amount('usable', 'Usable share', 'What percentage is suitable for this license?',
  'Exclude duplicates, missing files and material outside the proposed license. If 8 of every 10 items qualify, enter 80. Skip to compare the full amount.',
  '%', '80', 0, 100), decimal: true, optional: true };
const people = choice('people', 'People depicted', 'Are identifiable people visible?',
  'Include bystanders and workers, even in the background. Consider permission for the intended AI use.',
  'No identifiable people', 'Everyone visible has given permission', 'Permission missing or unknown');
const creator = choice('creator', 'Origin', 'Who originally created the material?',
  'Choose the main source. Mixed collections may need separate permission records for each contributor.',
  'Our staff or me', 'Contractors or commissioned creators', 'External contributors', 'Mixed or unknown sources');
const topic = choice('topic', 'Subject', 'What does the collection cover?',
  'Choose the closest match. The report uses this to identify relevant sample material.',
  'Field operations and equipment', 'Agriculture and the environment', 'Technical or scientific work',
  'Customer or workplace interactions', 'General or mixed subjects');
const labels = choice('labels', 'Annotations', 'How much of the material is labeled?',
  'An annotation describes what happens and where. For example, an inspector may mark a seal defect or a leak.',
  'Expert-verified labels', 'Unverified or machine labels', 'Raw files only');
const publicUse = choice('public', 'Availability', 'Has this material been published?',
  'Include public downloads and open repositories. Publication can affect whether a buyer wants unique access.',
  'Kept private', 'Partly public', 'Fully public');
const tests = choice('tests', 'Test evidence', 'Can results be checked against tests?',
  'Select the strongest repeatable evidence available for a typical item, not just a showcase example.',
  'Automated tests with recorded results', 'Documented manual tests', 'No repeatable tests');
const common = [status, company, country];
const business = [...common, sector, peak, now, years, language, scope, size, systems, linkage];

const paths = {
  'whole company': business,
  engineering: [...business,
    choice('design', 'Design history', 'How are drawings tied to physical tests?',
      'Think of the path from a CAD revision to a simulation, test bench result or field inspection.',
      'Revision IDs link designs to tests', 'Tests exist in separate files', 'Drawings only'),
    choice('controls', 'Design restrictions', 'Have sharing restrictions been reviewed?',
      'Include customer restrictions and export controls. Do not enter specifications or project names.',
      'Reviewed with no outstanding restrictions', 'Restrictions apply', 'Not checked')],
  repository: [...common,
    amount('lines', 'Repository size', 'How many lines are in a typical repository?',
      'Exclude generated code, dependencies and vendored libraries. An approximate median is enough.', 'lines', '25,000'),
    { ...language, short: 'Programming languages', title: 'Which programming languages dominate?',
      help: 'List the main languages, not every dependency.', example: 'Python, TypeScript', optional: true },
    choice('reviews', 'Code reviews', 'How were changes approved?', 'Use the workflow that covers most of the retained history.',
      'Peer-reviewed pull requests', 'A mix of reviews and direct commits', 'Mostly direct commits'),
    tests, linkage,
    choice('vintage', 'Earlier code', 'How much code predates 2023?', 'Use the commit history to estimate how much predates widespread AI coding assistants.',
      'Most of it', 'Some of it', 'None or unknown'),
    publicUse,
    choice('secrets', 'Credential review', 'Has the full repository history been checked for secrets?',
      'Include old commits and configuration files. Never paste a token or password here.',
      'Checked and clear', 'Issues remain', 'Not checked'),
    peak, now, years],
  environment: [choice('replica', 'Simulation type', 'What does each simulation reproduce?',
    'Choose the environment in which an AI agent can take actions.', 'Software workflow', 'Industrial process', 'Physical workspace', 'Other'),
    choice('reset', 'Reproducibility', 'Can a test start from the same state every time?',
      'For example, an operator can restore the original pump conditions after each trial.',
      'Automatic reset', 'Manual setup', 'No reliable reset'), tests, publicUse, country],
  task: [...common, sector, creator,
    choice('grading', 'Grading method', 'How is an answer checked?', 'A useful benchmark has a repeatable way to distinguish a correct result from a plausible one.',
      'Executable test', 'Exact reference answer', 'Expert scoring rubric', 'No grading method'),
    choice('container', 'Execution', 'Can tasks run in isolation?', 'Consider whether another team can reproduce the task in a clean environment.',
      'Packaged runtime or container', 'Setup instructions only', 'No runtime needed', 'Not yet reproducible'),
    choice('models', 'Baseline results', 'Have models attempted these tasks?', 'A baseline can show where current models fail.',
      'Results recorded by model', 'Tested without saved results', 'Not tested'), publicUse],
  'video hour': [choice('format', 'Footage type', 'What kind of footage do you have?',
    'Select the main camera source.', 'Drone or aerial surveys', 'Fixed site cameras', 'First-person or handheld', 'Produced video', 'Mixed sources'),
    people, topic, labels, creator, country],
  'audio hour': [choice('format', 'Recording type', 'What kind of speech is recorded?',
    'Choose the most common setting.', 'Two-way calls', 'Meetings and interviews', 'Narration and lectures', 'Field recordings'),
    language, choice('consent', 'Speaker consent', 'Have speakers agreed to the proposed AI use?',
      'Permission to record may differ from permission to reuse voices. Check the scope for all speakers.',
      'Documented for all speakers', 'Partial or limited permission', 'No or unknown permission'),
    choice('transcripts', 'Transcripts', 'Are transcripts aligned to the audio?', 'Timestamps connect each passage to the original recording.',
      'Checked and time-aligned', 'Unverified or untimed', 'No transcripts'), topic, creator, country],
  image: [choice('format', 'Image type', 'Which images make up most of the collection?',
    'Choose the dominant capture method. Price comparisons cover general images, not a specialist quote.',
    'Site or inspection photographs', 'Aerial or satellite images', 'Thermal or specialist scans', 'General photography'),
    people, topic, labels, creator, country],
  word: [choice('format', 'Writing type', 'What kind of text is included?', 'Use the main genre rather than the file extension.',
    'Technical manuals and specifications', 'Books or articles', 'Internal reports', 'Research or reference material'),
    language, publicUse,
    choice('authors', 'Author permissions', 'Can you license the work without further author approval?',
      'Consider individual contributors and any earlier publishing agreements.', 'Yes, documented', 'Additional permission needed', 'Uncertain'),
    { ...amount('royalty', 'Author share', 'What percentage of revenue goes to authors?',
      'Enter the combined share. For a 70/30 split in favor of the publisher, enter 30. Skip if unknown.', '%', '30', 0, 100), decimal: true, optional: true },
    topic, creator, country],
  'robot hour': [choice('format', 'Capture method', 'How was the activity recorded?',
    'The hourly comparison covers physical demonstrations on video. Sensor-only collections need a separate assessment.',
    'First-person video', 'Teleoperation with video', 'Video and synchronized sensors', 'Sensor logs without video'),
    choice('sync', 'Action tracking', 'Can actions be matched to outcomes?', 'For example, is the gripper position synchronized with the pick result?',
      'Time-aligned action tracks', 'Manually marked events', 'No alignment'), people, country],
} satisfies Record<Market['unit'] | 'engineering', Question[]>;

export type Category = keyof typeof paths;
function category(id: Category, name: string, description: string) {
  const market = markets.find(m => m.unit === (id === 'engineering' ? 'whole company' : id))!;
  const archive = market.unit === 'whole company';
  const duration = market.plural === 'hours';
  const quantity = { ...amount('quantity', duration ? 'Runtime' : 'Quantity', market.label, market.hint,
    market.plural, market.quantity.toLocaleString('en-US'), duration ? 1 / 3600 : 1), decimal: duration };
  const questions: Question[] = [
    ...(!archive ? [quantity] : []), ...paths[id], ...(!archive ? [usable] : []),
    sensitivity, owner, role, terms, offer,
  ];
  return { id, name, description, icon: id === 'engineering' ? FiTool : market.icon, market, questions };
}

export const categories = [
  category('whole company', 'Company records', 'Email, tickets, project files and business records'),
  category('engineering', 'Engineering designs', 'CAD, drawings, simulations and test results'),
  category('repository', 'Source code', 'Repositories, reviews, tests and commit history'),
  category('environment', 'Simulations', 'Interactive replicas of tools and workplaces'),
  category('task', 'Graded tasks', 'Problems with verifiable answers or scoring rules'),
  category('video hour', 'Video footage', 'Drone flights, inspections and site recordings'),
  category('audio hour', 'Audio and speech', 'Calls, interviews and recorded conversations'),
  category('image', 'Images', 'Photographs, scans and specialist imagery'),
  category('word', 'Text archives', 'Manuals, publications and technical reports'),
  category('robot hour', 'Robotics and sensors', 'Physical demonstrations and machine logs'),
];
export type Dataset = typeof categories[number];

export function validate(q: Question, answers: AnswerBook) {
  const raw = answers[q.id]?.trim();
  if (!raw) return q.optional ? '' : q.options ? 'Choose an answer to continue.' : 'Enter a value to continue.';
  if (!q.unit) return '';
  const n = parseAmount(raw);
  const minutes = q.unit === 'hours' && answers.duration === 'minutes';
  const value = minutes ? n / 60 : n;
  if (value < q.min! || value > q.max! || !Number.isFinite(value) || (!q.decimal && !Number.isInteger(value))) {
    if (q.unit === 'hours') return 'Enter a duration of at least one second and no more than one billion hours.';
    return 'Enter a ' + (q.decimal ? 'number' : 'whole number') + ' from ' + q.min + ' to ' + q.max?.toLocaleString('en-US') + '.';
  }
  if (q.id === 'now' && n > parseAmount(answers.peak)) return 'Current staff cannot exceed the peak team size. Check both figures.';
  if (q.id === 'now' && answers.status === 'Closed' && n !== 0) return 'Enter 0 for a closed business or change the company status.';
  return '';
}
