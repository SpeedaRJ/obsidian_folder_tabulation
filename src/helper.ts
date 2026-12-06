import {
	App,
	FileView,
	Platform,
	TFile,
	WorkspaceLeaf,
} from "obsidian";

import { FolderTabulationSettings } from "./definitions";

const NON_FILE_VIEW_TYPES = new Set([
	"backlink",
	"outgoing-link",
	"outline",
	"localgraph",
	"file-properties",
]);

export default class FolderTabulationHelper {
	constructor(private readonly app: App) {}

	async processTabulation(
		next: boolean,
		settings: FolderTabulationSettings
	): Promise<void> {
		const currentFile = this.app.workspace.getActiveFile();
		const folder = currentFile?.parent;
		if (!currentFile || !folder) {
			return;
		}

		const files: TFile[] = this.sortFiles(
			folder.children.filter(
				(file): file is TFile => file instanceof TFile
			)
		);
		if (files.length) {
			const nextFile: TFile | null = this.getNextFile(
				files,
				currentFile.name,
				next
			);

			if (nextFile === null) {
				return;
			}

			const existingLeaf = this.findOpenLeaf(nextFile);
			if (existingLeaf) {
				if (
					existingLeaf.isDeferred &&
					typeof existingLeaf.loadIfDeferred === "function"
				) {
					await existingLeaf.loadIfDeferred();
				}
				this.app.workspace.setActiveLeaf(existingLeaf, { focus: true });
				existingLeaf.getContainer()?.win?.focus();
			} else {
				await this.openFile(nextFile, settings);
			}
		}
	}

	private findOpenLeaf(file: TFile): WorkspaceLeaf | null {
		const matches: WorkspaceLeaf[] = [];
		this.app.workspace.iterateAllLeaves((leaf) => {
			const root = leaf.getRoot();
			if (
				root === this.app.workspace.leftSplit ||
				root === this.app.workspace.rightSplit
			) {
				return;
			}

			if (leaf.view instanceof FileView) {
				if (leaf.view.file?.path === file.path) {
					matches.push(leaf);
				}
				return;
			}

			if (leaf.isDeferred) {
				const viewState = leaf.getViewState();
				if (
					!NON_FILE_VIEW_TYPES.has(viewState.type) &&
					viewState.state?.file === file.path
				) {
					matches.push(leaf);
				}
			}
		});
		return matches[0] ?? null;
	}

	private sortFiles(files: TFile[]): TFile[] {
		const explorerLeaf =
			this.app.workspace.getLeavesOfType("file-explorer")[0];
		const rawSortOrder = explorerLeaf?.getViewState().state?.sortOrder;
		const sortOrder =
			typeof rawSortOrder === "string" ? rawSortOrder : "alphabetical";

		const compareByName = (a: TFile, b: TFile): number =>
			a.basename.localeCompare(b.basename, undefined, {
				numeric: true,
				sensitivity: "base",
			}) ||
			a.name.localeCompare(b.name, undefined, {
				numeric: true,
				sensitivity: "base",
			});

		return [...files].sort((a, b) => {
			switch (sortOrder) {
				case "alphabeticalReverse":
					return compareByName(b, a);
				case "byModifiedTime":
					return b.stat.mtime - a.stat.mtime || compareByName(a, b);
				case "byModifiedTimeReverse":
					return a.stat.mtime - b.stat.mtime || compareByName(a, b);
				case "byCreatedTime":
					return b.stat.ctime - a.stat.ctime || compareByName(a, b);
				case "byCreatedTimeReverse":
					return a.stat.ctime - b.stat.ctime || compareByName(a, b);
				case "alphabetical":
				default:
					return compareByName(a, b);
			}
		});
	}

	private getNextFile(
		files: TFile[],
		currentFileName: string,
		next: boolean
	): TFile | null {
		if (files.length <= 1) {
			return null;
		}
		const currentFileIndex = files.findIndex(
			(file) => file.name === currentFileName
		);
		if (currentFileIndex === -1) {
			return null;
		}
		const nextIndex = next
			? (currentFileIndex + 1) % files.length
			: (currentFileIndex - 1 + files.length) % files.length;
		return files[nextIndex] ?? null;
	}

	private async openFile(
		nextFile: TFile,
		settings: FolderTabulationSettings
	): Promise<void> {
		let leaf: WorkspaceLeaf;
		switch (settings.newTab) {
			case "tab":
				leaf = this.app.workspace.getLeaf("tab");
				break;
			case "split":
				leaf = this.app.workspace.getLeaf("split");
				break;
			case "window":
				leaf = this.app.workspace.getLeaf(
					Platform.isMobile ? "tab" : "window"
				);
				break;
			case "same":
			default:
				leaf = this.app.workspace.getLeaf(false);
				break;
		}
		await leaf.openFile(nextFile);
	}

	setButtonDisplay(
		currentFileName: string,
		buttonNext: HTMLElement,
		buttonPrev: HTMLElement,
		settings: FolderTabulationSettings
	): void {
		const shouldHide = settings.hideButtons || currentFileName === "";
		buttonNext.toggleClass("folder-tabulation-hidden", shouldHide);
		buttonPrev.toggleClass("folder-tabulation-hidden", shouldHide);
	}
}
