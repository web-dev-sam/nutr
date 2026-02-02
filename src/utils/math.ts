export function calcMathExpr(expr: string): number {
  if (!expr) return 0

  // Remove spaces and check if it's just a number
  const cleaned = expr.replace(/\s/g, '')
  const numberMatch = cleaned.match(/^-?\d*\.?\d+$/)
  if (numberMatch) {
    return parseFloat(cleaned)
  }

  // Check if expression contains only allowed characters
  if (!/^[0-9+\-*/.() ]+$/.test(cleaned)) {
    return parseFloat(cleaned) // Fall back to parseFloat if invalid chars
  }

  try {
    // Use Function constructor for safe evaluation
    return new Function('return ' + cleaned)()
  } catch {
    return parseFloat(cleaned) // Fall back to parseFloat if evaluation fails
  }
}

export function roundGrams(g?: number) {
  if (!g) return 0
  return Math.round(g * 10) / 10
}
