# Folder Tabulation

A simple plugin for Obsidian designed to help you navigate your vault by enabling you to move through files in a single folder like tabs in a web browser.

## Features

The plugin gives you the following:

1. Enables two new commands that let you move to the next and previous files in a folder relative to the current file (supports the 6 default sort orders within Obsidian's File Explorer).  
2. If you reach the end of the folder, the files will loop.
3. You can choose whether you want the next file to open in the same tab, a new tab, a new split, or a new window (desktop only).
4. If a file is already open, it will be focused (this applies to tabs, windows, and splits).
5. The plugin adds two buttons to the view header above the editor so you can cycle between files. The buttons can be hidden from the settings menu.[^1]

## Installation

The plugin is available in the Obsidian Community plugins directory.

If you prefer alternative installation methods, you can install it manually or use the BRAT plugin.

### BRAT

Use the [Obsidian BRAT plugin](https://github.com/TfTHacker/obsidian42-brat) and install it using the link to this repository:  
`https://github.com/SpeedaRJ/obsidian_folder_tabulation`

### Manually

1. Download the latest release files (`main.js`, `manifest.json`, and `styles.css`) from the [Releases](https://github.com/SpeedaRJ/obsidian_folder_tabulation/releases) page.
2. Inside your Obsidian plugins folder (`<vault>/.obsidian/plugins/`), create the folder `folder-tabulation`.
3. Move the downloaded files into the `folder-tabulation` folder.

Alternatively, you can build the plugin yourself by downloading the source code (`zip`/`tar.gz` from the Releases page) and running `npm i` and `npm run build` inside the extracted folder.

## Demo

Below is a demonstration of the plugin in action. I bound my hotkeys to the following key-bindings:

- `Ctrl + Shift + ]` - Move to the next file
- `Ctrl + Shift + [` - Move to the previous file

![Demo](./assets/demo_folder_tabulation.gif)

[^1]: To change their color, override `--folder-tabulation-next-button-color` and `--folder-tabulation-prev-button-color` in a CSS snippet. The default color is your Obsidian icon color (`--icon-color`).

*If you find this plugin helpful and want to support me!*
<a href="https://ko-fi.com/speedarj"><img src="https://storage.ko-fi.com/cdn/logomarkLogo.png" alt="Buy Me a Coffee at ko-fi.com" height="16" /></a>
