// https://docs.expo.dev/guides/using-eslint/
const expoConfig = require('eslint-config-expo/flat');
const { defineConfig } = require('eslint/config');

module.exports = defineConfig([
  expoConfig,
  {
    // server/ 는 별도 패키지(자체 node_modules·tsconfig)라 루트 린트에서 뺀다
    ignores: ['dist/*', 'server/*'],
  },
]);
