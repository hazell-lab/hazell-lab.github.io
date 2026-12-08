// sends the contact form to web3forms, which emails the message to me.
// it never reports success unless web3forms answered ok with { success: true }.
// a ticked spam trap is treated as sent without sending anything, so bots learn nothing.
import type { ContactValues } from '@/lib/validation';
import { contactForm } from '@/data/site';
import { fetchWithTimeout, TimeoutError } from './http';

export const contactFormName = 'contact';

export type SendResult = { ok: true } | { ok: false; reason: 'timeout' | 'network' | 'server'; status?: number };

export async function sendContactMessage(
  values: ContactValues,
  options: { honeypot?: string; signal?: AbortSignal; endpoint?: string } = {},
): Promise<SendResult> {
  if (options.honeypot) return { ok: true };

  const body = JSON.stringify({
    access_key: contactForm.accessKey,
    from_name: contactForm.fromName,
    subject: `Portfolio: ${values.subject.trim()}`,
    name: values.name.trim(),
    email: values.email.trim(),
    message: values.message.trim(),
  });

  try {
    const response = await fetchWithTimeout(options.endpoint ?? contactForm.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body,
      timeoutMs: 15_000,
      ...(options.signal && { signal: options.signal }),
    });
    const answer: unknown = await response.json().catch(() => null);
    const accepted = typeof answer === 'object' && answer !== null && (answer as { success?: unknown }).success === true;
    return response.ok && accepted ? { ok: true } : { ok: false, reason: 'server', status: response.status };
  } catch (error) {
    return { ok: false, reason: error instanceof TimeoutError ? 'timeout' : 'network' };
  }
}
