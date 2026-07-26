// Home Vision design-system builder — produces the claude.ai/design upload layout
// deterministically from the repo's real components (this repo is a Next.js app,
// outside the standard converter's envelope, so the layout is produced directly).
import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const OUT = path.join(root, "ds-bundle");
const DS = path.join(root, ".design-sync");
const shim = (p) => path.join(root, ".ds-sync/hv/shims", p);
const GLOBAL = "HomeVision";

const registry = JSON.parse(fs.readFileSync(path.join(DS, "registry.json"), "utf8"));
const components = registry.components;

const commonAlias = {
  "react/jsx-runtime": shim("react-jsx-runtime.js"),
  "react/jsx-dev-runtime": shim("react-jsx-runtime.js"),
  "react": shim("react.js"),
  "next/image": shim("next-image.jsx"),
  "next/link": shim("next-link.jsx"),
  "next/navigation": shim("next-navigation.js"),
};
const loader = {
  ".module.css": "local-css", ".css": "css",
  ".svg": "dataurl", ".png": "dataurl", ".jpg": "dataurl", ".jpeg": "dataurl",
  ".webp": "dataurl", ".woff2": "dataurl", ".woff": "dataurl", ".ttf": "dataurl",
};

function rmrf(p) { fs.rmSync(p, { recursive: true, force: true }); }
function ensure(p) { fs.mkdirSync(p, { recursive: true }); }
function write(p, data) { ensure(path.dirname(p)); fs.writeFileSync(p, data); }

// ---- 0. clean output ----
rmrf(OUT); ensure(OUT);

// ---- 1. vendor React (single copy shared by every preview card) ----
{
  const entry = path.join(root, ".ds-sync/hv/.vendor-entry.js");
  write(entry, `
import * as React from "react";
import * as ReactDOM from "react-dom";
import * as ReactDOMClient from "react-dom/client";
globalThis.React = React;
globalThis.ReactDOM = Object.assign({}, ReactDOM, ReactDOMClient);
`);
  await esbuild.build({
    entryPoints: [entry], bundle: true, format: "iife", outfile: path.join(OUT, "_vendor/hv-react.js"),
    minify: true, define: { "process.env.NODE_ENV": '"production"' }, logLevel: "warning",
  });
}

// ---- 2. importable bundle: all components -> window.HomeVision ----
{
  const entry = path.join(root, ".ds-sync/hv/.bundle-entry.js");
  write(entry, components.map((c) => `export { ${c.export} as ${c.name} } from "${c.module}";`).join("\n") + "\n");
  const r = await esbuild.build({
    entryPoints: [entry], bundle: true, format: "iife", globalName: GLOBAL,
    jsx: "automatic", inject: [shim("react-auto.js")], tsconfig: path.join(root, "tsconfig.json"),
    alias: commonAlias, loader, outdir: path.join(OUT, ".bundle-tmp"),
    define: { "process.env.NODE_ENV": '"production"' }, write: false, metafile: true, logLevel: "warning",
  });
  const js = r.outputFiles.find((f) => f.path.endsWith(".js"));
  const css = r.outputFiles.find((f) => f.path.endsWith(".css"));
  const header = `/* @ds-bundle: ${JSON.stringify({ global: GLOBAL, components: components.map((c) => c.name), source: "home-vision-web" })} */\n`;
  write(path.join(OUT, "_ds_bundle.js"), header + Buffer.from(js.contents).toString());
  write(path.join(OUT, "_ds_bundle.css"), css ? Buffer.from(css.contents).toString() : "/* no component css */\n");
}

// ---- 3. styles.css (agent import closure) + _preview/_tokens.css ----
const tokenLayer = fs.readFileSync(path.join(DS, "token-layer.css"), "utf8");
write(path.join(OUT, "styles.css"), `/* Home Vision design system — token layer + component styles. */\n${tokenLayer}\n@import "./_ds_bundle.css";\n`);
write(path.join(OUT, "_preview/_tokens.css"), tokenLayer);

// ---- 4. copy referenced public assets so preview cards resolve /brand & /images ----
for (const rel of registry.publicAssets || []) {
  const from = path.join(root, "public", rel);
  if (fs.existsSync(from)) { const to = path.join(OUT, rel); ensure(path.dirname(to)); fs.copyFileSync(from, to); }
  else console.warn("! missing public asset:", rel);
}

// ---- 5. per-component: preview bundle + card + jsx/d.ts/prompt.md ----
const cardTpl = (group, name, hasPreview) => `<!-- @dsCard group="${group}" -->
<!doctype html>
<html data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}</title>
<link rel="stylesheet" href="../../../_preview/_tokens.css">
${hasPreview ? `<link rel="stylesheet" href="../../../_preview/${name}.css">` : ""}
<style>
  body { margin: 0; }
  .hv-cell { padding: 28px 24px; border-bottom: 1px solid var(--soft-line); }
  .hv-cell > .hv-label { font: 500 11px/1.4 ui-monospace, monospace; color: var(--muted);
    text-transform: uppercase; letter-spacing: .07em; margin: 0 0 16px; }
  .hv-floor { display: grid; place-content: center; gap: 8px; min-height: 180px; text-align: center; font-family: var(--font-be-vietnam-pro); }
  .hv-floor b { font-size: 18px; } .hv-floor span { color: var(--muted); font-size: 13px; }
</style>
</head>
<body>
<div id="root">${hasPreview ? "" : `<div class="hv-floor"><b>${name}</b><span>preview not yet authored</span></div>`}</div>
${hasPreview ? `<script src="../../../_vendor/hv-react.js"></script>
<script src="../../../_preview/${name}.js"></script>
<script>
(function () {
  var stories = window.__HV_STORY__ || {};
  var only = new URLSearchParams(location.search).get("story");
  var entries = Object.keys(stories).filter(function (k) { return k !== "default"; }).map(function (k) { return [k, stories[k]]; });
  if (only) entries = entries.filter(function (e) { return e[0] === only; });
  var root = document.getElementById("root");
  var children = entries.map(function (e) {
    var cell = only ? [React.createElement(e[1])]
      : [React.createElement("div", { className: "hv-label" }, e[0]), React.createElement(e[1])];
    return React.createElement("div", { className: "hv-cell", key: e[0] }, cell);
  });
  ReactDOM.createRoot(root).render(React.createElement(React.Fragment, null, children));
})();
</script>` : ""}
</body>
</html>
`;

const previewsDir = path.join(DS, "previews");
const built = [];
for (const c of components) {
  const dir = path.join(OUT, "components", c.group, c.name);
  // jsx re-export stub (the design agent's import target)
  write(path.join(dir, `${c.name}.jsx`), `export { ${c.export} as ${c.name} } from "${c.module}";\n`);
  // d.ts contract
  write(path.join(dir, `${c.name}.d.ts`), c.dts.endsWith("\n") ? c.dts : c.dts + "\n");
  // prompt.md (first line = element-index summary)
  const promptPath = path.join(dir, `${c.name}.prompt.md`);
  const usage = c.usage || "";
  write(promptPath, `${c.summary}\n\n# ${c.name}\n\nGroup: ${c.group}. Import: \`import { ${c.name} } from "${GLOBAL}/${c.name}";\`\n\n${usage}\n`);

  // preview
  const previewSrc = path.join(previewsDir, `${c.name}.tsx`);
  let hasPreview = false;
  if (fs.existsSync(previewSrc)) {
    const wrapper = path.join(root, ".ds-sync/hv", `.pv-${c.name}.js`);
    write(wrapper, `import * as S from "${previewSrc.replace(/\\/g, "/")}";\nwindow.__HV_STORY__ = S;\n`);
    try {
      const r = await esbuild.build({
        entryPoints: [wrapper], bundle: true, format: "iife",
        jsx: "automatic", inject: [shim("react-auto.js")], tsconfig: path.join(root, "tsconfig.json"),
        alias: commonAlias, loader, outdir: path.join(OUT, ".pv-tmp"),
        define: { "process.env.NODE_ENV": '"production"' }, write: false, logLevel: "warning",
      });
      const js = r.outputFiles.find((f) => f.path.endsWith(".js"));
      const css = r.outputFiles.find((f) => f.path.endsWith(".css"));
      write(path.join(OUT, "_preview", `${c.name}.js`), Buffer.from(js.contents).toString());
      write(path.join(OUT, "_preview", `${c.name}.css`), css ? Buffer.from(css.contents).toString() : "");
      hasPreview = true;
    } catch (e) {
      console.warn(`! preview build failed: ${c.name}: ${String(e).split("\n")[0]}`);
    }
    fs.rmSync(wrapper, { force: true });
  }
  write(path.join(dir, `${c.name}.html`), cardTpl(c.group, c.name, hasPreview));
  built.push({ ...c, hasPreview });
}
rmrf(path.join(OUT, ".pv-tmp")); rmrf(path.join(OUT, ".bundle-tmp"));

// ---- 6. README (+ optional conventions header) ----
let readme = "";
const convPath = path.join(DS, "conventions.md");
if (fs.existsSync(convPath)) readme += fs.readFileSync(convPath, "utf8").trimEnd() + "\n\n---\n\n";
readme += `# Home Vision Design System\n\n${built.length} components from home-vision-web, grouped by role.\n\n`;
for (const g of [...new Set(built.map((c) => c.group))]) {
  readme += `## ${g}\n\n`;
  for (const c of built.filter((c) => c.group === g))
    readme += `- **${c.name}**${c.hasPreview ? "" : " _(floor card)_"} — ${c.summary}\n`;
  readme += "\n";
}
write(path.join(OUT, "README.md"), readme);

// ---- 7. anchor + sentinel ----
write(path.join(OUT, "_ds_sync.json"), JSON.stringify({
  shape: "package-custom", global: GLOBAL,
  components: built.map((c) => ({ name: c.name, group: c.group, hasPreview: c.hasPreview })),
}, null, 2) + "\n");
write(path.join(OUT, "_ds_needs_recompile"), JSON.stringify({ by: "design-sync-cli" }) + "\n");

const authored = built.filter((c) => c.hasPreview).length;
console.log(`\n✓ built ${built.length} components (${authored} with previews, ${built.length - authored} floor cards)`);
console.log("  groups:", [...new Set(built.map((c) => c.group))].join(", "));
console.log("  out:", path.relative(root, OUT));
