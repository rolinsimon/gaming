import { resolve } from "node:path";
import type { Plugin } from "vite";

export function gsapAutoImport(): Plugin {
  // This file lives in 3d/src/setup -> inject into everything under 3d/src
  const here = import.meta.dirname.replace(/\\/g, "/");
  const srcDir = resolve(import.meta.dirname, "..").replace(/\\/g, "/");
  const entry = `${here}/gsap.ts`;
  const self = `${here}/vite-plugin-gsap.ts`;
  const uses = /\b(gsap|CustomEase)\b/;
  const imports = /^\s*import\s[^;]*\b(gsap|CustomEase)\b[^;]*from\s/m;

  return {
    name: "gsap-auto-import",
    enforce: "pre",
    transform(code, id) {
      const file = id.split("?")[0].replace(/\\/g, "/");
      if (
        !file.startsWith(srcDir) ||
        file === entry ||
        file === self ||
        !/\.[cm]?[jt]s$/.test(file)
      )
        return;
      if (!uses.test(code) || imports.test(code)) return;
      return {
        code: `import { gsap, CustomEase } from '${entry}';${code}`,
        map: null,
      };
    },
  };
}
