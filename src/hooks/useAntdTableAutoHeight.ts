import { useEffect, useState, useRef } from 'react'

type Options = {
  containerSelector: string
  headerRef?: React.RefObject<HTMLElement>
  offset?: number
}

// 自适应 Table 高度
export function useAntdTableAutoHeight({
  containerSelector,
  headerRef,
  offset = 0,
}: Options) {
  const [height, setHeight] = useState(200)
  const lastHeightRef = useRef(0)

  useEffect(() => {
    const container = document.querySelector(containerSelector) as HTMLElement
    if (!container) return

    const calc = () => {
      const containerHeight = container.clientHeight
      const headerHeight = headerRef?.current?.offsetHeight ?? 0

      // antd Table 固定结构高度
      const TABLE_HEADER = 55
      const PAGINATION = 64

      const next =
        containerHeight -
        headerHeight -
        TABLE_HEADER -
        PAGINATION -
        offset

      // 防止无意义 setState
      if (Math.abs(next - lastHeightRef.current) > 1) {
        lastHeightRef.current = next
        setHeight(next)
      }
    }

    calc()

    const observer = new ResizeObserver(calc)
    observer.observe(container)

    if (headerRef?.current) {
      observer.observe(headerRef.current)
    }

    return () => observer.disconnect()
  }, [containerSelector, headerRef, offset])

  return height
}
