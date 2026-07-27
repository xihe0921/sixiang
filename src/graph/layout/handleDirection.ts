import type { GraphPoint, HandlePair } from '../graphTypes'

export function getHandlePair(source: GraphPoint, target: GraphPoint): HandlePair {
  const deltaX = target.x - source.x
  const deltaY = target.y - source.y
  if (Math.abs(deltaX) >= Math.abs(deltaY)) {
    return deltaX >= 0
      ? { sourceHandle: 'source-right', targetHandle: 'target-left' }
      : { sourceHandle: 'source-left', targetHandle: 'target-right' }
  }
  return deltaY >= 0
    ? { sourceHandle: 'source-bottom', targetHandle: 'target-top' }
    : { sourceHandle: 'source-top', targetHandle: 'target-bottom' }
}
