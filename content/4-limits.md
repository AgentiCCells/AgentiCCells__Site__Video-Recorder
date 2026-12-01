---
title: Limits: Video Recorder
description: What the Video Recorder can and cannot do: browser support for each capture mode, where recordings are kept, what happens when the tab closes, and what is not in this version.
path: /limits/
nav: Limits
order: 4
---
# Limits

## Browser support

The tool uses your browser's own media features, so what you can record depends on the browser. It needs a secure page (HTTPS or `localhost`), which this site is.

- **Camera and microphone** need `getUserMedia`, which current versions of Chrome, Edge, Firefox and Safari have, on computers and on phones. If it is missing, the Camera button is greyed out.
- **Screen** needs `getDisplayMedia`. Desktop browsers have it; most phone browsers do not. If it is missing, the Screen button is greyed out.
- **Tab audio** (the sound of the shared tab or screen) depends on the browser and the system. The upstream guide says Chrome and Edge offer a "share audio" box in the picker, while Firefox and Safari do not give the sound of a shared screen. Without it, the recording has no sound. On macOS, the sound of the whole system needs extra software.
- **Viz** needs the Web Audio API and a canvas that can be recorded (`captureStream`).
- **Formats.** The tool records MP4 (H.264) if your browser can, otherwise WebM; Firefox records WebM. Screen recordings are WebM where the browser can record WebM. Audio-only recordings are always asked for as WebM with Opus; the tool has no other choice for them, so a browser that cannot record WebM audio cannot make an audio-only recording.
- **Screen recording must be started with a click.** Browsers do not let a script open the screen picker, so the JS API cannot start a screen recording on its own.

## Where recordings are kept

- **In the page's memory only.** While you record, the pieces of the recording are kept in the page; on Stop they become one file per output, held by your browser for that page. Nothing is written to cookies, local storage or any database, and nothing is sent anywhere.
- **One tab inside the page per recording.** Each recording opens in its own tab next to Preview. Closing that tab with its × removes it from the page.
- **When you close or reload the page, every recording is gone.** The tool does not warn you first. Download what you want to keep before you leave.
- **Size.** Long or high-quality recordings use a lot of memory. The size counter changes colour at 400 MB and again at 500 MB, but the tool does not stop recording at any size. Your device's memory is the limit. A rough guide: at the default 2.5 Mbps, an hour of video is about 1.1 GB (2.5 million bits a second times 3,600 seconds, divided by 8), and All streams records more than one file at once.
- **Download links last ten seconds.** A download button makes a fresh link each time you select it, and the tool removes it ten seconds later. Select the button again if a download did not start.

## Other limits

- **Saving to SG/Send is not in this version.** The upstream tool could encrypt a recording and upload it to SG/Send (send.sgraph.ai) to share as a link. This site removes that, so nothing can be uploaded to another host. Download the file and share it as you choose.
- **No hand-off to other tools.** The upstream **Publish** and **Send to YouTube Editor** buttons opened other SGraph tools, which are not on this site; they are removed.
- **No editing.** There is no trimming, cutting or compressing.
- **Text on the vertical and infographic layouts.** These two layouts write the upstream project's name into the video: the vertical layout shows "SG/Send" and "Recorded with tools.sgraph.ai", and the infographic layout shows "tools.sgraph.ai" with the date. The landscape layout adds no text.
- **A hidden page can freeze the sound picture.** If you switch away from the page while recording with Viz, the picture may stop in places. The recording tab then offers to draw it again from the recorded sound, which takes as long as the recording at 1x (faster speeds leave the sound out).
- **On narrow screens** (under 700px wide when the page loads) the controls sit above the preview, and the page scrolls. Turning a phone after the page has loaded does not change this; reload the page.
- **Mobile.** The tool is built for a computer. On a phone, camera and microphone recording can work, but screen recording mostly does not.
