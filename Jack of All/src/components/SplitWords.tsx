import { Fragment } from 'react'
import type { ReactNode } from 'react'

/** Wraps each word in a clip mask so it can be revealed from below. Text stays readable to AT. */
export default function SplitWords({ text, className, trail }: { text: string; className?: string; trail?: ReactNode }) {
  const words = text.split(' ')
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className={`w${className ? ` ${className}` : ''}`}>
            <span>
              {w}
              {i === words.length - 1 && trail}
            </span>
          </span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </>
  )
}
