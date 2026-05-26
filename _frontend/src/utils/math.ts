export function calcMathExpr(expr: string): number {
  if (!expr) return 0
  const cleaned = expr.replace(/\s/g, '')
  if (/^-?\d*\.?\d+$/.test(cleaned)) return parseFloat(cleaned)
  if (!/^[0-9+\-*/.() ]+$/.test(cleaned)) return parseFloat(cleaned)
  try {
    return new Function('return ' + cleaned)()
  } catch {
    return parseFloat(cleaned)
  }
}

export function roundGrams(g?: number) {
  if (!g) return 0
  return Math.round(g * 10) / 10
}
