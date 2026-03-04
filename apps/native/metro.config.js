// Learn more https://docs.expo.io/guides/customizing-metro
// biome-ignore lint/correctness/noNodejsModules: metro config requires Node.js path module
const { getDefaultConfig } = require("expo/metro-config");
// biome-ignore lint/correctness/noNodejsModules: metro config requires Node.js path module
const path = require("node:path");

const projectRoot = import.meta.dirname;
const monorepoRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// Watch all files within the monorepo
config.watchFolders = [monorepoRoot];

// Let Metro know where to resolve packages
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(monorepoRoot, "node_modules"),
];

module.exports = config;
