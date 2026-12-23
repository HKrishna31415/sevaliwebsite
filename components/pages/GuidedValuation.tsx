import React, { useLayoutEffect, useRef, useState } from 'react';
import { FiBarChart2, FiCheck, FiChevronLeft, FiChevronRight, FiClipboard, FiDownload, FiLock, FiRotateCcw, FiShield } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { number, parseAmount, root, usd } from './brokerMarkets';
import { Estimate } from './DataEstimate';
import { AnswerBook, categories, Category, Dataset, Question, validate } from './valuationQuestions';
import { valuationReport } from './valuationReport';

type Draft = { step: number; answers: AnswerBook };

export function useValuation() {
  const [selected, select] = useState<Category | null>(null);
  const [drafts, setDrafts] = useState<Partial<Record<Category, Draft>>>({});
  const dataset = categories.find(item => item.id === selected);
  const draft = (selected && drafts[selected]) ?? { step: 0, answers: {} };
  function update(changes: Partial<Draft>) {
    if (!selected) return;
    setDrafts(all => ({ ...all, [selected]: { ...draft, ...changes } }));
  }
  return { dataset, select, drafts, ...draft, update };
}

type State = ReturnType<typeof useValuation>;

function CategoryPicker({ state, choose }: { state: State; choose: (id: Category) => void }) {
  return <div className="dv-layout">
    <section>
      <h2 tabIndex={-1}>What kind of data do you have?</h2>
      <p>Choose one collection to assess.</p>
      <div className="dv-categories">
        {categories.map(({ id, icon: Icon, name, description }) =>
          <button key={id} type="button" onClick={() => choose(id)}>
            <Icon aria-hidden="true"/>
            <span><strong>{name}</strong>{description}
              {Object.keys(state.drafts[id]?.answers ?? {}).length > 0 && <small>Resume assessment</small>}
            </span>
            <FiChevronRight aria-hidden="true"/>
          </button>)}
      </div>
    </section>
    <aside className="dv-intro">
      <h2>Your valuation</h2>
      <div><FiClipboard/><span><strong>Describe the collection</strong>Size, coverage and quality, with questions specific to your data.</span></div>
      <div><FiShield/><span><strong>Check licensing readiness</strong>Identify gaps in ownership, permissions and privacy.</span></div>
      <div><FiBarChart2/><span><strong>Compare market prices</strong>See a range in USD where comparable figures exist and check a buyer’s offer.</span></div>
      <div><FiLock/>No upload or email required.</div>
    </aside>
  </div>;
}

function displayAnswer(q: Question, answers: AnswerBook) {
  const raw = answers[q.id]?.trim();
  if (!raw) return q.optional ? 'Optional' : 'Not answered';
  if (validate(q, answers)) return 'Check answer';
  if (!q.unit) return q.multi ? raw.split('|').join(', ') : raw;
  const suffix = q.unit === 'hours' ? answers.duration || 'hours' : q.unit;
  return number(parseAmount(raw)) + ' ' + suffix;
}

function Field({ q, answers, change, error, blur }: {
  q: Question; answers: AnswerBook; change: (patch: AnswerBook) => void; error: string; blur: () => void;
}) {
  const value = answers[q.id] ?? '';
  const selected = value ? value.split('|') : [];
  const duration = q.unit === 'hours';
  if (q.options) return <fieldset className="dv-choices" aria-describedby="dv-help dv-error" aria-invalid={!!error}>
    <legend className="sr-only">{q.title}</legend>
    {q.options.map(item => <label key={item}>
      <input type={q.multi ? 'checkbox' : 'radio'} name={q.id} value={item}
        checked={selected.includes(item)} onChange={e => {
          const values = e.target.checked ? [...selected, item] : selected.filter(v => v !== item);
          change({ [q.id]: q.multi ? values.join('|') : item });
        }}/>
      {item}
    </label>)}
  </fieldset>;
  return <div className="db-entry">
    <input id="dv-input" name={q.id} aria-labelledby="dv-title" aria-invalid={!!error} aria-describedby="dv-help dv-error"
      inputMode={q.unit ? q.decimal ? 'decimal' : 'numeric' : 'text'} autoComplete="off" maxLength={q.unit ? 24 : 100}
      value={value} onChange={e => change({ [q.id]: e.target.value })} onBlur={blur}
      placeholder={q.unit ? 'e.g. ' + q.example : q.example}/>
    {duration ? <select value={answers.duration || 'hours'} aria-label="Duration unit" onChange={e => {
      const minutes = e.target.value === 'minutes';
      const n = parseAmount(value);
      change({ duration: e.target.value, [q.id]: Number.isFinite(n) ? number(minutes ? n * 60 : n / 60) : value });
    }}><option value="hours">Hours</option><option value="minutes">Minutes</option></select> :
      q.unit && <span>{q.unit}</span>}
  </div>;
}

function Report({ dataset, answers }: { dataset: Dataset; answers: AnswerBook }) {
  const { rates, count, offer, title, evidence, source, notes, holds, actions, context } = valuationReport(dataset, answers);
  const report = useRef<HTMLElement>(null);
  function download() {
    const lines = dataset.questions.filter(q => answers[q.id]?.trim()).map(q => q.short + ': ' + displayAnswer(q, answers));
    const text = ['Sevali Energy | ' + dataset.name, report.current.innerText,
      holds.length ? '' : 'Benchmark source: ' + source, context.length && !holds.length ? 'Market rates: https://aidata.broker/rates' : '',
      'Your answers', ...lines].filter(Boolean).join('\n\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sevali-data-valuation.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <>
  <section className="dv-report" ref={report}>
    <h2 tabIndex={-1}>{answers.company?.trim() || dataset.name}: valuation report</h2>
    {holds.length ? <section className="dv-hold">
      <h3>Review needed before pricing</h3>
      {holds.map(note => <p key={note}>{note}</p>)}
      <Link to={root + '/rights'}>Review sharing permissions</Link>
    </section> : <>
      <div className="db-result">
        <Estimate market={rates} count={count} offer={offer} title={title} evidence={evidence} source={source}/>
      </div>
      <h3>How your answers affect the estimate</h3>
      {notes.map(note => <p key={note}>{note}</p>)}
      <p>Other answers guide the review, not the price. No premium for exclusivity or quality is assumed.</p>
      {!!context.length && <>
        <h3>Other prices for the same volume</h3>
        <p>These <a href="https://aidata.broker/rates" target="_blank" rel="noopener noreferrer">market rates</a> cover different transactions and collections. They do not change your estimate.</p>
        <table>
          <thead><tr><th>Evidence</th><th>Median per {rates.rateUnit}</th>{count !== 1 && <th>For your volume</th>}</tr></thead>
          <tbody>{context.map(row => <tr key={row.name}>
            <th scope="row">{row.name} ({row.sample})</th><td>{usd(row.median)}</td>{count !== 1 && <td>{usd(row.total)}</td>}
          </tr>)}</tbody>
        </table>
      </>}
    </>}
    <h3>What to prepare next</h3>
    <ul>{actions.map(action => <li key={action}>{action}</li>)}</ul>
  </section>
  <button type="button" className="cta dv-download" onClick={download}><FiDownload aria-hidden="true"/>Download report</button>
  </>;
}

export default function GuidedValuation({ state }: { state: State }) {
  const { dataset, step, answers, update, select } = state;
  const [touched, setTouched] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [resetting, setResetting] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useLayoutEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    panel.current?.querySelector('h2')?.focus({ preventScroll: true });
    const active = panel.current?.querySelector<HTMLElement>('[aria-current="step"]');
    const list = active?.closest('ol');
    if (active && list) {
      const offset = active.getBoundingClientRect().top - list.getBoundingClientRect().top;
      if (offset < 0 || offset + active.offsetHeight > list.clientHeight) list.scrollTop += offset - list.clientHeight / 2;
    }
    if (panel.current && (panel.current.getBoundingClientRect().top < 80 || window.innerWidth <= 850)) {
      panel.current.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [step, dataset, expanded]);
  if (!dataset) return <div ref={panel} className="dv-panel">
    <CategoryPicker state={state} choose={id => { moved.current = true; select(id); }}/>
  </div>;

  const { questions } = dataset;
  const current = questions[step];
  const error = current && touched ? validate(current, answers) : '';
  const required = questions.filter(q => !q.optional);
  const done = required.filter(q => !validate(q, answers)).length;
  const invalid = questions.findIndex(q => validate(q, answers));
  const ready = invalid === -1;
  function go(next: number) {
    moved.current = next !== step || expanded;
    setTouched(false);
    setResetting(false);
    setExpanded(false);
    if (next < 0) select(null);
    else update({ step: next });
  }
  function advance(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (validate(current, answers)) {
      setTouched(true);
      event.currentTarget.querySelector('input')?.focus();
      return;
    }
    if (step === questions.length - 1 && !ready) {
      go(invalid);
      setTouched(true);
    } else go(step + 1);
  }

  return <div ref={panel} className="dv-panel dv-layout">
    <div className="dv-main">
      <div className="dv-topline">
        <button type="button" onClick={() => go(-1)}><FiChevronLeft/>{dataset.name}</button>
        <button type="button" className="dv-toggle" aria-expanded={expanded}
          aria-controls="dv-answers" onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Close' : 'Answers'} ({done}/{required.length})
        </button>
      </div>
      {current ? <form key={current.id} className="dv-question" noValidate onSubmit={advance}>
        <p className="dv-count">Question {step + 1} of {questions.length}{current.optional && ' (optional)'}</p>
        <h2 id="dv-title" tabIndex={-1}>{current.title}</h2>
        <p id="dv-help">{current.help}</p>
        <Field q={current} answers={answers} error={error} blur={() => setTouched(true)}
          change={patch => update({ answers: { ...answers, ...patch } })}/>
        <div id="dv-error" role="alert">{error}</div>
        <div className="dv-actions">
          <button type="button" onClick={() => go(step - 1)}>Back</button>
          <button className="cta" type="submit">
            {step === questions.length - 1 ? ready ? 'View report' : 'Finish answers' :
              current.optional && !answers[current.id]?.trim() ? 'Skip' : 'Continue'}
          </button>
        </div>
        {ready && step < questions.length - 1 &&
          <button className="dv-review" type="button" onClick={() => go(questions.length)}>View report</button>}
      </form> : <Report dataset={dataset} answers={answers}/>}
    </div>
    <aside id="dv-answers" className={'dv-answers' + (expanded ? ' dv-open' : '')}>
      <div className="dv-progress">
        <h3>Your answers</h3><span>{done} of {required.length} required</span>
        <progress value={done} max={required.length} aria-label="Required answers complete"/>
      </div>
      <ol>
        {questions.map((q, i) => {
          const complete = answers[q.id]?.trim() && !validate(q, answers);
          return <li key={q.id}><button type="button" aria-current={step === i ? 'step' : undefined}
            onClick={() => go(i)}>
            <span>{complete ? <FiCheck aria-label="Answered"/> : i + 1}</span>
            <span>{q.short}<small>{displayAnswer(q, answers)}</small></span>
          </button></li>;
        })}
      </ol>
      {resetting ? <div className="dv-reset">
        <p>Clear all answers for {dataset.name.toLowerCase()}?</p>
        <button onClick={() => setResetting(false)}>Cancel</button>
        <button onClick={() => { update({ step: 0, answers: {} }); go(-1); }}>Clear answers</button>
      </div> : <button className="dv-clear" onClick={() => setResetting(true)}><FiRotateCcw/>Start over</button>}
    </aside>
  </div>;
}
