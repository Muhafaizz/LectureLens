const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path"),
  { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: process.argv[2] || "chrome" },
  );
  try {
    const p = await browser.newPage({
      offline: true,
      viewport: { width: 1366, height: 768 },
    });
    p.setDefaultTimeout(8000);
    const errors = [],
      requests = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (/^https?:/.test(r.url())) requests.push(r.url());
    });
    const click = (selector) => p.locator(selector).click(),
      text = (selector) => p.locator(selector).innerText(),
      count = (selector) => p.locator(selector).count();
    await p.goto(
      pathToFileURL(path.resolve(process.argv[3] || "index.html")).href,
    );
    const cd = await p.context().newCDPSession(p);
    const heap = async () => {
      await cd.send("HeapProfiler.collectGarbage");
      return (
        (await cd.send("Runtime.getHeapUsage")).usedSize / 1048576
      ).toFixed(2);
    };
    console.log(
      process.platform,
      require("node:os").release(),
      browser.version(),
      "JS heap MiB initial",
      await heap(),
    );
    const layout = async () => {
      for (const width of [320, 390, 768, 1024, 1366]) {
        await p.setViewportSize({ width, height: 820 });
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          "Overflow at " + width,
        );
      }
    };
    assert.equal(await count("#lines button"), 8);
    await layout();
    await click("#play");
    await p.waitForFunction(() => document.querySelector("#seek").value > 0);
    await click("#play");
    await click("#speed");
    await p.fill("#search", "LIFO");
    assert.equal(await count("#lines button"), 1);
    await click("[data-tab=cards]");
    await click("#flip");
    assert.ok(await p.isVisible("#answer"));
    await click("#next");
    await click("#back");
    await click("[data-tab=ask]");
    await p.fill("#question", "prinsip FIFO");
    await click("#ask button");
    assert.match(await text("#results"), /FIFO/);
    await p.locator("[data-ref]").first().click();
    assert.equal(await count("#lines button"), 8);
    await click("[data-tab=quiz]");
    for (let i = 0; i < 8; i++) {
      await p.locator(".choices button").first().click();
      assert.equal(await count(".choices .correct"), 1);
      await click("#advance");
    }
    assert.match(await text("#content"), /selesai/);
    await click("#retry");
    await click("#open");
    await click("#process");
    assert.ok(await text("#status"));
    await p.fill("#material", "<b>topik</b>");
    await p.fill(
      "#raw",
      "[00:00] <img src=x onerror=alert(1)> Belajar array.\n[00:02] Waktu proses cepat.",
    );
    await click("#process");
    assert.equal(await count("#lines img"), 0);
    assert.equal(await text("#title"), "<b>topik</b>");
    await click("#edit");
    await p.fill("#raw", "Materi setelah perubahan.");
    await click("#process");
    assert.match(await text("#lines"), /perubahan/);
    await click("#open");
    await p.setInputFiles("#source", {
      name: "uji.srt",
      mimeType: "text/plain",
      buffer: Buffer.from(
        "1\n00:00:04,000 --> 00:00:06,000\nData uji penting.",
      ),
    });
    await click("#process");
    await p.locator("#importer").waitFor({ state: "hidden" });
    assert.match(await text("#lines"), /00:04/);
    const down = p.waitForEvent("download");
    await click("#save");
    const file = await down;
    assert.equal(file.suggestedFilename(), "LectureLens.txt");
    assert.match(
      require("node:fs").readFileSync(await file.path(), "utf8"),
      /Data uji/,
    );
    await p.evaluate(() => {
      window.print = () => (document.body.dataset.print = "yes");
    });
    await click("#print");
    assert.equal(await p.getAttribute("body", "data-print"), "yes");
    assert.match(await p.locator("#paper").textContent(), /Data uji/);
    await click("#help");
    await click("#demo");
    assert.equal(await count("#lines button"), 8);
    await click("#open");
    await p.setInputFiles("#source", {
      name: "rusak.mp3",
      mimeType: "audio/mpeg",
      buffer: Buffer.from("bad"),
    });
    await click("#process");
    await p.waitForSelector("#status.error");
    await click("#cancel");
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
    console.log("PASS, offline smoke test, JS heap MiB after", await heap());
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
