interface SparklineProps {
  values: number[]
  /** Optional band (e.g. setpoint ± tolerance) drawn behind the line. */
  band?: [number, number]
  className?: string
  label: string
}

export function Sparkline({ values, band, className, label }: SparklineProps) {
  const w = 120
  const h = 32
  if (values.length < 2) return null
  const all = band ? [...values, ...band] : values
  const min = Math.min(...all)
  const max = Math.max(...all)
  const span = max - min || 1
  const y = (v: number) => h - 2 - ((v - min) / span) * (h - 4)
  const points = values.map((v, i) => `${(i / (values.length - 1)) * w},${y(v)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} role="img" aria-label={label} preserveAspectRatio="none">
      {band && <rect x={0} y={y(band[1])} width={w} height={Math.max(1, y(band[0]) - y(band[1]))} className="fill-emerald-500/10" />}
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
