import js from '@eslint/js'
import globals from 'globals'
import hooks from 'eslint-plugin-react-hooks'
import refresh from 'eslint-plugin-react-refresh'
export default [{ ignores: ['dist'] }, js.configs.recommended, { files: ['**/*.{js,jsx}'], languageOptions: { ecmaVersion: 2022, parserOptions: { ecmaFeatures: { jsx: true } }, globals: { ...globals.browser } }, plugins: { 'react-hooks': hooks, 'react-refresh': refresh }, rules: { ...hooks.configs.recommended.rules, 'react-refresh/only-export-components': ['warn', { allowConstantExport: true }] } }]


