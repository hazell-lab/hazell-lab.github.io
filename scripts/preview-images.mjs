// draws the link preview pictures in public/og: one for the site and one for each project.
// the names, pictures, fonts and colours come from the built pages, so they always match the site.
// run it after changing a project's name or cover: npm run build && npm run previews
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const out = 'public/og';

const css = `
  html, body { margin: 0; background: var(--bg); }
  .og, .og * { transition: none !important; } /* or the picture is taken halfway through a style change */
  .og { position: relative; box-sizing: border-box; width: 1200px; height: 630px; padding: 56px 64px 48px; overflow: hidden;
    display: flex; flex-direction: column; background: var(--bg); color: var(--ink); font-family: var(--font-display); }
  .og-row { display: flex; justify-content: space-between; font: 500 18px/1.4 var(--font-mono); color: var(--ink-2); }
  .og-top { padding-top: 18px; border-top: 1px solid var(--rule-strong); }
  .og-top b { font-weight: 500; color: var(--accent); }
  .og-name { margin: 0; font-weight: 400; line-height: 0.95; letter-spacing: -0.03em; white-space: nowrap; }
  .og-project .og-name { font-size: 132px; }
  .og-project .og-name.is-sized { font-size: var(--og-name); }
  .og-kind { margin: 20px 0 0; font-size: 42px; line-height: 1.1; font-style: italic; color: var(--accent); }
  .og-project { flex: 1; display: grid; grid-template-columns: 420px 1fr; gap: 44px; align-items: center; }
  .og-shot { width: 720px; aspect-ratio: 16 / 9; object-fit: cover; object-position: 0 0; border-radius: 4px; box-shadow: var(--shadow-plate); }
  .og-site { flex: 1; display: flex; flex-direction: column; justify-content: center; }
  .og-site .og-name { display: flex; align-items: center; gap: 20px; font-size: 212px; }
  .og-site .og-name em { color: var(--accent); }
  .og-site .og-name img { width: 132px; height: 152px; object-fit: cover; object-position: 50% 20%; border-radius: 4px; background: var(--portrait-bg); }
  .og-site .og-kind { color: var(--ink-2); font-style: normal; }
  .og-site .og-kind em { color: var(--accent); }
`;

const server = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'preview', '--port', '4350', '--host', 'localhost'], { stdio: ['ignore', 'pipe', 'inherit'] });
let browser;
try {
  // astro moves to another port when this one is taken, so use the address it prints
  const base = await new Promise((found, fail) => {
    let text = '';
    server.stdout.on('data', (chunk) => {
      text += chunk;
      const address = /http:\/\/localhost:\d+(?=\/)/.exec(text);
      if (address) found(address[0]);
    });
    server.on('exit', () => fail(new Error('the preview server did not start, run npm run build first')));
  });

  browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
  // the site's content security policy would refuse the extra styles
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, colorScheme: 'light', reducedMotion: 'reduce', bypassCSP: true });
  const page = await context.newPage();

  const save = async (name) => {
    await page.addStyleTag({ content: css });
    await page.evaluate(async () => {
      // the exact fonts first, or the names below are measured in a fallback font
      const fonts = ['400 100px "Instrument Serif"', 'italic 400 100px "Instrument Serif"', '500 18px "JetBrains Mono"'];
      await Promise.all(fonts.map((font) => document.fonts.load(font)));
      await Promise.all([...document.images].map((image) => image.decode()));
      // long names get smaller until they fit their column
      const title = document.querySelector('.og-project .og-name');
      if (!title) return;
      const text = document.createRange();
      text.selectNodeContents(title);
      const fit = Math.min(1, 410 / text.getBoundingClientRect().width);
      title.classList.add('is-sized');
      document.documentElement.style.setProperty('--og-name', `${Math.floor(132 * fit)}px`);
    });
    await page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 88 });
  };

  await page.goto(base);
  const cards = await page.$$eval('.project-card', (list) =>
    list.map((card) => ({
      path: card.querySelector('.project-title-link').getAttribute('href'),
      name: card.querySelector('.project-title-link').textContent.trim(),
      kind: card.querySelector('.project-kind').textContent.trim(),
    })),
  );
  await page.evaluate(() => {
    const photo = document.querySelector('.hero-portrait img');
    const src = photo.currentSrc || photo.src;
    document.body.innerHTML = `<div class="og">
      <div class="og-row og-top"><span>Portfolio</span><span>Internship placement confirmed</span></div>
      <div class="og-site"><p class="og-name">Hazim <img src="${src}" alt=""> <em>Aqil</em></p>
        <p class="og-kind">Software Engineering Student / <em>Front-End Developer</em></p></div>
      <div class="og-row"><span>React, TypeScript, JavaScript</span><span>Melaka, Malaysia</span></div></div>`;
  });
  await save('og-default');

  for (const { path, name, kind } of cards) {
    await page.goto(base + path);
    await page.evaluate(({ name, kind }) => {
      const number = document.querySelector('.case-kicker span').textContent.trim();
      const cover = document.querySelector('.case-plate img').src;
      document.body.innerHTML = `<div class="og">
        <div class="og-row og-top"><b>${number}</b><span>Hazim Aqil</span></div>
        <div class="og-project"><div><p class="og-name">${name}</p><p class="og-kind">${kind}</p></div>
          <img class="og-shot" src="${cover}" alt=""></div>
        <div class="og-row"><span>hazell-lab.github.io</span></div></div>`;
    }, { name, kind });
    await save(path.split('/').filter(Boolean).pop());
  }
} finally {
  await browser?.close();
  server.kill();
}
