import { Link } from 'react-router-dom'
import { ArrowIcon } from './Icons'
import { useReveal } from '../hooks/useReveal'

export function SectionHeading({ title, subtitle, align = 'center', action }) {
  const ref = useReveal()
  return (
    <div className={`section-heading section-heading--${align} reveal`} ref={ref}>
      <div className="section-heading__text">
        <h2 className="section-heading__title">{title}</h2>
        {subtitle && <p className="section-heading__subtitle">{subtitle}</p>}
      </div>
      {action && (
        <Link className="text-link section-heading__action" to={action.to}>
          {action.label}
          <ArrowIcon width={13} height={13} />
        </Link>
      )}
    </div>
  )
}
