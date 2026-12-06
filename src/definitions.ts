import { FileView } from "obsidian";

export type OpenFileBehavior = "same" | "tab" | "split" | "window";

export function isOpenFileBehavior(value: unknown): value is OpenFileBehavior {
	return (
		value === "same" ||
		value === "tab" ||
		value === "split" ||
		value === "window"
	);
}

export interface FolderTabulationSettings {
	newTab: OpenFileBehavior;
	hideButtons: boolean;
}

export interface TabularFileConfiguration {
	view: FileView;
	buttonNext: HTMLElement;
	buttonPrev: HTMLElement;
}
