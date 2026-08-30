import { useCallback, useEffect, useRef } from 'react'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Adds `is-visible` once an element scrolls into view.
 *
 * Returns a callback ref so the observer attaches the moment the node mounts -
 * important because most revealed blocks only render after their data loads.
 * Only opacity and transform animate, so nothing reflows.
 */
export function useReveal({ threshold = 0.12, rootMargin = '0px 0px -6% 0px' } = {}) {
  const observerRef = useRef(null)
  const nodeRef = useRef(null)

  useEffect(() => () => observerRef.current?.disconnect(), [])

  return useCallback(
    (node) => {
      if (observerRef.current) {
        observerRef.current.disconnect()
        observerRef.current = null
      }
      nodeRef.current = node
      if (!node) return

      if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
        node.classList.add('is-visible')
        return
      }

      // Already on screen at mount (a short page, or a restored scroll position).
      const rect = node.getBoundingClientRect()
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        window.requestAnimationFrame(() => node.classList.add('is-visible'))
        return
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          })
        },
        { threshold, rootMargin },
      )
      observer.observe(node)
      observerRef.current = observer
    },
    [threshold, rootMargin],
  )
}

export function useReducedMotion() {
  return typeof window !== 'undefined' && prefersReducedMotion()
}
