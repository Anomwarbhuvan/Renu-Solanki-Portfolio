/**
 * Card thumbnails.
 *
 * Post thumbnails are full-size originals (several are 3–8 MB). Putting those
 * straight onto the archive cards would make /blog/ enormous, so this builds
 * small WebP + JPEG derivatives once per build and hands the templates a map:
 *
 *   "/images/casino.jpg" -> { src, srcset, webpSrcset, width, height }
 *
 * Runs as an Eleventy global data file, so it resolves before any template
 * renders and the card macros stay synchronous.
 */
const fs = require("fs");
const path = require("path");
const Image = require("@11ty/eleventy-img").default; // v7 ships an ESM-interop default export

const BLOGS = path.join(__dirname, "..", "blogs");
const IMAGES = path.join(__dirname, "..", "images");

const WIDTHS = [400, 800];

module.exports = async function () {
  // Collect every thumbnail referenced by a post
  const thumbs = new Set();
  for (const file of fs.readdirSync(BLOGS).filter((f) => f.endsWith(".md"))) {
    const text = fs.readFileSync(path.join(BLOGS, file), "utf8");
    const m = text.match(/^thumbnail:\s*(\S+)\s*$/m);
    if (m) thumbs.add(m[1].replace(/^["']|["']$/g, ""));
  }

  const map = {};
  for (const thumb of thumbs) {
    const srcPath = path.join(IMAGES, path.basename(thumb));
    if (!fs.existsSync(srcPath)) {
      console.warn(`[cardImages] missing source for ${thumb}`);
      continue;
    }
    try {
      const metadata = await Image(srcPath, {
        widths: WIDTHS,
        formats: ["webp", "jpeg"],
        outputDir: path.join(__dirname, "..", "..", "_site", "img"),
        urlPath: "/img/",
        sharpJpegOptions: { quality: 78, progressive: true },
        sharpWebpOptions: { quality: 74 },
      });
      const jpeg = metadata.jpeg;
      const webp = metadata.webp;
      const largest = jpeg[jpeg.length - 1];
      map[thumb] = {
        src: largest.url,
        width: largest.width,
        height: largest.height,
        srcset: jpeg.map((i) => `${i.url} ${i.width}w`).join(", "),
        webpSrcset: webp.map((i) => `${i.url} ${i.width}w`).join(", "),
      };
    } catch (err) {
      console.warn(`[cardImages] could not process ${thumb}: ${err.message}`);
    }
  }

  console.log(`[cardImages] prepared ${Object.keys(map).length} card thumbnails`);
  return map;
};
