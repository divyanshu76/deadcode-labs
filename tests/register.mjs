// Lets Node's own test runner load the app's TypeScript: resolves "@/" and extensionless imports.
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const src = new URL("../src/", import.meta.url);

registerHooks({
  resolve(specifier, context, next) {
    const base = specifier.startsWith("@/")
      ? new URL(specifier.slice(2), src)
      : specifier.startsWith(".") && context.parentURL
        ? new URL(specifier, context.parentURL)
        : null;
    const match = base && [".ts", ".tsx"].map((ext) => fileURLToPath(base) + ext).find(existsSync);
    return next(match ? pathToFileURL(match).href : specifier, context);
  },
});
