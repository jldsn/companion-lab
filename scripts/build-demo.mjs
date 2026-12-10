import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const publicDir = path.join(root, 'public');
const scriptsDir = path.join(root, 'scripts');
const read = (file, encoding) => fs.readFile(path.join(publicDir, file), encoding);
let html = await fs.readFile(path.join(scriptsDir, 'workshop.html'), 'utf8');
const cases = JSON.parse(await fs.readFile(path.join(scriptsDir, 'workshop-cases.json'), 'utf8'));
const css = await Promise.all(['styles.css', 'workshop.css'].map(name => read(name, 'utf8')));
const scripts = await Promise.all(['review.js', 'demo.js'].map(name => read(name, 'utf8')));

const escapeText = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function renderStaticCase(current, index) {
  const readings = current.readings.map((reading, readingIndex) => {
    const turns = reading.turns.map(({ message, replies }, turnIndex) => {
      const prompt = turnIndex === 0 ? reading.label : message;
      const cards = replies.map((reply, side) => `
        <article class="reply-card">
          <h4>Companheiro ${side === 0 ? 'A' : 'B'}</h4>
          <blockquote class="reply-text">${escapeText(reply)}</blockquote>
        </article>`).join('');
      return `
        <section class="static-turn">
          <h3>Troca ${turnIndex + 1}</h3>
          <p><strong>Você</strong><br>${escapeText(prompt)}</p>
          <div class="reply-grid">${cards}
          </div>
        </section>`;
    }).join('');
    return `
      <details class="disclosure"${readingIndex === 0 ? ' open' : ''}>
        <summary>${escapeText(reading.label)}</summary>${turns}
      </details>`;
  }).join('');
  return `
    <details class="surface static-case"${index === 0 ? ' open' : ''}>
      <summary>${escapeText(current.title)}</summary>
      <p class="case-quote">${escapeText(current.text)}</p>
      <p>${escapeText(current.invitation)}</p>${readings}
    </details>`;
}

const hasText = value => typeof value === 'string' && Boolean(value.trim());
if (!cases || typeof cases !== 'object' || Array.isArray(cases) || !Object.keys(cases).length) throw new Error('Inclua pelo menos uma situação na oficina.');
for (const [key, entry] of Object.entries(cases)) {
  const ready = /^[a-z][a-z0-9_-]*$/.test(key) && entry &&
    ['title', 'preview', 'text', 'invitation'].every(field => hasText(entry[field])) &&
    Array.isArray(entry.readings) && entry.readings.length >= 2 &&
    entry.readings.every(reading => reading && hasText(reading.label) && Array.isArray(reading.turns) &&
      reading.turns.length === 2 && reading.turns.every((turn, index) => turn &&
        (index === 0 || hasText(turn.message)) && Array.isArray(turn.replies) &&
        turn.replies.length === 2 && turn.replies.every(hasText))) &&
    Array.isArray(entry.evidence) && entry.evidence.every(item =>
      item && hasText(item.claim) && typeof item.fact === 'boolean' && hasText(item.reason)) &&
    ['original', 'alternative', 'prompt', 'comment'].every(field => hasText(entry.revision?.[field]));
  if (!ready) throw new Error('Revise os campos da situação da oficina: ' + key);
}

const policy = "default-src 'none'; img-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'";
html = html.replace('<!-- WORKSHOP_STYLES -->', () => [
  '<meta http-equiv="Content-Security-Policy" content="' + policy + '">',
  '<style>' + css.join('\n') + '</style>'
].join('\n'));
html = html.replace('<!-- WORKSHOP_CASES -->', () => JSON.stringify(cases).replaceAll('<', '\\u003c'));
html = html.replace('<!-- WORKSHOP_FALLBACK -->', () => Object.values(cases).map(renderStaticCase).join('\n'));
html = html.replace('<!-- WORKSHOP_SCRIPTS -->', () => scripts.map(script =>
  '<script>\n' + script.replace(/<\/script/gi, '<\\/script') + '\n</script>').join('\n'));

for (const file of ['conversations.webp', 'companion-a.webp', 'companion-b.webp']) {
  const bytes = await read('assets/' + file);
  html = html.replaceAll('./assets/' + file, () => 'data:image/webp;base64,' + bytes.toString('base64'));
}
if (html.includes('<!-- WORKSHOP_')) throw new Error('O modelo da oficina contém marcadores sem preencher.');

const docs = path.join(root, 'docs');
await fs.mkdir(docs, { recursive: true });
await fs.writeFile(path.join(docs, 'index.html'), html, 'utf8');
console.log('Oficina gerada em docs/index.html.');
