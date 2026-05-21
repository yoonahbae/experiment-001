import { useEffect, useRef, useState } from 'react'
import './SumDisplay.css'

function AnimatedNumber({ target }) {
  const [display, setDisplay] = useState(0)
  const raf = useRef(null)

  useEffect(() => {
    const start = performance.now()
    const duration = 800
    const from = 0

    const step = (now) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = from + (target - from) * eased
      setDisplay(current)
      if (progress < 1) raf.current = requestAnimationFrame(step)
    }

    raf.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf.current)
  }, [target])

  const formatted = target % 1 === 0
    ? Math.round(display).toLocaleString()
    : display.toFixed(2)

  return <span>{formatted}</span>
}

export default function SumDisplay({ selectedNumbers, onReselect, onRestart }) {
  const total = selectedNumbers.reduce((acc, n) => acc + n.value, 0)
  const formatted = total % 1 === 0 ? total.toLocaleString() : total.toFixed(2)

  const handleCopy = () => {
    navigator.clipboard?.writeText(formatted)
  }

  return (
    <div className="sum-container">
      <div className="sum-hero">
        <div className="sum-icon">∑</div>
        <p className="sum-hero-label">Total Sum</p>
        <div className="sum-total" aria-live="polite" aria-label={`Total: ${formatted}`}>
          <AnimatedNumber target={total} />
        </div>
        <button className="copy-btn" onClick={handleCopy} title="Copy to clipboard">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect x="5" y="5" width="9" height="9" rx="2" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M3 11V3a2 2 0 012-2h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Copy
        </button>
      </div>

      <div className="sum-breakdown">
        <h3 className="breakdown-title">
          Selected numbers
          <span className="breakdown-count">{selectedNumbers.length}</span>
        </h3>
        <div className="breakdown-list">
          {selectedNumbers.map((num, i) => (
            <div key={num.id} className="breakdown-item">
              <span className="breakdown-index">{i + 1}</span>
              <span className="breakdown-num">{num.text}</span>
              <span className="breakdown-val">{num.value % 1 === 0 ? num.value : num.value.toFixed(2)}</span>
            </div>
          ))}
          <div className="breakdown-total-row">
            <span className="breakdown-total-label">Total</span>
            <span className="breakdown-total-val">
              {total % 1 === 0 ? total.toLocaleString() : total.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      <div className="sum-actions">
        <button className="btn btn-secondary" onClick={onReselect}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M2 9a7 7 0 0113.5-2.5M16 9a7 7 0 01-13.5 2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            <path d="M13.5 3.5l2 3-3 .5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Re-select numbers
        </button>
        <button className="btn btn-primary" onClick={onRestart}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M3 3h12M3 9h8M3 15h5" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
            <path d="M14 12l3 3-3 3" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          New photo
        </button>
      </div>
    </div>
  )
}
