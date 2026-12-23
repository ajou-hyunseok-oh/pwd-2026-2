import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const repoRoot = process.cwd();
const outputRoot = path.join(repoRoot, '.pages-site');
const manifestPath = path.join(repoRoot, 'released-lectures.txt');

if (path.dirname(outputRoot) !== repoRoot || path.basename(outputRoot) !== '.pages-site') {
  throw new Error(`Unsafe output directory: ${outputRoot}`);
}

const manifest = await readFile(manifestPath, 'utf8');
const releasedLectures = manifest
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'));

if (releasedLectures.length === 0) {
  throw new Error('released-lectures.txt must contain at least one lecture number.');
}

const releasedSet = new Set(releasedLectures);
if (releasedSet.size !== releasedLectures.length) {
  throw new Error('released-lectures.txt contains duplicate lecture numbers.');
}

// Keep authoring scripts, review records and the withdrawn practice download out of Pages.
function publishLectureAsset(source) {
  const relative = path.relative(path.join(repoRoot, 'lectures'), source);
  const segments = relative.split(path.sep);
  const name = path.basename(source);
  if (segments[0] === '11' && segments[1] === 'chapter-03-titles') return false;
  if (segments.some((part) => ['node_modules', '__pycache__', 'scripts', 'final-review', 'practice-review'].includes(part))) return false;
  if (/\.(?:pyc|trace\.json)$/i.test(name)) return false;
  if (/\.md$/i.test(name) && !(segments[1] === 'examples' && name === 'README.md')) return false;
  return name !== 'pwd-week2.zip';
}

for (const lecture of releasedLectures) {
  if (!/^(0[1-9]|1[0-3])$/.test(lecture)) {
    throw new Error(`Invalid lecture number: ${lecture}`);
  }
}

await rm(outputRoot, { recursive: true, force: true });
await mkdir(path.join(outputRoot, 'lectures'), { recursive: true });
await mkdir(path.join(outputRoot, 'packages', 'web-deck'), { recursive: true });

await cp(path.join(repoRoot, 'assets'), path.join(outputRoot, 'assets'), { recursive: true });
await cp(path.join(repoRoot, 'lectures', 'shared'), path.join(outputRoot, 'lectures', 'shared'), { recursive: true });
await cp(path.join(repoRoot, 'packages', 'web-deck', 'fonts'), path.join(outputRoot, 'packages', 'web-deck', 'fonts'), { recursive: true });
await cp(path.join(repoRoot, 'packages', 'web-deck', 'vendor'), path.join(outputRoot, 'packages', 'web-deck', 'vendor'), { recursive: true });
await cp(path.join(repoRoot, 'packages', 'web-deck', 'web-deck.css'), path.join(outputRoot, 'packages', 'web-deck', 'web-deck.css'));
await cp(path.join(repoRoot, 'packages', 'web-deck', 'authoring.css'), path.join(outputRoot, 'packages', 'web-deck', 'authoring.css'));
await cp(path.join(repoRoot, 'packages', 'web-deck', 'web-deck.js'), path.join(outputRoot, 'packages', 'web-deck', 'web-deck.js'));

for (const lecture of [...releasedLectures, 'final-exam']) {
  await cp(
    path.join(repoRoot, 'lectures', lecture),
    path.join(outputRoot, 'lectures', lecture),
    { recursive: true, filter: publishLectureAsset }
  );
}

const sourceIndex = await readFile(path.join(repoRoot, 'index.html'), 'utf8');
let cardCount = 0;
const publishedIndex = sourceIndex.replace(
  /<li data-lecture="(\d{2})">([\s\S]*?)<\/li>/g,
  (_, lecture, inner) => {
    cardCount += 1;
    if (inner.includes('lecture-grid__item--split') && releasedSet.has(lecture)) return `<li data-lecture="${lecture}">${inner}</li>`;
    const content = inner.replace(/^<(?:a\b[^>]*|div\b[^>]*)>/, '').replace(/<\/(?:a|div)>$/, '');
    if (releasedSet.has(lecture)) {
      return `<li data-lecture="${lecture}"><a href="lectures/${lecture}/index.html">${content}</a></li>`;
    }
    const disabledContent = content.replace(/<a\b[^>]*>([\s\S]*?)<\/a>/g, '<strong>$1</strong>');
    return `<li data-lecture="${lecture}"><div class="lecture-grid__item is-disabled" aria-disabled="true">${disabledContent}</div></li>`;
  }
);

if (cardCount !== 13) {
  throw new Error(`Expected 13 lecture cards in index.html, found ${cardCount}.`);
}

// Keep the lecture archive accessible at /archive.html while serving the grade portal at the site root.
await writeFile(path.join(outputRoot, 'archive.html'), publishedIndex, 'utf8');

const gradePortalDist = path.join(repoRoot, 'grade-portal', 'dist');
await cp(gradePortalDist, outputRoot, { recursive: true });

console.log(`Built GitHub Pages site (root: grade portal, archive: archive.html) with lectures: ${releasedLectures.join(', ')}`);
