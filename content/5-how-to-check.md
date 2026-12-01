---
title: How to check: Video Recorder
description: How to check for yourself that this site sends your recordings nowhere: the network panel, and the request list we recorded.
path: /how-to-check/
nav: How to check
order: 5
---
# How to check

You do not need to trust us. Your browser can show you every request this site makes.

## In your browser

1. Open [the tool](/en-gb/video-recorder/).
2. Open the browser's developer tools (F12, or Cmd+Option+I on a Mac) and choose the **Network** tab. Tick **Disable cache** and reload the page.
3. Make a short recording: select **Start Recording**, wait a few seconds, select **Stop**, then select a **Download** button.
4. Look at the list. Every request goes to `{{DOMAIN}}`. When the first recording tab opens, the page fetches the player's own small files from this site; nothing goes to another host. You may also see `blob:` entries: those are files inside your own browser, not network requests.
5. In the **Application** or **Storage** tab, look under Cookies, Local storage and IndexedDB: the tool puts nothing there.

For a stronger check, load the tool, then switch off your network (or turn on flight mode), and record and download. It still works.

## What we recorded

Our privacy check loads every page in a headless Chromium browser with a fake camera and microphone, makes one short recording, downloads it, and records every request; it must pass before each release. The list below was recorded on the date shown.

{{REQUESTS}}
