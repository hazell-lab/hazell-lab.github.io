import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchWithTimeout, isAbortError, TimeoutError } from '@/services/http';
import { sendContactMessage } from '@/services/contact';
import { contactForm } from '@/data/site';

// a fetch that only finishes when its signal aborts, like a server that never answers
const hangingFetch = () =>
  vi.spyOn(globalThis, 'fetch').mockImplementation(
    (_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
      }),
  );

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('fetchWithTimeout', () => {
  it('gives up after the time limit with a TimeoutError', async () => {
    vi.useFakeTimers();
    hangingFetch();
    const request = fetchWithTimeout('/slow', { timeoutMs: 1000 });
    const check = expect(request).rejects.toBeInstanceOf(TimeoutError);
    await vi.advanceTimersByTimeAsync(1000);
    await check;
  });

  it('stops when the caller aborts, and that is not a timeout', async () => {
    hangingFetch();
    const controller = new AbortController();
    const request = fetchWithTimeout('/slow', { signal: controller.signal });
    controller.abort();
    const error = await request.catch((caught: unknown) => caught);
    expect(isAbortError(error)).toBe(true);
    expect(error).not.toBeInstanceOf(TimeoutError);
  });
});

describe('sendContactMessage', () => {
  const values = { name: ' Aina ', email: 'aina@example.com', subject: 'Hello', message: 'A message long enough.' };

  const accepted = () => Response.json({ success: true, body: { message: 'Email sent successfully!' } });

  it('posts the message to web3forms as json with the access key', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(accepted());
    const result = await sendContactMessage(values, { honeypot: '' });
    expect(result).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(contactForm.endpoint);
    expect(init?.method).toBe('POST');
    const body = JSON.parse(String(init?.body)) as Record<string, string>;
    expect(body['access_key']).toBe(contactForm.accessKey);
    expect(body['name']).toBe('Aina');
    expect(body['email']).toBe('aina@example.com');
    expect(body['subject']).toBe('Portfolio: Hello');
  });

  it('never reports success unless web3forms says success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 404 }));
    expect(await sendContactMessage(values)).toEqual({ ok: false, reason: 'server', status: 404 });
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ success: false, body: { message: 'Invalid key' } }, { status: 400 }));
    expect(await sendContactMessage(values)).toEqual({ ok: false, reason: 'server', status: 400 });
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ success: false }, { status: 200 }));
    expect(await sendContactMessage(values)).toEqual({ ok: false, reason: 'server', status: 200 });
  });

  it('drops a message with a ticked spam trap without sending it', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    expect(await sendContactMessage(values, { honeypot: 'on' })).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports a lost connection as a network failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'));
    expect(await sendContactMessage(values)).toEqual({ ok: false, reason: 'network' });
  });
});
