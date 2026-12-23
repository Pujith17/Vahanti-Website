import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, CircleAlert, CircleCheck } from 'lucide-react';
import './ContactSection.css';

const CHALLENGES = [
  'Payload allocation & capacity utilisation',
  'Freight manifest processing & AWB automation',
  'Route yield analysis & revenue leakage identification',
  'Ground handling resource optimisation',
  'Cargo demand forecasting',
  'Control tower visibility & real-time dashboards',
  'Legacy system integration & data pipelines',
  'Delay risk prediction & schedule reliability',
  'Custom aviation software development',
  'Other / Not listed above',
];

const EMPTY = { name: '', org: '', email: '', role: '', challenge: '', message: '' };

const validate = (d) => {
  const errors = {};
  if (!d.name.trim()) errors.name = 'Enter your name.';
  if (!d.org.trim()) errors.org = 'Enter your organisation.';
  if (!d.email.trim()) errors.email = 'Enter your work email.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) errors.email = 'Enter an email like you@company.com.';
  if (!d.challenge) errors.challenge = 'Choose the challenge closest to yours.';
  return errors;
};

const Field = ({ id, label, optional, error, children }) => (
  <div className={`field${error ? ' field--error' : ''}`}>
    <label htmlFor={id}>{label}{optional && <span> (optional)</span>}</label>
    {children}
    {error && <p className="field-error" id={`${id}-error`}><CircleAlert size={15} aria-hidden="true" />{error}</p>}
  </div>
);

const ContactSection = () => {
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const [formData, setFormData] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);
  const successRef = useRef(null);

  useEffect(() => { if (status === 'success') successRef.current?.focus(); }, [status]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...formData, [name]: value };
    setFormData(next);
    // Once a field is flagged, clear it as soon as it's fixed.
    if (errors[name]) setErrors({ ...errors, [name]: validate(next)[name] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(formData);
    setErrors(found);
    const first = Object.keys(EMPTY).find((k) => found[k]);
    if (first) {
      formRef.current?.elements[first]?.focus();
      return;
    }
    setStatus('sending');

    try {
      const res = await fetch('https://formspree.io/f/mnjkoynb', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          organisation: formData.org,
          role: formData.role,
          challenge: formData.challenge,
          message: formData.message,
        }),
      });
      setStatus(res.ok ? 'success' : 'error');
    } catch {
      setStatus('error');
    }
  };

  const field = (name) => ({
    id: `ct-${name}`,
    name,
    value: formData[name],
    onChange: handleChange,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `ct-${name}-error` : undefined,
  });

  return (
    <section className="section section--grouped" id="contact">
      <div className="container contact">
        <div className="contact-info">
          <h2 className="title-1">Talk to Pebbl</h2>
          <p className="lead">
            Discuss your cargo operations, current systems, and where you need better visibility,
            automation, or operational control.
          </p>

          <dl>
            <div><dt>Email</dt><dd><a className="text-link" href="mailto:info@pebbltech.in">info@pebbltech.in</a></dd></div>
            <div><dt>Location</dt><dd>Bengaluru, Karnataka</dd></div>
            <div><dt>Business hours</dt><dd>Mon–Fri, 9:00 AM–6:00 PM IST</dd></div>
          </dl>

          <h3 className="title-3">Not sure where to start?</h3>
          <p className="secondary">
            Book a complimentary 30-minute Technical Audit call. We’ll map your data sources,
            identify your top three operational bottlenecks, and outline a practical roadmap with no
            commitment required.
          </p>
        </div>

        <div className="contact-card">
          {status === 'success' ? (
            <div className="contact-success" ref={successRef} tabIndex={-1} role="status">
              <CircleCheck size={44} strokeWidth={1.5} aria-hidden="true" />
              <h3 className="title-2">Message received.</h3>
              <p className="secondary">
                We’ll review your submission and respond within one business day (IST). Expect a
                reply with a proposed discovery call time.
              </p>
              <button type="button" className="btn btn--plain" onClick={() => { setStatus('idle'); setFormData(EMPTY); }}>
                Send Another Message
              </button>
            </div>
          ) : (
            <form ref={formRef} onSubmit={handleSubmit} noValidate>
              <div className="field-row">
                <Field id="ct-name" label="Full name" error={errors.name}>
                  <input type="text" autoComplete="name" required {...field('name')} />
                </Field>
                <Field id="ct-org" label="Organisation" error={errors.org}>
                  <input type="text" autoComplete="organization" placeholder="Airline, terminal, operator" required {...field('org')} />
                </Field>
              </div>
              <div className="field-row">
                <Field id="ct-email" label="Work email" error={errors.email}>
                  <input type="email" autoComplete="email" placeholder="you@company.com" required {...field('email')} />
                </Field>
                <Field id="ct-role" label="Your role" optional>
                  <input type="text" autoComplete="organization-title" placeholder="Head of Cargo" {...field('role')} />
                </Field>
              </div>
              <Field id="ct-challenge" label="What operational challenge can we help you solve?" error={errors.challenge}>
                <div className="select">
                  <select required {...field('challenge')}>
                    <option value="" disabled>Choose a challenge</option>
                    {CHALLENGES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown size={18} aria-hidden="true" />
                </div>
              </Field>
              <Field id="ct-message" label="Tell us more" optional>
                <textarea rows={4} placeholder="Your current setup, the data you have, and the outcome you’re aiming for" {...field('message')} />
              </Field>

              {status === 'error' && (
                <p className="contact-error" role="alert">
                  <CircleAlert size={18} aria-hidden="true" />
                  <span>
                    Your message wasn’t sent. Check your connection and try again, or email{' '}
                    <a href="mailto:info@pebbltech.in">info@pebbltech.in</a>.
                  </span>
                </p>
              )}

              <button type="submit" className="btn btn--prominent contact-submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Send Message'}
              </button>
              <p className="contact-note">
                We respond to all enquiries within one business day (IST). Your information is handled
                in accordance with our <Link className="text-link" to="/privacy">Privacy Policy</Link>{' '}
                and is never shared with third parties.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
