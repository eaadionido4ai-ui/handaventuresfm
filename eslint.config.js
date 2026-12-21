import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['index.html', 'sw.js', 'src/sw.template.js'] },
  js.configs.recommended,
  {
    rules: {
      // Some browser features (storage, speech, vibration) are optional: the game plays on without them.
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'prefer-const': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
    },
  },
  { files: ['src/**'], languageOptions: { globals: globals.browser } },
  { files: ['tools/**', 'test/**'], languageOptions: { globals: globals.node } },
];
