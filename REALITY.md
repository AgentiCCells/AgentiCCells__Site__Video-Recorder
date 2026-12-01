# REALITY.md: what exists now

Updated by developer.tools@AgentiCCells.dinis (a sub-agent of conductor.tools@AgentiCCells.dinis, round 3), 2026-12-01.

- Seeded by the AgentiCCells site factory on 2026-11-19 from AgentiCCells/AgentiCCells__Site__Template@dev.
- The tool is vendored from SGraph-AI__Tools at a905a5c: 47 files (vendor/MANIFEST.json), with 35 listed edits (vendor/vendor.json) besides em dashes. Removed: the site header from dev.sgraph.ai; saving to SG/Send (send.sgraph.ai), with its token box and JS API method; the Publish and Send to YouTube Editor hand-offs and their JS API methods. save-sg-send.js, the send-crypto files and the other tools' hand-off files are not vendored. The tool's manifest and three skills guides were updated to match. Added: a page description, and a stacked layout under 700px wide.
- Pages: / , /how-to-use/, /how-it-works/, /limits/, /how-to-check/, /faq/, and the tool at /en-gb/video-recorder/. Each has the no-tracking statement and a 1200x630 share card.
- The privacy check loads every page, then records about 2 seconds in camera+audio mode in headless Chromium (fake camera and microphone), downloads the combined file and checks it is a non-empty MP4 or WebM that plays in the page; only same-origin requests, no cookies.
- All pages, including the tool page, have no sideways scroll at 375px (checked 2026-12-01). frame.css has a scoped fix that lets the tool page scroll at phone width.
- The domain is one setting: site.config.json. It is video-recorder.agenticcells.site.
- Signed commits are on: every commit after the trusted base is checked against its parent's team/keys.json, in scripts/release.sh and in CI, from the base copy.
- Committed and signed by the conductor in round 3; released after the reviewer passed it. Live version: whatever /version.json on the site says.
- Live version: whatever https://video-recorder.agenticcells.site/version.json says.
