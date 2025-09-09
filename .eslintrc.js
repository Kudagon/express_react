// .eslintrc.js
export default {
  parser: '@babel/eslint-parser',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    requireConfigFile: false,
    babelOptions: {
      plugins: [
        ['@babel/plugin-proposal-decorators', { legacy: true }],
        ['@babel/plugin-proposal-class-properties', { loose: true }]
      ]
    }
  },
  env: {
    node: true,
    es2022: true,
    browser: true
  },
  rules: {
    // Disable rules that conflict with decorators
    'no-unused-vars': 'off',
    'no-undef': 'off',
    'no-useless-constructor': 'off',
    'no-empty-function': 'off',
    'lines-between-class-members': 'off',
    
    // Custom rules for decorators
    'no-restricted-syntax': [
      'error',
      {
        selector: 'Decorator',
        message: 'Decorators are allowed in this project'
      }
    ]
  },
  overrides: [
    {
      files: ['**/*.js'],
      extends: ['eslint:recommended']
    },
    {
      files: ['**/__tests__/**/*.js', '**/*.test.js'],
      env: {
        jest: true
      }
    },
    {
      // Files that use decorators
      files: ['**/*.js'],
      rules: {
        'no-unused-vars': 'off'
      }
    }
  ]
};