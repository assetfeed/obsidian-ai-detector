import { App, Modal } from 'obsidian';
import { Check, flagged } from './parse';
import { S, format } from './strings';

const VERDICT_LABEL = { AI: S.verdictAI, HUMAN: S.verdictHuman, UNSURE: S.verdictUnsure } as const;

export class ResultModal extends Modal {
	constructor(app: App, private check: Check, private paragraphs: string[]) {
		super(app);
	}

	onOpen(): void {
		const { contentEl, check } = this;
		this.setTitle(S.modalTitle);
		contentEl.addClass('assetfeed-ai-detector');

		const stats = contentEl.createDiv({ cls: 'assetfeed-ai-stats' });
		const stat = (label: string, value: string) => {
			const box = stats.createDiv({ cls: 'assetfeed-ai-stat' });
			box.createDiv({ cls: 'assetfeed-ai-stat-value', text: value });
			box.createDiv({ cls: 'assetfeed-ai-stat-label', text: label });
		};
		stat(S.shareLabel, `${Math.round(check.aiFraction * 100)}%`);
		stat(S.verdictLabel, check.verdict ? VERDICT_LABEL[check.verdict] : S.verdictUnsure);
		stat(S.wordsLabel, check.words.toLocaleString('en-US'));

		contentEl.createEl('h4', { text: S.flaggedTitle });
		const items = flagged(check.segments);
		if (items.length === 0) {
			contentEl.createEl('p', { text: S.noFlagged });
		}
		for (const { index, segment } of items) {
			const text = this.paragraphs[index];
			if (text === undefined) continue;
			const item = contentEl.createDiv({ cls: ['assetfeed-ai-item', `assetfeed-ai-${segment.verdict.toLowerCase()}`] });
			item.setAttribute('role', 'group');
			item.setAttribute('aria-label', VERDICT_LABEL[segment.verdict]);
			const meta = segment.score === null
				? format(S.paragraphOnly, index + 1)
				: format(S.paragraphMeta, index + 1, segment.words, Math.round(segment.score * 100));
			item.createDiv({ cls: 'assetfeed-ai-meta', text: `${VERDICT_LABEL[segment.verdict]}. ${meta}` });
			item.createDiv({ cls: 'assetfeed-ai-text', text: text.length > 400 ? `${text.slice(0, 400)}...` : text });
		}

		contentEl.createEl('p', { cls: 'assetfeed-ai-note', text: S.disclaimer });
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
