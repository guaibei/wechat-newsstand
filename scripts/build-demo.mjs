import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildAppHtml } from "./build-ui.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const demoJsonPath = path.join(rootDir, "examples", "demo-data.json");
const outDemoHtml = path.join(rootDir, "docs", "index.html");

const rawDemo = fs.readFileSync(demoJsonPath, "utf8");
JSON.parse(rawDemo); // validate syntax
await buildAppHtml({ demoDataJson: rawDemo, outputPath: outDemoHtml });
