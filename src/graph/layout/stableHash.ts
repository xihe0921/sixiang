export function stableHash(value: string) {
  let result = 2166136261
  for (const character of value) result = Math.imul(result ^ character.charCodeAt(0), 16777619)
  return result >>> 0
}

export function stableUnit(value: string, salt = '') {
  return stableHash(`${salt}:${value}`) / 0xffffffff
}

export function stableRange(value: string, min: number, max: number, salt = '') {
  return min + stableUnit(value, salt) * (max - min)
}
