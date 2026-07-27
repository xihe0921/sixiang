import { Handle, Position } from '@xyflow/react'
import { memo } from 'react'

const directions = [
  { name: 'top', position: Position.Top },
  { name: 'right', position: Position.Right },
  { name: 'bottom', position: Position.Bottom },
  { name: 'left', position: Position.Left },
] as const

export const GraphHandles = memo(function GraphHandles() {
  return (
    <>
      {directions.map(({ name, position }) => <Handle key={`target-${name}`} id={`target-${name}`} type="target" position={position} isConnectable={false} />)}
      {directions.map(({ name, position }) => <Handle key={`source-${name}`} id={`source-${name}`} type="source" position={position} isConnectable={false} />)}
    </>
  )
})
