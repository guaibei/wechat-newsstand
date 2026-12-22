import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const entryJs = path.join(rootDir, "src", "ui", "app.js");
const templateHtml = path.join(rootDir, "src", "ui", "template.html");
const fontDir = path.join(rootDir, "assets", "fonts");
const outDir = path.join(rootDir, "dist");
const outHtml = path.join(outDir, "app.html");

export function buildFontFaceCss() {
  const normalPath = path.join(fontDir, "shantell-normal.woff2");
  const italicPath = path.join(fontDir, "shantell-italic.woff2");
  const blocks = [];
  if (fs.existsSync(normalPath)) {
    const b64 = fs.readFileSync(normalPath).toString("base64");
    blocks.push(
      `@font-face{font-family:"Shantell Sans";src:url("data:font/woff2;base64,${b64}") format("woff2");font-weight:300 800;font-style:normal;font-display:swap;}`
    );
  }
  if (fs.existsSync(italicPath)) {
    const b64 = fs.readFileSync(italicPath).toString("base64");
    blocks.push(
      `@font-face{font-family:"Shantell Sans";src:url("data:font/woff2;base64,${b64}") format("woff2");font-weight:300 800;font-style:italic;font-display:swap;}`
    );
  }
  return blocks.join("\n");
}

export async function buildAppHtml({ demoDataJson = null, outputPath = outHtml } = {}) {
  const result = await esbuild.build({
    entryPoints: [entryJs],
    bundle: true,
    minify: true,
    format: "iife",
    target: ["es2022"],
    write: false,
    platform: "browser",
  });

  const bundledJs = result.outputFiles[0].text;
  const safeJs = bundledJs.replace(/<\/script>/gi, "<\\/script>");
  new Function(safeJs);

  let html = fs.readFileSync(templateHtml, "utf8");
  const fontMarker = "/* INLINE_SHANTELL_FONTS */";
  if (html.includes(fontMarker)) {
    const fontCss = buildFontFaceCss();
    html = html.replace(fontMarker, () => fontCss);
  }

  const demoSnippet = demoDataJson
    ? `<script>\nwindow.__NEWSSTAND_DEMO__ = ${demoDataJson.replace(/<\/script>/gi, "<\\/script>")};\n</script>\n`
    : "";

  const scriptMarker = "<!-- INLINE_APP_SCRIPT -->";
  if (!html.includes(scriptMarker)) {
    throw new Error(`Missing ${scriptMarker} in template.html`);
  }
  html = html.replace(scriptMarker, () => `${demoSnippet}<script>\n${safeJs}\n</script>`);

  const scriptMatches = [...html.matchAll(/<script>\n([\s\S]*?)\n<\/script>/g)];
  if (!scriptMatches.length) throw new Error("Failed to verify embedded script tag");
  for (const m of scriptMatches) {
    new Function(m[1]);
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, html, "utf8");
  console.log(`Built ${outputPath} (${(Buffer.byteLength(html, "utf8") / 1024).toFixed(1)} KB)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await buildAppHtml();
}
