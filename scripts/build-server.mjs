import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const entryPath = path.join(rootDir, "src", "server.mjs");
const outPath = path.join(rootDir, "dist", "server.mjs");

fs.mkdirSync(path.dirname(outPath), { recursive: true });

await esbuild.build({
  entryPoints: [entryPath],
  outfile: outPath,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  external: ["node:*"],
  banner: {
    js: [
      'import { createRequire as __createRequire } from "node:module";',
      "const require = __createRequire(import.meta.url);",
    ].join("\n"),
  },
});

const sizeKb = (fs.statSync(outPath).size / 1024).toFixed(1);
console.log(`Built ${outPath} (${sizeKb} KB)`);
