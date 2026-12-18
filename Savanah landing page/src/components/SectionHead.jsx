export default function SectionHead({ index, label, children, className = '' }) {
  return (
    <div className={className}>
      <p className="eyebrow flex items-center gap-3" data-head>
        <span className="text-terracotta">{index}</span>
        <span className="h-px w-10 bg-olive/50" aria-hidden />
        {label}
      </p>
      <h2 className="mt-6 text-section" data-head>
        {children}
      </h2>
    </div>
  )
}
