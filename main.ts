import { FileView, Plugin, WorkspaceLeaf } from "obsidian";

import {
	FolderTabulationSettings,
	isOpenFileBehavior,
	TabularFileConfiguration,
} from "./src/definitions";
import FolderTabulationHelper from "./src/helper";
import FolderTabulationSettingsTab from "./src/settings";

const DEFAULT_SETTINGS: FolderTabulationSettings = {
	newTab: "same",
	hideButtons: false,
};

export default class FolderTabulation extends Plugin {
	settings: FolderTabulationSettings = { ...DEFAULT_SETTINGS };

	private readonly openViews = new Map<
		WorkspaceLeaf,
		TabularFileConfiguration
	>();
	private readonly helper = new FolderTabulationHelper(this.app);

	async onload(): Promise<void> {
		await this.loadSettings();

		this.addCommand({
			id: "move-to-next-file-in-folder",
			name: "Move to next file in folder",
			checkCallback: (checking: boolean) => {
				const activeView = this.app.workspace.getActiveViewOfType(FileView);
				if (activeView?.file) {
					if (!checking) {
						void this.tabulate(true);
					}
					return true;
				}
				return false;
			},
		});

		this.addCommand({
			id: "move-to-prev-file-in-folder",
			name: "Move to previous file in folder",
			checkCallback: (checking: boolean) => {
				const activeView = this.app.workspace.getActiveViewOfType(FileView);
				if (activeView?.file) {
					if (!checking) {
						void this.tabulate(false);
					}
					return true;
				}
				return false;
			},
		});

		this.addSettingTab(new FolderTabulationSettingsTab(this.app, this));

		this.registerEvent(
			this.app.workspace.on(
				"active-leaf-change",
				(leaf: WorkspaceLeaf | null) => {
					if (leaf) {
						this.syncLeaf(leaf);
					}
				}
			)
		);

		this.registerEvent(
			this.app.workspace.on("file-open", () => {
				const activeView =
					this.app.workspace.getActiveViewOfType(FileView);
				if (activeView) {
					this.syncLeaf(activeView.leaf);
				}
			})
		);

		this.registerEvent(
			this.app.workspace.on("layout-change", () => {
				this.syncAllLeaves();
			})
		);

		this.app.workspace.onLayoutReady(() => {
			this.syncAllLeaves();
		});
	}

	onunload(): void {
		this.removeAllButtons();
	}

	private removeLeafButtons(leaf: WorkspaceLeaf): void {
		const config = this.openViews.get(leaf);
		if (!config) return;
		config.buttonNext.remove();
		config.buttonPrev.remove();
		this.openViews.delete(leaf);
	}

	private removeAllButtons(): void {
		for (const config of this.openViews.values()) {
			config.buttonNext.remove();
			config.buttonPrev.remove();
		}
		this.openViews.clear();
	}

	private syncLeaf(leaf: WorkspaceLeaf): void {
		if (this.settings.hideButtons || !(leaf.view instanceof FileView)) {
			this.removeLeafButtons(leaf);
			return;
		}

		const existing = this.openViews.get(leaf);
		if (existing && existing.view !== leaf.view) {
			this.removeLeafButtons(leaf);
		}

		let config = this.openViews.get(leaf);
		if (!config) {
			const buttonNext = leaf.view.addAction(
				"arrow-right-to-line",
				"Tab to next file",
				async () => {
					await this.tabulate(true, leaf);
				}
			);
			buttonNext.addClasses([
				"folder-tabulation-button",
				"folder-tabulation-next",
			]);

			const buttonPrev = leaf.view.addAction(
				"arrow-left-to-line",
				"Tab to previous file",
				async () => {
					await this.tabulate(false, leaf);
				}
			);
			buttonPrev.addClasses([
				"folder-tabulation-button",
				"folder-tabulation-prev",
			]);

			config = {
				view: leaf.view,
				buttonNext,
				buttonPrev,
			};
			this.openViews.set(leaf, config);
		}

		const currentFileName = leaf.view.file?.name ?? "";
		this.helper.setButtonDisplay(
			currentFileName,
			config.buttonNext,
			config.buttonPrev,
			this.settings
		);
	}

	private syncAllLeaves(): void {
		if (this.settings.hideButtons) {
			this.removeAllButtons();
			return;
		}

		const liveLeaves = new Set<WorkspaceLeaf>();
		this.app.workspace.iterateAllLeaves((leaf) => {
			liveLeaves.add(leaf);
		});

		for (const leaf of [...this.openViews.keys()]) {
			if (!liveLeaves.has(leaf)) {
				this.removeLeafButtons(leaf);
			}
		}

		for (const leaf of liveLeaves) {
			this.syncLeaf(leaf);
		}
	}

	private async tabulate(
		next: boolean,
		targetLeaf?: WorkspaceLeaf
	): Promise<void> {
		if (targetLeaf) {
			this.app.workspace.setActiveLeaf(targetLeaf, { focus: true });
		}
		await this.helper.processTabulation(next, this.settings);
	}

	async loadSettings(): Promise<void> {
		const loaded = (await this.loadData()) as Record<
			string,
			unknown
		> | null;
		const rawNewTab = loaded?.newTab === "pane" ? "split" : loaded?.newTab;
		this.settings = {
			newTab: isOpenFileBehavior(rawNewTab)
				? rawNewTab
				: DEFAULT_SETTINGS.newTab,
			hideButtons:
				typeof loaded?.hideButtons === "boolean"
					? loaded.hideButtons
					: DEFAULT_SETTINGS.hideButtons,
		};
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
		this.syncAllLeaves();
	}
}
