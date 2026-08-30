import { useEffect } from 'react'

/** Prevents the page behind an overlay from scrolling, without a layout jump. */
export function useLockBodyScroll(locked) {
  useEffect(() => {
    if (!locked) return undefined
    const { body, documentElement } = document
    const scrollbar = window.innerWidth - documentElement.clientWidth
    const previousOverflow = body.style.overflow
    const previousPadding = body.style.paddingInlineEnd
    body.style.overflow = 'hidden'
    if (scrollbar > 0) body.style.paddingInlineEnd = `${scrollbar}px`
    return () => {
      body.style.overflow = previousOverflow
      body.style.paddingInlineEnd = previousPadding
    }
  }, [locked])
}
