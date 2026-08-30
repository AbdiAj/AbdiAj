import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowIcon } from './Icons'
import { ProductCard, ProductCardSkeleton } from './ProductCard'
import { usePreferences } from '../context/StoreProvider'

/**
 * Horizontal product rail with the reference's progress line and arrow pair.
 * Scrolling is native (smooth + momentum on touch); the arrows page by one card.
 */
export function ProductCarousel({ products = [], loading = false, skeletonCount = 4 }) {
  const trackRef = useRef(null)
  const { dir } = usePreferences()
  const [progress, setProgress] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)

  const measure = useCallback(() => {
    const node = trackRef.current
    if (!node) return
    const max = node.scrollWidth - node.clientWidth
    const offset = Math.abs(node.scrollLeft)
    setProgress(max <= 1 ? 1 : Math.min(1, offset / max))
    const perView = Math.max(1, Math.round(node.clientWidth / (cardWidth(node) || 1)))
    const total = Math.max(1, Math.ceil(products.length / perView))
    setPages(total)
    setPage(Math.min(total, Math.floor((offset / Math.max(max, 1)) * (total - 1) + 0.5) + 1))
  }, [products.length])

  useEffect(() => {
    measure()
    const node = trackRef.current
    if (!node) return undefined
    node.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      node.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  const scrollByCard = (direction) => {
    const node = trackRef.current
    if (!node) return
    const step = (cardWidth(node) || node.clientWidth / 2) * (dir === 'rtl' ? -direction : direction)
    node.scrollBy({ left: step, behavior: 'smooth' })
  }

  const items = loading ? Array.from({ length: skeletonCount }) : products

  return (
    <div className="carousel">
      <ul className="carousel__track" ref={trackRef}>
        {items.map((product, index) => (
          <li className="carousel__item" key={product?.id ?? `skeleton-${index}`}>
            {loading ? <ProductCardSkeleton /> : <ProductCard product={product} eager={index < 4} />}
          </li>
        ))}
      </ul>

      {!loading && products.length > 0 && (
        <div className="carousel__controls">
          <div className="carousel__rail" aria-hidden="true">
            <span className="carousel__rail-fill" style={{ transform: `scaleX(${Math.max(progress, 0.12)})` }} />
          </div>
          <span className="carousel__count">{String(pages).padStart(2, '0')}</span>
          <div className="carousel__buttons">
            <button
              type="button"
              className="round-button round-button--outline"
              onClick={() => scrollByCard(-1)}
              aria-label="Previous products"
            >
              <ArrowIcon width={14} height={14} style={{ transform: 'scaleX(-1)' }} />
            </button>
            <button
              type="button"
              className="round-button round-button--solid"
              onClick={() => scrollByCard(1)}
              aria-label="Next products"
            >
              <ArrowIcon width={14} height={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function cardWidth(node) {
  const first = node.querySelector('.carousel__item')
  if (!first) return 0
  const styles = window.getComputedStyle(node)
  const gap = parseFloat(styles.columnGap || styles.gap || '0') || 0
  return first.getBoundingClientRect().width + gap
}
