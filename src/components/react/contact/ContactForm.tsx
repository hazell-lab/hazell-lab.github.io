// the contact form, sent to web3forms in the background, which emails the message to me.
// success is only shown after web3forms answers ok; if sending fails, the form says so
// and gives the email address as the way to reach me.
// without javascript the same form still posts to web3forms the normal way, and the browser's
// own required and email checks stay on until react takes over, so it never posts empty.
import { useLayoutEffect, useRef, useState } from 'react';
import { contactFields, fieldLimits, type ContactField } from '@/lib/validation';
import { contactFormName } from '@/services/contact';
import { contactForm } from '@/data/site';
import { useContactForm } from '@/hooks/useContactForm';
import { useIsClient } from '@/hooks/useIsClient';
import { FormField } from './FormField';
import { Icon } from '../ui/Icon';

type FieldElement = HTMLInputElement & HTMLTextAreaElement;

/** what is already in the fields of the plain html form, before react takes it over */
function readTyped(): [ContactField, string][] {
  if (typeof document === 'undefined') return [];
  return contactFields.flatMap((field): [ContactField, string][] => {
    const element = document.getElementById(field);
    const typed = element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement ? element.value : '';
    return typed ? [[field, typed]] : [];
  });
}

export function ContactForm({ email }: { email: string }) {
  const { state, change, submit } = useContactForm();
  // react empties the fields as it takes over, so anything typed before that is put back
  const [typedEarly] = useState(readTyped);
  useLayoutEffect(() => {
    for (const [field, value] of typedEarly) change(field, value);
  }, [typedEarly, change]);
  const isClient = useIsClient();
  const honeypot = useRef<HTMLInputElement>(null);
  const fields = useRef<Partial<Record<ContactField, FieldElement | null>>>({});
  const bind = (field: ContactField) => (element: FieldElement | null) => {
    fields.current[field] = element;
  };

  const sending = state.status === 'sending';
  const message = {
    idle: '',
    invalid: 'Please fix the highlighted fields.',
    sending: 'Sending your message...',
    sent: `Thanks${state.sentBy ? `, ${state.sentBy}` : ''}! Your message was sent. I will reply soon.`,
    failed: `Sorry, the message could not be sent. Please email me at ${email}.`,
  }[state.status];
  const tone = state.status === 'sent' ? ' success' : state.status === 'invalid' || state.status === 'failed' ? ' error' : '';

  return (
    <form
      className="contact-form"
      id="contact-form"
      name={contactFormName}
      method="POST"
      action={contactForm.endpoint}
      noValidate={isClient}
      onSubmit={async (event) => {
        event.preventDefault();
        const invalid = await submit(honeypot.current?.checked ? 'on' : '');
        if (invalid) fields.current[invalid]?.focus();
      }}
    >
      {/* used when the form posts without javascript */}
      <input type="hidden" name="access_key" value={contactForm.accessKey} />
      <input type="hidden" name="from_name" value={contactForm.fromName} />

      {/* spam trap, real people never see or tick this */}
      <p className="visually-hidden" aria-hidden="true">
        <label>
          Leave this unticked: <input ref={honeypot} type="checkbox" name="botcheck" tabIndex={-1} />
        </label>
      </p>

      <p className="form-heading">
        <span className="meta-key">Or write here</span> Send a message
      </p>
      <p className="form-hint">All fields are required.</p>

      <div className="form-row">
        <FormField
          name="name"
          label="Name"
          value={state.values.name}
          error={state.errors.name}
          maxLength={fieldLimits.name}
          placeholder="Your name"
          autoComplete="name"
          inputRef={bind('name')}
          onChange={change}
        />
        <FormField
          name="email"
          label="Email"
          type="email"
          value={state.values.email}
          error={state.errors.email}
          maxLength={fieldLimits.email}
          placeholder="you@example.com"
          autoComplete="email"
          inputRef={bind('email')}
          onChange={change}
        />
      </div>
      <FormField
        name="subject"
        label="Subject"
        value={state.values.subject}
        error={state.errors.subject}
        maxLength={fieldLimits.subject}
        placeholder="Project or question"
        inputRef={bind('subject')}
        onChange={change}
      />
      <FormField
        name="message"
        label="Message"
        multiline
        value={state.values.message}
        error={state.errors.message}
        maxLength={fieldLimits.message}
        placeholder="Write your message here..."
        inputRef={bind('message')}
        onChange={change}
      />

      <button type="submit" className="btn btn-primary btn-block" id="form-submit" disabled={sending} aria-busy={sending || undefined}>
        <span className="btn-label">{sending ? 'Sending...' : 'Send message'}</span>
        <Icon name="arrow" />
      </button>

      <p className={`form-status${tone}`} id="form-status" role="status" aria-live="polite">
        {message}
      </p>
    </form>
  );
}
