// Bundles everything into one HTML file that opens with a double-click.
import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";

const { outputFiles } = await build({
  entryPoints: ["src/main.js"], bundle: true, minify: true, format: "iife", write: false, charset: "utf8",
});
const script = outputFiles[0].text.replaceAll("</script", "<\\/script");
const page = await readFile("src/page.html", "utf8");
await writeFile("midnight-cafe-walk.html", page.replace("<!-- script -->", () => `<script>${script}</script>`));
