import type { ReactNode } from 'react'

interface SectionCardProps {
  title: string
  description: string
  icon: string
  actionLabel?: string
  onAction?: () => void
  children?: ReactNode
}

export function SectionCard({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  children,
}: SectionCardProps) {
  return (
    <article className="section-card">
      <div className="section-card__icon" aria-hidden="true">
        {icon}
      </div>
      <div className="section-card__content">
        <h2>{title}</h2>
        <p>{description}</p>
        {children}
        {actionLabel && onAction ? (
          <button type="button" className="section-card__button" onClick={onAction}>
            {actionLabel}
          </button>
        ) : null}
      </div>
    </article>
  )
}
