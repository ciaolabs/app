// Run from apps/platform against a production build with Chrome installed.
// node scripts/measure-home.mjs http://127.0.0.1:3000/
import { chromium } from "@playwright/test";

const url = process.argv[2] ?? "http://127.0.0.1:3000/";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (let run = 1; run <= 5; run++) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false, latency: 75, downloadThroughput: 500000, uploadThroughput: 250000,
    });
    const responses = new Map();
    let bytes = 0, scripts = 0, artwork = 0;
    cdp.on("Network.responseReceived", ({ requestId, response, type }) => {
      responses.set(requestId, { url: response.url, type });
    });
    cdp.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => {
      const response = responses.get(requestId);
      if (!response) return;
      bytes += encodedDataLength;
      if (response.type === "Script") scripts += encodedDataLength;
      if (/hero-sun|connector-blob/.test(response.url)) artwork += encodedDataLength;
    });
    await page.addInitScript(() => {
      window.lcp = 0;
      new PerformanceObserver(list => {
        window.lcp = list.getEntries().at(-1).startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    await page.goto(url, { waitUntil: "commit" });
    await page.waitForTimeout(5000);
    const metrics = await page.evaluate(() => {
      const canvas = document.querySelector(".interactive-dot-background canvas");
      return {
        load: Math.round(performance.getEntriesByType("navigation")[0].loadEventEnd),
        lcp: Math.round(window.lcp),
        shaderPixels: canvas ? canvas.width * canvas.height : null,
      };
    });
    if (!metrics.load || !metrics.lcp || !artwork) throw new Error("Incomplete navigation");
    console.log(JSON.stringify({ run, bytes, scripts, artwork, ...metrics }));
    await page.close();
  }
} finally {
  await browser.close();
}
