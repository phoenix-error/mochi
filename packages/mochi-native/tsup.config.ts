import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["index.tsx"],
  format: ["cjs", "esm"],
  dts: false,
  clean: true,
  external: [
    "react",
    "react-native",
    "react-native-reanimated",
    "react-native-gesture-handler",
    "react-native-safe-area-context",
    "react-native-svg",
    "react-native-screens",
  ],
});
