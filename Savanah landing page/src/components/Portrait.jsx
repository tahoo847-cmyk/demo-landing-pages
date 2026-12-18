import { images, site } from '../data/content'

/** Founder portrait. Uses images.founder (currently a stock placeholder) unless `src` is passed. */
export default function Portrait({ src = images.founder(1100), className = '' }) {
  return (
    <img
      src={src}
      alt={`Portrait of ${site.founder}`}
      loading="lazy"
      className={`h-full w-full object-cover object-[50%_25%] ${className}`}
    />
  )
}
