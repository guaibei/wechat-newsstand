import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const hostEntry = path.join(rootDir, "src", "dsh", "index.mjs");
const clientEntry = path.join(rootDir, "src", "dsh", "client.jsx");
const outDir = path.join(rootDir, "lib");
const hostOut = path.join(outDir, "index.js");
const clientOut = path.join(outDir, "client.js");

const CLIENT_BANNER =
  'window.__ModuleLoader__.load({ id: "wechat-newsstand", factory: (require) => { var module = { exports: {} }; var exports = module.exports;';
const CLIENT_FOOTER = "return module.exports; } });";

const HOST_BANNER =
  'import { createRequire as __dshCreateRequire } from "node:module"; const require = __dshCreateRequire(import.meta.url);';

export async function buildDshHost() {
  fs.mkdirSync(outDir, { recursive: true });
  await esbuild.build({
    entryPoints: [hostEntry],
    outfile: hostOut,
    bundle: true,
    format: "esm",
    platform: "node",
    target: "node22",
    external: ["node:*"],
    banner: { js: HOST_BANNER },
  });

  const sizeKb = (fs.statSync(hostOut).size / 1024).toFixed(1);
  console.log(`Built ${hostOut} (${sizeKb} KB)`);
}

export async function buildDshClient() {
  fs.mkdirSync(outDir, { recursive: true });
  await esbuild.build({
    entryPoints: [clientEntry],
    outfile: clientOut,
    bundle: true,
    format: "cjs",
    platform: "browser",
    target: ["es2022"],
    jsx: "automatic",
    external: ["react", "react/jsx-runtime", "react-dom", "react-dom/client"],
    banner: { js: CLIENT_BANNER },
    footer: { js: CLIENT_FOOTER },
  });

  const code = fs.readFileSync(clientOut, "utf8");
  const forbiddenMatch = code.match(/require\((["'])@deepseek-ai\/[^"']+\1\)/);
  if (forbiddenMatch) {
    throw new Error(
      `Zero-drift violation: lib/client.js must not import @deepseek-ai/* at runtime (found ${forbiddenMatch[0]})`
    );
  }
  new Function(code);

  const sizeKb = (Buffer.byteLength(code, "utf8") / 1024).toFixed(1);
  console.log(`Built ${clientOut} (${sizeKb} KB)`);
}

export async function buildDsh({ clientOnly = false, hostOnly = false } = {}) {
  if (!clientOnly) {
    await buildDshHost();
  }
  if (!hostOnly) {
    await buildDshClient();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = new Set(process.argv.slice(2));
  await buildDsh({
    clientOnly: args.has("--client-only"),
    hostOnly: args.has("--host-only"),
  });
}
