export default [
  {
    files: ["src/**/*.{js,jsx}"],
    parser: "@babel/eslint-parser",
    parserOptions: {
      requireConfigFile: false, // allows parsing without babel.config.js
      ecmaVersion: 2022,
      sourceType: "module",
      ecmaFeatures: {
        jsx: true,
      },
    },
    plugins: {
      react: pluginReact,
      "react-hooks": pluginReactHooks,
      "unused-imports": pluginUnusedImports,
    },
    rules: {
      // your existing rules
    },
    settings: { react: { version: "detect" } },
  },
];