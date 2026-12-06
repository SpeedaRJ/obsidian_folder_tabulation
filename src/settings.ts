import {
	App,
	Platform,
	PluginSettingTab,
	Setting,
} from "obsidian";

import FolderTabulation from "../main";
import { isOpenFileBehavior } from "./definitions";

export default class FolderTabulationSettingsTab extends PluginSettingTab {
	private readonly plugin: FolderTabulation;

	constructor(app: App, plugin: FolderTabulation) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();

		const openBehaviorOptions: Record<string, string> = {
			same: "Same tab",
			tab: "New tab",
			split: "New split",
		};
		if (!Platform.isMobile) {
			openBehaviorOptions.window = "New window";
		}

		const currentOpenBehavior =
			Platform.isMobile && this.plugin.settings.newTab === "window"
				? "tab"
				: this.plugin.settings.newTab;

		new Setting(containerEl)
			.setName("Open file in")
			.setDesc(
				Platform.isMobile
					? "Choose where to open the next file: same tab, new tab, or new split."
					: "Choose where to open the next file: same tab, new tab, new split, or new window."
			)
			.addDropdown((dropdown) => {
				dropdown
					.addOptions(openBehaviorOptions)
					.setValue(currentOpenBehavior)
					.onChange(async (value) => {
						if (isOpenFileBehavior(value)) {
							this.plugin.settings.newTab = value;
							await this.plugin.saveSettings();
						}
					});
			});

		new Setting(containerEl)
			.setName("Hide navigation buttons")
			.setDesc("Hide the previous and next file buttons in the view header.")
			.addToggle((toggle) => {
				toggle
					.setValue(this.plugin.settings.hideButtons)
					.onChange(async (value) => {
						this.plugin.settings.hideButtons = value;
						await this.plugin.saveSettings();
					});
			});
	}
}
