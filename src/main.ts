import { Editor, MarkdownFileInfo, MarkdownView, Notice, Plugin } from 'obsidian';
import { DetectorError, requestCheck } from './api';
import { ResultModal } from './modal';
import { toParagraphs } from './parse';
import { DEFAULT_SETTINGS, DetectorSettings, DetectorSettingTab } from './settings';
import { S } from './strings';

export default class AssetFeedAiDetectorPlugin extends Plugin {
	settings: DetectorSettings = DEFAULT_SETTINGS;

	async onload(): Promise<void> {
		await this.loadSettings();

		this.addCommand({
			id: 'check-note',
			name: S.commandNote,
			editorCallback: (editor: Editor, _ctx: MarkdownView | MarkdownFileInfo) => this.run(editor.getValue()),
		});
		this.addCommand({
			id: 'check-selection',
			name: S.commandSelection,
			editorCheckCallback: (checking: boolean, editor: Editor) => {
				const selection = editor.getSelection();
				if (!selection.trim()) return false;
				if (!checking) void this.run(selection);
				return true;
			},
		});

		this.addSettingTab(new DetectorSettingTab(this.app, this));
	}

	private async run(text: string): Promise<void> {
		if (!this.settings.apiKey) {
			new Notice(S.noKey);
			return;
		}
		const paragraphs = toParagraphs(text);
		if (paragraphs.length === 0) {
			new Notice(S.nothingToCheck);
			return;
		}

		const notice = new Notice(S.checking, 0);
		try {
			const check = await requestCheck(paragraphs.join('\n'), this.settings.apiKey);
			new ResultModal(this.app, check, paragraphs).open();
		} catch (e) {
			new Notice(e instanceof DetectorError ? e.message : S.errOther);
		} finally {
			notice.hide();
		}
	}

	async loadSettings(): Promise<void> {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, (await this.loadData()) as Partial<DetectorSettings> | null);
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}
}
