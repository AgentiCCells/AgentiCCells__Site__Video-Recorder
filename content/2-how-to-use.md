---
title: How to use: Video Recorder
description: Step by step: choose what to record (camera, microphone, screen or a sound picture), record, pause, stop, play it back and download it.
path: /how-to-use/
nav: How to use
order: 2
---
# How to use it

## Choose what to record

1. Open [the tool](/en-gb/video-recorder/).
2. Optional: type a **Recording name**. It becomes the tab title and the start of the file name.
3. Under **Mode**, set the three columns, as below.
4. Optional: open **Options**, as below.

### Mode

- **Screen**: Off or On. When it is on, your browser asks which tab, window or screen to share when you start recording.
- **Audio**: Off, **Mic** (your microphone) or **Tab** (the sound of the tab or screen you share; only with Screen on).
- **Camera / Viz**: Off, **Camera**, or **Viz** (a moving picture drawn from the sound; it needs Mic or Tab audio).

### Options

- **Output streams**: **1 stream** (one file), **All streams** (one combined file plus each source on its own) or **Split** (each source on its own, no combined file).
- **Quality**: 1, 2.5 (the default) or 5 Mbps for video.
- **Layout** (Screen and Camera together only): **Landscape** (camera in the corner of the screen picture), **Vertical (Shorts 9:16)**, or **Infographic (tall tab)**.
- **Viz style** (Viz only): the kind of sound picture, such as Smooth EQ, Bars or Waveform.

## Record

1. Optional, with Camera on: select **Preview** to see the camera before you start.
2. Select **Start Recording**. The first time, your browser asks to use the camera and microphone; allow it. If Screen is on, pick what to share. To record a tab's sound, tick the browser's "share audio" box in that picker.
3. The timer and the size counter run while you record. Select **Pause** and **Resume** as you need; the paused time is left out.
4. Select **Stop**.

## Play it back and save it

1. The recording opens in a new tab inside the page (Recording 1, Recording 2, and so on), with a player.
2. Under **Download**, select a button. **Combined** is the main file; with All streams or Split you also get **Screen**, **Camera** and **Audio** files. Your browser saves the file, named from the recording name, the source and the format, such as `team-meeting-combined.mp4`.
3. Start another recording whenever you like. Each one gets its own tab; close a tab with its × when you no longer need it.

## When you are done

Download every recording you want to keep, then close the page. Recordings exist only in that page: when it closes or reloads they are gone, and this site has no copy.

## For developers

The tool has a JavaScript API (`window.__tool`) for scripts and browser automation. Select **JS API** in the bar at the bottom of the tool to see its methods, a console, the tool's manifest and three guides (for people, for Playwright and for the API).
