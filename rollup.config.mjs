import { readFileSync } from "node:fs";
import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import typescript from "@rollup/plugin-typescript";
import terser from "@rollup/plugin-terser";
import dts from "rollup-plugin-dts";

const packageJson = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

// inject the CSS in a <style> tag at runtime: the lib stays 0-dependency and needs no CSS import
const injectCss = () => ({
  name: "inject-css",
  transform(code, id) {
    if (!id.endsWith(".css")) return null;
    const css = code
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\s+/g, " ")
      .replace(/\s*([{}:;,])\s*/g, "$1")
      .trim();
    return {
      code: `if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.setAttribute("data-rstdi", "");
  style.appendChild(document.createTextNode(${JSON.stringify(css)}));
  document.head.appendChild(style);
}
export default undefined;`,
      map: { mappings: "" },
    };
  },
});

const external = (id) => /^react($|\/)/.test(id) || /^react-dom($|\/)/.test(id);

export default [
  {
    input: "src/index.ts",
    external,
    output: [
      {
        file: packageJson.main,
        format: "cjs",
        exports: "named",
        sourcemap: true,
        // keep `require("react-swipe-to-delete-ios")` returning the component itself,
        // while `.default` and `.SwipeToDelete` work for every bundler / jest / ts interop mode
        footer: 'module.exports = Object.assign(exports.default, exports, { __esModule: true });',
      },
      {
        file: packageJson.module,
        format: "esm",
        sourcemap: true,
      },
    ],
    plugins: [
      resolve(),
      commonjs(),
      typescript({ tsconfig: "./tsconfig.json" }),
      injectCss(),
      terser(),
    ],
  },
  {
    input: "src/index.ts",
    output: [{ file: packageJson.types, format: "esm" }],
    external: [/\.css$/, external],
    plugins: [dts()],
  },
];
