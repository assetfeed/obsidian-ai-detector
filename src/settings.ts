import { App, PluginSettingTab, Setting } from 'obsidian';
import type { SettingDefinitionItem } from 'obsidian';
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

	// Obsidian 1.13+: rendered from these definitions and indexed for settings search.
	getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: S.settingKeyName,
				desc: S.settingKeyDesc,
				render: (setting) => this.renderApiKey(setting),
			},
		];
	}

	// Fallback for Obsidian older than 1.13, which does not call getSettingDefinitions().
	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		this.renderApiKey(new Setting(containerEl));
	}

	private renderApiKey(setting: Setting): void {
		setting
			.setName(S.settingKeyName)
			.setDesc(S.settingKeyDesc)
			.addText((text) => {
				// A password field keeps the key hidden on screen.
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
