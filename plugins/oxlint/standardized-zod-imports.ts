import type { Fix } from '@oxlint/plugins'
import { defineRule } from '@oxlint/plugins'

export const standardizedZodImports = defineRule({
  meta: {
    fixable: 'code',
  },
  createOnce(context) {
    return {
      ImportDeclaration(node): void {
        if (node.source.value !== 'zod/mini') return

        const { specifiers } = node
        const isValid =
          node.importKind !== 'type' &&
          specifiers.length === 1 &&
          specifiers[0].type === 'ImportNamespaceSpecifier' &&
          specifiers[0].local.name === 'z'

        if (!isValid) {
          const isSafeToFix = ((): boolean => {
            if (node.importKind === 'type') return false
            if (specifiers.length !== 1) return false
            const [spec] = specifiers
            if (spec.local.name !== 'z') return false
            if (spec.type === 'ImportDefaultSpecifier') return true
            if (spec.type === 'ImportSpecifier') {
              const importedName = 'name' in spec.imported ? spec.imported.name : spec.imported.value
              return importedName === 'z'
            }
            return false
          })()

          context.report({
            node,
            message: "Zod must be imported as: import * as z from 'zod/mini'",
            fix: isSafeToFix ? (fixer): Fix => fixer.replaceText(node, "import * as z from 'zod/mini'") : undefined,
          })
        }
      },
    }
  },
})
