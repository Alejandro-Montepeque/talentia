import js from '@eslint/js';
import tseslint from 'typescript-eslint';

/** Config base de ESLint (flat) compartida. Cada paquete la extiende. */
export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', '.next/**', '.turbo/**', 'coverage/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-empty-object-type': 'off',
    },
  },
);
