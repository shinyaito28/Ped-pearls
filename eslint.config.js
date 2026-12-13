import globals from 'globals';
import react from 'eslint-plugin-react';
import hooks from 'eslint-plugin-react-hooks';

export default [
    { ignores: ['dist/**', 'scratch/**', 'reports/**', 'original_pictures/**', 'node_modules/**'] },
    {
        files: ['src/**/*.{js,jsx}', 'tests/**/*.{js,jsx}', '*.config.js'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            parserOptions: { ecmaFeatures: { jsx: true } },
            globals: { ...globals.browser, __RELEASE__: 'readonly' },
        },
        plugins: { react, 'react-hooks': hooks },
        rules: {
            'no-undef': 'error',
            'no-dupe-keys': 'error',
            'no-unreachable': 'error',
            'no-fallthrough': 'error',
            'react/jsx-no-undef': 'error',
            'react/jsx-uses-vars': 'error',
            'react/jsx-uses-react': 'error',
            'react-hooks/rules-of-hooks': 'error',
            'react-hooks/exhaustive-deps': 'warn',
        }
    },
    { files: ['*.config.js'], languageOptions: { globals: globals.node } },
    { files: ['tests/**/*.{js,jsx}'], languageOptions: { globals: globals.vitest } },
];
