---
title: Installing mods without breaking them
summary: MOSAIC now reads the whole archive before installing a mod, and asks you when it isn't sure.
date: 2026-12-10
cover: projects/mosaic/images/install-flow-cover.png
tags: [Mods, Coming soon]
---

# Installing mods without breaking them

Mod archives don't all look the same. Some hold a single mod, some hold several variants of one skin, and some ship extra folders that belong elsewhere on the SD card. MOSAIC used to guess, and it sometimes guessed wrong: each variant became its own mod, and archives it didn't recognize were copied as they were.

The next MOSAIC update changes that. MOSAIC now reads the whole archive first. When it holds a single, simple mod, it installs it right away like before. Otherwise, it shows you what it found and lets you choose what to install and which variant to keep.

## Before

![How MOSAIC installed a mod archive before](projects/mosaic/images/install-flow-before.png)

## In the next update

![How MOSAIC installs a mod archive in the next update](projects/mosaic/images/install-flow-after.png)

## Also in this update

### Mods with extras

Some downloads hold a whole pack: a mod and its extras, alternate voices, and so on. MOSAIC now lists everything in the download with its preview and its `info.toml`, and you tick the ones you want.

![Choosing what to install from a mod pack](projects/mosaic/images/install-extras.png)

### Clearing temporary files

The toast shown while clearing temporary files now has a progress bar.

![Progress bar while clearing temporary files](projects/mosaic/images/temp-files-progress.png)

### Reset Electron store

The Reset Electron store option has moved to the Advanced tab in Settings. It's hidden by default and appears when you press `Ctrl+Alt+R`.

All of this will ship with the next MOSAIC update. You can follow the changes in [pull request #17](https://github.com/FIREXDF/MOSAIC/pull/17).
