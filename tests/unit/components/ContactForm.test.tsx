// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { ContactForm } from '@/components/react/contact/ContactForm';

const email = 'me@example.com';

async function fillIn(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Name'), 'Aina');
  await user.type(screen.getByLabelText('Email'), 'aina@example.com');
  await user.type(screen.getByLabelText('Subject'), 'Internship');
  await user.type(screen.getByLabelText('Message'), 'Hello, I would like to talk about an internship.');
}

describe('ContactForm', () => {
  it('keeps the browser checks on until react runs, so it never posts empty', () => {
    // before hydration the plain html form posts to web3forms, so required fields must block it
    const html = renderToString(<ContactForm email={email} />);
    expect(html).not.toMatch(/novalidate/i);
    expect(html).toMatch(/required/);

    // once react runs, its own validation takes over from the browser's
    const { container } = render(<ContactForm email={email} />);
    expect(container.querySelector('form')).toHaveAttribute('novalidate');
  });

  it('keeps what was typed before react took over', () => {
    const container = document.body.appendChild(document.createElement('div'));
    container.innerHTML = renderToString(<ContactForm email={email} />);
    screen.getByLabelText<HTMLInputElement>('Name').value = 'Aina';
    screen.getByLabelText<HTMLTextAreaElement>('Message').value = 'Hello';

    render(<ContactForm email={email} />, { container, hydrate: true });
    expect(screen.getByLabelText('Name')).toHaveValue('Aina');
    expect(screen.getByLabelText('Message')).toHaveValue('Hello');
    expect(screen.getByLabelText('Email')).toHaveValue('');
  });

  it('shows every error on submit, links it to its field and focuses the first one', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    render(<ContactForm email={email} />);

    await user.click(screen.getByRole('button', { name: /send message/i }));

    const name = screen.getByLabelText('Name');
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('Please fill in your name.');
    expect(screen.getByLabelText('Message')).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Please fix the highlighted fields.');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('clears an error as soon as the field is fixed', async () => {
    const user = userEvent.setup();
    render(<ContactForm email={email} />);
    await user.click(screen.getByRole('button', { name: /send message/i }));

    const name = screen.getByLabelText('Name');
    await user.type(name, 'Aina');
    expect(name).not.toHaveAttribute('aria-invalid');
    expect(name).not.toHaveAccessibleDescription();
  });

  it('only says thank you after web3forms answers ok', async () => {
    const user = userEvent.setup();
    let answer: (response: Response) => void = () => undefined;
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise((resolve) => (answer = resolve)));
    render(<ContactForm email={email} />);
    await fillIn(user);

    await user.click(screen.getByRole('button', { name: /send message/i }));
    const button = screen.getByRole('button', { name: /sending/i });
    expect(button).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Sending your message...');

    answer(Response.json({ success: true }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Thanks, Aina! Your message was sent.'));
    expect(screen.getByLabelText('Name')).toHaveValue('');
  });

  it('shows the email address and keeps the message when sending fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 404 }));
    render(<ContactForm email={email} />);
    await fillIn(user);

    await user.click(screen.getByRole('button', { name: /send message/i }));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(`Please email me at ${email}.`));
    expect(screen.getByRole('status')).not.toHaveTextContent(/thanks/i);
    expect(screen.getByLabelText('Name')).toHaveValue('Aina');
    expect(screen.getByRole('button', { name: /send message/i })).toBeEnabled();
  });

  it('quietly drops a message when the spam trap is ticked', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    const { container } = render(<ContactForm email={email} />);
    await fillIn(user);
    const trap = container.querySelector<HTMLInputElement>('input[name="botcheck"]');
    expect(trap).not.toBeNull();
    if (trap) trap.checked = true;

    await user.click(screen.getByRole('button', { name: /send message/i }));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Your message was sent.'));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
