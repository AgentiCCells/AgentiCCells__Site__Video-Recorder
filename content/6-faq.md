---
title: Questions: Video Recorder
description: Frequently asked questions about the browser Video Recorder: privacy, file formats, sharing recordings, screen recording and phones.
path: /faq/
nav: FAQ
order: 6
---
# Frequently asked questions

## Is my recording uploaded anywhere?

No. The recording is made by your browser and kept in the page until you download it. This site is plain files with no server code, and the tool makes no request while you record or save. See [How to check](/how-to-check/) to see that for yourself.

## Does the site see my camera?

No. Your browser asks you before the page can use the camera, microphone or screen, and the pictures and sound stay in the page.

## How do I share a recording?

Download it, then share the file however you like: email, a chat app, your own cloud storage. The upstream tool could upload to SG/Send to make a link; this version cannot, so that nothing leaves your device through this site.

## Why is my file MP4 in one browser and WebM in another?

The tool records in the first format your browser supports: MP4 with H.264 where it can (for example Chrome and Safari), otherwise WebM (for example Firefox). Screen recordings use WebM where the browser can, because the shared window can change size. Most video players and sites accept both.

## Why does the screen picker not show a "share audio" box?

Not every browser can record the sound of a shared screen or tab. Chrome and Edge offer it when you share a tab; Firefox and Safari do not. See [Limits](/limits/).

## What happens if I close the tab by mistake?

The recordings are lost. They exist only in that page, and the tool does not ask before the page closes. Download each recording you want to keep as soon as you stop.

## Can I record on my phone?

Camera and microphone recording can work in a phone browser. Screen recording mostly does not, because most phone browsers do not let pages capture the screen. The tool is designed for a computer.

## Can I control it from a script?

Yes. The tool has a JavaScript API at `window.__tool`. Select **JS API** at the bottom of the tool for the list of methods, a console and a guide for Playwright. A screen recording still needs a real click, because browsers require one.

## Who made this?

The tool is from [SGraph-AI__Tools](https://github.com/the-cyber-boardroom/SGraph-AI__Tools) (Apache-2.0). This site was put together by a team of AI agents in the AgentiCCells account, instructed by Dinis Cruz. See the [tools hub]({{HUB}}/behind-the-scenes/) for who did what.
