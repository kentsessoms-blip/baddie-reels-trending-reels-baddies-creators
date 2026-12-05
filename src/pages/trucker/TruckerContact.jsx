import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, LifeBuoy, MessageCircle, Truck } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useSeoMeta } from '@/hooks/useSeoMeta';
import { base44 } from '@/api/base44Client';
import TruckerHeader from '@/components/trucker/TruckerHeader';
import TruckerFooter from '@/components/trucker/TruckerFooter';
import { truckerBrandName, truckerCanonical, truckerHomePath } from '@/lib/truckerHost';
import '@/components/trucker/trucker.css';

const DESCRIPTION =
  'Contact BaddieTrucker: questions about the community, hiring and job listings, profile help, or partnerships. Send a message and the team will reply.';

const TOPICS = [
  'General question',
  'Hiring or listing a job',
  'Profile or account help',
  'Partnerships and press',
  'Report a problem',
];

// Site-level contact submissions are stored against this key so the team can
// tell them apart from messages sent to an individual member's profile.
const SITE_KEY = 'baddietrucker-site';

const EMPTY = { name: '', email: '', topic: TOPICS[0], message: '' };

// The contact page: a short form that persists to the team's contact inbox, the
// guidance on what to include, and the faster routes for account problems.
export default function TruckerContact() {
  const { user } = useAuth();
  const brand = truckerBrandName();
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  useSeoMeta({
    title: `Contact ${brand}`,
    description: DESCRIPTION,
    canonicalUrl: truckerCanonical('/trucker/contact'),
    siteName: brand,
  });

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Add your name, email and a short message so the team can reply.');
      return;
    }
    setError('');
    setSending(true);
    try {
      await base44.entities.ContactLead.create({
        profile_id: SITE_KEY,
        owner_id: SITE_KEY,
        name: form.name.trim(),
        email: form.email.trim(),
        interest: form.topic,
        message: form.message.trim(),
        source: 'contact_form',
        request_type: 'contact',
      });
      setSent(true);
      setForm(EMPTY);
    } catch (submitError) {
      setError('That message did not send. Please try again in a moment.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="btr-page">
      <TruckerHeader user={user} homePath={truckerHomePath()} isPlural={brand === 'BaddieTruckers'} />

      <main>
        <section className="btr-page-hero">
          <div className="btr-container">
            <Link className="btr-crumb" to={truckerHomePath()}>← {brand} home</Link>
            <p className="btr-kicker">CONTACT</p>
            <h1>Talk to <em>the team.</em></h1>
            <p>
              Questions about the community, an opening you want listed, or something on your profile that
              isn't behaving? Send a message and it reaches the people who run {brand}.
            </p>
          </div>
        </section>

        <section className="btr-section" aria-labelledby="trucker-contact-form">
          <div className="btr-container">
            <h2 id="trucker-contact-form" className="btr-visually-hidden">Send a message</h2>
            <div className="btr-contact-layout">
              {sent ? (
                <div className="btr-form-done" role="status">
                  <CheckCircle2 size={26} aria-hidden="true" />
                  <h3>Message sent</h3>
                  <p>
                    Thank you. Your message is with the {brand} team, and a reply goes to the email address you
                    gave us. Nothing else is needed from you.
                  </p>
                  <button type="button" className="btr-button" onClick={() => setSent(false)}>
                    Send another message
                  </button>
                </div>
              ) : (
                <form className="btr-form" onSubmit={onSubmit} noValidate>
                  <div className="btr-form-row">
                    <div className="btr-field">
                      <label htmlFor="trucker-contact-name">Your name</label>
                      <input
                        id="trucker-contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={form.name}
                        onChange={update('name')}
                        maxLength={80}
                        required
                      />
                    </div>
                    <div className="btr-field">
                      <label htmlFor="trucker-contact-email">Email</label>
                      <input
                        id="trucker-contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={update('email')}
                        maxLength={120}
                        required
                      />
                    </div>
                  </div>

                  <div className="btr-field">
                    <label htmlFor="trucker-contact-topic">What is it about?</label>
                    <select id="trucker-contact-topic" value={form.topic} onChange={update('topic')}>
                      {TOPICS.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
                    </select>
                  </div>

                  <div className="btr-field">
                    <label htmlFor="trucker-contact-message">Message</label>
                    <textarea
                      id="trucker-contact-message"
                      name="message"
                      value={form.message}
                      onChange={update('message')}
                      maxLength={1000}
                      placeholder="Tell us what you need. If it is about a job or a profile, include the company or handle."
                      required
                    />
                  </div>

                  {error && <p className="btr-form-error" role="alert">{error}</p>}

                  <button type="submit" className="btr-button btr-button-pink" disabled={sending}>
                    <Truck size={18} aria-hidden="true" />
                    {sending ? 'Sending…' : 'Send message'}
                  </button>
                  <p className="btr-form-note">
                    We use your name and email only to reply to this message.
                  </p>
                </form>
              )}

              <aside className="btr-contact-aside">
                <article>
                  <MessageCircle size={20} aria-hidden="true" />
                  <h3>Faster for account problems</h3>
                  <p>
                    If you're already a member, the <Link to="/help">help centre</Link> covers sign-in,
                    profiles, cards and privacy, and Jasmine inside your dashboard can answer most of it
                    straight away.
                  </p>
                </article>
                <article>
                  <Truck size={20} aria-hidden="true" />
                  <h3>Hiring, or listing an opening</h3>
                  <p>
                    Tell us the employer, the lane and the requirements. Openings are reviewed before they
                    appear on <Link to="/trucker/jobs">Jobs &amp; Resources</Link>, so nothing unvetted is
                    shown to members.
                  </p>
                </article>
                <article>
                  <LifeBuoy size={20} aria-hidden="true" />
                  <h3>Reporting something</h3>
                  <p>
                    Use the report option on a profile or reel where it exists. For anything urgent that has
                    no report option, send it here and choose "Report a problem".
                  </p>
                </article>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <TruckerFooter homePath={truckerHomePath()} isPlural={brand === 'BaddieTruckers'} />
    </div>
  );
}