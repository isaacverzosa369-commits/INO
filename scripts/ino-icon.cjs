const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("@playwright/test");
const root = path.resolve(__dirname, "..");
(async () => {
  const source = path.join(root, "assets/ino-logo-master.png");
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1024, height: 1024 },
      deviceScaleFactor: 1,
    });
    const data = fs.readFileSync(source).toString("base64");
    await page.setContent(
      `<html><body style="margin:0;background:transparent"><img id="source" src="data:image/png;base64,${data}" style="display:none"><canvas width="1024" height="1024"></canvas></body></html>`,
    );
    await page.locator("#source").evaluate((image) => image.decode());
    const background = await page.evaluate(() => {
      const canvas = document.querySelector("canvas"),
        ctx = canvas.getContext("2d"),
        image = document.querySelector("#source");
      ctx.drawImage(image, 0, 0, 1024, 1024);
      const p = ctx.getImageData(10, 10, 1, 1).data;
      return (
        "#" +
        [...p]
          .slice(0, 3)
          .map((v) => v.toString(16).padStart(2, "0"))
          .join("")
      );
    });
    for (const [name, size] of [
      ["ino-icon.png", 1024],
      ["ino-logo.png", 512],
      ["ino-favicon.png", 256],
      ["ino-apple-touch-icon.png", 180],
    ]) {
      await page.evaluate(
        ({ size, background }) => {
          const canvas = document.querySelector("canvas");
          canvas.width = canvas.height = size;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = background;
          ctx.fillRect(0, 0, size, size);
          ctx.drawImage(document.querySelector("#source"), 0, 0, size, size);
        },
        { size, background },
      );
      const bytes = await page
        .locator("canvas")
        .evaluate((canvas) => canvas.toDataURL("image/png").split(",")[1]);
      fs.writeFileSync(
        path.join(root, "assets", name),
        Buffer.from(bytes, "base64"),
      );
    }
    // Android supplies the launcher mask. Pad the foreground so the face remains
    // visible across round, square and squircle launcher shapes.
    await page.evaluate(() => {
      const canvas = document.querySelector("canvas");
      canvas.width = canvas.height = 1024;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, 1024, 1024);
      ctx.drawImage(document.querySelector("#source"), 160, 160, 704, 704);
    });
    const foreground = await page
      .locator("canvas")
      .evaluate((canvas) => canvas.toDataURL("image/png").split(",")[1]);
    fs.writeFileSync(
      path.join(root, "assets/ino-android-foreground.png"),
      Buffer.from(foreground, "base64"),
    );
    const appFile = path.join(root, "app.json"),
      app = JSON.parse(fs.readFileSync(appFile, "utf8"));
    app.expo.icon = "./assets/ino-icon.png";
    app.expo.ios.icon = "./assets/ino-icon.png";
    app.expo.android.icon = "./assets/ino-icon.png";
    app.expo.android.adaptiveIcon = {
      backgroundColor: background,
      foregroundImage: "./assets/ino-android-foreground.png",
    };
    app.expo.web.favicon = "./assets/ino-favicon.png";
    fs.writeFileSync(appFile, JSON.stringify(app, null, 2) + "\n");
    console.log(
      "Exported INO icons for iOS, Android, website, favicon and Apple touch icon. Background: " +
        background,
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
