import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { createServer } from "vite";
import { PNG } from "pngjs";
import { icons } from "../wardrobe-stock.ts";

const server = await createServer({
  server: { host: "127.0.0.1", port: 15085 },
});
await server.listen();
const executablePath = process.env["CHROMIUM_PATH"];
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
  ...(executablePath !== undefined && executablePath !== ""
    ? { executablePath }
    : {}),
});
try {
  const page = await browser.newPage();
  page.on("pageerror", (error) => {
    process.stderr.write(error.message + "\n");
  });
  await page.route("**/render-icons", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<script type="module" src="/review/icon-studio.ts"></script>',
    }),
  );
  await page.goto(
    "http://127.0.0.1:" + String(server.config.server.port) + "/render-icons",
  );
  const data = await page
    .locator("canvas")
    .evaluate((node: HTMLCanvasElement) => node.toDataURL());
  const image = PNG.sync.read(
    Buffer.from(data.slice(data.indexOf(",") + 1), "base64"),
  );
  // Six bits per colour channel retain the small highlights and compress well.
  for (let i = 0; i < image.data.length; i += 4) {
    for (let c = i; c < i + 3; c++) {
      const value = image.data.readUInt8(c);
      image.data[c] = Math.round((Math.round((value * 63) / 255) * 255) / 63);
    }
  }

  writeFileSync(
    "wardrobe-icons.png",
    PNG.sync.write(image, {
      filterType: 0,
      deflateStrategy: 0,
      deflateLevel: 9,
    }),
  );
  process.stdout.write(
    "Rendered " + String(icons.length) + " wardrobe slots\n",
  );
} finally {
  await browser.close();
  await server.close();
}
