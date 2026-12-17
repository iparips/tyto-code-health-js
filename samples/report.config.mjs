import { TEST_FILES } from './test-files.mjs'

// The report.config.mjs that pairs with the sample ESLint config. Every other setting takes its default.
export default {
  testFiles: TEST_FILES,
  // A rename or a one-statement rewrite, so lighter than a shape finding at 10.
  eslintRuleWeights: { '@typescript-eslint/naming-convention': 3, 'no-restricted-syntax': 3 },
}
