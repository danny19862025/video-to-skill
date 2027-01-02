// Bundles everything into one HTML file that opens with a double-click.
import { writeFile } from "node:fs/promises";
import { build } from "vite";

const { output } = await build({ logLevel: "warn", build: { write: false, chunkSizeWarningLimit: 5000 } });
const script = output.find(({ type }) => type === "chunk").code.replaceAll("</script", "<\\/script");
const page = output.find(({ fileName }) => fileName === "index.html").source.replace(/<script[^>]*><\/script>/, "");
await writeFile("rocket-launch.html", page.replace("</body>", () => `<script type="module">${script}</script></body>`));
