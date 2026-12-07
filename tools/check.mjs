import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FOLDERS = ['brand', 'fonts', 'tools'];
const FILES = ['.nojekyll', 'README.md', 'AGENTS.md', 'index.html', 'backdrop.js', 'stage.js', 'manifolds.json'];
const SCRIPTS = ['backdrop.js', 'stage.js'];
const TIMERS = [{ file: 'backdrop.js', code: 'else setTimeout(start, 50);' }];
const SERVED_ELSEWHERE = ['/tycho-talk/'];

const problems = [];
const fail = (where, what) => problems.push(`${where}: ${what}`);
const read = (name) => readFileSync(join(root, name), 'utf8');
const line = (text, at) => text.slice(0, at).split('\n').length;

function scan(text, language) {
  const comments = [];
  let code = '';
  let i = 0;
  let last = '';
  while (i < text.length) {
    const c = text[i], d = text[i + 1];
    if (c === '/' && d === '*') {
      const end = text.indexOf('*/', i + 2);
      comments.push(i);
      const stop = end < 0 ? text.length : end + 2;
      code += text.slice(i, stop).replace(/[^\n]/g, ' ');
      i = stop;
    } else if (language === 'js' && c === '/' && d === '/') {
      comments.push(i);
      const end = text.indexOf('\n', i);
      const stop = end < 0 ? text.length : end;
      code += ' '.repeat(stop - i);
      i = stop;
    } else if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < text.length && text[j] !== c) j += text[j] === '\\' ? 2 : 1;
      code += c + ' '.repeat(Math.max(0, j - i - 1)) + c;
      i = j + 1;
      last = c;
    } else if (language === 'js' && c === '/' && /[(,=:[!&|?{};]|^$/.test(last)) {
      let j = i + 1;
      let inClass = false;
      while (j < text.length && (inClass || text[j] !== '/')) {
        if (text[j] === '\\') j++;
        else if (text[j] === '[') inClass = true;
        else if (text[j] === ']') inClass = false;
        j++;
      }
      code += ' '.repeat(j + 1 - i);
      i = j + 1;
      last = '/';
    } else {
      code += c;
      if (!/\s/.test(c)) last = c;
      i++;
    }
  }
  return { comments, code };
}

function inspect(where, text, language, parse = true) {
  const { comments, code } = scan(text, language);
  for (const at of comments) fail(`${where}:${line(text, at)}`, 'comment, which this repository does not allow');
  if (language !== 'js') return;
  if (parse) {
    try {
      new Script(text, { filename: where });
    } catch (error) {
      fail(where, `does not parse: ${error.message}`);
    }
  }
  if (/\bsetInterval\s*\(/.test(code)) fail(where, 'setInterval is not allowed, use requestAnimationFrame or an observer');
  for (const match of code.matchAll(/\bsetTimeout\s*\(/g)) {
    const row = text.split('\n')[line(text, match.index) - 1].trim();
    if (!TIMERS.some((t) => where === t.file && row.includes(t.code))) fail(`${where}:${line(text, match.index)}`, 'setTimeout is not allowed, use an event or an observer');
  }
}

for (const name of FILES) if (!existsSync(join(root, name))) fail(name, 'missing');

for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (entry.name === '.git') continue;
  if (entry.isDirectory() && !FOLDERS.includes(entry.name)) fail(entry.name, 'unexpected folder, which would hide the project site of the repository with this name (see README.md)');
  if (entry.isFile() && !FILES.includes(entry.name)) fail(entry.name, 'unexpected file at the root');
}

const html = existsSync(join(root, 'index.html')) ? read('index.html') : '';

for (const match of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) inspect(`index.html:${line(html, match.index)} style`, match[1], 'css');
for (const match of html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)) inspect(`index.html:${line(html, match.index)} script`, match[1], 'js');
for (const match of html.matchAll(/<!--/g)) fail(`index.html:${line(html, match.index)}`, 'comment, which this repository does not allow');

const references = new Set();
for (const match of html.matchAll(/\b(?:src|href|srcset)="(\/[^"\s]*)"|url\((\/[^)\s]*)\)/g)) references.add(match[1] ?? match[2]);
for (const reference of references) {
  if (reference.startsWith('//')) continue;
  const path = reference.split(/[?#]/)[0];
  const target = path === '/' ? 'index.html' : path.slice(1);
  if (!existsSync(join(root, target))) fail('index.html', `${reference} does not exist`);
}
for (const match of html.matchAll(/\bhref="#([^"]+)"/g)) if (!html.includes(`id="${match[1]}"`)) fail('index.html', `#${match[1]} has no target`);
for (const name of SCRIPTS) if (!html.includes(`src="/${name}"`)) fail('index.html', `${name} is not loaded`);

const stages = [...html.matchAll(/<figure class="stage"([^>]*)>/g)];
if (stages.length !== 3) fail('index.html', `expected 3 previews, found ${stages.length}`);
for (const [, attributes] of stages) {
  const preview = attributes.match(/data-preview="([^"]+)"/)?.[1];
  if (!preview) fail('index.html', 'a preview has no data-preview');
  else if (preview.startsWith('/') && !SERVED_ELSEWHERE.includes(preview)) fail('index.html', `${preview} is not a known project site`);
  if (!/data-title="[^"]+"/.test(attributes)) fail('index.html', 'a preview has no data-title');
}

for (const name of SCRIPTS) if (existsSync(join(root, name))) inspect(name, read(name), 'js');

try {
  const data = JSON.parse(read('manifolds.json'));
  if (!(data.space > 0 && data.time > 0 && data.mu > 0 && data.mu < 1)) fail('manifolds.json', 'space, time, or mu is invalid');
  if (!Array.isArray(data.tubes) || data.tubes.length === 0) fail('manifolds.json', 'tubes is empty');
  else if (data.tubes.some((steps) => !Array.isArray(steps) || steps.length % 3 !== 0 || steps.length < 6)) fail('manifolds.json', 'a tube is not a list of (dx, dy, dt) triples');
} catch (error) {
  fail('manifolds.json', `does not parse: ${error.message}`);
}

for (const entry of readdirSync(join(root, 'tools'))) {
  if (!entry.endsWith('.mjs')) continue;
  try {
    execFileSync(process.execPath, ['--check', join(root, 'tools', entry)], { stdio: 'pipe' });
  } catch (error) {
    fail(`tools/${entry}`, `does not parse: ${error.stderr}`);
  }
  inspect(`tools/${entry}`, read(`tools/${entry}`), 'js', false);
}

for (const entry of readdirSync(join(root, 'brand'))) if (!/\.(png|webp)$/.test(entry)) fail(`brand/${entry}`, 'unexpected file type');
for (const entry of readdirSync(join(root, 'fonts'))) if (!/\.(woff2|txt)$/.test(entry)) fail(`fonts/${entry}`, 'unexpected file type');

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('ok');
