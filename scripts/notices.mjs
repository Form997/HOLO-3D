// Preserve the software and font license notices in both distributable builds.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const target = process.argv[2];
function read(name) {
  const content = readFileSync(name, "utf8");
  if (!content.trim()) throw new Error(`Empty file: ${name}`);
  return content;
}
const notices = ["HAI ĐẤT HOLO 3D", read("LICENSE"), read("scripts/Apache-2.0.txt")];
const modules = [
  "@babel/runtime",
  "@fontsource-variable/manrope",
  "@react-three/fiber",
  "base64-js",
  "buffer",
  "ieee754",
  "its-fine",
  "js-tokens",
  "loose-envify",
  "lucide-react",
  "react",
  "react-dom",
  "react-reconciler",
  "react-use-measure",
  "scheduler",
  "suspend-react",
  "three",
  "zustand",
];
for (const name of modules) {
  // Fiber's npm package omits the upstream v8.18.0 LICENSE.
  const file =
    name === "@react-three/fiber" ? "scripts/fiber-LICENSE.txt" : join("node_modules", name, "LICENSE");
  notices.push(name, read(file));
}
const index = join(target, "index.html");
const text = notices.join("\n\n").replaceAll("--", "- -");
const block = "<!--\n" + text + "\n-->\n  </body>";
const html = read(index);
if (process.argv[3] === "--check") {
  if (!html.includes(block)) throw new Error(`Missing or altered license notices in ${index}`);
} else {
  if (!html.includes("</body>")) throw new Error(`Missing </body> in ${index}`);
  writeFileSync(index, html.replace("</body>", () => block));
}
