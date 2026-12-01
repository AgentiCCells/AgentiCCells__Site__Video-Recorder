// Uses the Video Recorder once, for scripts/privacy-check.mjs: records about 2 seconds from the fake camera and
// microphone that privacy-check.mjs gives Chromium, stops, then downloads the recording from its tab and checks
// the file is a real WebM or MP4 of non-zero size. Returns a short note for the request list.
// Written by developer.tools@AgentiCCells.dinis, 2026-12-01. Apache-2.0.
import { readFileSync } from 'node:fs';
const until = async (page, fn, what, ms) => {
  for (const end = Date.now() + ms; Date.now() < end; await page.waitForTimeout(100)) if (fn(await page.evaluate(() => window.__tool.getStatus()))) return;
  throw new Error(`timed out waiting for ${what}`);
};
export default async function use(page) {
  await page.waitForFunction(() => window.__tool && document.querySelector('#btn-record'), null, { timeout: 20000 });
  // Camera on, microphone on: the camera+audio mode (no screen picker needed).
  await page.click('#cam-opts [data-cam="camera"]');
  await page.click('#audio-opts [data-audio="mic"]');
  const mode = await page.evaluate(async () => (await window.__tool.getConfig()).mode);
  if (mode !== 'camera+audio') throw new Error(`expected mode camera+audio, got ${mode}`);
  await page.click('#btn-record');
  await until(page, (s) => s.status === 'recording', 'the recording to start', 30000);
  await page.waitForTimeout(2000);
  await page.click('#btn-stop');
  await until(page, (s) => s.hasBlob, 'the recording to be ready', 20000);
  const status = await page.evaluate(() => window.__tool.getStatus());
  if (!(status.sizeBytes > 0) || status.durationMs < 1500) throw new Error(`recording too small: ${JSON.stringify(status)}`);
  // The recording opens in its own tab with a player and download buttons; download the combined file.
  const btn = page.locator('.rec-btn--dl-primary').first();
  await btn.waitFor({ timeout: 10000 });
  const [download] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }), btn.click()]);
  const file = readFileSync(await download.path());
  const name = download.suggestedFilename();
  const webm = file.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
  const mp4 = file.subarray(4, 8).toString('latin1') === 'ftyp';
  if (!file.length || !(webm || mp4)) throw new Error(`download ${name} is not a WebM or MP4 file (${file.length} bytes)`);
  // The player in the tab must have loaded the recording.
  const playable = await page.evaluate(async () => {
    const v = document.querySelector('sg-video-player')?.shadowRoot?.querySelector('video');
    return !!v && v.readyState >= 1;
  });
  if (!playable) throw new Error('the recording tab player did not load the recording');
  return `recorded ${(status.durationMs / 1000).toFixed(1)} s from the fake camera and microphone; downloaded ${name} (${file.length} bytes, ${webm ? 'WebM' : 'MP4'}) and it played in the page`;
}
