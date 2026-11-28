import assert from 'node:assert/strict';
import { test } from 'node:test';
import { flagged, parseCheck, toParagraphs } from '../src/parse.ts';

test('parseCheck reads an ok answer', () => {
	const c = parseCheck({ success: true, data: { status: 'ok', verdict: 'ai', ai_fraction: 0.62, words: 80, windows: [{ verdict: 'AI', score: 0.9, words: 40, paragraphs: [1] }, { verdict: 'bad' }] } });
	assert.equal(c?.verdict, 'AI');
	assert.equal(c?.aiFraction, 0.62);
	assert.equal(c?.segments.length, 1);
	assert.deepEqual(flagged(c!.segments).map((f) => f.index), [1]);
});

test('parseCheck rejects an answer without a result', () => {
	assert.equal(parseCheck({ success: true }), null);
	assert.equal(parseCheck(null), null);
});

test('toParagraphs drops frontmatter and joins soft-wrapped lines', () => {
	assert.deepEqual(toParagraphs('---\na: 1\n---\nOne\ntwo.\n\nThree.'), ['One two.', 'Three.']);
});
