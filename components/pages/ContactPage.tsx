import React, { useState } from 'react';
import PageHero from '../PageHero';
import WhatsAppLink from '../WhatsAppLink';
import { contactInfo, solutionGroups } from '../../data/siteContent';

const ContactPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = Array.from(data, ([key,value]) => key + ': ' + value).join('\n');
    window.location.href = 'mailto:' + contactInfo.email + '?subject=Site%20consultation&body=' + encodeURIComponent(body);
    setSubmitted(true);
  };

  return (
  <div className="sevali-page">
    <PageHero title="Discuss your site" subtitle="Tell us where you operate and what you need to improve."
    />

    <section className="sevali-section">
      <div className="sevali-container grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <aside className="space-y-6">
          <div className="sevali-card p-6">
            <h2 className="text-2xl font-extrabold text-gray-950">Direct contact</h2>
            <dl className="mt-6 space-y-5">
              <div>
                <dt className="text-sm font-bold text-gray-500">Office</dt>
                <dd className="mt-1">
                  <a href={`tel:${contactInfo.office.replace(/\s/g, '')}`} className="font-extrabold text-gray-950">
                    {contactInfo.office}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-gray-500">Mobile</dt>
                <dd className="mt-1">
                  <a href={`tel:${contactInfo.mobile.replace(/\s/g, '')}`} className="font-extrabold text-gray-950">
                    {contactInfo.mobile}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-gray-500">Email</dt>
                <dd className="mt-1">
                  <a href={`mailto:${contactInfo.email}`} className="font-extrabold text-gray-950">
                    {contactInfo.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-gray-500">Address</dt>
                <dd className="mt-1 font-extrabold text-gray-950">{contactInfo.address}</dd>
              </div>
            </dl>
            <div className="mt-5 border-t pt-3"><WhatsAppLink/></div>
          </div>
          <div className="rounded-xl bg-[#111827] p-6 text-white">
            <p className="font-extrabold text-amber-300">What to prepare</p>
            <p className="mt-3 leading-7 text-white/72">
              Site location, sector, operating conditions, known environmental or efficiency concerns, existing tanks or water systems, photos, and any compliance deadlines.
            </p>
          </div>
        </aside>

        <form className="sevali-card p-6 md:p-8" onSubmit={handleSubmit}>
          {submitted && (
            <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4" role="status" aria-live="polite">
              <p className="font-extrabold text-emerald-950">Send the draft in your email app.</p>
              <p className="mt-1 text-sm leading-6 text-emerald-900">
                If no draft opens, email{' '}
                <a href={`mailto:${contactInfo.email}`} className="font-extrabold underline underline-offset-4">
                  {contactInfo.email}
                </a>{' '}
                or call {contactInfo.mobile}.
              </p>
            </div>
          )}
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="name" className="block text-sm font-extrabold text-gray-900">
                Name
              </label>
              <input id="name" name="name" type="text" required className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-amber-500" />
            </div>
            <div>
              <label htmlFor="company" className="block text-sm font-extrabold text-gray-900">
                Company
              </label>
              <input id="company" name="company" type="text" className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-amber-500" />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-extrabold text-gray-900">
                Email
              </label>
              <input id="email" name="email" type="email" required className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-amber-500" />
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-extrabold text-gray-900">
                Phone
              </label>
              <input id="phone" name="phone" type="tel" className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-amber-500" />
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="interest" className="block text-sm font-extrabold text-gray-900">
              Solution interest
            </label>
            <div className="select-wrap"><select id="interest" name="interest" className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-amber-500">
              <option>Not sure yet - assess my site</option>
              {solutionGroups.map((solution) => (
                <option key={solution.slug}>{solution.title}</option>
              ))}
              <option>Carbon management consulting</option>
              <option>AI data brokering</option>
            </select></div>
          </div>

          <div className="mt-5">
            <label htmlFor="message" className="block text-sm font-extrabold text-gray-900">
              Site challenge
            </label>
            <textarea
              id="message"
              name="message"
              rows={6}
              required
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-amber-500"
              placeholder="Tell us about the sector, site condition, soil or water concerns, odor, sludge, corrosion, vapor loss, fuel use, safety needs, or compliance goals."
            />
          </div>

          <button type="submit" className="sevali-button sevali-button-primary mt-6 w-full">
            Open email draft
          </button>
          <p className="mt-4 text-center text-sm text-gray-500">
            You can review your request before sending it in your email app.
          </p>
        </form>
      </div>
    </section>
  </div>
  );
};

export default ContactPage;
