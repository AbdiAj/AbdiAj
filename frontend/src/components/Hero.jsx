import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowIcon } from './Icons'
import { useI18n } from '../i18n'
import { useReducedMotion } from '../hooks/useReveal'

const SLIDE_DURATION = 7000
const TRANSITION = 900

/**
 * The animated hero.
 *
 * Slides cross-fade while the outgoing photograph keeps its slow Ken Burns
 * drift, and the copy re-enters on a short stagger. Everything animates with
 * transform and opacity only, so no layout shift ever occurs.
 */
export function Hero({ slides = [], loading = false }) {
  const { t, tr } = useI18n()
  const reducedMotion = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [previous, setPrevious] = useState(null)
  const [entered, setEntered] = useState(false)
  const [paused, setPaused] = useState(false)
  const [cycle, setCycle] = useState(0)
  const transitionTimer = useRef(null)
  const containerRef = useRef(null)

  const count = slides.length

  useEffect(() => {
    const timer = window.setTimeout(() => setEntered(true), 60)
    return () => window.clearTimeout(timer)
  }, [])

  const goTo = useCallback(
    (next) => {
      setIndex((current) => {
        if (count === 0) return 0
        const target = ((next % count) + count) % count
        if (target === current) return current
        setPrevious(current)
        setCycle((value) => value + 1)
        window.clearTimeout(transitionTimer.current)
        transitionTimer.current = window.setTimeout(() => setPrevious(null), TRANSITION)
        return target
      })
    },
    [count],
  )

  const next = useCallback(() => goTo(index + 1), [goTo, index])
  const prev = useCallback(() => goTo(index - 1), [goTo, index])

  useEffect(() => () => window.clearTimeout(transitionTimer.current), [])

  useEffect(() => {
    if (count < 2 || paused || reducedMotion) return undefined
    const timer = window.setTimeout(next, SLIDE_DURATION)
    return () => window.clearTimeout(timer)
  }, [count, paused, next, cycle, reducedMotion])

  useEffect(() => {
    const node = containerRef.current
    if (!node) return undefined
    const onKey = (event) => {
      if (event.key === 'ArrowRight') next()
      if (event.key === 'ArrowLeft') prev()
    }
    node.addEventListener('keydown', onKey)
    return () => node.removeEventListener('keydown', onKey)
  }, [next, prev])

  if (loading && count === 0) {
    return (
      <section className="hero hero--loading" aria-busy="true">
        <div className="hero__scrim" />
        <div className="hero__inner">
          <div className="hero__copy">
            <span className="skeleton-line skeleton-line--hero" />
            <span className="skeleton-line skeleton-line--hero skeleton-line--short" />
            <span className="skeleton-line" />
          </div>
        </div>
      </section>
    )
  }

  if (count === 0) return null

  const slide = slides[index]

  return (
    <section
      className={`hero ${entered ? 'is-entered' : ''}`}
      ref={containerRef}
      tabIndex={-1}
      aria-roledescription="carousel"
      aria-label={t('nav.shop')}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="hero__stage" aria-hidden="true">
        {slides.map((item, itemIndex) => {
          const isActive = itemIndex === index
          const isLeaving = itemIndex === previous
          if (!isActive && !isLeaving) return null
          return (
            <div
              key={item.id}
              className={`hero__layer ${isActive ? 'is-active' : ''} ${isLeaving ? 'is-leaving' : ''}`}
            >
              <img
                className="hero__image"
                src={item.image}
                alt=""
                loading={itemIndex === 0 ? 'eager' : 'lazy'}
                fetchPriority={itemIndex === 0 ? 'high' : 'auto'}
                decoding="async"
              />
            </div>
          )
        })}
        <div className="hero__scrim" />
      </div>

      <div className="hero__inner">
        <div className="hero__copy" key={slide.id}>
          <h1 className="hero__heading">{tr(slide, 'heading')}</h1>
          <p className="hero__body">{tr(slide, 'body')}</p>
          <Link className="pill-button pill-button--light hero__cta" to={slide.cta_url || '/shop'}>
            <span>{tr(slide, 'cta_label') || t('hero.shopNow')}</span>
            <span className="pill-button__arrow" aria-hidden="true">
              <ArrowIcon width={14} height={14} />
            </span>
          </Link>
        </div>
      </div>

      <button
        type="button"
        className="hero__control hero__control--prev"
        onClick={prev}
        aria-label={t('hero.previous')}
      >
        <ArrowIcon width={15} height={15} />
      </button>
      <button
        type="button"
        className="hero__control hero__control--next"
        onClick={next}
        aria-label={t('hero.next')}
      >
        <ArrowIcon width={15} height={15} />
      </button>

      <div className="hero__pagination">
        <ul className="hero__markers">
          {slides.map((item, itemIndex) => (
            <li key={item.id} className={itemIndex === index ? 'is-active' : ''}>
              <button
                type="button"
                onClick={() => goTo(itemIndex)}
                aria-label={t('hero.goTo', { n: itemIndex + 1 })}
                aria-current={itemIndex === index}
              >
                <span className="hero__marker-number">{String(itemIndex + 1).padStart(2, '0')}</span>
                <span className="hero__marker-label">
                  {tr(item, 'marker_label')}
                  <br />
                  {tr(item, 'marker_sublabel')}
                </span>
                <span className="hero__marker-track" aria-hidden="true">
                  <span
                    className="hero__marker-progress"
                    key={`${itemIndex}-${cycle}`}
                    style={
                      itemIndex === index && !paused && !reducedMotion
                        ? { animationDuration: `${SLIDE_DURATION}ms` }
                        : undefined
                    }
                  />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
