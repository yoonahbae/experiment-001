import { useState, useRef, useEffect } from 'react'
import './NumberSelector.css'

export default function NumberSelector({ image, detectedNumbers, initialSelected, onDone, onBack }) {
  const [selected, setSelected] = useState(new Set(initialSelected.map(n => n.id)))
  const [imgDims, setImgDims] = useState(null)
  const imgRef = useRef(null)
  const containerRef = useRef(null)

  const handleImgLoad = () => {
    const img = imgRef.current
    if (!img) return
    setImgDims({
      naturalW: img.naturalWidth,
      naturalH: img.naturalHeight,
      displayW: img.clientWidth,
      displayH: img.clientHeight,
    })
  }

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (imgRef.current) handleImgLoad()
    })
    if (imgRef.current) observer.observe(imgRef.current)
    return () => observer.disconnect()
  }, [])

  const toggle = (id) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const getBadgeStyle = (bbox) => {
    if (!imgDims) return { display: 'none' }
    const scaleX = imgDims.displayW / imgDims.naturalW
    const scaleY = imgDims.displayH / imgDims.naturalH
    const x = bbox.x0 * scaleX
    const y = bbox.y0 * scaleY
    const w = (bbox.x1 - bbox.x0) * scaleX
    const h = (bbox.y1 - bbox.y0) * scaleY
    const pad = 6
    return {
      left: Math.max(0, x - pad),
      top: Math.max(0, y - pad),
      minWidth: Math.max(w + pad * 2, 36),
      height: Math.max(h + pad * 2, 36),
    }
  }

  const selectedNums = detectedNumbers.filter(n => selected.has(n.id))
  const runningSum = selectedNums.reduce((acc, n) => acc + n.value, 0)
  const hasNumbers = detectedNumbers.length > 0

  const handleDone = () => {
    onDone(selectedNums)
  }

  return (
    <div className="selector-container">
      <div className="selector-hint">
        {hasNumbers ? (
          <>
            <span className="hint-icon">👆</span>
            <span>Tap numbers to select them. Tap again to deselect.</span>
          </>
        ) : (
          <>
            <span className="hint-icon">🔍</span>
            <span>No numbers detected. Try a clearer image.</span>
          </>
        )}
      </div>

      <div className="image-wrap" ref={containerRef}>
        <img
          ref={imgRef}
          src={image}
          alt="Uploaded image for number detection"
          className="selector-image"
          onLoad={handleImgLoad}
          draggable={false}
        />
        {imgDims && detectedNumbers.map(num => {
          const isSelected = selected.has(num.id)
          const style = getBadgeStyle(num.bbox)
          return (
            <button
              key={num.id}
              className={`num-badge ${isSelected ? 'selected' : ''}`}
              style={style}
              onClick={() => toggle(num.id)}
              aria-pressed={isSelected}
              aria-label={`Number ${num.text}, ${isSelected ? 'selected' : 'not selected'}`}
            >
              <span className="num-badge-text">{num.text}</span>
              {isSelected && (
                <span className="num-badge-check" aria-hidden="true">✓</span>
              )}
            </button>
          )
        })}
      </div>

      <div className="selector-footer">
        <div className="running-total">
          <div className="running-total-info">
            <span className="running-total-label">
              {selected.size} number{selected.size !== 1 ? 's' : ''} selected
            </span>
            <span className="running-total-value">
              = {runningSum % 1 === 0 ? runningSum : runningSum.toFixed(2)}
            </span>
          </div>

          <div className="selector-actions">
            {selected.size > 0 && (
              <button
                className="btn btn-ghost"
                onClick={() => setSelected(new Set())}
              >
                Clear all
              </button>
            )}
            {hasNumbers && (
              <button
                className="btn btn-ghost"
                onClick={() => setSelected(new Set(detectedNumbers.map(n => n.id)))}
              >
                Select all
              </button>
            )}
          </div>
        </div>

        <div className="footer-buttons">
          <button className="btn btn-secondary" onClick={onBack}>
            ← New photo
          </button>
          <button
            className="btn btn-primary"
            onClick={handleDone}
            disabled={selected.size === 0}
          >
            Calculate sum →
          </button>
        </div>
      </div>
    </div>
  )
}
