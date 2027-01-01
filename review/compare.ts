import { catalogKeys } from "../keys.ts";
import { execFileSync } from "node:child_process";
import {
  appendFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { gzipSync } from "node:zlib";
import { chromium } from "@playwright/test";
import { PNG } from "pngjs";
import { forestWalk } from "./forest.ts";
import { installProbe } from "./probe.ts";

const referenceRef = process.argv[2] ?? "origin/main";
const base = git(
  "rev-parse",
  "--verify",
  "--end-of-options",
  referenceRef + "^{commit}",
)
  .toString()
  .trim();
const out = "test-results/review";
mkdirSync(out, { recursive: true });

function git(...args: string[]) {
  return execFileSync("git", args, { maxBuffer: 32 * 1024 * 1024 });
}

// Serve only committed public files from the reference, without installing
// its dependencies or running any baseline build scripts.
function assets(reference: boolean) {
  const paths = reference
    ? git("ls-tree", "-r", "--name-only", base, "docs")
        .toString()
        .trim()
        .split("\n")
    : readdirSync("docs", { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile())
        .map((f) => f.parentPath + "/" + f.name);
  const files = new Map<string, Buffer>();
  for (const path of paths) {
    const file = reference
      ? git("show", base + ":" + path)
      : readFileSync(path);
    files.set(path.slice("docs".length), file);
  }

  return files;
}

const executablePath = process.env["CHROMIUM_PATH"];
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
  ...(executablePath !== undefined && executablePath !== ""
    ? { executablePath }
    : {}),
});
const views = {
  desktop: { width: 1280, height: 720 },
  phone: { width: 390, height: 844 },
};
const mime: Record<string, string> = {
  html: "text/html",
  js: "text/javascript",
  css: "text/css",
  svg: "image/svg+xml",
  woff2: "font/woff2",
};

async function measure(
  view: keyof typeof views,
  files: Map<string, Buffer>,
  label: string,
) {
  const page = await browser.newPage({
    viewport: views[view],
    hasTouch: view === "phone",
    isMobile: view === "phone",
  });
  try {
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      const path = url.pathname === "/" ? "/index.html" : url.pathname;
      const body = files.get(path);
      if (url.origin !== "https://game.test" || !body) {
        await route.abort();

        return;
      }

      const ext = path.slice(path.lastIndexOf(".") + 1);
      await route.fulfill({
        body,
        contentType: mime[ext] ?? "application/octet-stream",
      });
    });
    await page.addInitScript(installProbe);
    await page.goto("https://game.test/");
    if (await page.locator("#new-game").count()) {
      await page.locator("#new-game").click();
      await page.locator("#skip").click();
    }

    await page.waitForFunction(() => window.review.frames.length > 0);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const screenshot = await page.screenshot({
      path: out + "/" + view + "-" + label + ".png",
    });
    const first = await page.evaluate(() => window.review.frames[0]);
    if (!first) {
      throw new Error("No rendered frame");
    }

    await page.keyboard.down("d");
    await page.evaluate(() => {
      window.review.frames = [];
      window.review.frozenAt = null;
    });
    await page.waitForFunction(() => window.review.frames.length >= 51);
    const frames = await page.evaluate(() =>
      window.review.frames.slice(10, 51),
    );
    await page.keyboard.up("d");
    if (view === "desktop") {
      await forestWalk(page, out + "/" + label);
    }

    const intervals = frames
      .slice(1)
      .map((frame, i) => frame.time - (frames[i]?.time ?? frame.time))
      .sort((a, b) => a - b);
    const percentile = (fraction: number) =>
      Number(intervals[Math.ceil(fraction * intervals.length) - 1]?.toFixed(2));

    return {
      screenshot,
      metrics: {
        "Opening draw calls": first.draws,
        "Opening triangles": first.triangles,
        "Walk median (ms)": percentile(0.5),
        "Walk p95 (ms)": percentile(0.95),
      },
    };
  } finally {
    await page.close();
  }
}

function comparePixels(view: string, before: Buffer, after: Buffer) {
  const a = PNG.sync.read(before);
  const b = PNG.sync.read(after);
  const diff = new PNG({ width: a.width, height: a.height });
  let changed = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    const different = !a.data
      .subarray(i, i + 3)
      .equals(b.data.subarray(i, i + 3));
    if (different) {
      changed++;
    }

    diff.data.writeUInt32BE(different ? 0xff526aff : 0x212332ff, i);
  }

  writeFileSync(out + "/" + view + "-diff.png", PNG.sync.write(diff));

  return ((100 * changed) / (a.width * a.height)).toFixed(2);
}

function bundleBytes(files: Map<string, Buffer>) {
  let bytes = 0;
  for (const [path, file] of files) {
    if (path.endsWith(".js")) {
      bytes += gzipSync(file).length;
    }
  }

  return bytes;
}

const rows = [
  "## Courtyard comparison",
  "",
  "Review visual and timing changes in context. Timings include frame pacing and vary on shared runners.",
  "",
  "| View | Measure | Base | Proposed | Change |",
  "|---|---|---:|---:|---:|",
];

function row(view: string, metric: string, before: number, after: number) {
  rows.push(
    ["", view, metric, before, after, (after - before).toFixed(2), ""].join(
      "|",
    ),
  );
}

try {
  const before = assets(true);
  const after = assets(false);
  row("All", "JS gzip bytes", bundleBytes(before), bundleBytes(after));
  for (const view of ["desktop", "phone"] as const) {
    const a = await measure(view, before, "base");
    const b = await measure(view, after, "proposed");
    for (const key of catalogKeys(a.metrics)) {
      row(view, key, a.metrics[key], b.metrics[key]);
    }

    const percent = comparePixels(view, a.screenshot, b.screenshot);
    rows.push("|" + view + "|Changed pixels| | |" + percent + "%|");
  }

  const summary = rows.join("\n") + "\n";
  writeFileSync(out + "/summary.md", summary);
  process.stdout.write(summary);
  if (
    process.env["GITHUB_STEP_SUMMARY"] !== undefined &&
    process.env["GITHUB_STEP_SUMMARY"] !== ""
  ) {
    appendFileSync(process.env["GITHUB_STEP_SUMMARY"], summary);
  }
} finally {
  await browser.close();
}
