//  @ts-check

// @ts-ignore no types for this package
import { tanstackConfig } from '@tanstack/eslint-config'
import { globalIgnores } from 'eslint/config'

const newConfig = tanstackConfig.map((config) => {
  const rules = config.rules || {}
  for (const ruleName in rules) {
    if (!rules[ruleName] || typeof rules[ruleName] !== 'object') continue
    rules[ruleName].options = { fix: true }
  }
  return {
    ...config,
    rules,
  }
})
export default [
  ...newConfig,
  globalIgnores([
    'node_modules/',
    '*.svg',
    '*.png',
    '*.jpg',
    '*.jpeg',
    '*.gif',
    '*.webp',
    '*.css',
    '*.config.mjs',
  ]),
]
