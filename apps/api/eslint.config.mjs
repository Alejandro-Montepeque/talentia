import base from '@talentia/config/eslint';

export default [
  ...base,
  {
    ignores: ['dist/**', 'coverage/**', 'jest.config.js', 'eslint.config.mjs'],
  },
];
