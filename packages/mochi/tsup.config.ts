import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["index.tsx"],
  format: ["cjs", "esm"],
  dts: false,
  clean: true,
  external: ["react", "react-dom", "motion"],
});
