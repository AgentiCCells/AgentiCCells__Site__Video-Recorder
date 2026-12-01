---
title: How it works: Video Recorder
description: How the Video Recorder captures camera, microphone and screen with your browser's media APIs and records them with MediaRecorder, with links to the code.
path: /how-it-works/
nav: How it works
order: 3
---
# How it works

Everything runs in your browser, in JavaScript you can read. Nothing is sent to a server: this site is plain files, and the tool makes no request while you record or save.

## Getting the camera, microphone and screen

[sg-capture.js](/core/sg-capture/v0/v0.1/v0.1.1/sg-capture.js) (375 lines) asks the browser for the sources you chose:

- **Camera and microphone** with the browser's `getUserMedia`. The camera is asked for at 1280x720 and 30 frames a second ("ideal" values, so the browser may give less). The microphone is asked for with echo cancellation and noise suppression on.
- **Screen** with `getDisplayMedia`, which shows the browser's own picker. Browsers allow this only straight after a click, which is why screen recording cannot be started from a script.

If the camera was not already on for a preview, then before recording starts [camera-warmup.js](/core/sg-recorder/v0/v0.1/v0.1.0/camera-warmup.js) watches the brightness of the first camera frames for up to 1.6 seconds, so the recording does not start with the dark frames many cameras give while they adjust.

## Recording

[recorder-pipeline.js](/core/sg-recorder/v0/v0.1/v0.1.0/recorder-pipeline.js) (779 lines) does the recording with the browser's `MediaRecorder`:

- Each output (combined, camera, screen, audio) has its own `MediaRecorder`. Each hands over a piece of the recording every 100 milliseconds, and the pieces are kept in the page's memory.
- The format is the first one your browser can record from this list, in [sg-video-recorder.js](/core/sg-video-recorder/v0/v0.1/v0.1.2/sg-video-recorder.js): MP4 (H.264 and AAC), MP4, then WebM (VP9 or VP8 with Opus). A screen recording prefers WebM, because the shared window can change size while you record. Audio on its own is recorded as WebM with Opus.
- On Stop, the pieces are joined into one file per output (a `Blob`). For WebM files the tool then writes the real length into the file header, because `MediaRecorder` leaves it at zero and some players then show the wrong length.

## Putting screen and camera together

When Screen and Camera are both on, the combined file is drawn on a canvas and recorded from it:

- **Landscape**: the screen with the camera in the bottom-right corner, in `mergeAsPiP` in [sg-capture.js](/core/sg-capture/v0/v0.1/v0.1.1/sg-capture.js).
- **Vertical (Shorts 9:16)**: [merge-vertical.js](/core/sg-recorder/v0/v0.1/v0.1.0/merge-vertical.js).
- **Infographic (tall tab)**: [merge-infographic.js](/core/sg-recorder/v0/v0.1/v0.1.0/merge-infographic.js).

Browsers slow down timers in a tab you are not looking at, and during a screen recording you are usually in another tab. So the canvas is redrawn from a small Web Worker timer, which browsers do not slow down in the same way.

## The sound picture (Viz)

[sg-audio-viz.js](/components/sg-audio-viz/v0/v0.1/v0.1.0/sg-audio-viz.js) feeds the microphone or tab sound through the Web Audio API's analyser and draws it on a canvas; [sg-audio-viz-draw.js](/components/sg-audio-viz/v0/v0.1/v0.1.0/sg-audio-viz-draw.js) holds the drawing styles. The canvas is recorded with the sound. If the page was hidden while you recorded, the picture may have stopped in places, and the recording tab offers to draw it again from the recorded sound.

## Playing back and saving

[ui-recording-tab.js](/en-gb/video-recorder/ui/ui-recording-tab.js) (212 lines) builds each recording's tab. The player ([sg-video-player.js](/components/sg-video-player/v0/v0.1/v0.1.0/sg-video-player.js)) plays the file from memory through a `blob:` address. A download button makes a link to the same file and clicks it, so your browser saves it; nothing is uploaded.

The JS API ([recorder-api.js](/en-gb/video-recorder/api/recorder-api.js)) also has `saveFolder`, in [save-folder.js](/en-gb/video-recorder/api/save-folder.js): it asks you for a folder (in browsers with the File System Access API) and writes the video and a `metadata.json` file into it, or downloads them where that API is missing.

## What we changed

The tool is copied from SGraph-AI__Tools at commit `a905a5c`. Every change we made, including removing the options that upload to other services:

{{CHANGES}}
