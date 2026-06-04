import { eslintCompatPlugin } from '@oxlint/plugins'
import { standardizedZodImports } from './standardized-zod-imports.ts'

export default eslintCompatPlugin({
  meta: {
    name: 'webry',
  },
  rules: {
    'standardized-zod-imports': standardizedZodImports,
  },
})
