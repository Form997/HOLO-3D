// Preserve the software and font license notices in both distributable builds.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const target = process.argv[2];
const read = (name) => readFileSync(name, "utf8");
const notices = ["HAI ĐẤT HOLO 3D", read("LICENSE")];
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
writeFileSync(
  index,
  read(index).replace("</body>", () => "<!--\n" + text + "\n-->\n  </body>"),
);
