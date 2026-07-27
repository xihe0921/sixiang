import { LocateFixed, Maximize2, ZoomIn, ZoomOut } from 'lucide-react'
import { Panel, useReactFlow } from '@xyflow/react'
import { memo, useCallback } from 'react'
import { prefersReducedMotion } from '../../design/motion'
import { graphTokens } from '../../design/graphTokens'
import type { GraphPoint } from '../../graph/graphTypes'

export const GraphControls = memo(function GraphControls({ center }: { center: GraphPoint }) {
  const { fitView, getZoom, setCenter, zoomIn, zoomOut } = useReactFlow()
  const duration = prefersReducedMotion() ? 0 : graphTokens.motion.viewport
  const fit = useCallback(() => { void fitView({ padding: 0.22, duration }) }, [duration, fitView])
  const reset = useCallback(() => {
    void setCenter(center.x, center.y, { zoom: Math.max(0.72, getZoom()), duration })
  }, [center.x, center.y, duration, getZoom, setCenter])
  return (
    <Panel position="bottom-left" className="graph-controls" aria-label="图谱控制器">
      <button type="button" onClick={() => { void zoomIn({ duration }) }} aria-label="放大图谱" title="放大图谱"><ZoomIn /></button>
      <button type="button" onClick={() => { void zoomOut({ duration }) }} aria-label="缩小图谱" title="缩小图谱"><ZoomOut /></button>
      <button type="button" onClick={fit} aria-label="适应画布" title="适应画布"><Maximize2 /></button>
      <button type="button" onClick={reset} aria-label="回到领域中心" title="回到领域中心"><LocateFixed /></button>
    </Panel>
  )
})
