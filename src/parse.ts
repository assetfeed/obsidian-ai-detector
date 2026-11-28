export type Verdict = 'AI' | 'HUMAN' | 'UNSURE';

export interface Segment {
	paragraphs: number[];
	words: number;
	score: number | null;
	verdict: Verdict;
}

export interface Check {
	status: string;
	verdict: Verdict | null;
	aiFraction: number;
	words: number;
	segments: Segment[];
}

const VERDICTS: Verdict[] = ['AI', 'HUMAN', 'UNSURE'];

const toVerdict = (v: unknown): Verdict | null => {
	const up = (typeof v === 'string' ? v.toUpperCase() : '') as Verdict;
	return VERDICTS.includes(up) ? up : null;
};

/** Reads the API answer ({success, data: {...}}) and returns null when it has no result. */
export function parseCheck(body: unknown): Check | null {
	const data = (body as { data?: Record<string, unknown> } | null)?.data;
	if (!data || typeof data !== 'object' || typeof data.status !== 'string') return null;

	const segments: Segment[] = [];
	if (Array.isArray(data.windows)) {
		for (const w of data.windows as Record<string, unknown>[]) {
			const verdict = toVerdict(w?.verdict);
			if (!verdict) continue;
			segments.push({
				paragraphs: Array.isArray(w.paragraphs) ? w.paragraphs.map(Number).filter(Number.isInteger) : [],
				words: Math.max(0, Math.round(Number(w.words) || 0)),
				score: typeof w.score === 'number' && Number.isFinite(w.score) ? Math.min(1, Math.max(0, w.score)) : null,
				verdict,
			});
		}
	}

	return {
		status: data.status,
		verdict: toVerdict(data.verdict),
		aiFraction: Math.min(1, Math.max(0, Number(data.ai_fraction) || 0)),
		words: Math.max(0, Math.round(Number(data.words) || 0)),
		segments,
	};
}

/** The paragraphs of a note, one per blank-line block, whitespace collapsed; frontmatter dropped. The detector reads one paragraph per line. */
export function toParagraphs(text: string): string[] {
	const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
	return body
		.split(/\r?\n\s*\r?\n/)
		.map((p) => p.replace(/\s+/g, ' ').trim())
		.filter(Boolean);
}

/** Paragraph indexes covered by a flagged segment (AI or unsure), each with its strongest segment, in document order. */
export function flagged(segments: Segment[]): { index: number; segment: Segment }[] {
	const rank = { HUMAN: 0, UNSURE: 1, AI: 2 } as const;
	const best = new Map<number, Segment>();
	for (const s of segments) {
		if (s.verdict === 'HUMAN') continue;
		for (const i of s.paragraphs) {
			const cur = best.get(i);
			if (!cur || rank[s.verdict] > rank[cur.verdict]) best.set(i, s);
		}
	}
	return [...best.entries()].sort((a, b) => a[0] - b[0]).map(([index, segment]) => ({ index, segment }));
}
