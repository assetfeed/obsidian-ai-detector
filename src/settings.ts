import { App, PluginSettingTab, Setting } from 'obsidian';
import type AssetFeedAiDetectorPlugin from './main';
import { S } from './strings';

export interface DetectorSettings {
	apiKey: string;
}

export const DEFAULT_SETTINGS: DetectorSettings = { apiKey: '' };

export class DetectorSettingTab extends PluginSettingTab {
	plugin: AssetFeedAiDetectorPlugin;

	constructor(app: App, plugin: AssetFeedAiDetectorPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName(S.settingKeyName)
			.setDesc(S.settingKeyDesc)
			.addText((text) => {
				text.inputEl.type = 'password';
				text
					.setPlaceholder(S.settingKeyPlaceholder)
					.setValue(this.plugin.settings.apiKey)
					.onChange(async (value) => {
						this.plugin.settings.apiKey = value.trim();
						await this.plugin.saveSettings();
					});
			});
	}
}
