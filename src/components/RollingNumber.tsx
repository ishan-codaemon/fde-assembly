interface RollingNumberProps {
  value: number
  prefix?: string
  decimals?: number
  className?: string
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

export function RollingNumber({
  value,
  prefix = '$',
  decimals = 2,
  className = '',
}: RollingNumberProps) {
  const formatted = value.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

  return (
    <span className={`inline-flex items-baseline tabular-nums ${className}`}>
      {prefix && <span>{prefix}</span>}
      {Array.from(formatted).map((char, idx) => {
        const isDigit = char >= '0' && char <= '9'
        if (!isDigit) {
          return (
            <span key={`sep-${formatted.length - idx}`} className="inline-block">
              {char}
            </span>
          )
        }

        const digit = Number(char)
        return (
          <span
            key={`pos-${formatted.length - idx}`}
            className="relative inline-block h-[1em] overflow-hidden leading-none align-baseline"
          >
            {/* Invisible spacer reserves exact character width */}
            <span className="invisible block leading-none">8</span>
            <span
              style={{
                transform: `translateY(-${digit * 10}%)`,
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="absolute left-0 top-0 flex flex-col transition-transform duration-500"
            >
              {DIGITS.map((d) => (
                <span key={d} className="block h-[1em] leading-none text-center">
                  {d}
                </span>
              ))}
            </span>
          </span>
        )
      })}
    </span>
  )
}
